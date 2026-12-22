import LoginClient from '@/components/LoginClient';

export const metadata = {
  title: 'Login | AVERON Portal',
  description: 'Sign in to your AVERON Property Owner, Authorized Agent, Sales Executive, or Admin portal.',
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginClient />;
}
