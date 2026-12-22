import SubmissionPortalClient from '@/components/SubmissionPortalClient';

export const metadata = {
  title: 'List Your Property With AVERON',
  description:
    'Submit residential plots, agricultural land, villas, cottages, hotels, resorts, or commercial property for sale through AVERON Property Consultants.',
  alternates: { canonical: '/list-your-property' },
};

export default function ListYourPropertyPage() {
  return <SubmissionPortalClient />;
}
