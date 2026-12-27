'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface AccordionItemData {
  id: string;
  question: string;
  answer: string;
}

export function Accordion({
  items,
  className,
}: {
  items: readonly AccordionItemData[];
  className?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div
      className={cn(
        'divide-y divide-border rounded-[var(--radius-lg)] border border-border bg-surface',
        className,
      )}
    >
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-text-main hover:bg-surface-subtle/60 transition-colors cursor-pointer sm:text-base"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={cn(
                  'h-4.5 w-4.5 shrink-0 text-secondary transition-transform duration-[var(--duration-base)]',
                  isOpen && 'rotate-180 text-accent',
                )}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-5 text-sm text-text-muted leading-relaxed">{item.answer}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
