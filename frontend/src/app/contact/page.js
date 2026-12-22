import ContactFormClient from '@/components/ContactFormClient';

export const metadata = {
  title: 'Contact AVERON Property Consultants',
  description:
    'Contact AVERON Property Consultants for property buying, selling, site visits, and advisory across Himachal Pradesh, Chandigarh, Mohali, and Panchkula.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return <ContactFormClient />;
}
