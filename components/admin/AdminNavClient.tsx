'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { getTranslation } from '@payloadcms/translations';
import {
  Hamburger,
  Link,
  NavGroup,
  useConfig,
  useNav,
  useTranslation,
} from '@payloadcms/ui';
import { EntityType } from '@payloadcms/ui/shared';
import { formatAdminURL } from 'payload/shared';
import { AdminSidebarUser } from './AdminSidebarUser';

export interface NavEntityItem {
  slug: string;
  type: EntityType;
  label: any;
}

export interface NavGroupItem {
  label: string;
  entities: NavEntityItem[];
}

export interface AdminNavClientProps {
  groups: NavGroupItem[];
  user?: any;
}

const baseClass = 'nav';

function isCrmGroupLabel(label: string): boolean {
  return label.toLowerCase().includes('crm');
}

export const AdminNavClient: React.FC<AdminNavClientProps> = ({ groups, user }) => {
  const pathname = usePathname() || '';
  const { config } = useConfig();
  const { i18n } = useTranslation();
  const { hydrated, navOpen, navRef, setNavOpen, shouldAnimate } = useNav();

  const adminRoute = config?.routes?.admin || '/admin';

  const wrapperClass = [
    baseClass,
    navOpen && `${baseClass}--nav-open`,
    shouldAnimate && `${baseClass}--nav-animate`,
    hydrated && `${baseClass}--nav-hydrated`,
  ]
    .filter(Boolean)
    .join(' ');

  const crmGroups = groups.filter((g) => isCrmGroupLabel(g.label));
  const cmsGroups = groups.filter((g) => !isCrmGroupLabel(g.label));

  const homeHref = adminRoute;
  const analyticsHref = formatAdminURL({ adminRoute, path: '/analytics' });
  const accountHref = formatAdminURL({ adminRoute, path: '/account' });
  const kbHref = formatAdminURL({ adminRoute, path: '/knowledge-base' });
  const progressHref = formatAdminURL({ adminRoute, path: '/progress-report' });
  const isHomeActive = pathname === homeHref || pathname === `${homeHref}/`;
  const isAnalyticsActive =
    pathname === analyticsHref || pathname.startsWith(`${analyticsHref}/`);
  const isAccountActive =
    pathname === accountHref || pathname.startsWith(`${accountHref}/`);
  const isKbActive = pathname === kbHref || pathname.startsWith(`${kbHref}/`);
  const isProgressActive =
    pathname === progressHref || pathname.startsWith(`${progressHref}/`);
  const isStaff = Boolean(user?.role && ['admin', 'editor'].includes(user.role));
  const isAdmin = user?.role === 'admin';

  const renderGroup = (group: NavGroupItem, domain: 'cms' | 'crm', idxKey: string) => {
    // En Comunidad: asegurar que "Configuración Comunidad" (community-settings) quede siempre en último lugar
    const orderedEntities =
      group.label === 'Comunidad'
        ? [
            ...group.entities.filter((e) => e.slug !== 'community-settings'),
            ...group.entities.filter((e) => e.slug === 'community-settings'),
          ]
        : group.entities;

    const isMultimediaGroup = group.label === 'Multimedia';
    const bgRepoHref = formatAdminURL({ adminRoute, path: '/backgrounds-repository' });
    const aiMediaHref = formatAdminURL({ adminRoute, path: '/ai-media' });
    const isBgRepoActive = pathname === bgRepoHref || pathname.startsWith(`${bgRepoHref}/`);
    const isAiMediaActive = pathname === aiMediaHref || pathname.startsWith(`${aiMediaHref}/`);

    return (
      <div key={idxKey} data-nav-domain={domain} className={`promovere-nav-domain--${domain}`}>
        <NavGroup isOpen={false} label={group.label}>
          {orderedEntities.map((entity, idx) => {
            let href = adminRoute;
            let id = `nav-${entity.slug}`;

            if (entity.type === EntityType.collection) {
              href = formatAdminURL({
                adminRoute,
                path: `/collections/${entity.slug}`,
              });
              id = `nav-${entity.slug}`;
            } else if (entity.type === EntityType.global) {
              href = formatAdminURL({
                adminRoute,
                path: `/globals/${entity.slug}`,
              });
              id = `nav-global-${entity.slug}`;
            }

            const isActive =
              pathname.startsWith(href) &&
              ['/', undefined].includes(pathname[href.length]);

            const labelText = getTranslation(entity.label, i18n);

            const content = (
              <>
                {isActive ? <div className={`${baseClass}__link-indicator`} /> : null}
                <span className={`${baseClass}__link-label`}>{labelText}</span>
              </>
            );

            if (pathname === href) {
              return (
                <div key={`${id}-${idx}`} className={`${baseClass}__link`} id={id}>
                  {content}
                </div>
              );
            }

            return (
              <Link
                key={`${id}-${idx}`}
                className={`${baseClass}__link`}
                href={href}
                id={id}
                prefetch={false}
              >
                {content}
              </Link>
            );
          })}

          {isMultimediaGroup ? (
            <>
              <Link
                className={`${baseClass}__link`}
                href={bgRepoHref}
                id="nav-backgrounds-repository"
                prefetch={false}
              >
                {isBgRepoActive ? <div className={`${baseClass}__link-indicator`} /> : null}
                <span className={`${baseClass}__link-label`}>Repositorio de fondos</span>
              </Link>
              <Link
                className={`${baseClass}__link`}
                href={aiMediaHref}
                id="nav-ai-media"
                prefetch={false}
              >
                {isAiMediaActive ? <div className={`${baseClass}__link-indicator`} /> : null}
                <span className={`${baseClass}__link-label`}>Medios generados por IA</span>
              </Link>
            </>
          ) : null}
        </NavGroup>
      </div>
    );
  };

  return (
    <aside className={wrapperClass}>
      <div className={`${baseClass}__scroll`} ref={navRef}>
        <nav className={`${baseClass}__wrap`}>
          {/* Grupo superior: Panel (siempre primero arriba de todo, colapsado por defecto) */}
          <div data-nav-domain="panel" className="promovere-nav-domain--panel">
            <NavGroup key="nav-group-panel" isOpen={false} label="Panel">
              <Link
                className={`${baseClass}__link`}
                href={homeHref}
                id="nav-panel-home"
                prefetch={false}
              >
                {isHomeActive ? <div className={`${baseClass}__link-indicator`} /> : null}
                <span className={`${baseClass}__link-label`}>Panel de inicio</span>
              </Link>
              {isStaff ? (
                <Link
                  className={`${baseClass}__link`}
                  href={analyticsHref}
                  id="nav-analytics-dashboard"
                  prefetch={false}
                >
                  {isAnalyticsActive ? <div className={`${baseClass}__link-indicator`} /> : null}
                  <span className={`${baseClass}__link-label`}>Analíticas</span>
                </Link>
              ) : null}
              <Link
                className={`${baseClass}__link`}
                href={accountHref}
                id="nav-user-settings"
                prefetch={false}
              >
                {isAccountActive ? <div className={`${baseClass}__link-indicator`} /> : null}
                <span className={`${baseClass}__link-label`}>Ajustes de usuario</span>
              </Link>
            </NavGroup>
          </div>

          {/* Sección CMS (#1b87c7) */}
          <div className="promovere-nav-section-header promovere-nav-section-header--cms">
            CMS · Contenidos
          </div>
          {cmsGroups.map((group, idx) => renderGroup(group, 'cms', `cms-${group.label}-${idx}`))}

          {/* Sección CRM (#3cac59) */}
          {crmGroups.length > 0 ? (
            <>
              <div className="promovere-nav-section-header promovere-nav-section-header--crm">
                CRM · Comercial
              </div>
              {crmGroups.map((group, idx) => renderGroup(group, 'crm', `crm-${group.label}-${idx}`))}
            </>
          ) : null}

          {/* Parte inferior fija: barra de accesos directos (solo íconos) + tarjeta de usuario */}
          <div className="promovere-sidebar-bottom-stack">
            {isStaff ? (
              <div
                className="promovere-sidebar-icon-bar"
                role="toolbar"
                aria-label="Accesos rápidos del panel"
              >
                {/* Knowledge Base (manual/guía con signo de pregunta) */}
                <Link
                  href={kbHref}
                  id="nav-icon-knowledge-base"
                  aria-label="Knowledge Base — Guía de módulos y medidas"
                  title="Knowledge Base — Guía de módulos y medidas"
                  prefetch={false}
                  className={`promovere-sidebar-icon-btn${isKbActive ? ' is-active' : ''}`}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                    <path d="M9.6 8.5a2.4 2.4 0 0 1 4.65.8c0 1.6-2.25 2.1-2.25 3.2" />
                    <circle cx="12" cy="15.2" r="0.6" fill="currentColor" stroke="none" />
                  </svg>
                </Link>

                {/* Reporte de progreso (gráfico ascendente) — EXCLUSIVO rol admin */}
                {isAdmin ? (
                  <Link
                    href={progressHref}
                    id="nav-icon-progress-report"
                    aria-label="Reporte de progreso"
                    title="Reporte de progreso"
                    prefetch={false}
                    className={`promovere-sidebar-icon-btn${isProgressActive ? ' is-active' : ''}`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                      <polyline points="16 7 22 7 22 13" />
                    </svg>
                  </Link>
                ) : null}

                {/* Visitar sitio web (nueva pestaña) */}
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  id="nav-icon-visit-site"
                  aria-label="Visitar sitio web"
                  title="Visitar sitio web"
                  className="promovere-sidebar-icon-btn"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                </a>
              </div>
            ) : null}

            {/* Tarjeta minimalista de usuario en la parte inferior del sidebar */}
            <AdminSidebarUser user={user} />
          </div>
        </nav>

        <div className={`${baseClass}__header`}>
          <div className={`${baseClass}__header-content`}>
            <button
              type="button"
              aria-label={navOpen ? 'Cerrar menú lateral' : 'Abrir menú lateral'}
              className={`${baseClass}__mobile-close`}
              onClick={() => setNavOpen(!navOpen)}
            >
              <Hamburger isActive={navOpen} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AdminNavClient;
