import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Hero } from '@/components/marketing/hero';
import { TrustStrip } from '@/components/marketing/trust-strip';
import { ValueProps } from '@/components/marketing/value-props';
import { ProcessSection } from '@/components/marketing/process-section';
import { DisclaimerBlock } from '@/components/marketing/disclaimer-block';
import { CtaBlock } from '@/components/marketing/cta-block';
import { DevCredentialsBanner } from '@/components/marketing/dev-credentials';

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <DevCredentialsBanner />
      <Hero />
      <TrustStrip />
      <ValueProps />
      <ProcessSection />
      <CtaBlock />
      <DisclaimerBlock />
    </>
  );
}
