'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChangePasswordModal } from '@/components/admin/ChangePasswordModal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Toast, useToast } from '@/components/admin/Toast';
import { logout, logoutAll } from '@/lib/api/auth';

export function AccountMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { toast, show } = useToast();

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  async function leave(request: () => Promise<void>) {
    setConfirmAll(false);
    try {
      await request();
      // Carga completa, para no dejar datos del local en memoria.
      window.location.assign('/admin/login');
    } catch {
      show('No se pudo cerrar la sesión', 'error');
    }
  }

  const itemClass =
    'w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-foreground text-left hover:bg-black/5 transition-colors';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Cuenta"
        className="flex items-center gap-2 p-2 -m-2 text-sm font-semibold tracking-wider text-foreground"
      >
        <span className="material-symbols-outlined text-2xl text-muted">account_circle</span>
        <span className="hidden lg:inline">{email}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-3 w-72 rounded-xl bg-white border border-black/10 shadow-lg overflow-hidden">
          <p className="px-4 py-3 text-xs text-muted border-b border-black/5 truncate">{email}</p>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setChangingPassword(true);
            }}
            className={itemClass}
          >
            <span className="material-symbols-outlined text-xl text-muted">key</span>
            Cambiar contraseña
          </button>
          <button type="button" onClick={() => leave(logout)} className={itemClass}>
            <span className="material-symbols-outlined text-xl text-muted">logout</span>
            Cerrar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setConfirmAll(true);
            }}
            className={itemClass}
          >
            <span className="material-symbols-outlined text-xl text-muted">devices</span>
            Cerrar sesión en todos los dispositivos
          </button>
        </div>
      )}

      {changingPassword &&
        createPortal(
          <ChangePasswordModal
            email={email}
            onClose={() => setChangingPassword(false)}
            onSaved={() => {
              setChangingPassword(false);
              show('Contraseña cambiada');
            }}
          />,
          document.body,
        )}
      {confirmAll &&
        createPortal(
          <ConfirmModal
            title="Cerrar sesión en todos los dispositivos"
            message="Vas a tener que volver a entrar en cada celular o computadora, también en este."
            confirmLabel="Cerrar sesión"
            onConfirm={() => leave(logoutAll)}
            onCancel={() => setConfirmAll(false)}
          />,
          document.body,
        )}
      {toast && createPortal(<Toast toast={toast} />, document.body)}
    </div>
  );
}
