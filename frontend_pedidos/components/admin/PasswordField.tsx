import { MAX_PASSWORD_LENGTH } from '@/lib/utils/password';

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  autoComplete: 'current-password' | 'new-password';
  hint?: string;
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  autoComplete,
  hint,
}: PasswordFieldProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-muted" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        maxLength={autoComplete === 'new-password' ? MAX_PASSWORD_LENGTH : undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        required
        className="w-full h-11 px-4 bg-white border border-black/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function ShowPasswordsCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-sm text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="w-5 h-5 accent-primary"
      />
      Mostrar contraseñas
    </label>
  );
}
