import EditorialHeader from '@/components/EditorialHeader';
import LandConverterClient from '@/components/LandConverterClient';

export const metadata = {
  title: 'Land Area Converter (Bigha, Biswa, Acre, Gaj, Kanal, Marla)',
  description:
    'Free Himachal Pradesh & Chandigarh Tricity land measurement converter. Instantly convert Bigha, Biswa, Biswansi, Acre, Kanal, Marla, Gaj (Sq Yards), Sq Ft, and Hectares.',
  alternates: { canonical: '/land-converter' },
  openGraph: {
    title: 'Land Area Converter | AVERON Property Consultants',
    description:
      'Convert Bigha, Biswa, Acre, Kanal, Marla, Gaj, Sq Ft, and Hectares for Himachal Pradesh and Tricity property evaluations.',
  },
};

export default async function LandConverterPage({ searchParams }) {
  const params = await searchParams;
  const initialValue = typeof params?.value === 'string' ? params.value : '2';
  const initialUnit = typeof params?.unit === 'string' ? params.unit : 'Bigha';

  return (
    <>
      <EditorialHeader
        eyebrow="Land Measurement Tool"
        title="North India Land Unit Converter"
        subtitle="Convert Bigha, Biswa, Biswansi, Acre, Kanal, Marla, Gaj (Sq Yards), Sq Ft, and Hectares across Himachal Pradesh and Chandigarh Tricity measurement standards."
      />
      <LandConverterClient initialValue={initialValue} initialUnit={initialUnit} />
    </>
  );
}
