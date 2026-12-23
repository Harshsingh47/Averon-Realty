import 'bootstrap/dist/css/bootstrap.min.css';
import '@/styles/averon.css';
import BootstrapClient from '@/components/BootstrapClient';
import { AuthProvider } from '@/components/AuthProvider';
import { AveronMotionProvider } from '@/components/MotionPrimitives';
import FloatingConcierge from '@/components/FloatingConcierge';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SITE_CONFIG } from '@/lib/config';

export const metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: 'AVERON Property Consultants | Land, Villas, Hotels & Commercial Properties',
    template: '%s | AVERON Property Consultants',
  },
  description:
    'Discover verified land, residential plots, luxury villas, cottages, hotels, resorts, orchards, and commercial properties across Himachal Pradesh, Chandigarh, Mohali, and Panchkula with AVERON Property Consultants.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'AVERON Property Consultants',
    title: 'AVERON Property Consultants | Find the Right Property. Make the Right Move.',
    description:
      'Dedicated property buying and selling consultancy across Solan, Kasauli, Shimla, Chandigarh, Mohali, and Panchkula.',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Manrope:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="d-flex flex-column min-vh-100">
        <BootstrapClient />
        <AuthProvider>
          <AveronMotionProvider>
            <Navbar />
            <main className="flex-grow-1">{children}</main>
            <Footer />
            <FloatingConcierge />
          </AveronMotionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
