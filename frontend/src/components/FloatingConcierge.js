'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { fetchSiteConfig } from '@/lib/api';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/config';

export default function FloatingConcierge() {
  const pathname = usePathname();
  const [whatsAppNumber, setWhatsAppNumber] = useState(SITE_CONFIG.whatsappNumber);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    fetchSiteConfig().then((cfg) => {
      if (cfg?.whatsappNumber) setWhatsAppNumber(cfg.whatsappNumber);
    });
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const viewHeight = window.innerHeight;
      const nearBottom = y + viewHeight >= docHeight - 140;
      const pastTop = pathname === '/' ? y > 260 : y > 80;
      setVisible(pastTop && !nearBottom);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  if (
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/register') ||
    pathname?.startsWith('/list-your-property')
  ) {
    return null;
  }

  const isPropertyDetail = pathname?.startsWith('/property/');
  const href = buildWhatsAppUrl({
    numberOverride: whatsAppNumber,
    customMessage:
      'Hello AVERON Property Consultants, I would like to speak with an advisor regarding buying or selling a property.',
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.25 }}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with AVERON Advisory Desk on WhatsApp"
          title="AVERON Advisory Desk"
          className={`averon-floating-concierge ${isPropertyDetail ? 'd-none d-lg-inline-flex' : 'd-inline-flex'}`}
        >
          <span className="averon-concierge-dot d-none d-md-inline-block" aria-hidden="true" />
          <MessageCircle size={18} className="text-averon-gold flex-shrink-0" />
          <span className="d-none d-md-inline">AVERON Advisory Desk</span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
