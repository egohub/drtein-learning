import { useI18n } from '@drtein/i18n';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useReveal } from '../hooks/useReveal.js';
import Hero from '../sections/Hero.jsx';
import FeaturedCourses from '../sections/FeaturedCourses.jsx';
import LessonDemo from '../sections/LessonDemo.jsx';
import Pricing from '../sections/Pricing.jsx';
import PaymentSteps from '../sections/PaymentSteps.jsx';
import Faq from '../sections/Faq.jsx';

export default function HomePage() {
  const { t } = useI18n();
  usePageTitle(t('meta.title'));
  useReveal('.section > .container-xl');
  return (
    <>
      <Hero />
      <FeaturedCourses />
      <LessonDemo />
      <Pricing />
      <PaymentSteps />
      <Faq />
    </>
  );
}
