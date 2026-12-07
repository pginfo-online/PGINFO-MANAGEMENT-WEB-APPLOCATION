"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import "./landing.css";
import LandingNavbar from "./LandingNavbar";
import HeroSection from "./HeroSection";
import TrustMetricsSection from "./TrustMetricsSection";
import PainPointsSection from "./PainPointsSection";
import FeaturesLedgerSection from "./FeaturesLedgerSection";
import AppShowcaseSection from "./AppShowcaseSection";
import HowItWorksSection from "./HowItWorksSection";
import InteractiveCapabilitiesSection from "./InteractiveCapabilitiesSection";
import ImpactStorySection from "./ImpactStorySection";
import TestimonialsSection from "./TestimonialsSection";
import ComparisonSection from "./ComparisonSection";
import FaqSection from "./FaqSection";
import FinalCtaAndFooter from "./FinalCtaAndFooter";
import DemoRequestModal from "./DemoRequestModal";
import type { PropertySegmentId } from "./landingData";

export default function LandingPage() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoSegment, setDemoSegment] = useState<PropertySegmentId>("pg");

  function openDemo(presetSegment?: PropertySegmentId) {
    if (presetSegment) setDemoSegment(presetSegment);
    setDemoOpen(true);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="lp-root min-h-screen">
        <a
          href="#landing-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[#4a2d4b] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>

        <LandingNavbar onOpenDemo={() => openDemo()} />

        <main id="landing-main">
          <HeroSection onOpenDemo={openDemo} />
          <TrustMetricsSection />
          <PainPointsSection />
          <FeaturesLedgerSection />
          <AppShowcaseSection />
          <HowItWorksSection onOpenDemo={() => openDemo()} />
          <InteractiveCapabilitiesSection />
          <ImpactStorySection onOpenDemo={() => openDemo()} />
          <TestimonialsSection />
          <ComparisonSection onOpenDemo={() => openDemo()} />
          <FaqSection onOpenDemo={() => openDemo()} />
          <FinalCtaAndFooter onOpenDemo={() => openDemo()} />
        </main>

        <DemoRequestModal
          open={demoOpen}
          onClose={() => setDemoOpen(false)}
          segment={demoSegment}
          onSegmentChange={setDemoSegment}
        />
      </div>
    </MotionConfig>
  );
}
