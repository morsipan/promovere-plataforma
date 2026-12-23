'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calendar,
  FolderOpen,
  Search,
  Tag,
  X,
} from 'lucide-react';

export interface PartnerCatalogCard {
  slug: string;
  name: string;
  category: string;
  description: string;
  initials: string;
  logoUrl: string;
  promosCount: number;
  eventsCount: number;
  resourcesCount: number;
  linkedRepSlug: string | null;
}

export interface OfficialRepCard {
  slug: string;
  title: string;
  brand: string;
  country: string;
  category: string;
  imageUrl: string;
}

interface PartnersCatalogClientProps {
  partners: PartnerCatalogCard[];
  reps: OfficialRepCard[];
  userRole: string;
}

export default function PartnersCatalogClient({
  partners,
  reps,
  userRole,
}: PartnersCatalogClientProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of partners) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [partners]);

  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [partners, search, selectedCategory]);

  const roleLabel =
    userRole === 'mayorista'
      ? 'Operador Mayorista'
      : userRole === 'minorista'
        ? 'Agencia Minorista'
        : 'Equipo Trade';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12 font-sans text-[#4d4e4f]">
      {/* Hero */}
      <section className="rounded-3xl bg-gradient-to-br from-[#4d4e4f] via-[#1b87c7] to-[#3cac59] text-white p-7 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" />
            <span>Partners y Campañas · {roleLabel}</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-white leading-tight">
            Landings dedicadas por Partner y Campaña
          </h1>
          <p className="text-sm sm:text-base text-white/90 leading-relaxed">
            Accedé a las promociones vigentes, incentivos, materiales comerciales, eventos y notas
            editoriales de cada marca partner en el entorno exclusivo de Comunidad Promovêre.
          </p>
        </div>
      </section>

      {/* Filtros */}
      <section className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar partner o campaña (ej. Grupo LOMAS, Vila Galé, Coris, Arajet)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#1b87c7] outline-none text-[#4d4e4f]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filtrar por categoría de partner"
              className="px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-[#f9f9f9] focus:bg-white focus:ring-2 focus:ring-[#3cac59] outline-none text-[#4d4e4f] font-medium cursor-pointer"
            >
              <option value="all">Todas las categorías ({partners.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {(search.trim() || selectedCategory !== 'all') ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                }}
                className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-[#4d4e4f] hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Limpiar</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Grilla de Partners y Campañas */}
        {filteredPartners.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center">
            <p className="text-sm font-semibold text-[#4d4e4f]">
              No se encontraron partners o campañas con ese filtro.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPartners.map((partner) => (
              <article
                key={partner.slug}
                className="group bg-white rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-20 h-14 rounded-2xl bg-[#f9f9f9] border border-gray-200/80 flex items-center justify-center p-2 overflow-hidden shrink-0">
                      {partner.logoUrl ? (
                        <img
                          src={partner.logoUrl}
                          alt={`Logo ${partner.name}`}
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <span className="font-heading text-lg font-extrabold text-[#1b87c7]">
                          {partner.initials}
                        </span>
                      )}
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#f9f9f9] border border-gray-200 text-[10px] font-bold uppercase tracking-wider text-[#4d4e4f]/80">
                      {partner.category}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-heading text-xl font-extrabold text-[#4d4e4f] leading-snug">
                      {partner.name}
                    </h2>
                    {partner.description ? (
                      <p className="mt-1.5 text-sm text-[#4d4e4f]/75 leading-relaxed line-clamp-3">
                        {partner.description}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold text-[#4d4e4f]/75">
                    {partner.promosCount > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3cac59]/10 text-[#235831]">
                        <Tag className="w-3 h-3" />
                        {partner.promosCount} promo{partner.promosCount === 1 ? '' : 's'}
                      </span>
                    ) : null}
                    {partner.eventsCount > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1b87c7]/10 text-[#0e6aa3]">
                        <Calendar className="w-3 h-3" />
                        {partner.eventsCount} evento{partner.eventsCount === 1 ? '' : 's'}
                      </span>
                    ) : null}
                    {partner.resourcesCount > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f9f9f9] border border-gray-200 text-[#4d4e4f]">
                        <FolderOpen className="w-3 h-3" />
                        {partner.resourcesCount} recurso{partner.resourcesCount === 1 ? '' : 's'}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="px-6 py-4 bg-[#f9f9f9] border-t border-gray-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/comunidad/dashboard/partners/${encodeURIComponent(partner.slug)}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b87c7] hover:bg-[#156d9f] text-white text-xs font-bold transition-colors no-underline"
                  >
                    <span>Ver landing</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {partner.linkedRepSlug ? (
                    <Link
                      href={`/reps/${encodeURIComponent(partner.linkedRepSlug)}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#4d4e4f]/75 hover:text-[#1b87c7] transition-colors no-underline"
                    >
                      <span>Ficha REP</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Representaciones Oficiales (accesos directos dentro del ecosistema) */}
      {reps.length > 0 ? (
        <section className="space-y-5 pt-4 border-t border-gray-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1b87c7]">
                Portafolio Oficial
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#4d4e4f]">
                Representaciones Oficiales (Vê REPS®)
              </h2>
            </div>
            <Link
              href="/comunidad/dashboard#representaciones"
              className="text-xs font-bold text-[#1b87c7] hover:underline no-underline"
            >
              Ver en el panel principal →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {reps.map((rep) => (
              <Link
                key={rep.slug}
                href={`/reps/${encodeURIComponent(rep.slug)}`}
                className="group bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all no-underline flex flex-col"
              >
                <div className="relative h-32 w-full bg-[#4d4e4f]/10 overflow-hidden">
                  {rep.imageUrl ? (
                    <img
                      src={rep.imageUrl}
                      alt={rep.brand || rep.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#4d4e4f] to-[#1b87c7]" />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1b87c7]">
                      {rep.country || rep.category}
                    </p>
                    <h3 className="font-heading text-base font-bold text-[#4d4e4f] leading-snug mt-0.5">
                      {rep.brand || rep.title}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#3cac59]">
                    <span>Abrir ficha completa</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
