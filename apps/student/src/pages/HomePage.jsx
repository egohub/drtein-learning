import Hero from '../sections/Hero.jsx';
import CourseBrowser from '../sections/CourseBrowser.jsx';
import LessonDemo from '../sections/LessonDemo.jsx';
import Pricing from '../sections/Pricing.jsx';
import PaymentSteps from '../sections/PaymentSteps.jsx';
import Faq from '../sections/Faq.jsx';

export default function HomePage() {
  return (
    <>
      <Hero />
      <CourseBrowser />
      <LessonDemo />
      <Pricing />
      <PaymentSteps />
      <Faq />
    </>
  );
}
