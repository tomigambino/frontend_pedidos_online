import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-100 px-6 py-12 text-center">
      <Image
        src="/logo.webp"
        alt=""
        width={120}
        height={120}
        preload
        className="mb-6 object-contain"
      />
      <h1 className="text-4xl font-extrabold text-foreground">Pedilo</h1>
      <p className="mt-2 text-lg text-muted">Menú y pedidos online para locales de comida.</p>
      <p className="mt-8 max-w-sm text-base text-foreground">
        ¿Querés hacer un pedido? Entrá con el enlace o el código QR del local.
      </p>
      <Link
        href="/admin/login"
        className="mt-8 flex h-12 w-full max-w-xs items-center justify-center rounded-xl bg-primary px-6 font-bold text-primary-foreground transition-transform active:scale-[0.98]"
      >
        Acceso para dueños
      </Link>
    </main>
  );
}
