'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, X } from 'lucide-react';
import {
  formatRub,
  formatScaledItemUnit,
  getBasketPeopleMultiplier,
  type DishSwapOption,
  type PeopleOption,
  type ShoppingItem,
  type StoreName,
} from '@/lib/baton-data';

interface SheetShellProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

function SheetShell({ open, title, subtitle, onClose, children }: SheetShellProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 bg-[#181816]/45 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: 48, opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[88vh] overflow-y-auto safe-bottom"
          >
            {/* Mobile grab affordance */}
            <div className="sm:hidden w-10 h-1.5 bg-[#D8D3C8] rounded-full mx-auto -mt-1 mb-4" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <h3 className="font-display text-[20px] font-bold text-[#181816] leading-snug">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-[13px] text-[#5F5C55] mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно"
                className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 rounded-xl flex items-center justify-center text-[#5F5C55] hover:bg-[#F6F4EF] hover:text-[#181816] transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface ProductSwapSheetProps {
  item: ShoppingItem | null;
  storeMult: number;
  people: PeopleOption | number;
  onClose: () => void;
  onApply: (itemId: string, swapIndex: number) => void;
}

export function ProductSwapSheet({
  item,
  storeMult,
  people,
  onClose,
  onApply,
}: ProductSwapSheetProps) {
  const packsFactor =
    item && typeof item.packsCount === 'number' && item.packsCount >= 1
      ? item.packsCount
      : getBasketPeopleMultiplier(people);
  return (
    <SheetShell
      open={Boolean(item)}
      title={item ? `Заменить: ${item.name}` : 'Замена продукта'}
      subtitle="Варианты ниже сохраняют вкус блюд и не раздувают чек"
      onClose={onClose}
    >
      {item && (
        <div className="space-y-2.5">
          {item.swaps.map((sw, idx) => (
            <button
              key={`${sw.name}-${idx}`}
              type="button"
              onClick={() => onApply(item.id, idx)}
              className="w-full min-h-[68px] p-4 rounded-2xl bg-[#F6F4EF] hover:bg-[#FFF0E5] border border-[#E4DFD4] hover:border-[#D95400] text-left flex items-center justify-between gap-3 transition active:scale-[0.99] cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[16px] font-semibold text-[#181816] leading-snug">
                  {sw.name}
                </div>
                <div className="text-[13px] text-[#5F5C55] mt-0.5">
                  {formatScaledItemUnit(sw.unit, people, item)}
                  {sw.note ? ` · ${sw.note}` : ''}
                </div>
              </div>
              <div className="text-[15px] font-bold text-[#B64600] tabular-nums whitespace-nowrap shrink-0">
                ~{formatRub(Math.max(15, Math.round(sw.price * storeMult * packsFactor)))}
              </div>
            </button>
          ))}
        </div>
      )}
    </SheetShell>
  );
}

interface DishSwapSheetProps {
  open: boolean;
  dayTitle: string;
  currentDish: string;
  swaps: DishSwapOption[];
  onClose: () => void;
  onApply: (swapId: string) => void;
}

export function DishSwapSheet({
  open,
  dayTitle,
  currentDish,
  swaps,
  onClose,
  onApply,
}: DishSwapSheetProps) {
  return (
    <SheetShell
      open={open}
      title={`Заменить блюдо · ${dayTitle}`}
      subtitle={`Сейчас: ${currentDish}`}
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {swaps.map((sw) => (
          <button
            key={sw.id}
            type="button"
            onClick={() => onApply(sw.id)}
            className="w-full p-4 rounded-2xl bg-[#F6F4EF] hover:bg-[#FFF0E5] border border-[#E4DFD4] hover:border-[#D95400] text-left transition active:scale-[0.99] cursor-pointer"
          >
            <div className="text-[16px] font-semibold text-[#181816] leading-snug">
              {sw.dish}
            </div>
            <div className="text-[13px] text-[#5F5C55] mt-1">
              {sw.time} · {sw.portions} · {sw.note}
            </div>
          </button>
        ))}
      </div>
    </SheetShell>
  );
}

interface BudgetSheetProps {
  open: boolean;
  value: number;
  min: number;
  onClose: () => void;
  onSave: (nextBudget: number) => void;
}

function BudgetSheetForm({
  value,
  onClose,
  onSave,
}: {
  value: number;
  onClose: () => void;
  onSave: (nextBudget: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState('');

  const numeric = parseInt(draft.replace(/\D/g, ''), 10) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numeric < 1000 || numeric > 50000) {
      setError('Укажите сумму от 1 000 до 50 000 ₽');
      return;
    }
    onSave(numeric);
    onClose();
  };

  const adjust = (delta: number) => {
    const next = Math.min(50000, Math.max(1000, numeric + delta));
    setDraft(String(next));
    setError('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => adjust(-500)}
          aria-label="Уменьшить на 500 рублей"
          className="min-w-[52px] min-h-[52px] rounded-2xl bg-[#F6F4EF] hover:bg-[#EFECE5] border border-[#E4DFD4] flex items-center justify-center text-[#181816] active:scale-[0.97] transition cursor-pointer"
        >
          <Minus className="w-5 h-5" />
        </button>
        <div className="relative flex-1">
          <input
            type="text"
            inputMode="numeric"
            value={draft}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 5);
              setDraft(digits);
              setError('');
            }}
            aria-label="Бюджет на неделю в рублях"
            className="w-full min-h-[52px] px-4 pr-10 rounded-2xl bg-white border-2 border-[#E4DFD4] focus:border-[#D95400] focus:outline-none text-center font-display text-[24px] font-bold text-[#181816] tabular-nums"
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[18px] font-semibold text-[#5F5C55]">
            ₽
          </span>
        </div>
        <button
          type="button"
          onClick={() => adjust(500)}
          aria-label="Увеличить на 500 рублей"
          className="min-w-[52px] min-h-[52px] rounded-2xl bg-[#F6F4EF] hover:bg-[#EFECE5] border border-[#E4DFD4] flex items-center justify-center text-[#181816] active:scale-[0.97] transition cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {error && (
        <p className="text-[13px] font-medium text-[#B64600] text-center">{error}</p>
      )}

      <button
        type="submit"
        className="w-full min-h-[52px] rounded-2xl bg-[#C44800] hover:bg-[#A63D00] text-white text-[16px] font-semibold active:scale-[0.99] transition cursor-pointer"
      >
        Применить бюджет
      </button>
    </form>
  );
}

export function BudgetSheet({ open, value, min, onClose, onSave }: BudgetSheetProps) {
  return (
    <SheetShell
      open={open}
      title="Свой бюджет на неделю"
      subtitle={`Рекомендуем от ${formatRub(min)} для выбранного числа людей`}
      onClose={onClose}
    >
      {open && <BudgetSheetForm key={value} value={value} onClose={onClose} onSave={onSave} />}
    </SheetShell>
  );
}

interface PriceFeedbackSheetProps {
  open: boolean;
  store: StoreName;
  onClose: () => void;
  onSubmit: (note: string) => void;
}

export function PriceFeedbackSheet({
  open,
  store,
  onClose,
  onSubmit,
}: PriceFeedbackSheetProps) {
  const [selected, setSelected] = useState('Цена выше примерно на 10–15%');
  const options = [
    'Цена выше примерно на 10–15%',
    'Не было нужной фасовки',
    'В магазине сейчас акции — вышло дешевле',
    'Хочу указать другой магазин',
  ];

  return (
    <SheetShell
      open={open}
      title={`Уточнить цены · ${store}`}
      subtitle="Ваши отметки помогают точнее оценивать корзину"
      onClose={onClose}
    >
      <div className="space-y-2 mb-5">
        {options.map((opt) => {
          const active = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setSelected(opt)}
              className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-left text-[15px] font-medium transition cursor-pointer ${
                active
                  ? 'border-[#D95400] bg-[#FFF0E5] text-[#181816]'
                  : 'border-[#E4DFD4] bg-[#F6F4EF] text-[#5F5C55] hover:text-[#181816]'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => {
          onSubmit(selected);
          onClose();
        }}
        className="w-full min-h-[52px] rounded-2xl bg-[#181816] hover:bg-[#2A2A27] text-white text-[16px] font-semibold transition active:scale-[0.99] cursor-pointer"
      >
        Отправить заметку
      </button>
    </SheetShell>
  );
}
