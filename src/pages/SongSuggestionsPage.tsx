"use client";

import React, { useState } from "react";
import SongSuggestionForm from "@/components/dashboard/SongSuggestionForm";
import SongVotingList from "@/components/dashboard/SongVotingList";
import BackButton from "@/components/ui/BackButton";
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
    <div className="py-4 space-y-8 animate-fade-in-up">
      <header className="space-y-5">
        <div className="mx-auto w-full max-w-3xl space-y-5">
          <BackButton to="/" />

          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-primary">
              <Music2 className="h-3.5 w-3.5" />
              Members ballot
            </span>
            <h1 className="text-4xl md:text-5xl font-black font-lora tracking-tight leading-none">
              This month&apos;s ballot
            </h1>
            <p className="text-base md:text-lg text-muted-foreground font-medium leading-relaxed">
              Three songs Daniele is weighing up for the next session. Vote for the
              one you would love to sing. Your vote helps, and Daniele makes the
              final call.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
            <Button
              onClick={() => setSuggestOpen(true)}
              className="h-12 px-6 rounded-full font-bold text-[15px] shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
            >
              <Plus className="mr-2 h-5 w-5" />
              Suggest a song
            </Button>
            <p className="text-xs text-muted-foreground font-medium pr-1">
              Ideas join the list for a future ballot.
            </p>
          </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl">
        <SongVotingList />
      </main>

      <p className="text-center text-sm text-muted-foreground font-medium">
        Tap a thumb to vote, tap it again to undo. Happy voting.
      </p>

      <Dialog open={suggestOpen} onOpenChange={setSuggestOpen}>
        <DialogContent className="sm:max-w-[440px] rounded-3xl p-0 overflow-hidden">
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
