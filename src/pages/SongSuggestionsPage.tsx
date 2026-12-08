"use client";

import React from "react";
import SongSuggestionForm from "@/components/dashboard/SongSuggestionForm";
import SongVotingList from "@/components/dashboard/SongVotingList";
import BackButton from "@/components/ui/BackButton";

const SongSuggestionsPage: React.FC = () => {
  return (
    <div className="py-2 space-y-6">
      <header className="space-y-2">
        <BackButton to="/" className="mb-2" />
        <h1 className="text-4xl md:text-6xl font-black font-lora tracking-tighter leading-none">Song Suggestions</h1>
        <p className="text-lg text-muted-foreground max-w-2xl font-medium">
          Suggest songs for us to learn, and vote for your favourites.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="order-2 lg:order-1 lg:col-span-8">
          <SongVotingList />
        </div>

        <div className="order-1 lg:order-2 lg:col-span-4">
          <div className="lg:sticky lg:top-20">
            <SongSuggestionForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SongSuggestionsPage;