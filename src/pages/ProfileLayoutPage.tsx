"use client";

import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import ProfileNavigation from "@/components/profile/ProfileNavigation";

const ProfileLayoutPage: React.FC = () => {
  const location = useLocation();

  return (
    <div className="py-4 md:py-8 space-y-4 md:space-y-6">
      <h1 className="text-3xl md:text-4xl font-bold text-center font-lora">My Account</h1>
      <p className="text-base md:text-lg text-center text-muted-foreground max-w-2xl mx-auto px-2">
        Manage your personal details and survey responses.
      </p>
      <div className="max-w-2xl mx-auto">
        <ProfileNavigation currentPath={location.pathname} />
      </div>
      <Outlet /> {/* This will render ProfileDetails or SurveyPage */}
    </div>
  );
};

export default ProfileLayoutPage;