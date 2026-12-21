interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  /** 'open' usa el verde de "abierto"; por defecto, el color primario. */
  tone?: 'primary' | 'open';
}

export function Switch({ checked, onChange, label, disabled, tone = 'primary' }: SwitchProps) {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        className="sr-only peer"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div
        className={`w-11 h-6 bg-gray-200 rounded-full peer ${
          tone === 'open' ? 'peer-checked:bg-status-open' : 'peer-checked:bg-primary'
        } peer-disabled:opacity-60 peer-focus-visible:ring-2 peer-focus-visible:ring-primary after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white`}
      />
    </label>
  );
}
