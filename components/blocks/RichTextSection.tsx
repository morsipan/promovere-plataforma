import React from 'react';
import Image from 'next/image';
import { FileText } from 'lucide-react';
import { resolveAppearance, AppearanceData } from '@/lib/appearance';

interface RichTextSectionProps {
  data?: {
    appearance?: AppearanceData;
    badge?: string;
    title?: string;
    content?: any;
    alignment?: 'left' | 'center';
  };
}

function renderLexicalInline(node: any, key: string): React.ReactNode {
  if (!node) return null;

  if (node.type === 'text') {
    let el: React.ReactNode = node.text ?? '';
    const format = typeof node.format === 'number' ? node.format : 0;
    if (format & 1) el = <strong key={`${key}-b`}>{el}</strong>;
    if (format & 2) el = <em key={`${key}-i`}>{el}</em>;
    if (format & 8) el = <u key={`${key}-u`}>{el}</u>;
    return <React.Fragment key={key}>{el}</React.Fragment>;
  }

  if (node.type === 'linebreak') {
    return <br key={key} />;
  }

  if (node.type === 'link' || node.type === 'autolink') {
    const url = node.fields?.url || node.url || '#';
    const isExternal = url.startsWith('http');
    return (
      <a
        key={key}
        href={url}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className="text-[#1b87c7] font-semibold hover:underline"
      >
        {(node.children || []).map((c: any, idx: number) =>
          renderLexicalInline(c, `${key}-lc-${idx}`)
        )}
      </a>
    );
  }

  if (Array.isArray(node.children)) {
    return (
      <React.Fragment key={key}>
        {node.children.map((c: any, idx: number) =>
          renderLexicalInline(c, `${key}-c-${idx}`)
        )}
      </React.Fragment>
    );
  }

  return null;
}

function renderLexicalBlock(
  node: any,
  idx: number,
  isDark: boolean
): React.ReactNode {
  if (!node) return null;
  const key = `lex-${idx}`;
  const children = Array.isArray(node.children)
    ? node.children.map((c: any, cIdx: number) =>
        renderLexicalInline(c, `${key}-in-${cIdx}`)
      )
    : null;

  if (node.type === 'heading') {
    const tag = node.tag || 'h2';
    if (tag === 'h2') {
      return (
        <h2
          key={key}
          className={`font-heading text-2xl sm:text-3xl font-black tracking-tight pt-6 first:pt-0 pb-2 border-b ${
            isDark
              ? 'text-white border-white/15'
              : 'text-[#4d4e4f] border-gray-200'
          }`}
        >
          {children}
        </h2>
      );
    }
    if (tag === 'h3') {
      return (
        <h3
          key={key}
          className={`font-heading text-lg sm:text-xl font-bold pt-4 ${
            isDark ? 'text-white' : 'text-[#4d4e4f]'
          }`}
        >
          {children}
        </h3>
      );
    }
    return (
      <h4
        key={key}
        className={`font-heading text-base sm:text-lg font-bold pt-3 ${
          isDark ? 'text-white' : 'text-[#4d4e4f]'
        }`}
      >
        {children}
      </h4>
    );
  }

  if (node.type === 'paragraph') {
    if (!children || children.length === 0) return null;
    return (
      <p key={key} className="font-sans text-sm sm:text-base leading-relaxed">
        {children}
      </p>
    );
  }

  if (node.type === 'list') {
    const isOrdered = node.listType === 'number' || node.tag === 'ol';
    const ListTag = isOrdered ? 'ol' : 'ul';
    return (
      <ListTag
        key={key}
        className={`font-sans text-sm sm:text-base leading-relaxed space-y-2 pl-6 ${
          isOrdered ? 'list-decimal' : 'list-disc'
        }`}
      >
        {(node.children || []).map((li: any, liIdx: number) => (
          <li key={`${key}-li-${liIdx}`}>
            {(li.children || []).map((c: any, cIdx: number) =>
              renderLexicalInline(c, `${key}-li-${liIdx}-${cIdx}`)
            )}
          </li>
        ))}
      </ListTag>
    );
  }

  if (node.type === 'quote') {
    return (
      <blockquote
        key={key}
        className={`rounded-2xl border-l-4 border-[#1b87c7] p-5 sm:p-6 text-xs sm:text-sm leading-relaxed font-sans ${
          isDark
            ? 'bg-white/10 text-white/90'
            : 'bg-[#f9f9f9] text-[#4d4e4f]/90'
        }`}
      >
        {children}
      </blockquote>
    );
  }

  if (node.type === 'horizontalrule') {
    return (
      <hr
        key={key}
        className={`my-6 ${isDark ? 'border-white/15' : 'border-gray-200'}`}
      />
    );
  }

  return null;
}

export default function RichTextSection({ data }: RichTextSectionProps) {
  const sectionAppearance = resolveAppearance(data?.appearance, {
    backgroundColor: 'blanco',
    theme: 'light',
  });

  const badge = data?.badge || 'Comunicado Institucional';
  const title =
    data?.title || 'Nuestra visión y compromiso con el trade turístico';
  const isCentered = data?.alignment === 'center';

  const lexicalChildren: any[] =
    data?.content &&
    typeof data.content === 'object' &&
    Array.isArray(data.content?.root?.children)
      ? data.content.root.children
      : [];

  return (
    <section className={`py-20 md:py-28 relative overflow-hidden ${sectionAppearance.bgClass}`}>
      {sectionAppearance.backgroundImageUrl ? (
        <div className="absolute inset-0 z-0">
          <Image
            src={sectionAppearance.backgroundImageUrl}
            alt="Fondo Contenido"
            fill
            className="object-cover object-center"
            sizes="100vw"
          />
          {sectionAppearance.hasOverlay ? (
            <div
              className={`absolute inset-0 ${sectionAppearance.overlayClass}`}
              style={sectionAppearance.overlayStyle}
            />
          ) : null}
        </div>
      ) : null}

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`rounded-3xl p-6 sm:p-12 border transition-all duration-300 ${
            sectionAppearance.cardClass
          } ${isCentered ? 'text-center' : 'text-left'}`}
        >
          {/* Badge */}
          {badge ? (
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider mb-6 ${
                sectionAppearance.badgeClass
              } ${isCentered ? 'mx-auto' : ''}`}
            >
              <FileText
                className={`w-3.5 h-3.5 ${
                  sectionAppearance.isDark ? 'text-white' : 'text-[#4d4e4f]'
                }`}
              />
              {badge}
            </div>
          ) : null}

          {/* Title */}
          {title ? (
            <h1
              className={`font-heading text-3xl sm:text-4xl font-black tracking-tight mb-8 leading-tight ${sectionAppearance.titleClass}`}
            >
              {title}
            </h1>
          ) : null}

          {/* Content */}
          <div className={`max-w-none space-y-4 leading-relaxed ${sectionAppearance.bodyClass}`}>
            {lexicalChildren.length > 0 ? (
              lexicalChildren.map((node, idx) =>
                renderLexicalBlock(node, idx, sectionAppearance.isDark)
              )
            ) : (
              <>
                <p className="font-sans text-sm sm:text-base leading-relaxed">
                  En <strong>Promovêre</strong> creemos que la promoción turística de excelencia se construye a través de relaciones genuinas, conocimiento profundo del producto y una presencia comercial constante junto a los tomadores de decisiones de la industria en Latinoamérica.
                </p>
                <p className="font-sans text-sm sm:text-base leading-relaxed">
                  Nuestro compromiso es brindar a cada destino y cadena hotelera representada una plataforma 360° que combina marketing estratégico, capacitación continua y una distribución ágil a través de operadores mayoristas y agencias de viajes.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
