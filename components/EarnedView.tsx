'use client';

import {
  ArrowLeft,
  CheckCircle2,
  Package,
  PiggyBank,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import {
  STORE_NOTES,
  formatPlusRub,
  formatRub,
  type AppView,
  type EarnedHistoryEntry,
  type StoreName,
} from '@/lib/baton-data';

interface EarnedViewProps {
  earnedBalance: number;
  earnedHistory: EarnedHistoryEntry[];
  savingsNow: number;
  isDeposited: boolean;
  cityMedianDiff: number;
  store: StoreName;
  onDepositSavings: () => void;
  onNavigate: (view: AppView) => void;
}

function formatHistoryDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
  }).format(parsed);
}

const SAVING_IDEAS = [
  {
    icon: ShieldCheck,
    text: 'На финансовую подушку — начать с маленькой суммы, даже 100–200 ₽ в неделю уже запас',
  },
  {
    icon: Package,
    text: 'На продукты впрок по акции — крупы и консервы дешевле, когда покупаете заранее',
  },
  {
    icon: Receipt,
    text: 'На обязательные платежи — чтобы к сроку не пришлось занимать',
  },
];

export default function EarnedView({
  earnedBalance,
  earnedHistory,
  savingsNow,
  isDeposited,
  cityMedianDiff,
  store,
  onDepositSavings,
  onNavigate,
}: EarnedViewProps) {
  const canDeposit = savingsNow > 0;
  const listGotExpensive = savingsNow < 0;

  const cityDiffText =
    cityMedianDiff > 0
      ? formatPlusRub(cityMedianDiff)
      : cityMedianDiff < 0
        ? `дороже на ${formatRub(Math.abs(cityMedianDiff))}`
        : '0 ₽';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-16 space-y-5">
      {/* Main hero card */}
      <section className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E4DFD4] space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <h1 className="font-display text-[22px] sm:text-[28px] font-bold tracking-tight text-[#181816] leading-tight">
              {listGotExpensive
                ? `Сейчас экономия 0 ₽: список подорожал. В копилке ${formatRub(earnedBalance)}`
                : 'Заработано с ДжонБатоном'}
            </h1>
            <div className="text-[13px] text-[#5F5C55] tabular-nums">
              К обычной цене по городу:{' '}
              <span
                className={`font-semibold ${
                  cityMedianDiff > 0
                    ? 'text-[#157A3B]'
                    : cityMedianDiff < 0
                      ? 'text-[#B64600]'
                      : 'text-[#181816]'
                }`}
              >
                {cityDiffText}
              </span>{' '}
              ({store} · {STORE_NOTES[store]})
            </div>
          </div>
          <span
            aria-hidden="true"
            className="w-12 h-12 rounded-2xl bg-[#E6F5EB] text-[#157A3B] flex items-center justify-center shrink-0"
          >
            <PiggyBank className="w-6 h-6" strokeWidth={2.2} />
          </span>
        </div>

        {/* Big balance figure */}
        <div className="rounded-2xl bg-[#F2FBF5] border border-[#BCE3C8] px-5 py-4 flex flex-wrap items-baseline justify-between gap-3">
          <span className="font-display text-[30px] sm:text-[36px] font-extrabold tracking-tight text-[#115C2C] leading-none tabular-nums">
            В копилке: {formatRub(earnedBalance)}
          </span>
          {canDeposit && (
            <span className="text-[14px] font-bold text-[#157A3B] tabular-nums">
              Новая экономия: {formatPlusRub(savingsNow)}
            </span>
          )}
        </div>

        {/* Honest explanation text */}
        <div className="space-y-2.5 text-[15px] sm:text-[16px] leading-[1.55] text-[#2F2E2A]">
          {canDeposit ? (
            <p>
              Вы сэкономили <strong className="text-[#181816]">{formatRub(savingsNow)}</strong> на
              этом списке — отметили продукты дома, выбрали выгодную замену или магазин дешевле.
              Их можно отложить на финансовую подушку: на лекарства, подарки или непредвиденную
              покупку.
            </p>
          ) : listGotExpensive ? (
            <p>
              <strong className="text-[#181816]">
                Уже отложено в копилку: {formatRub(earnedBalance)}.
              </strong>{' '}
              Эта сумма не уменьшается, даже если список пересчитали в более дорогом магазине.
            </p>
          ) : isDeposited && earnedBalance > 0 ? (
            <p>
              <strong className="text-[#181816]">
                Уже отложено в копилку: {formatRub(earnedBalance)}.
              </strong>{' '}
              Новые действия добавят сумму, когда появится.
            </p>
          ) : (
            <p>
              Отмечайте продукты Есть дома, выбирайте замены дешевле или сравнивайте магазины —
              появившаяся экономия отразится здесь.
            </p>
          )}
          <p className="text-[14px] text-[#5F5C55]">
            Приложение не переводит деньги и не открывает счета — это ваш личный учёт в телефоне.
            Откладывайте любую сумму и когда хотите.
          </p>
        </div>

        {/* Primary CTA */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            disabled={!canDeposit}
            aria-disabled={!canDeposit}
            onClick={onDepositSavings}
            className={`w-full min-h-[54px] px-5 rounded-2xl text-[16px] font-bold inline-flex items-center justify-center gap-2 transition active:scale-[0.99] ${
              canDeposit
                ? 'bg-[#157A3B] hover:bg-[#116430] text-white shadow-sm cursor-pointer'
                : 'bg-[#EAE5DA] text-[#6E6A61] cursor-not-allowed'
            }`}
          >
            {canDeposit ? (
              <>
                <PiggyBank className="w-5 h-5 shrink-0" />
                <span>Зафиксировать экономию: {formatPlusRub(savingsNow)}</span>
              </>
            ) : isDeposited && earnedBalance > 0 && !listGotExpensive ? (
              <>
                <CheckCircle2 className="w-5 h-5 shrink-0 text-[#157A3B]" />
                <span>Отложено ✓</span>
              </>
            ) : (
              <span>Сейчас к отложению: 0 ₽</span>
            )}
          </button>

          {!canDeposit && !listGotExpensive && !isDeposited && (
            <p className="text-[13px] text-center text-[#5F5C55]">
              Начните с замен дешевле или отметки Есть дома в списке покупок.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('list')}
          className="min-h-[44px] px-4 rounded-xl border border-[#E4DFD4] hover:border-[#CFC8B8] bg-white text-[#181816] text-[14px] font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Вернуться к списку покупок</span>
        </button>
      </section>

      {/* Where to save — 3 simple ideas */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4DFD4] space-y-4">
        <h2 className="font-display text-[19px] sm:text-[21px] font-bold text-[#181816]">
          Куда отложить — простые варианты
        </h2>
        <div className="space-y-3">
          {SAVING_IDEAS.map((idea) => {
            const Icon = idea.icon;
            return (
              <div
                key={idea.text}
                className="flex items-start gap-3.5 rounded-2xl bg-[#F6F4EF] p-3.5"
              >
                <span className="w-10 h-10 rounded-xl bg-[#E6F5EB] text-[#157A3B] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <p className="text-[14px] sm:text-[15px] leading-snug text-[#181816] pt-0.5">
                  {idea.text}
                </p>
              </div>
            );
          })}
        </div>
        <p className="text-[12px] text-[#5F5C55]">
          Это не финансовый совет, а простые идеи. Как копить — решаете вы.
        </p>
      </section>

      {/* History list */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E4DFD4] space-y-3">
        <h2 className="font-display text-[19px] sm:text-[21px] font-bold text-[#181816]">
          История отложений
        </h2>
        {earnedHistory.length === 0 ? (
          <p className="text-[14px] text-[#5F5C55] py-2">
            Пока пусто. Сэкономьте на списке покупок — сумма появится здесь.
          </p>
        ) : (
          <ul className="divide-y divide-[#EFECE5]">
            {earnedHistory.map((entry) => (
              <li
                key={entry.id}
                className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[#181816] truncate">
                    {entry.reason}
                  </div>
                  <div className="text-[12px] text-[#5F5C55]">
                    {formatHistoryDate(entry.date)}
                  </div>
                </div>
                <span className="text-[16px] font-bold text-[#157A3B] tabular-nums whitespace-nowrap shrink-0">
                  {formatPlusRub(entry.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
