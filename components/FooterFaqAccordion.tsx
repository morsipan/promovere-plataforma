'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FooterFaqItem {
  id?: string | null;
  question: string;
  answer: string;
}

interface FooterFaqAccordionProps {
  items: FooterFaqItem[];
  isDarkSurface?: boolean;
}

/**
 * Acordeón semántico de un solo nivel (1×4 vertical) para las Preguntas Frecuentes globales.
 * Accesible por teclado, optimizado para AEO y con contraste automático sobre fondos claros y oscuros.
 */
export default function FooterFaqAccordion({
  items,
  isDarkSurface = false,
}: FooterFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `footer-faq-panel-${idx}`;
        const buttonId = `footer-faq-trigger-${idx}`;

        return (
          <div
            key={item.id || `footer-faq-${idx}`}
            className={
              isDarkSurface
                ? 'rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md hover:border-white/40 transition-colors overflow-hidden'
                : 'rounded-2xl border border-gray-200/90 bg-white hover:border-[#1b87c7]/50 shadow-xs transition-colors overflow-hidden'
            }
          >
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full text-left cursor-pointer px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4"
              >
                <span
                  className={`font-heading text-base sm:text-lg font-bold leading-snug ${
                    isDarkSurface ? 'text-white' : 'text-[#4d4e4f]'
                  }`}
                >
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                    isDarkSurface ? 'text-white' : 'text-[#4d4e4f]'
                  } ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </h3>

            {isOpen ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`px-5 sm:px-6 pb-5 pt-3 border-t ${
                  isDarkSurface ? 'border-white/15' : 'border-gray-100'
                }`}
              >
                <p
                  className={`text-sm sm:text-[15px] leading-relaxed font-sans ${
                    isDarkSurface ? 'text-white/90' : 'text-[#4d4e4f]/80'
                  }`}
                >
                  {item.answer}
                </p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
