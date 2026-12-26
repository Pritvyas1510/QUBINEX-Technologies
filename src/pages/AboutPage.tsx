import { useRef } from 'react';
import { AboutCtaSection } from '../components/about/AboutCtaSection';
import { AboutHeroSection } from '../components/about/AboutHeroSection';
import { CorePracticesSection } from '../components/about/CorePracticesSection';
import { MissionValuesSection } from '../components/about/MissionValuesSection';
import { useGsapPageAnimations } from '../lib/animations';
import type { NavigateFn } from '../types';

interface AboutPageProps {
  onNavigate: NavigateFn;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapPageAnimations(pageRef);

  return (
    <div ref={pageRef}>
      <AboutHeroSection onNavigate={onNavigate} />
      <MissionValuesSection />
      <CorePracticesSection />
      <AboutCtaSection onNavigate={onNavigate} />
    </div>
  );
}
