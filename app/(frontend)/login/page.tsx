import { redirect } from 'next/navigation';
import { buildAuthHref } from '@/lib/safeRedirect';

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  redirect(buildAuthHref('/comunidad/login', params?.redirect));
}
