export interface ReceiptEntry {
  id: string;
  grams: number;
  price: number;
  pricePerKg: number;
  name?: string;
}

function formatNum(val: number): string {
  return Number.isInteger(val)
    ? val.toLocaleString('ru-RU')
    : val.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
}

function formatRubPlain(val: number): string {
  return `${Math.round(val).toLocaleString('ru-RU')} ₽`;
}

function formatDateRu(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year}  ${hours}:${minutes}`;
}

function drawDashedLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  color = '#D5CFC2'
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

export function renderReceiptToPngBlob(
  entries: ReceiptEntry[],
  receiptNumber = 1
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const scale = 2;
    const width = 760;
    const padX = 56;
    const contentW = width - padX * 2;
    const headerH = 190;
    const footerH = 180;

    const rowHeights = entries.map((e) => (e.name?.trim() ? 86 : 58));
    const rowsH = rowHeights.reduce((sum, h) => sum + h, 0);
    const height = headerH + rowsH + footerH + 30;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('CANVAS_UNAVAILABLE'));
      return;
    }
    ctx.scale(scale, scale);

    // Outer background
    ctx.fillStyle = '#F2EFE8';
    ctx.fillRect(0, 0, width, height);

    // Inner receipt paper card
    const cardX = 24;
    const cardY = 24;
    const cardW = width - 48;
    const cardH = height - 48;
    ctx.fillStyle = '#FDFCF8';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 24);
    ctx.fill();
    ctx.strokeStyle = '#E4DFD4';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Header
    ctx.fillStyle = '#181816';
    ctx.textAlign = 'center';
    ctx.font = '700 34px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(`ЧЕК № ${receiptNumber}`, width / 2, 86);

    ctx.fillStyle = '#5F5C55';
    ctx.font = '500 18px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(`Батон  ·  ${formatDateRu(new Date())}`, width / 2, 120);

    drawDashedLine(ctx, padX, width - padX, 148);

    // Column labels
    ctx.fillStyle = '#807C72';
    ctx.font = '600 16px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('№  ВЕС', padX, 180);
    ctx.textAlign = 'right';
    ctx.fillText('ЦЕНА', width - padX, 180);

    // Numbered rows: 1. 383 г   555 ₽
    let y = headerH + 22;
    let totalGrams = 0;
    let totalPrice = 0;

    entries.forEach((entry, idx) => {
      totalGrams += entry.grams;
      totalPrice += entry.price;

      const labelNum = `${idx + 1}.`;
      const weightText = `${formatNum(entry.grams)} г`;
      const priceText = formatRubPlain(entry.price);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#807C72';
      ctx.font = '600 24px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(labelNum, padX, y + 20);

      ctx.fillStyle = '#181816';
      ctx.font = '700 26px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(weightText, padX + 44, y + 20);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#181816';
      ctx.font = '700 26px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillText(priceText, width - padX, y + 20);

      if (entry.name?.trim()) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#6B675E';
        ctx.font = '400 18px system-ui, -apple-system, "Segoe UI", sans-serif';
        const maxChars = Math.floor(contentW / 10);
        const nameText = entry.name.trim().slice(0, maxChars);
        ctx.fillText(nameText, padX + 44, y + 48);
      }

      const rowH = rowHeights[idx];
      if (idx < entries.length - 1) {
        ctx.strokeStyle = '#EFECE5';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padX, y + rowH - 18);
        ctx.lineTo(width - padX, y + rowH - 18);
        ctx.stroke();
      }
      y += rowH;
    });

    // Footer divider
    drawDashedLine(ctx, padX, width - padX, y + 4);

    // Total weight summary
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5F5C55';
    ctx.font = '500 20px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(`Позиций: ${entries.length}  ·  ${formatNum(totalGrams)} г`, padX, y + 44);

    // Grand total
    ctx.textAlign = 'left';
    ctx.fillStyle = '#181816';
    ctx.font = '700 28px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText('ИТОГО', padX, y + 92);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#C44800';
    ctx.font = '800 38px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(formatRubPlain(totalPrice), width - padX, y + 94);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#8F8B81';
    ctx.font = '500 15px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillText('Сохранено из калькулятора Батон', width / 2, y + 132);

    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('BLOB_FAILED'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

export async function saveReceiptImage(
  entries: ReceiptEntry[],
  receiptNumber = 1
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await renderReceiptToPngBlob(entries, receiptNumber);
  const now = new Date();
  const datePart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const filename = `chek-${receiptNumber}-${datePart}.png`;
  const file = new File([blob], filename, { type: 'image/png' });

  // Prefer native Share Sheet on mobile so user can tap "Save Image" straight to Photos/Gallery
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: `Чек № ${receiptNumber}`,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to direct download
    }
  }

  // Direct PNG download fallback (desktop and browsers without file share)
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}
