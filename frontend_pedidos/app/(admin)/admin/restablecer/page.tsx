import Image from 'next/image';
import { ResetPasswordForm } from '@/components/admin/ResetPasswordForm';

export default function RestablecerPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-100 px-4 py-12">
      <div className="w-full max-w-[440px] flex flex-col gap-8">
        <div className="text-center">
          <Image
            src="/logo.webp"
            alt="Logo de la plataforma"
            width={96}
            height={96}
            className="inline-block object-contain mb-4"
          />
          <h1 className="text-3xl font-extrabold text-foreground">Elegí una contraseña nueva</h1>
        </div>
        <div className="bg-white p-6 md:p-10 rounded-xl shadow-md border border-black/5">
          <ResetPasswordForm />
        </div>
      </div>
    </main>
  );
}
