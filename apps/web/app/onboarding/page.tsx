import type { Metadata } from 'next';
import { OnboardingWizard } from '../../components/onboarding/OnboardingWizard';

export const metadata: Metadata = { title: 'Create your Sim · Chris Save' };

export default function OnboardingPage() {
  return <OnboardingWizard />;
}
