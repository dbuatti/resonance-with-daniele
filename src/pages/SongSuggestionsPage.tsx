"use client";

import React, { useState } from "react";
import SongSuggestionForm from "@/components/dashboard/SongSuggestionForm";
import SongVotingList from "@/components/dashboard/SongVotingList";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Music2, Plus } from "lucide-react";

const SongSuggestionsPage: React.FC = () => {
  const [suggestOpen, setSuggestOpen] = useState(false);

  const handleSuggestionAdded = () => {
    window.setTimeout(() => setSuggestOpen(false), 1600);
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <header className="mx-auto w-full max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-primary">
              <Music2 className="h-3 w-3" />
              Members ballot
            </span>
            <h1 className="text-3xl md:text-4xl font-black font-lora tracking-tight leading-tight">
              This month&apos;s ballot
            </h1>
            <p className="text-sm md:text-base text-muted-foreground font-medium">
              The songs Daniele is weighing up for the next session. Your vote
              helps, Daniele makes the final call.
            </p>
          </div>

          <Button
            onClick={() => setSuggestOpen(true)}
            className="h-10 px-5 rounded-full font-bold text-sm shadow-sm shadow-primary/20 hover:shadow-md transition-all"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Suggest a song
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl">
        <SongVotingList />
      </main>

      <Dialog open={suggestOpen} onOpenChange={setSuggestOpen}>
        <DialogContent className="sm:max-w-[440px] rounded-xl p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Suggest a song</DialogTitle>
          </DialogHeader>
          <SongSuggestionForm inDialog onSuggestionAdded={handleSuggestionAdded} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SongSuggestionsPage;
