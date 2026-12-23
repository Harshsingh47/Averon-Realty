'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { fetchSiteConfig } from '@/lib/api';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/config';

export default function FloatingConcierge() {
  const pathname = usePathname();
  const [whatsAppNumber, setWhatsAppNumber] = useState(SITE_CONFIG.whatsappNumber);

  useEffect(() => {
    fetchSiteConfig().then((cfg) => {
      if (cfg?.whatsappNumber) setWhatsAppNumber(cfg.whatsappNumber);
    });
  }, []);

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
    <motion.a
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.45, duration: 0.45 }}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with AVERON Advisory Desk on WhatsApp"
      className={`averon-floating-concierge ${isPropertyDetail ? 'd-none d-lg-inline-flex' : 'd-inline-flex'}`}
    >
      <span className="averon-concierge-dot" aria-hidden="true" />
      <MessageCircle size={16} className="text-averon-gold flex-shrink-0" />
      <span>AVERON Advisory Desk</span>
    </motion.a>
  );
}
