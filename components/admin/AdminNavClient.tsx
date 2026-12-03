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
  const isHomeActive = pathname === homeHref || pathname === `${homeHref}/`;
  const isAnalyticsActive =
    pathname === analyticsHref || pathname.startsWith(`${analyticsHref}/`);
  const isAccountActive =
    pathname === accountHref || pathname.startsWith(`${accountHref}/`);
  const isStaff = Boolean(user?.role && ['admin', 'editor'].includes(user.role));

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

          {/* Acceso directo a Knowledge Base (solo admin y editor, colapsado por defecto) */}
          {isStaff ? (
            <div data-nav-domain="cms" className="promovere-nav-domain--cms">
              <NavGroup key="nav-group-knowledge-base" isOpen={false} label="Knowledge Base">
                {(() => {
                  const kbHref = formatAdminURL({
                    adminRoute,
                    path: '/knowledge-base',
                  });
                  const isKbActive =
                    pathname === kbHref || pathname.startsWith(`${kbHref}/`);
                  return (
                    <Link
                      className={`${baseClass}__link`}
                      href={kbHref}
                      id="nav-knowledge-base"
                      prefetch={false}
                    >
                      {isKbActive ? <div className={`${baseClass}__link-indicator`} /> : null}
                      <span className={`${baseClass}__link-label`}>Guía de módulos y medidas</span>
                    </Link>
                  );
                })()}
              </NavGroup>
            </div>
          ) : null}

          {/* Reporte de Progreso del Proyecto — Exclusivo rol admin (Lucas), colapsado por defecto */}
          {user?.role === 'admin' ? (
            <div data-nav-domain="cms" className="promovere-nav-domain--cms">
              <NavGroup key="nav-group-progress-report" isOpen={false} label="Reporte de Progreso">
                {(() => {
                  const progressHref = formatAdminURL({
                    adminRoute,
                    path: '/progress-report',
                  });
                  const isProgressActive =
                    pathname === progressHref || pathname.startsWith(`${progressHref}/`);
                  return (
                    <Link
                      className={`${baseClass}__link`}
                      href={progressHref}
                      id="nav-progress-report"
                      prefetch={false}
                    >
                      {isProgressActive ? <div className={`${baseClass}__link-indicator`} /> : null}
                      <span className={`${baseClass}__link-label`}>Estado y hoja de ruta</span>
                    </Link>
                  );
                })()}
              </NavGroup>
            </div>
          ) : null}

          {/* Tarjeta minimalista de usuario en la parte inferior del sidebar */}
          <AdminSidebarUser user={user} />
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
