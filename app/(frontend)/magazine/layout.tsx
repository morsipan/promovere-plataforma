import { Baloo_Da_2, Roboto } from 'next/font/google';

const balooDa2 = Baloo_Da_2({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-baloo-da-2',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});

const roboto = Roboto({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400', '500', '700', '900'],
  variable: '--font-roboto',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});

export default function MagazineRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${balooDa2.variable} ${roboto.variable} font-sans antialiased`}
      style={{ fontFamily: 'var(--font-roboto), system-ui, sans-serif' }}
    >
      {children}
    </div>
  );
}
