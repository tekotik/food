import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient } from '@/lib/gemini';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 18_000;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const BASE64_MARKER = ';base64,';

interface GeminiScanResult {
  found?: unknown;
  priceRub?: unknown;
  weightGrams?: unknown;
  productName?: unknown;
  note?: unknown;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function parseDataUrl(raw: string): { mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; data: string } | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('data:')) return null;
  const markerIndex = trimmed.indexOf(BASE64_MARKER);
  if (markerIndex === -1) return null;
  const mimeType = trimmed.slice(5, markerIndex).toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mimeType)) return null;
  const data = trimmed.slice(markerIndex + BASE64_MARKER.length).replace(/\s+/g, '');
  if (!data || !/^[A-Za-z0-9+/=]+$/.test(data)) return null;
  return {
    mimeType: mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
    data,
  };
}

function getDecodedByteLength(base64: string): number {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

function extractStatusCode(err: unknown): number | null {
  if (!err || typeof err !== 'object') return null;
  const record = err as Record<string, unknown>;
  if (typeof record.status === 'number') return record.status;
  if (typeof record.statusCode === 'number') return record.statusCode;
  if (typeof record.code === 'number') return record.code;
  return null;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Некорректный формат запроса. Попробуйте сделать снимок ещё раз.' },
      { status: 400 }
    );
  }

  if (!body || typeof body !== 'object' || typeof (body as Record<string, unknown>).image !== 'string') {
    return NextResponse.json(
      { error: 'Не передано фото ценника.' },
      { status: 400 }
    );
  }

  const parsedImage = parseDataUrl((body as Record<string, unknown>).image as string);
  if (!parsedImage) {
    return NextResponse.json(
      { error: 'Поддерживаются только изображения JPEG, PNG или WebP.' },
      { status: 400 }
    );
  }

  const byteLength = getDecodedByteLength(parsedImage.data);
  if (byteLength === 0) {
    return NextResponse.json(
      { error: 'Пустое изображение. Попробуйте снять ценник ещё раз.' },
      { status: 400 }
    );
  }
  if (byteLength > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: 'Фото слишком большое (максимум 5 МБ). Попробуйте снять ближе.' },
      { status: 413 }
    );
  }

  let ai;
  try {
    ai = getGeminiClient();
  } catch (err) {
    if (err instanceof Error && err.message === 'GEMINI_API_KEY_MISSING') {
      return NextResponse.json(
        {
          error:
            'На этом адресе приложения не подключён ключ GEMINI_API_KEY. Откройте рабочую версию превью в AI Studio или проверьте ключ в Settings > Secrets и переопубликуйте приложение.',
        },
        { status: 500 }
      );
    }
    console.error('getGeminiClient error:', err);
    return NextResponse.json(
      { error: 'Не удалось инициализировать сервис распознавания. Попробуйте позже.' },
      { status: 500 }
    );
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    const interactionPromise = ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      store: false,
      system_instruction:
        'Read Russian retail grocery price tags or labels. Extract payable priceRub (RUB) and weightGrams (g; kg*1000; 1 ml=1 g; 1 l=1000 g; price per 100 g => weightGrams=100; price per 1 kg => weightGrams=1000). Prefer the main large shelf price. If price or weight is unreadable, set found=false. Keep productName and note very short in Russian.',
      input: [
        {
          type: 'image',
          mime_type: parsedImage.mimeType,
          data: parsedImage.data,
        },
        {
          type: 'text',
          text: 'Считай цену (руб), вес (г) и название товара в JSON.',
        },
      ],
      generation_config: {
        thinking_level: 'minimal',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            found: { type: 'boolean' },
            priceRub: { type: 'number' },
            weightGrams: { type: 'number' },
            productName: { type: 'string' },
            note: { type: 'string' },
          },
          required: ['found'],
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error('UPSTREAM_TIMEOUT'));
      }, UPSTREAM_TIMEOUT_MS);
    });

    const interaction = await Promise.race([interactionPromise, timeoutPromise]);
    if (timeoutId) clearTimeout(timeoutId);

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'Не удалось получить ответ распознавания. Попробуйте переснять ценник.' },
        { status: 502 }
      );
    }

    let parsed: GeminiScanResult;
    try {
      parsed = JSON.parse(rawText) as GeminiScanResult;
    } catch {
      return NextResponse.json(
        { error: 'Ответ распознавания оказался некорректным. Попробуйте сделать снимок ещё раз.' },
        { status: 502 }
      );
    }

    const found = parsed.found === true;
    const priceRub = typeof parsed.priceRub === 'number' ? parsed.priceRub : NaN;
    const weightGrams = typeof parsed.weightGrams === 'number' ? parsed.weightGrams : NaN;
    const productName = cleanText(parsed.productName, 80);
    const note = cleanText(parsed.note, 140);

    if (
      !found ||
      !Number.isFinite(priceRub) ||
      !Number.isFinite(weightGrams) ||
      priceRub <= 0 ||
      priceRub >= 1_000_000 ||
      weightGrams <= 0 ||
      weightGrams > 100_000
    ) {
      return NextResponse.json({
        found: false,
        productName,
        note:
          note ||
          'Не получилось чётко считать цену и вес. Сфотографируйте ценник ближе при хорошем свете или введите данные вручную.',
      });
    }

    const roundedPrice = Math.round(priceRub * 100) / 100;
    const roundedWeight = Math.round(weightGrams * 10) / 10;
    const pricePerKgRub = Math.round((roundedPrice / roundedWeight) * 1000);

    return NextResponse.json({
      found: true,
      priceRub: roundedPrice,
      weightGrams: roundedWeight,
      pricePerKgRub,
      productName,
      note,
    });
  } catch (err) {
    if (timeoutId) clearTimeout(timeoutId);
    const status = extractStatusCode(err);
    const message = err instanceof Error ? err.message : '';
    if (message === 'UPSTREAM_TIMEOUT') {
      return NextResponse.json(
        { error: 'Распознавание заняло слишком много времени. Попробуйте переснять ближе или ввести цифры вручную.' },
        { status: 504 }
      );
    }
    const isAuthError =
      status === 401 ||
      status === 403 ||
      /API_KEY_INVALID|PERMISSION_DENIED|invalid api key/i.test(message);
    const isQuotaError =
      status === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(message);

    if (isAuthError) {
      return NextResponse.json(
        { error: 'Не удалось авторизоваться в сервисе распознавания. Проверьте ключ в Settings > Secrets.' },
        { status: 403 }
      );
    }
    if (isQuotaError) {
      return NextResponse.json(
        { error: 'Превышен лимит запросов. Попробуйте снова чуть позже или проверьте ключ в Settings > Secrets.' },
        { status: 429 }
      );
    }

    console.error('scan-price-tag error:', message);
    return NextResponse.json(
      { error: 'Не удалось распознать ценник. Попробуйте переснять или ввести вручную.' },
      { status: 502 }
    );
  }
}
