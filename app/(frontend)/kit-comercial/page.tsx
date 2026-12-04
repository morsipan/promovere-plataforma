import type { Metadata } from 'next';
import KitComercialClient from '@/components/kit-comercial/KitComercialClient';

export const metadata: Metadata = {
  title: 'Kit Comercial | Promovêre',
  description:
    'Catálogo interactivo de espacios y formatos comerciales disponibles en el ecosistema Promovêre y Comunidad Trade.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function KitComercialPage() {
  return <KitComercialClient />;
}
