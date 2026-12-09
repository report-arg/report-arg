import LandingNav from '@/components/landing/LandingNav';
import LandingHero from '@/components/landing/LandingHero';
import LandingFlow from '@/components/landing/LandingFlow';
import LandingRoles from '@/components/landing/LandingRoles';
import LandingFeatures from '@/components/landing/LandingFeatures';
import LandingInstituciones from '@/components/landing/LandingInstituciones';
import LandingFaq from '@/components/landing/LandingFaq';
import LandingFooter from '@/components/landing/LandingFooter';
import { LandingMotion } from '@/components/landing/LandingReveal';

export default function LandingPage() {
  return (
    <LandingMotion>
      <div className="landing theme-light">
        <a href="#contenido" className="lnd-skip">Saltar al contenido</a>
        <LandingNav />
        <main id="contenido">
          <LandingHero />
          <LandingFlow />
          <LandingRoles />
          <LandingFeatures />
          <LandingInstituciones />
          <LandingFaq />
        </main>
        <LandingFooter />
      </div>
    </LandingMotion>
  );
}
