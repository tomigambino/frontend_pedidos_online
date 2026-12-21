import Image from 'next/image';
import {
  SectionActions,
  SectionHeader,
  inputClass,
  inputMissingClass,
  labelClass,
  type SectionProps,
} from './section-ui';

export function Appearance({
  id,
  form,
  updateField,
  editing,
  sectionKey,
  editingSection,
  onEdit,
  onCancel,
  onConfirm,
  saving,
  logoPreview,
  bannerPreview,
  logoInputRef,
  bannerInputRef,
  onLogoFileChange,
  onBannerFileChange,
  onRemoveLogo,
  onRemoveBanner,
  imageError,
}: SectionProps & {
  logoPreview: string | null;
  bannerPreview: string | null;
  logoInputRef: React.RefObject<HTMLInputElement | null>;
  bannerInputRef: React.RefObject<HTMLInputElement | null>;
  onLogoFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBannerFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveLogo: () => void;
  onRemoveBanner: () => void;
  imageError: string | null;
}) {
  const effectiveLogo = logoPreview ?? form.logo;
  const effectiveBanner = bannerPreview ?? form.banner;
  return (
    <section id={id} className="bg-white rounded-xl border border-black/5 shadow-sm p-6 scroll-mt-24">
      <SectionHeader
        icon="palette"
        title="Apariencia"
        sectionKey={sectionKey}
        editingSection={editingSection}
        onEdit={onEdit}
      />
      <div className="flex flex-wrap items-start gap-8">
        <div className="flex flex-col gap-2">
          <label className={labelClass}>Logo del Negocio</label>
          <input ref={logoInputRef} type="file" accept="image/*" onChange={onLogoFileChange} className="hidden" />
          {effectiveLogo ? (
            <div className="relative w-32 h-32 rounded-2xl overflow-hidden border border-black/15">
              <Image
                src={effectiveLogo}
                alt="Logo"
                fill
                unoptimized={effectiveLogo.startsWith('blob:')}
                className="object-cover"
              />
              {editing && (
                <button
                  type="button"
                  onClick={onRemoveLogo}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                  aria-label="Quitar logo"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => editing && logoInputRef.current?.click()}
              disabled={!editing}
              className={`w-32 h-32 rounded-2xl bg-black/5 border-2 border-dashed ${editing ? 'border-amber-400 hover:border-primary/40 hover:bg-black/10 cursor-pointer' : 'border-amber-400'} flex items-center justify-center transition-colors disabled:cursor-not-allowed`}
            >
              <span className="material-symbols-outlined text-muted text-3xl">storefront</span>
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label className={labelClass}>Banner del Negocio</label>
          <input ref={bannerInputRef} type="file" accept="image/*" onChange={onBannerFileChange} className="hidden" />
          {effectiveBanner ? (
            <div className="relative w-64 h-32 rounded-2xl overflow-hidden border border-black/15">
              <Image
                src={effectiveBanner}
                alt="Banner"
                fill
                unoptimized={effectiveBanner.startsWith('blob:')}
                className="object-cover"
              />
              {editing && (
                <button
                  type="button"
                  onClick={onRemoveBanner}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                  aria-label="Quitar banner"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => editing && bannerInputRef.current?.click()}
              disabled={!editing}
              className={`w-64 h-32 rounded-2xl bg-black/5 border-2 border-dashed ${editing ? 'border-amber-400 hover:border-primary/40 hover:bg-black/10 cursor-pointer' : 'border-amber-400'} flex flex-col items-center justify-center gap-1 text-muted transition-colors disabled:cursor-not-allowed`}
            >
              <span className="material-symbols-outlined text-2xl">image</span>
              <span className="text-xs font-medium">Subir Banner</span>
            </button>
          )}
        </div>
        <div className="flex-1 space-y-6 min-w-[280px]">
          <div className="flex flex-col gap-2">
            <label className={labelClass}>Color Primario de la Marca</label>
            <div className="flex items-center gap-3">
              <input
                className="h-12 w-12 cursor-pointer rounded-full border-2 border-white shadow-md p-0 overflow-hidden appearance-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-full"
                type="color"
                value={/^#[0-9A-Fa-f]{6}$/.test(form.primaryColor ?? '') ? form.primaryColor ?? '#ea580c' : '#ea580c'}
                disabled={!editing}
                onChange={(e) => updateField('primaryColor', e.target.value)}
              />
              <input
                className={`${form.primaryColor ? inputClass : inputMissingClass} font-mono`}
                type="text"
                value={form.primaryColor ?? ''}
                placeholder="#EA580C"
                disabled={!editing}
                onChange={(e) => updateField('primaryColor', e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className={labelClass}>Color de Fondo</label>
            <div className="flex items-center gap-3">
              <input
                className="h-12 w-12 cursor-pointer rounded-full border-2 border-white shadow-md p-0 overflow-hidden appearance-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch]:rounded-full"
                type="color"
                value={/^#[0-9A-Fa-f]{6}$/.test(form.secondaryColor ?? '') ? form.secondaryColor ?? '#1e293b' : '#1e293b'}
                disabled={!editing}
                onChange={(e) => updateField('secondaryColor', e.target.value)}
              />
              <input
                className={`${form.secondaryColor ? inputClass : inputMissingClass} font-mono`}
                type="text"
                value={form.secondaryColor ?? ''}
                placeholder="#1E293B"
                disabled={!editing}
                onChange={(e) => updateField('secondaryColor', e.target.value)}
              />
            </div>
            <span className="text-xs font-medium text-muted">
              Este color se aplica de forma suavizada como fondo de tu página
            </span>
          </div>
        </div>
      </div>
      {imageError && <p className="text-red-600 text-xs font-medium mt-3">{imageError}</p>}
      {editing && <SectionActions onCancel={onCancel} onConfirm={onConfirm} saving={saving} />}
    </section>
  );
}
