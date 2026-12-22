import RegisterClient from '@/components/RegisterClient';

export const metadata = {
  title: 'Register | AVERON Portal',
  description: 'Register as a Property Owner or Authorized Agent / Broker with AVERON Property Consultants.',
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return <RegisterClient />;
}
