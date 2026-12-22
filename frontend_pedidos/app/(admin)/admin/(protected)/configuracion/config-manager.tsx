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
import { IncompleteConfigBanner } from '@/components/admin/incomplete-config-banner';
import { ScheduleSection } from './schedule-section';
import { ExceptionsSection } from './exceptions-section';
import { MenuLinkSection } from './menu-link-section';
import { Appearance } from './sections/appearance';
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

function getMissingSections(form: Partial<UpdateTenantDto>): string[] {
  const sections: string[] = [];

  const generalMissing = !form.description || !form.whatsapp || !form.address;
  if (generalMissing) sections.push('Información General');

  const appearanceMissing = !form.logo || !form.primaryColor || !form.secondaryColor;
  if (appearanceMissing) sections.push('Apariencia');

  const bankFilled = BANK_FIELDS.filter((k) => form[k]);
  if (bankFilled.length < BANK_FIELDS.length) sections.push('Datos Bancarios');

  return sections;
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
  const [form, setForm] = useState<Partial<UpdateTenantDto>>({});
  const [editingSection, setEditingSection] = useState<SectionKey | null>(null);
  // Sección que se quiso abrir con cambios sin guardar en la actual.
  const [pendingSection, setPendingSection] = useState<SectionKey | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('general');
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
        if (active) show('No se pudo cargar la configuración', 'error');
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantSlug]);

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    };
  }, [logoPreview, bannerPreview]);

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

  function handleSectionClick(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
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

  if (!config) {
    return <div className="text-muted py-12 text-center">Cargando configuración…</div>;
  }

  const missingSections = getMissingSections(form);
  const bankFilled = BANK_FIELDS.filter((k) => form[k]);
  const bankPartial = bankFilled.length > 0 && bankFilled.length < BANK_FIELDS.length;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 pb-24">
      <IncompleteConfigBanner missingSections={missingSections} />
      <div className="mb-8 mt-4">
        <h1 className="text-3xl font-extrabold text-foreground mb-2">
          Configuración del Negocio
        </h1>
        <p className="text-muted">
          Administra la identidad, canales de contacto y costos de tu establecimiento.
        </p>
      </div>

      <div className="flex gap-8">
        <aside className="hidden md:block w-56 shrink-0">
          <nav className="sticky top-24 flex flex-col gap-1">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSectionClick(s.id)}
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

        <div className="flex-1 min-w-0 space-y-6">
          <GeneralInfo
            id="general"
            form={form}
            updateField={updateField}
            editing={editingSection === 'general'}
            sectionKey="general"
            editingSection={editingSection}
            onEdit={() => handleEditSection('general')}
            onCancel={() => handleCancelSection('general')}
            onConfirm={handleConfirmSection}
            saving={saving}
          />
          <Appearance
            id="apariencia"
            form={form}
            updateField={updateField}
            editing={editingSection === 'appearance'}
            sectionKey="appearance"
            editingSection={editingSection}
            onEdit={() => handleEditSection('appearance')}
            onCancel={() => handleCancelSection('appearance')}
            onConfirm={handleConfirmSection}
            saving={saving}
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
          <BankingDetails
            id="bancarios"
            form={form}
            updateField={updateField}
            editing={editingSection === 'banking'}
            sectionKey="banking"
            editingSection={editingSection}
            onEdit={() => handleEditSection('banking')}
            onCancel={() => handleCancelSection('banking')}
            onConfirm={handleConfirmSection}
            saving={saving}
          />
          <Delivery
            id="delivery"
            form={form}
            updateField={updateField}
            editing={editingSection === 'delivery'}
            sectionKey="delivery"
            editingSection={editingSection}
            onEdit={() => handleEditSection('delivery')}
            onCancel={() => handleCancelSection('delivery')}
            onConfirm={handleConfirmSection}
            saving={saving}
          />
          <section id="horarios" className="scroll-mt-24">
            <ScheduleSection
              slug={tenantSlug}
              isOpen={form.isOpen ?? true}
              onToggleOpen={handleToggleOpen}
            />
          </section>
          <section id="excepciones" className="scroll-mt-24">
            <ExceptionsSection slug={tenantSlug} />
          </section>
          <section id="menu-link" className="scroll-mt-24">
            <MenuLinkSection />
          </section>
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
