"use client";

import React from "react";
import HeroSection from "@/components/landing/HeroSection";
import FeaturedSection from "@/components/landing/FeaturedSection";
import MeetDanieleSection from "@/components/landing/MeetDanieleSection";
import CallToActionSection from "@/components/landing/CallToActionSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import Footer from "@/components/Footer";
import WelcomeHub from "@/components/dashboard/WelcomeHub";
import { useSession } from "@/integrations/supabase/auth";
import { Skeleton } from "@/components/ui/skeleton";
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
          <WelcomeHub />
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
                "priceRange": "$30",
                "hasOfferCatalog": {
                  "@type": "OfferCatalog",
                  "name": "Choir Sessions",
                  "itemOffered": {
                    "@type": "Offer",
                    "name": "Monthly Pop-Up Choir Session",
                    "description": "Piano-led group singing session in Armadale, Melbourne",
                    "price": "30.00",
                    "priceCurrency": "AUD",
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