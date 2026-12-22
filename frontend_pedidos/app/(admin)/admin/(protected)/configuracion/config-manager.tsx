'use client';

import { useEffect, useRef, useState } from 'react';
import { useAdminSession } from '@/components/admin/AdminSessionProvider';
import {
  getTenantAvailability,
  updateTenant,
  deleteTenantLogo,
  deleteTenantBanner,
  type TenantConfigResponseDto,
  type UpdateTenantDto,
} from '@/lib/api/tenants';
import { Toast, useToast } from '@/components/admin/Toast';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { ShopStatusCard } from '@/components/admin/ShopStatusCard';
import { useNow } from '@/hooks/useNow';
import { describeDelays } from '@/lib/utils/delay';
import { formatPrice } from '@/lib/utils/format';
import { getEffectiveDaySchedule, getZonedDateKey } from '@/lib/utils/schedule';
import { IncompleteConfigBanner } from '@/components/admin/incomplete-config-banner';
import { ScheduleSection } from './schedule-section';
import { ExceptionsSection } from './exceptions-section';
import { MenuLinkSection } from './menu-link-section';
import { Appearance } from './sections/appearance';
import { ConfigSection } from './sections/config-section';
import { BankingDetails } from './sections/banking-details';
import { Delivery } from './sections/delivery';
import { GeneralInfo } from './sections/general-info';
import { BANK_FIELDS, type SectionKey } from './sections/section-ui';

const FORM_KEYS: (keyof UpdateTenantDto)[] = [
  'name',
  'logo',
  'banner',
  'primaryColor',
  'secondaryColor',
  'description',
  'whatsapp',
  'address',
  'cbu',
  'alias',
  'accountHolder',
  'bank',
  'isOpen',
  'deliveryCostEnabled',
  'deliveryCost',
  'pickupDelayMinutes',
  'deliveryDelayMinutes',
];

const SECTION_FIELDS: Record<SectionKey, (keyof UpdateTenantDto)[]> = {
  general: ['name', 'whatsapp', 'description', 'address'],
  appearance: ['logo', 'banner', 'primaryColor', 'secondaryColor'],
  banking: ['bank', 'cbu', 'alias', 'accountHolder'],
  delivery: ['deliveryCostEnabled', 'deliveryCost', 'pickupDelayMinutes', 'deliveryDelayMinutes'],
};

const SECTIONS = [
  { id: 'general', label: 'Información General', icon: 'badge' },
  { id: 'apariencia', label: 'Apariencia', icon: 'palette' },
  { id: 'bancarios', label: 'Datos Bancarios', icon: 'account_balance' },
  { id: 'delivery', label: 'Entrega y demora', icon: 'delivery_dining' },
  { id: 'horarios', label: 'Horarios de Atención', icon: 'schedule' },
  { id: 'excepciones', label: 'Excepciones', icon: 'event_busy' },
  { id: 'menu-link', label: 'Link del Menú', icon: 'link' },
];

/** Qué dato falta en cada sección, para el resumen y el aviso de arriba. */
function getMissingData(config: TenantConfigResponseDto): Record<string, string[]> {
  const missing = (fields: [string, unknown][]) =>
    fields.filter(([, value]) => !value).map(([label]) => label);
  return {
    general: missing([
      ['WhatsApp', config.whatsapp],
      ['descripción', config.description],
      ['dirección', config.address],
    ]),
    apariencia: missing([
      ['logo', config.logo],
      ['color primario', config.primaryColor],
      ['color de fondo', config.secondaryColor],
    ]),
    bancarios: missing([
      ['banco', config.bank],
      ['CBU', config.cbu],
      ['alias', config.alias],
      ['titular', config.accountHolder],
    ]),
  };
}

function describeDelivery(config: TenantConfigResponseDto): string {
  const cost =
    config.deliveryCostEnabled && config.deliveryCost !== null
      ? `Envío ${formatPrice(config.deliveryCost)}`
      : 'Sin costo fijo de envío';
  const delays = describeDelays(config);
  return delays ? `${cost} · Demora: ${delays}` : cost;
}

function describeToday(schedule: TenantConfigResponseDto['schedule'], now: Date): string {
  const { slots } = getEffectiveDaySchedule(
    schedule.regular,
    schedule.exceptions,
    getZonedDateKey(now),
  );
  if (slots.length === 0) return 'Hoy: cerrado';
  return `Hoy: ${slots.map((s) => `${s.openingTime} a ${s.closingTime}`).join(' y ')}`;
}

function toForm(data: TenantConfigResponseDto): Partial<UpdateTenantDto> {
  const form: Partial<UpdateTenantDto> = {};
  for (const key of FORM_KEYS) {
    const value = (data as unknown as Record<string, unknown>)[key];
    if (value !== undefined) {
      (form as Record<string, unknown>)[key] = value;
    }
  }
  return form;
}

export function ConfigManager() {
  const { tenantSlug } = useAdminSession();
  const { toast, show } = useToast();

  const [config, setConfig] = useState<TenantConfigResponseDto | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [form, setForm] = useState<Partial<UpdateTenantDto>>({});
  const [editingSection, setEditingSection] = useState<SectionKey | null>(null);
  // Sección que se quiso abrir con cambios sin guardar en la actual.
  const [pendingSection, setPendingSection] = useState<SectionKey | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('general');
  // Secciones desplegadas en el celular; en pantallas grandes se ven todas.
  const [openSections, setOpenSections] = useState<string[]>([]);
  const [addingException, setAddingException] = useState(false);
  const now = useNow();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [logoMarkedForDeletion, setLogoMarkedForDeletion] = useState(false);
  const [bannerMarkedForDeletion, setBannerMarkedForDeletion] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    getTenantAvailability(tenantSlug)
      .then((data) => {
        if (!active) return;
        setConfig(data);
        setForm(toForm(data));
      })
      .catch(() => {
        if (active) setLoadFailed(true);
      });
    return () => {
      active = false;
    };
  }, [tenantSlug]);

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    };
  }, [logoPreview, bannerPreview]);

  // El índice acompaña el scroll: marca la última sección que llegó arriba.
  const loaded = config !== null;
  useEffect(() => {
    if (!loaded) return;
    function updateActive() {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const reached = SECTIONS.filter(
        ({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 140,
      );
      const current = atBottom && window.scrollY > 0 ? SECTIONS.at(-1) : reached.at(-1);
      setActiveSection((current ?? SECTIONS[0]).id);
    }
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, [loaded]);

  function updateField<K extends keyof UpdateTenantDto>(key: K, value: UpdateTenantDto[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validateImage(file: File): boolean {
    setImageError(null);
    if (!file.type.startsWith('image/')) {
      setImageError('El archivo debe ser una imagen');
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('La imagen no puede superar 5 MB');
      return false;
    }
    return true;
  }

  function handleLogoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !validateImage(file)) { e.target.value = ''; return; }
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function handleBannerFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !validateImage(file)) { e.target.value = ''; return; }
    if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    setBannerFile(file);
    setBannerPreview(URL.createObjectURL(file));
  }

  function handleRemoveLogo() {
    if (logoFile) {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      setLogoFile(null);
      setLogoPreview(null);
      if (logoInputRef.current) logoInputRef.current.value = '';
      return;
    }
    setLogoPreview(null);
    updateField('logo', null);
    setLogoMarkedForDeletion(true);
  }

  function handleRemoveBanner() {
    if (bannerFile) {
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
      setBannerFile(null);
      setBannerPreview(null);
      if (bannerInputRef.current) bannerInputRef.current.value = '';
      return;
    }
    setBannerPreview(null);
    updateField('banner', null);
    setBannerMarkedForDeletion(true);
  }

  async function handleSave(sectionKey: SectionKey): Promise<boolean> {
    if (sectionKey === 'banking' && bankPartial) {
      show('Completá los 4 datos bancarios o dejalos todos vacíos.', 'error');
      return false;
    }
    setSaving(true);
    setImageError(null);
    try {
      if (logoMarkedForDeletion && !logoFile) await deleteTenantLogo(tenantSlug);
      if (bannerMarkedForDeletion && !bannerFile) await deleteTenantBanner(tenantSlug);

      // Solo la sección editada: el resto pudo cambiar en otro dispositivo.
      const values = Object.fromEntries(
        SECTION_FIELDS[sectionKey].map((field) => [field, form[field]]),
      ) as Partial<UpdateTenantDto>;
      const result = await updateTenant(tenantSlug, values, { logo: logoFile, banner: bannerFile });
      setConfig(result);
      setForm(toForm(result));
      if (logoFile) { setLogoFile(null); setLogoPreview(null); }
      if (bannerFile) { setBannerFile(null); setBannerPreview(null); }
      setLogoMarkedForDeletion(false);
      setBannerMarkedForDeletion(false);
      show('Cambios guardados');
      return true;
    } catch {
      show('No se pudo guardar', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmSection() {
    if (!editingSection) return;
    const ok = await handleSave(editingSection);
    if (ok) setEditingSection(null);
  }

  function hasUnsavedChanges(sectionKey: SectionKey): boolean {
    if (!config) return false;
    if (sectionKey === 'appearance' && (logoFile || bannerFile)) return true;
    const original = toForm(config);
    return SECTION_FIELDS[sectionKey].some(
      (field) => (form[field] ?? '') !== (original[field] ?? ''),
    );
  }

  function handleEditSection(next: SectionKey) {
    if (editingSection && hasUnsavedChanges(editingSection)) {
      setPendingSection(next);
      return;
    }
    setEditingSection(next);
  }

  function discardAndEdit(next: SectionKey) {
    if (editingSection) handleCancelSection(editingSection);
    setPendingSection(null);
    setEditingSection(next);
  }

  function handleCancelSection(sectionKey: SectionKey) {
    if (!config) return;
    const original = toForm(config);
    setForm((prev) => {
      const reverted = { ...prev };
      for (const field of SECTION_FIELDS[sectionKey]) {
        (reverted as Record<string, unknown>)[field] = (original as Record<string, unknown>)[field];
      }
      return reverted;
    });
    if (sectionKey === 'appearance') {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
      setLogoFile(null);
      setBannerFile(null);
      setLogoPreview(null);
      setBannerPreview(null);
      setLogoMarkedForDeletion(false);
      setBannerMarkedForDeletion(false);
      setImageError(null);
      if (logoInputRef.current) logoInputRef.current.value = '';
      if (bannerInputRef.current) bannerInputRef.current.value = '';
    }
    setEditingSection(null);
  }

  function toggleSection(id: string) {
    setOpenSections((prev) =>
      prev.includes(id) ? prev.filter((openId) => openId !== id) : [...prev, id],
    );
  }

  function goToSection(id: string) {
    setOpenSections((prev) => (prev.includes(id) ? prev : [...prev, id]));
    // Un cuadro después, cuando la sección ya se abrió y tiene su alto final.
    requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  }

  function updateSchedule(
    update: (prev: TenantConfigResponseDto['schedule']) => TenantConfigResponseDto['schedule'],
  ) {
    setConfig((prev) => (prev ? { ...prev, schedule: update(prev.schedule) } : prev));
  }

  async function handleToggleOpen(value: boolean) {
    setForm((prev) => ({ ...prev, isOpen: value }));
    try {
      await updateTenant(tenantSlug, { isOpen: value });
      show(value ? 'Local abierto' : 'Local cerrado');
    } catch {
      show('No se pudo actualizar el estado', 'error');
      setForm((prev) => ({ ...prev, isOpen: !value }));
    }
  }

  if (loadFailed) {
    return (
      <div className="px-4 py-12 text-center">
        <p className="mb-4 text-muted">No se pudo cargar la configuración.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!config) {
    return <div className="text-muted py-12 text-center">Cargando configuración…</div>;
  }

  const bankFilled = BANK_FIELDS.filter((k) => form[k]);
  const bankPartial = bankFilled.length > 0 && bankFilled.length < BANK_FIELDS.length;
  const missingData = getMissingData(config);
  const { regular, exceptions } = config.schedule;

  const summaries: Record<string, string> = {
    general: config.name,
    apariencia: config.banner ? 'Logo, banner y colores' : 'Logo y colores, sin banner',
    bancarios: config.bank ?? '',
    delivery: describeDelivery(config),
    horarios: now ? describeToday(config.schedule, now) : '',
    excepciones:
      exceptions.length === 0
        ? 'Ninguna cargada'
        : `${exceptions.length} ${exceptions.length === 1 ? 'cargada' : 'cargadas'}`,
    'menu-link': 'Copiar link y QR',
  };

  /** Título, resumen y apertura de una sección; las que se editan suman su botón. */
  function sectionProps(id: string, sectionKey?: SectionKey) {
    const { label, icon } = SECTIONS.find((section) => section.id === id)!;
    const missing = missingData[id] ?? [];
    const editing = sectionKey !== undefined && editingSection === sectionKey;
    const noSchedule = id === 'horarios' && regular.length === 0;
    return {
      id,
      icon,
      title: label,
      summary: editing
        ? 'Editando, sin guardar'
        : missing.length > 0
          ? `Falta: ${missing.join(', ')}`
          : noSchedule
            ? 'Falta cargar los horarios'
            : summaries[id],
      needsAttention: editing || missing.length > 0 || noSchedule,
      open: openSections.includes(id),
      onToggle: () => toggleSection(id),
      action:
        sectionKey && !editing
          ? { icon: 'edit', label: 'Editar', onClick: () => handleEditSection(sectionKey) }
          : undefined,
    };
  }

  function formProps(sectionKey: SectionKey) {
    return {
      form,
      updateField,
      editing: editingSection === sectionKey,
      onConfirm: handleConfirmSection,
      saving,
    };
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-8 pb-24">
      <h1 className="mb-4 text-2xl font-bold text-foreground">Configuración</h1>
      <div className="mb-4">
        <ShopStatusCard
          tenant={{ ...config, isOpen: form.isOpen ?? config.isOpen }}
          onToggle={handleToggleOpen}
        />
      </div>
      <IncompleteConfigBanner
        sections={SECTIONS.filter((section) => (missingData[section.id] ?? []).length > 0)}
        onSelect={goToSection}
      />

      <div className="flex gap-8">
        <aside className="hidden md:block w-56 shrink-0">
          <nav className="sticky top-24 flex flex-col gap-1" aria-label="Secciones">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goToSection(s.id)}
                aria-current={activeSection === s.id ? 'true' : undefined}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                  activeSection === s.id
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted hover:text-foreground hover:bg-black/5'
                }`}
              >
                <span className="material-symbols-outlined text-lg">{s.icon}</span>
                {s.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex-1 min-w-0 space-y-2 md:space-y-6">
          <ConfigSection {...sectionProps('general', 'general')}>
            <GeneralInfo {...formProps('general')} onCancel={() => handleCancelSection('general')} />
          </ConfigSection>
          <ConfigSection {...sectionProps('apariencia', 'appearance')}>
            <Appearance
              {...formProps('appearance')} onCancel={() => handleCancelSection('appearance')}
              logoPreview={logoPreview}
              bannerPreview={bannerPreview}
              logoInputRef={logoInputRef}
              bannerInputRef={bannerInputRef}
              onLogoFileChange={handleLogoFileChange}
              onBannerFileChange={handleBannerFileChange}
              onRemoveLogo={handleRemoveLogo}
              onRemoveBanner={handleRemoveBanner}
              imageError={imageError}
            />
          </ConfigSection>
          <ConfigSection {...sectionProps('bancarios', 'banking')}>
            <BankingDetails {...formProps('banking')} onCancel={() => handleCancelSection('banking')} />
          </ConfigSection>
          <ConfigSection {...sectionProps('delivery', 'delivery')}>
            <Delivery {...formProps('delivery')} onCancel={() => handleCancelSection('delivery')} />
          </ConfigSection>
          <ConfigSection {...sectionProps('horarios')}>
            <ScheduleSection
              slug={tenantSlug}
              slots={regular}
              onChange={(update) =>
                updateSchedule((prev) => ({ ...prev, regular: update(prev.regular) }))
              }
            />
          </ConfigSection>
          <ConfigSection
            {...sectionProps('excepciones')}
            action={{ icon: 'add', label: 'Agregar', onClick: () => setAddingException(true) }}
          >
            <ExceptionsSection
              slug={tenantSlug}
              exceptions={exceptions}
              onChange={(update) =>
                updateSchedule((prev) => ({ ...prev, exceptions: update(prev.exceptions) }))
              }
              showForm={addingException}
              onCloseForm={() => setAddingException(false)}
            />
          </ConfigSection>
          <ConfigSection {...sectionProps('menu-link')}>
            <MenuLinkSection />
          </ConfigSection>
        </div>
      </div>

      {pendingSection && (
        <ConfirmModal
          title="Cambios sin guardar"
          message="Si editás otra sección, se pierden los cambios que no guardaste."
          confirmLabel="Descartar"
          cancelLabel="Seguir editando"
          onConfirm={() => discardAndEdit(pendingSection)}
          onCancel={() => setPendingSection(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
}
