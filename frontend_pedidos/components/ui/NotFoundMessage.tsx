export function NotFoundMessage({
  icon,
  title,
  description,
  children,
}: {
  icon: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-gray-50 px-6 text-center">
      <span
        className="material-symbols-outlined text-6xl! text-[var(--color-muted)]"
        aria-hidden="true"
      >
        {icon}
      </span>
      <h1 className="mt-4 text-2xl font-bold text-[var(--color-foreground)]">{title}</h1>
      <p className="mt-2 max-w-sm text-base text-[var(--color-muted)]">{description}</p>
      {children}
    </main>
  );
}
