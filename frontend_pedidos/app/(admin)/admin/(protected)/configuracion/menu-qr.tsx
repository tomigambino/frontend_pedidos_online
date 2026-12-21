'use client';

import { useEffect, useRef } from 'react';
import { drawMenuPoster } from '@/lib/utils/menu-poster';
import { buildImagePdf } from '@/lib/utils/pdf';

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Cartel con el QR del menú: vista previa y descarga para imprimir. */
export function MenuQr({
  tenantName,
  tenantSlug,
  menuUrl,
  onError,
}: {
  tenantName: string;
  tenantSlug: string;
  menuUrl: string;
  onError: (message: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) drawMenuPoster(canvasRef.current, tenantName, menuUrl);
  }, [tenantName, menuUrl]);

  function handleDownload(format: 'png' | 'pdf') {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const filename = `menu-${tenantSlug}.${format}`;
    canvas.toBlob(
      async (image) => {
        if (!image) {
          onError('No se pudo generar el archivo');
          return;
        }
        if (format === 'png') {
          download(image, filename);
          return;
        }
        const jpeg = new Uint8Array(await image.arrayBuffer());
        const pdf = buildImagePdf(jpeg, canvas.width, canvas.height);
        download(new Blob([pdf as BlobPart], { type: 'application/pdf' }), filename);
      },
      format === 'png' ? 'image/png' : 'image/jpeg',
      0.95,
    );
  }

  return (
    <div className="mt-6 pt-6 border-t border-black/10 flex flex-col sm:flex-row items-center sm:items-start gap-6">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Cartel con el código QR del menú de ${tenantName}`}
        className="w-48 h-auto shrink-0 border border-black/10 rounded-lg shadow-sm"
      />
      <div className="space-y-4 text-center sm:text-left">
        <div>
          <h3 className="font-bold text-foreground">Código QR para el mostrador</h3>
          <p className="text-sm text-muted">
            Imprimilo en una hoja A4. Al escanearlo, tus clientes entran directo al menú.
          </p>
        </div>
        <div className="flex flex-wrap justify-center sm:justify-start gap-3">
          {(['pdf', 'png'] as const).map((format) => (
            <button
              key={format}
              type="button"
              onClick={() => handleDownload(format)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border border-primary text-primary font-semibold transition-all hover:bg-primary/10 active:scale-95"
            >
              <span className="material-symbols-outlined text-lg">download</span>
              {format === 'pdf' ? 'Descargar PDF' : 'Descargar imagen'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
