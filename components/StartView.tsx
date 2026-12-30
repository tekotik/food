'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  Smartphone,
} from 'lucide-react';
import PricePerKgCalculator from '@/components/PricePerKgCalculator';
import PriceTagScannerModal, {
  type ScannedPriceTagResult,
} from '@/components/PriceTagScannerModal';
import ReceiptSheetPage from '@/components/ReceiptSheetPage';
import { type ReceiptEntry } from '@/lib/receipt-image';
import {
  FAQ_ITEMS,
  PAYWALL_ENABLED,
  STORE_LIST,
  formatRub,
  type AppView,
} from '@/lib/baton-data';
import { RUSSIAN_SWIPE_DISHES, estimateDishCost } from '@/lib/russian-dishes';

interface StartViewProps {
  onNavigate: (view: AppView) => void;
}

const VALUE_FEATURES = [
  {
    num: '01',
    title: 'Меню на 7 дней без выдумок',
    text: 'Понятные ужины и обеды из обычных продуктов, которые точно есть в соседнем магазине.',
  },
  {
    num: '02',
    title: 'Умный список по отделам',
    text: 'Не бегаете кругами между рядами — сразу видите, что уже есть дома и сколько вы сэкономите.',
  },
  {
    num: '03',
    title: 'Под ваш бюджет и сеть',
    text: `Корзина подстраивается под выбранную сумму и ориентиры цен в ${STORE_LIST.length} бюджетных и крупных сетях.`,
  },
  {
    num: '04',
    title: 'Замены в одно касание',
    text: 'Нет фарша или не хочется рыбы — меняете позицию прямо в магазине, не ломая общий чек.',
  },
  {
    num: '05',
    title: 'Пошаговые рецепты с фото',
    text: 'Крупный шрифт, отметки шагов и порции, автоматически пересчитанные на вашу семью.',
  },
  {
    num: '06',
    title: 'Без выброшенных продуктов',
    text: 'Одна пачка закрывает 2–3 блюда, а остатки ужина спокойно уходят в контейнер на следующий день.',
  },
];

const EXAMPLE_BF =
  RUSSIAN_SWIPE_DISHES.breakfast.find((d) => d.id === 'ru-bf-buckwheat-onion') ||
  RUSSIAN_SWIPE_DISHES.breakfast[0];
const EXAMPLE_LN =
  RUSSIAN_SWIPE_DISHES.lunch.find((d) => d.id === 'ru-ln-lean-shchi') ||
  RUSSIAN_SWIPE_DISHES.lunch[0];
const EXAMPLE_DN =
  RUSSIAN_SWIPE_DISHES.dinner.find((d) => d.id === 'ru-dn-bean-ragout') ||
  RUSSIAN_SWIPE_DISHES.dinner[0];

const RECEIPT_STORAGE_KEY_V2 = 'baton_calc_receipt_v2';
const RECEIPT_STORAGE_KEY_V1 = 'baton_calc_receipt_v1';

export default function StartView({ onNavigate }: StartViewProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [pricePer100gRaw, setPricePer100gRaw] = useState('145');
  const [baseGramsRaw, setBaseGramsRaw] = useState('100');
  const [weightGramsRaw, setWeightGramsRaw] = useState('383');
  const [scannedProductName, setScannedProductName] = useState('');
  const [receiptNumber, setReceiptNumber] = useState(1);
  const [receiptEntries, setReceiptEntries] = useState<ReceiptEntry[]>([]);
  const [receiptHydrated, setReceiptHydrated] = useState(false);
  const priceInputRef = useRef<HTMLInputElement | null>(null);
  const bfCost = estimateDishCost(EXAMPLE_BF, 1, 'Верный');
  const lnCost = estimateDishCost(EXAMPLE_LN, 1, 'Верный');
  const dnCost = estimateDishCost(EXAMPLE_DN, 1, 'Верный');
  const dayExampleTotal = bfCost + lnCost + dnCost;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawV2 = localStorage.getItem(RECEIPT_STORAGE_KEY_V2);
        if (rawV2) {
          const parsed = JSON.parse(rawV2) as {
            number?: unknown;
            entries?: unknown;
          };
          if (typeof parsed.number === 'number' && Number.isInteger(parsed.number) && parsed.number >= 1) {
            setReceiptNumber(parsed.number);
          }
          if (Array.isArray(parsed.entries)) {
            setReceiptEntries(
              parsed.entries.filter(
                (item): item is ReceiptEntry =>
                  Boolean(item) &&
                  typeof item === 'object' &&
                  typeof (item as ReceiptEntry).id === 'string' &&
                  typeof (item as ReceiptEntry).grams === 'number' &&
                  Number.isFinite((item as ReceiptEntry).grams) &&
                  (item as ReceiptEntry).grams > 0 &&
                  typeof (item as ReceiptEntry).price === 'number' &&
                  Number.isFinite((item as ReceiptEntry).price) &&
                  (item as ReceiptEntry).price > 0
              )
            );
          }
        } else {
          const rawV1 = localStorage.getItem(RECEIPT_STORAGE_KEY_V1);
          if (rawV1) {
            const parsedV1 = JSON.parse(rawV1) as unknown;
            if (Array.isArray(parsedV1)) {
              setReceiptEntries(
                parsedV1.filter(
                  (item): item is ReceiptEntry =>
                    Boolean(item) &&
                    typeof item === 'object' &&
                    typeof (item as ReceiptEntry).id === 'string' &&
                    typeof (item as ReceiptEntry).grams === 'number' &&
                    Number.isFinite((item as ReceiptEntry).grams) &&
                    (item as ReceiptEntry).grams > 0 &&
                    typeof (item as ReceiptEntry).price === 'number' &&
                    Number.isFinite((item as ReceiptEntry).price) &&
                    (item as ReceiptEntry).price > 0
                )
              );
            }
          }
        }
      } catch {
        // ignore storage errors
      } finally {
        setReceiptHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!receiptHydrated) return;
    try {
      localStorage.setItem(
        RECEIPT_STORAGE_KEY_V2,
        JSON.stringify({ number: receiptNumber, entries: receiptEntries })
      );
    } catch {
      // ignore quota errors
    }
  }, [receiptHydrated, receiptNumber, receiptEntries]);

  const scrollToCalculator = () => {
    const el = document.getElementById('price-calculator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        priceInputRef.current?.focus({ preventScroll: true });
      }, 450);
    }
  };

  const handleAddReceiptEntry = (entryData: Omit<ReceiptEntry, 'id'>) => {
    const entry: ReceiptEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...entryData,
    };
    setReceiptEntries((prev) => [...prev, entry]);
  };

  const handleAddFromCalculator = (entryData: Omit<ReceiptEntry, 'id'>) => {
    handleAddReceiptEntry(entryData);
    setReceiptOpen(true);
  };

  const handleRemoveReceiptEntry = (id: string) => {
    setReceiptEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleStartNewReceipt = () => {
    setReceiptEntries([]);
    setReceiptNumber((prev) => prev + 1);
  };

  const handleApplyScanResult = (scan: ScannedPriceTagResult) => {
    const per100 = Math.round(((scan.priceRub / scan.weightGrams) * 100) * 100) / 100;
    setBaseGramsRaw('100');
    setPricePer100gRaw(String(per100).replace('.', ','));
    if (scan.packGramsRaw && scan.packGramsRaw.trim()) {
      setWeightGramsRaw(scan.packGramsRaw.trim());
    } else {
      setWeightGramsRaw(String(scan.weightGrams).replace('.', ','));
    }
    setScannedProductName(scan.productName);
    window.setTimeout(() => {
      const el = document.getElementById('price-calculator');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-16 space-y-12 sm:space-y-16">
      {/* ================================================= */}
      {/* HERO: Headline + Buttons + Static Calculator      */}
      {/* ================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left editorial pitch + huge primary CTA right after headline */}
        <div className="lg:col-span-6 space-y-6">
          <p className="text-[13px] font-medium text-[#5F5C55] tracking-normal">
            Без регистрации
            <span aria-hidden="true" className="mx-2 text-[#B8B2A5]">·</span>
            {PAYWALL_ENABLED ? 'Первый день открыт бесплатно' : 'Всё меню бесплатно'}
            <span aria-hidden="true" className="mx-2 text-[#B8B2A5]">·</span>
            Работает с телефона
          </p>

          <div className="space-y-5">
            <h1 className="font-display text-[36px] sm:text-[46px] lg:text-[52px] font-bold leading-[1.06] tracking-tight text-[#181816] text-balance">
              Что купить и приготовить на неделю, чтобы не переплатить
            </h1>

            {/* Huge app-launch button + clean Calculator scroll button */}
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('setup')}
                  className="w-full min-h-[64px] px-6 rounded-3xl bg-[#C44800] hover:bg-[#A63D00] text-white font-display text-[19px] sm:text-[20px] font-bold tracking-tight flex items-center justify-center gap-2.5 shadow-[0_14px_30px_rgba(196,72,0,0.3)] transition active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#181816]"
                >
                  <span>Собрать меню</span>
                  <ArrowRight className="w-5 h-5 shrink-0" strokeWidth={2.4} />
                </button>
                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  className="w-full min-h-[56px] sm:min-h-[64px] px-5 rounded-3xl bg-white hover:bg-[#EFECE5] border border-[#E4DFD4] text-[#181816] font-display text-[17px] sm:text-[18px] font-semibold tracking-tight flex items-center justify-center gap-2.5 transition active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D95400]"
                >
                  <Camera className="w-5 h-5 text-[#C44800] shrink-0" strokeWidth={2.2} />
                  <span>Сканировать цену</span>
                </button>
              </div>
              <div className="text-[13px] text-[#5F5C55] pl-1">
                Займёт меньше минуты · или сразу посчитайте вес ниже
              </div>
            </div>

            {/* Static Calculator placed immediately below the Hero buttons */}
            <div className="pt-1">
              <PricePerKgCalculator
                ref={priceInputRef}
                pricePer100gRaw={pricePer100gRaw}
                baseGramsRaw={baseGramsRaw}
                weightGramsRaw={weightGramsRaw}
                onBaseGramsChange={setBaseGramsRaw}
                onPricePer100gChange={(v) => {
                  setPricePer100gRaw(v);
                  setScannedProductName('');
                }}
                onWeightGramsChange={setWeightGramsRaw}
                onAddToReceipt={handleAddFromCalculator}
                scannedProductName={scannedProductName}
                receiptNumber={receiptNumber}
                receiptCount={receiptEntries.length}
                receiptTotal={receiptEntries.reduce((sum, item) => sum + item.price, 0)}
                onOpenReceipt={() => setReceiptOpen(true)}
              />
            </div>

            <p className="text-[16px] sm:text-[17px] leading-[1.58] text-[#5F5C55] max-w-[48ch]">
              Выберите магазин рядом с домом, число людей, график готовки и бюджет —
              ДжонБатон откроет пошаговое приложение с честным списком покупок по отделам
              и экономией, которую сразу видно в рублях.
            </p>
          </div>

          {/* Data-driven proof metrics & Verny 1-day example */}
          <div className="space-y-3 pt-4 border-t border-[#E4DFD4]">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="font-display text-[22px] sm:text-[24px] font-bold text-[#157A3B] tabular-nums">
                  ≈{formatRub(dayExampleTotal)}
                </div>
                <div className="text-[12px] sm:text-[13px] text-[#5F5C55] mt-0.5 leading-snug">
                  день на 1 человека в сети Верный
                </div>
              </div>
              <div>
                <div className="font-display text-[22px] sm:text-[24px] font-bold text-[#181816] tabular-nums">
                  25 минут
                </div>
                <div className="text-[12px] sm:text-[13px] text-[#5F5C55] mt-0.5 leading-snug">
                  среднее время готовки вечером
                </div>
              </div>
              <div>
                <div className="font-display text-[22px] sm:text-[24px] font-bold text-[#181816] tabular-nums">
                  {STORE_LIST.length} сетей
                </div>
                <div className="text-[12px] sm:text-[13px] text-[#5F5C55] mt-0.5 leading-snug">
                  от дискаунтеров до гипермаркетов
                </div>
              </div>
            </div>
            <p className="text-[12px] text-[#5F5C55] leading-snug">
              Пример дня на одного (Верный): рассыпчатая гречка ≈{formatRub(bfCost)}, постные щи ≈{formatRub(lnCost)}, тушёная фасоль ≈{formatRub(dnCost)} · по срезу нояб. 2026, цены зависят от магазина.
            </p>
          </div>
        </div>

        {/* Right visual anchor photo */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] lg:aspect-[5/4] rounded-[28px] overflow-hidden bg-[#EAE5DA] shadow-[0_12px_36px_rgba(24,24,22,0.08)]">
            <Image
              src="/images/hero-baton-table.jpg"
              alt="Домашний стол: свежий батон, котлеты с гречкой, овощи и стеклянные контейнеры с обедами"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#181816]/75 via-[#181816]/10 to-transparent"
            />
            <div className="absolute left-5 right-5 bottom-5 sm:left-6 sm:right-6 sm:bottom-6 text-white">
              <div className="text-[16px] sm:text-[18px] font-semibold leading-snug">
                Одна продуманная корзина — ужины на всю неделю и контейнеры с собой
              </div>
              <div className="text-[13px] text-white/80 mt-1">
                Без деликатесов и редких соусов · обычные продукты у дома
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================= */}
      {/* EDITORIAL CAPABILITIES: 01 - 06                   */}
      {/* ================================================= */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-[26px] sm:text-[32px] font-bold tracking-tight text-[#181816] text-balance">
            Что внутри готового плана
          </h2>
          <p className="text-[15px] sm:text-[16px] text-[#5F5C55] mt-1.5">
            Всё собрано так, чтобы вы потратили на сборы в магазин меньше минуты.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {VALUE_FEATURES.map((feat) => (
            <div
              key={feat.num}
              className="pt-4 border-t border-[#D8D2C5] flex flex-col gap-1.5"
            >
              <span className="font-display text-[13px] font-semibold text-[#B64600] tabular-nums">
                {feat.num}.
              </span>
              <h3 className="font-display text-[18px] font-semibold text-[#181816] leading-snug">
                {feat.title}
              </h3>
              <p className="text-[15px] text-[#5F5C55] leading-[1.55]">{feat.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================= */}
      {/* BEFORE / AFTER + LUNCHBOX FEATURE SPLIT           */}
      {/* ================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 border border-[#E4DFD4] flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#181816] leading-tight">
              Зачем вообще планировать неделю
            </h2>
            <p className="text-[15px] text-[#5F5C55] mt-2 leading-relaxed">
              Больше всего денег уходит не на крупные покупки, а на спонтанные походы в
              магазин вечером и продукты, которые пропадают в холодильнике.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#F6F4EF] p-4 space-y-2.5">
              <div className="text-[13px] font-semibold text-[#5F5C55]">
                Обычный поход наугад
              </div>
              <ul className="space-y-2 text-[14px] text-[#3F3D38]">
                <li>3–4 лишних захода за неделю</li>
                <li>Половина пачки портится</li>
                <li>Кафе или доставка в будни</li>
                <li>Вечный вопрос: что на ужин</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-[#E6F5EB] p-4 space-y-2.5">
              <div className="text-[13px] font-semibold text-[#157A3B]">
                С планом ДжонБатон
              </div>
              <ul className="space-y-2 text-[14px] text-[#114B26]">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 mt-0.5 shrink-0 text-[#157A3B]" />
                  <span>1 понятный закуп по отделам</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 mt-0.5 shrink-0 text-[#157A3B]" />
                  <span>Продукты уходят до конца</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 mt-0.5 shrink-0 text-[#157A3B]" />
                  <span>Готовый обед в контейнере</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 mt-0.5 shrink-0 text-[#157A3B]" />
                  <span>Честный чек в вашем бюджете</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#181816] text-white rounded-3xl overflow-hidden flex flex-col justify-between">
          <div className="relative w-full aspect-[16/10] sm:aspect-[16/9]">
            <Image
              src="/images/dish-lunchbox-prep.jpg"
              alt="Стеклянные контейнеры с домашними котлетами, крупой и свежим салатом на утро"
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 50vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </div>
          <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#FFB07C]">
                <Smartphone className="w-4 h-4" />
                <span>Открывается прямо в браузере</span>
              </div>
              <h3 className="font-display text-[22px] font-bold leading-tight">
                Ничего не нужно скачивать
              </h3>
              <p className="text-[14px] text-white/75 max-w-[40ch] leading-relaxed">
                Список сохраняется на вашем телефоне и спокойно открывается даже в
                магазине, где плохо ловит связь.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('setup')}
              className="min-h-[48px] px-5 rounded-2xl bg-white hover:bg-[#F6F4EF] text-[#181816] text-[14px] font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98] cursor-pointer"
            >
              Собрать меню
            </button>
          </div>
        </div>
      </section>

      {/* ================================================= */}
      {/* FAQ ACCORDION                                     */}
      {/* ================================================= */}
      <section className="max-w-3xl space-y-4">
        <h2 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#181816]">
          Частые вопросы
        </h2>
        <div className="divide-y divide-[#E4DFD4] border-y border-[#E4DFD4]">
          {FAQ_ITEMS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95400] rounded-lg"
                >
                  <span className="text-[16px] font-semibold text-[#181816] leading-snug">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#5F5C55] shrink-0 transition-transform duration-200 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="pb-4 pr-8 text-[15px] text-[#5F5C55] leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================= */}
      {/* QUIET FOOTER                                      */}
      {/* ================================================= */}
      <footer className="pt-6 border-t border-[#E4DFD4] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[#5F5C55]">
        <div>
          <span className="font-display font-bold text-[#181816]">Батон</span>
          <span className="mx-2 text-[#B8B2A5]">·</span>
          <span>Меню и умный список покупок на неделю</span>
        </div>
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="hover:text-[#181816] transition cursor-pointer"
          >
            Сканировать цену
          </button>
          <button
            type="button"
            onClick={() => onNavigate('setup')}
            className="hover:text-[#181816] transition cursor-pointer"
          >
            Собрать меню
          </button>
          <button
            type="button"
            onClick={() => onNavigate('list')}
            className="hover:text-[#181816] transition cursor-pointer"
          >
            Список
          </button>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="hover:text-[#181816] transition cursor-pointer"
          >
            Меню
          </button>
          {PAYWALL_ENABLED && (
            <button
              type="button"
              onClick={() => onNavigate('pay')}
              className="hover:text-[#181816] transition cursor-pointer"
            >
              Тарифы
            </button>
          )}
        </div>
      </footer>

      <PriceTagScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onApplyToCalculator={handleApplyScanResult}
        onOpenManual={scrollToCalculator}
      />

      <ReceiptSheetPage
        open={receiptOpen}
        receiptNumber={receiptNumber}
        entries={receiptEntries}
        onClose={() => setReceiptOpen(false)}
        onAddEntry={handleAddReceiptEntry}
        onRemoveEntry={handleRemoveReceiptEntry}
        onStartNewReceipt={handleStartNewReceipt}
      />
    </div>
  );
}
