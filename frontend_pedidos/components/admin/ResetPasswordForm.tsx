'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { PasswordField, ShowPasswordsCheckbox } from '@/components/admin/PasswordField';
import { resetPassword } from '@/lib/api/auth';
import { newPasswordError, PASSWORD_HINT } from '@/lib/utils/password';

const BUTTON_CLASS =
  'w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg transition-all flex items-center justify-center disabled:opacity-40';

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** Código del enlace. Es `null` hasta que la página carga en el navegador. */
function useLinkToken(): string | null {
  return useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => null,
  );
}

export function ResetPasswordForm() {
  const token = useLinkToken();
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || saving) return;
    const invalid = newPasswordError(password, repeated);
    setError(invalid);
    if (invalid) return;

    setSaving(true);
    try {
      await resetPassword({ token, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la contraseña');
    } finally {
      setSaving(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-col gap-6" role="status">
        <p className="text-foreground">
          Listo, ya podés entrar con la contraseña nueva. Cerramos las sesiones que estaban
          abiertas en otros dispositivos.
        </p>
        <Link href="/admin/login" className={BUTTON_CLASS}>
          Iniciar sesión
        </Link>
      </div>
    );
  }

  if (token === '') {
    return (
      <p className="text-foreground">
        El enlace está incompleto. Abrilo de nuevo desde el mensaje que recibiste, o pedí uno
        nuevo.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <PasswordField
        id="new-password"
        label="Contraseña nueva"
        value={password}
        onChange={setPassword}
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

      {error && (
        <p role="alert" className="text-red-600 text-sm font-medium">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!token || !password || !repeated || saving}
        className={BUTTON_CLASS}
      >
        {saving ? 'Guardando...' : 'Guardar contraseña'}
      </button>
    </form>
  );
}
