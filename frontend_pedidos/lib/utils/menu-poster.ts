import qrcode from 'qrcode-generator';

// A4 a 200 puntos por pulgada.
const WIDTH = 1654;
const HEIGHT = 2339;
const QR_SIZE = 1100;

/** Achica la letra hasta que el texto entre en el ancho. */
function drawCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  size: number,
  weight: number,
) {
  const maxWidth = WIDTH - 200;
  let fontSize = size;
  do {
    ctx.font = `${weight} ${fontSize}px Arial, sans-serif`;
    fontSize -= 4;
  } while (ctx.measureText(text).width > maxWidth && fontSize > 24);
  ctx.fillText(text, WIDTH / 2, y);
}

/** Dibuja el cartel A4 del mostrador: nombre del local, QR y enlace al menú. */
export function drawMenuPoster(canvas: HTMLCanvasElement, tenantName: string, menuUrl: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = '#171717';
  ctx.textAlign = 'center';
  drawCentered(ctx, tenantName, 330, 130, 800);
  drawCentered(ctx, 'Escaneá el código y hacé tu pedido', 460, 70, 400);

  const qr = qrcode(0, 'M');
  qr.addData(menuUrl);
  qr.make();
  const modules = qr.getModuleCount();
  // Lado entero: con bordes borrosos algunos celulares no lo leen.
  const cell = Math.floor(QR_SIZE / modules);
  const left = Math.round((WIDTH - cell * modules) / 2);
  const top = 640;
  ctx.fillStyle = '#000000';
  for (let row = 0; row < modules; row++) {
    for (let col = 0; col < modules; col++) {
      if (qr.isDark(row, col)) ctx.fillRect(left + col * cell, top + row * cell, cell, cell);
    }
  }

  ctx.fillStyle = '#171717';
  drawCentered(ctx, menuUrl.replace(/^https?:\/\//, ''), top + QR_SIZE + 160, 56, 600);
}
