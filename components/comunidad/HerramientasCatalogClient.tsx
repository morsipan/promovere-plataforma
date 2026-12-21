'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  Filter,
  Globe,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';

export interface CatalogToolItem {
  id: string;
  title: string;
  badge: string;
  category: string;
  categoryLabel: string;
  description: string;
  ctaLabel: string;
  href: string;
  external?: boolean;
  specialTag?: string;
}

interface HerramientasCatalogClientProps {
  tools: CatalogToolItem[];
  initialCategory?: string;
  initialQuery?: string;
}

const BASE_CATEGORIES: Array<{ key: string; label: string }> = [
  { key: 'all', label: 'Todas' },
  { key: 'ia', label: 'IA y Generadores' },
  { key: 'esenciales', label: 'Esenciales / Externas' },
  { key: 'marketing', label: 'Marketing y Gestión' },
];

export default function HerramientasCatalogClient({
  tools,
  initialCategory = 'all',
  initialQuery = '',
}: HerramientasCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [query, setQuery] = useState<string>(initialQuery || '');

  // Categorías dinámicas: conserva las base y suma automáticamente cualquier nueva categoría futura
  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const base of BASE_CATEGORIES) {
      map.set(base.key, base.label);
    }
    for (const t of tools) {
      if (t.category && !map.has(t.category)) {
        map.set(t.category, t.categoryLabel || t.category);
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({
      key,
      label,
      count:
        key === 'all'
          ? tools.length
          : tools.filter((tool) => tool.category === key).length,
    }));
  }, [tools]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (selectedCategory !== 'all' && tool.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.badge.toLowerCase().includes(q) ||
        tool.categoryLabel.toLowerCase().includes(q) ||
        (tool.specialTag || '').toLowerCase().includes(q)
      );
    });
  }, [tools, selectedCategory, query]);

  const handleCategoryChange = (catKey: string) => {
    setSelectedCategory(catKey);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (catKey === 'all') {
        url.searchParams.delete('categoria');
      } else {
        url.searchParams.set('categoria', catKey);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const trackExternalClick = (tool: CatalogToolItem) => {
    if (!tool.external) return;
    try {
      void fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          eventType: 'click',
          path: '/comunidad/dashboard/herramientas',
          section: 'herramientas_catalogo',
          label: `tool:${tool.title}`,
          metadata: { url: tool.href, category: tool.category },
        }),
      });
    } catch {
      // No bloquear la navegación externa
    }
  };

  return (
    <div className="space-y-6 font-roboto">
      {/* Cabecera */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/comunidad/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7] hover:underline no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a mi panel</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f9f9f9] border border-slate-200 text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]">
            <Wrench className="w-3.5 h-3.5 text-[#1b87c7]" />
            <span>{filteredTools.length} de {tools.length} herramientas</span>
          </span>
        </div>

        <div>
          <h1 className="font-baloo text-3xl sm:text-4xl font-extrabold text-[#4d4e4f] tracking-tight leading-tight">
            Herramientas del Portal Trade
          </h1>
          <p className="text-sm sm:text-base text-[#4d4e4f]/75 mt-1 max-w-2xl leading-relaxed">
            Accedé a todas las utilidades inteligentes, enlaces esenciales y plataformas recomendadas en un solo lugar. Filtrá por categoría o buscá por palabra clave.
          </p>
        </div>

        {/* Buscador + Filtros escalables para futuras herramientas */}
        <div className="pt-2 flex flex-col gap-3">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre, categoría o utilidad (ej: itinerarios, vuelos, redes, Perfit)..."
              aria-label="Buscar herramienta"
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-slate-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] outline-none text-[#4d4e4f]"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#4d4e4f] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar herramientas por categoría">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#4d4e4f]/60 mr-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Categoría:</span>
            </span>
            {categories.map((cat) => {
              const active = selectedCategory === cat.key;
              if (cat.key !== 'all' && cat.count === 0) return null;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryChange(cat.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1b87c7] border-[#1b87c7] text-white shadow-2xs'
                      : 'bg-[#f9f9f9] border-slate-200 text-[#4d4e4f] hover:border-[#1b87c7] hover:text-[#1b87c7]'
                  }`}
                >
                  {cat.label} ({cat.count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grilla de herramientas */}
      {filteredTools.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <p className="font-baloo text-xl font-bold text-[#4d4e4f]">
            No encontramos herramientas con ese filtro
          </p>
          <p className="text-xs sm:text-sm text-[#4d4e4f]/70">
            Probá limpiar la búsqueda o seleccionar la categoría &ldquo;Todas&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              handleCategoryChange('all');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#156ea3] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Ver todas las herramientas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTools.map((tool) => {
            const isExternal = Boolean(tool.external || tool.href.startsWith('http'));
            const Icon = tool.category === 'esenciales' ? Globe : Sparkles;

            const cardContent = (
              <>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f9f9f9] border border-slate-200 text-[#4d4e4f] text-[11px] font-bold">
                      <Icon className="w-3 h-3 text-[#1b87c7]" />
                      <span>{tool.badge}</span>
                    </span>
                    {tool.specialTag ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#3cac59]/12 text-[#266f39] text-[10px] font-bold uppercase tracking-wider">
                        {tool.specialTag}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="font-baloo text-xl font-extrabold text-[#4d4e4f] group-hover:text-[#1b87c7] leading-snug transition-colors">
                    {tool.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[#4d4e4f]/75 leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#4d4e4f]/55">
                    {tool.categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b87c7]">
                    <span>{tool.ctaLabel}</span>
                    {isExternal ? (
                      <ExternalLink className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    )}
                  </span>
                </div>
              </>
            );

            return isExternal ? (
              <a
                key={tool.id}
                href={tool.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackExternalClick(tool)}
                className="group bg-white rounded-3xl border border-slate-200/90 hover:border-[#1b87c7]/50 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between no-underline"
              >
                {cardContent}
              </a>
            ) : (
              <Link
                key={tool.id}
                href={tool.href}
                className="group bg-white rounded-3xl border border-slate-200/90 hover:border-[#1b87c7]/50 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between no-underline"
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      )}

      {/* Nota preparada para futuras herramientas */}
      <div className="rounded-2xl bg-white border border-dashed border-slate-300 px-5 py-4 text-xs text-[#4d4e4f]/75 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>¿Buscás otra utilidad?</strong> Esta sección está preparada para sumar automáticamente nuevas herramientas comerciales y de IA desde el panel de administración.
        </span>
      </div>
    </div>
  );
}
