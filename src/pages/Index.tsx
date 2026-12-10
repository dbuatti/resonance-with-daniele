"use client";

import React from "react";
import HeroSection from "@/components/landing/HeroSection";
import FeaturedSection from "@/components/landing/FeaturedSection";
import MeetDanieleSection from "@/components/landing/MeetDanieleSection";
import CallToActionSection from "@/components/landing/CallToActionSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import Footer from "@/components/Footer";
import { useSession } from "@/integrations/supabase/auth";
import { Skeleton } from "@/components/ui/skeleton";

// The member dashboard is only rendered for signed-in users, so keep its
// code (and its subcomponents) out of the anonymous landing bundle.
const WelcomeHub = React.lazy(() => import("@/components/dashboard/WelcomeHub"));
const Index: React.FC = () => {
  const { user, loading } = useSession();

  if (loading && !user) {
    return (
      <div className="w-full px-4 py-24 md:py-40 text-center">
        <Skeleton className="h-16 w-3/4 mx-auto mb-4" />
        <Skeleton className="h-8 w-1/2 mx-auto" />
        <div className="flex justify-center gap-4 mt-8">
          <Skeleton className="h-12 w-32" />
          <Skeleton className="h-12 w-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full">
      {user ? (
        <div className="w-full px-4">
          <React.Suspense
            fallback={
              <div className="w-full max-w-6xl mx-auto px-4 py-10" role="status" aria-label="Loading your hub">
                <Skeleton className="h-10 w-1/2 mb-4" />
                <Skeleton className="h-32 w-full" />
              </div>
            }
          >
            <WelcomeHub />
          </React.Suspense>
        </div>
      ) : (
        <>
          <HeroSection />
          <FeaturedSection />
          <TestimonialsSection />
          <MeetDanieleSection />
          <CallToActionSection />
          <Footer />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "LocalBusiness",
                "name": "Resonance with Daniele",
                "alternateName": "Resonance Choir",
                "description": "A welcoming, piano-led pop-up community choir in Armadale, Melbourne. No auditions, just joyful singing.",
                "url": "https://resonancechoir.danielebuatti.com",
                "telephone": "",
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "Armadale",
                  "addressRegion": "VIC",
                  "addressCountry": "AU",
                  "postalCode": "3143"
                },
                "image": "https://resonancechoir.danielebuatti.com/images/choir-session-3.jpg",
                "sameAs": [
                  "https://www.instagram.com/",
                  "https://danielebuatti.com"
                ],
                "hasOfferCatalog": {
                  "@type": "OfferCatalog",
                  "name": "Choir Sessions",
                  "itemOffered": {
                    "@type": "Offer",
                    "name": "Monthly Pop-Up Choir Session",
                    "description": "Piano-led group singing session in Armadale, Melbourne",
                    "availability": "https://schema.org/InStock"
                  }
                }
              })
            }}
          />
        </>
      )}
    </div>
  );
};

export default Index;