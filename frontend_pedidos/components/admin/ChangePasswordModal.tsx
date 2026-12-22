'use client';

import { useState } from 'react';
import { PasswordField, ShowPasswordsCheckbox } from '@/components/admin/PasswordField';
import { changePassword } from '@/lib/api/auth';
import { newPasswordError, PASSWORD_HINT } from '@/lib/utils/password';

interface ChangePasswordModalProps {
  email: string;
  onClose: () => void;
  onSaved: () => void;
}

export function ChangePasswordModal({ email, onClose, onSaved }: ChangePasswordModalProps) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeated, setRepeated] = useState('');
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const invalid = newPasswordError(next, repeated);
    setError(invalid);
    if (invalid) return;

    setSaving(true);
    try {
      await changePassword({ currentPassword: current, newPassword: next });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la contraseña');
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-title"
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={saving ? undefined : onClose}
      />
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-lg bg-white rounded-t-xl md:rounded-xl shadow-lg flex flex-col overflow-hidden antialiased max-h-[92dvh]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/10 bg-white shrink-0">
          <h2 id="change-password-title" className="text-lg font-bold text-foreground">
            Cambiar contraseña
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="w-8 h-8 rounded-full bg-black/5 text-muted hover:text-primary transition-colors flex items-center justify-center disabled:opacity-40"
            aria-label="Cerrar"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Para que el navegador sepa de qué cuenta es la contraseña que guarda. */}
          <input type="text" autoComplete="username" value={email} readOnly hidden />

          <PasswordField
            id="current-password"
            label="Contraseña actual"
            value={current}
            onChange={setCurrent}
            visible={visible}
            autoComplete="current-password"
          />
          <PasswordField
            id="new-password"
            label="Contraseña nueva"
            value={next}
            onChange={setNext}
            visible={visible}
            autoComplete="new-password"
            hint={PASSWORD_HINT}
          />
          <PasswordField
            id="repeat-password"
            label="Repetir la contraseña nueva"
            value={repeated}
            onChange={setRepeated}
            visible={visible}
            autoComplete="new-password"
          />
          <ShowPasswordsCheckbox checked={visible} onChange={setVisible} />

          <p className="text-sm text-muted">
            Se va a cerrar la sesión en los demás dispositivos. En este vas a seguir adentro.
          </p>

          {error && (
            <p role="alert" className="text-red-600 text-sm font-medium">
              {error}
            </p>
          )}
        </div>

        <div className="px-5 py-4 border-t border-black/10 bg-white shrink-0 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex-1 h-11 flex items-center justify-center text-sm font-semibold text-primary bg-transparent border border-primary rounded-lg hover:bg-primary/10 active:scale-95 transition-all disabled:opacity-40"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!current || !next || !repeated || saving}
            className="flex-1 h-11 flex items-center justify-center text-sm font-semibold text-primary-foreground bg-primary rounded-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-40"
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}
