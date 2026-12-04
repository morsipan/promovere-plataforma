import type { Metadata } from 'next';
import KitComercialLiveExamples from '@/components/kit-comercial/KitComercialLiveExamples';

export const metadata: Metadata = {
  title: 'Ejemplos en Vivo · Kit Comercial | Promovêre',
  description:
    'Muestras en vivo a escala real de formatos comerciales de Promovêre: Mini Banner de alto impacto (mitad de alto) y Espacio Interblog con doble instancia cada 5 segundos.',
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

export default function KitComercialEjemplosPage() {
  return <KitComercialLiveExamples />;
}
