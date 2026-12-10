"use client";

import React, { useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/integrations/supabase/auth";
import { showSuccess, showError } from "@/utils/toast";
import { Button } from "@/components/ui/button";
import { ThumbsUp, Music, Search, Trash2, Edit as EditIcon, AlertCircle, MoreVertical, X, Trophy, LogIn, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface SongSuggestion {
  id: string;
  user_id: string | null;
  title: string;
  artist: string;
  total_votes: number;
  created_at: string;
  reason?: string | null;
  is_on_ballot?: boolean;
  profiles: {
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
  } | null;
}

interface UserVote {
  id: string;
  user_id: string;
  suggestion_id: string;
}

const editSongSuggestionSchema = z.object({
  title: z.string().min(1, "Song title is required"),
  artist: z.string().min(1, "Artist name is required"),
  reason: z.string().optional(),
});

type EditSongSuggestionFormData = z.infer<typeof editSongSuggestionSchema>;

const SongVotingList: React.FC = () => {
  const { user, loading: loadingSession } = useSession();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"votes_desc" | "newest">("votes_desc");

  const [isEditSongDialogOpen, setIsEditSongDialogOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<SongSuggestion | null>(null);

  const editForm = useForm<EditSongSuggestionFormData>({
    resolver: zodResolver(editSongSuggestionSchema),
    defaultValues: {
      title: "",
      artist: "",
      reason: "",
    },
  });

  React.useEffect(() => {
    if (editingSong) {
      editForm.reset({
        title: editingSong.title,
        artist: editingSong.artist,
        reason: editingSong.reason || "",
      });
    }
  }, [editingSong, editForm]);

  const fetchAllSongSuggestions = async (): Promise<SongSuggestion[]> => {
    const { data, error } = await supabase
      .from("song_suggestions")
      .select(`
        *,
        profiles (first_name, last_name, avatar_url)
      `)
      .eq("is_on_ballot", true)
      .limit(50);
    if (error) throw error;
    return data || [];
  };

  const { data: allSuggestions, isLoading: loadingSuggestions, isError: suggestionsError, refetch: refetchSuggestions } = useQuery<SongSuggestion[], Error, SongSuggestion[], ['songSuggestions']>({
    queryKey: ['songSuggestions'],
    queryFn: fetchAllSongSuggestions,
    enabled: !loadingSession,
  });

  const { data: userVotes } = useQuery<UserVote[], Error, UserVote[], ['userVotes', string | undefined]>({
    queryKey: ['userVotes', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("user_song_votes")
        .select("id, suggestion_id, user_id")
        .eq("user_id", user.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !loadingSession && !!user?.id,
  });

  const hasVoted = (suggestionId: string) => userVotes?.some(vote => vote.suggestion_id === suggestionId);

  const filteredAndSortedSuggestions = useMemo(() => {
    if (!allSuggestions) return [];
    let filtered = allSuggestions;
    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(song =>
        song.title.toLowerCase().includes(lowerCaseSearch) ||
        song.artist.toLowerCase().includes(lowerCaseSearch) ||
        song.reason?.toLowerCase().includes(lowerCaseSearch)
      );
    }
    filtered.sort((a, b) => {
      if (sortOrder === "votes_desc") {
        const comp = b.total_votes - a.total_votes;
        return comp !== 0 ? comp : new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    return filtered;
  }, [allSuggestions, searchTerm, sortOrder]);

  const handleVote = async (suggestionId: string) => {
    if (!user) {
      showError("Log in as a member to vote. It only takes a moment.");
      return;
    }
    const existingVote = userVotes?.find(vote => vote.suggestion_id === suggestionId);
    if (existingVote) {
      const { error } = await supabase.from("user_song_votes").delete().eq("id", existingVote.id);
      if (error) showError("Failed to remove vote.");
      else {
        showSuccess("Vote removed!");
        queryClient.invalidateQueries({ queryKey: ['songSuggestions'] });
        queryClient.invalidateQueries({ queryKey: ['userVotes', user.id] });
      }
    } else {
      const { error } = await supabase.from("user_song_votes").insert({ user_id: user.id, suggestion_id: suggestionId });
      if (error) showError("Failed to cast vote.");
      else {
        showSuccess("Vote cast successfully!");
        queryClient.invalidateQueries({ queryKey: ['songSuggestions'] });
        queryClient.invalidateQueries({ queryKey: ['userVotes', user.id] });
      }
    }
  };

  const handleEditSongSubmit = async (data: EditSongSuggestionFormData) => {
    if (!user || !editingSong) return;
    try {
      const { error } = await supabase.from("song_suggestions").update({ ...data, updated_at: new Date().toISOString() }).eq("id", editingSong.id);
      if (error) showError("Failed to update suggestion.");
      else {
        showSuccess("Suggestion updated!");
        setIsEditSongDialogOpen(false);
        setEditingSong(null);
        queryClient.invalidateQueries({ queryKey: ['songSuggestions'] });
      }
    } catch (error: unknown) {
      showError("An unexpected error occurred.");
    }
  };

  const handleDeleteSongSuggestion = async (suggestionId: string) => {
    const { error } = await supabase.from("song_suggestions").delete().eq("id", suggestionId);
    if (error) showError("Failed to delete suggestion.");
    else {
      showSuccess("Suggestion deleted!");
      queryClient.invalidateQueries({ queryKey: ['songSuggestions'] });
      queryClient.invalidateQueries({ queryKey: ['userVotes', user.id] });
    }
  };

  if (loadingSuggestions) {
    return (
      <div className="rounded-xl border border-border/60 bg-card p-4">
        <Skeleton className="h-5 w-40 mb-3" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (suggestionsError) {
    return (
      <div className="rounded-xl border border-border/60 bg-card p-8 text-center">
        <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-3 opacity-40" />
        <p className="text-base font-bold font-lora">The song list didn&apos;t load just now.</p>
        <p className="text-xs text-muted-foreground mt-1">Check your connection and have another go.</p>
        <Button variant="outline" size="sm" className="mt-4 rounded-lg font-bold" onClick={() => refetchSuggestions()}>
          <RefreshCw className="mr-2 h-4 w-4" /> Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-border/60">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ThumbsUp className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-black font-lora leading-tight">Cast your vote</h2>
            <p className="text-xs text-muted-foreground">Tap a thumb to vote, tap it again to undo.</p>
          </div>
        </div>
      </div>

      <div className="p-3 sm:p-4 space-y-3">
        {!user && !loadingSession && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/15 bg-primary/5 px-3 py-2.5">
            <div>
              <p className="text-xs font-black">Love a song? Make it count.</p>
              <p className="text-[11px] text-muted-foreground">Log in as a member to vote on this month&apos;s shortlist.</p>
            </div>
            <Button asChild size="sm" className="h-9 rounded-full font-bold px-4 text-xs">
              <Link to="/login"><LogIn className="mr-1.5 h-3.5 w-3.5" /> Log in to vote</Link>
            </Button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search the ballot..."
              aria-label="Search the ballot"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 rounded-lg text-sm font-medium border-border/70 bg-muted/40 focus-visible:bg-card transition-colors"
            />
            {searchTerm && (
              <Button variant="ghost" size="icon" aria-label="Clear search" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-md" onClick={() => setSearchTerm("")}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          <Select value={sortOrder} onValueChange={(value: string) => setSortOrder(value as 'votes_desc' | 'newest')}>
            <SelectTrigger className="w-full sm:w-[160px] h-10 rounded-lg text-sm font-bold border-border/70 bg-muted/40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="rounded-lg">
              <SelectItem value="votes_desc" className="font-bold">Most Popular</SelectItem>
              <SelectItem value="newest" className="font-bold">Recently Added</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="divide-y divide-border/60 border-t border-border/60">
        {filteredAndSortedSuggestions.length > 0 ? filteredAndSortedSuggestions.map((song, index) => {
          const isTopVoted = sortOrder === "votes_desc" && index === 0 && song.total_votes > 0;
          const isSuggestedByCurrentUser = user && song.user_id === user.id;
          const votedByCurrentUser = hasVoted(song.id);
          const suggestedByName = song.user_id === null ? "Anonymous" : (song.profiles?.first_name || "Member");

          return (
            <div
              key={song.id}
              style={{ animationDelay: `${index * 60}ms` }}
              className={cn(
                "group flex items-center gap-3 px-4 py-3 animate-fade-in-up",
                isTopVoted && "bg-primary/[0.05]",
                isSuggestedByCurrentUser && "border-l-2 border-l-accent"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "hidden sm:flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-black",
                  isTopVoted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                {index + 1}
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h3 className="truncate text-sm md:text-base font-bold font-lora leading-snug">{song.title}</h3>
                  {isTopVoted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-primary-foreground shrink-0">
                      <Trophy className="h-2.5 w-2.5" /> Leading
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
                  <span className="truncate min-w-0">{song.artist}</span>
                  {song.reason && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate italic min-w-0" title={song.reason}>{song.reason}</span>
                    </>
                  )}
                  {song.user_id !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider">{suggestedByName}</span>
                    </>
                  )}
                </div>
              </div>

              <Button
                variant={votedByCurrentUser ? "default" : "outline"}
                onClick={() => handleVote(song.id)}
                title={!user ? "Log in to vote" : votedByCurrentUser ? "Remove your vote" : "Vote for this song"}
                aria-label={`${votedByCurrentUser ? "Remove vote from" : "Vote for"} ${song.title}`}
                aria-pressed={votedByCurrentUser}
                className={cn(
                  "h-9 w-[68px] shrink-0 rounded-lg px-2 text-xs flex items-center justify-center gap-1.5 transition-colors",
                  !user && "opacity-80",
                  votedByCurrentUser
                    ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                    : "bg-muted/50 border-border/70 hover:border-primary/40 hover:bg-primary/5"
                )}
              >
                <ThumbsUp className={cn("h-3.5 w-3.5", votedByCurrentUser ? "fill-current" : "text-primary")} />
                <span className="font-black leading-none">{song.total_votes}</span>
              </Button>

              {(user?.is_admin || isSuggestedByCurrentUser) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`Actions for ${song.title}`} className="h-8 w-8 rounded-md text-muted-foreground opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all hover:bg-muted">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 rounded-lg p-1.5 shadow-lg border-none">
                    <DropdownMenuItem onClick={() => { setEditingSong(song); setIsEditSongDialogOpen(true); }} className="rounded-md p-2 font-black text-[10px] uppercase tracking-widest">
                      <EditIcon className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1" />
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="rounded-md p-2 font-black text-[10px] uppercase tracking-widest text-destructive focus:bg-destructive/10 focus:text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-lg font-black font-lora">Delete Suggestion?</AlertDialogTitle>
                          <AlertDialogDescription className="text-sm font-medium">This will remove &quot;{song.title}&quot; from the community list.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-2">
                          <AlertDialogCancel className="rounded-lg font-black h-9 px-4">Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteSongSuggestion(song.id)} className="bg-destructive hover:bg-destructive/90 rounded-lg font-black h-9 px-4">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          );
        }) : (
          <div className="text-center py-10 px-4">
            <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Music className="h-5 w-5" />
            </span>
            <p className="text-sm font-black text-foreground font-lora">
              {searchTerm ? "No songs match your search." : !user ? "Log in to see the ballot." : "The ballot is empty for now."}
            </p>
            <p className="text-xs font-medium text-muted-foreground mt-1">
              {searchTerm ? "Try a different title or artist." : !user ? "Sign in as a member and the shortlist will be right here." : "Check back soon, the shortlist is on its way."}
            </p>
          </div>
        )}
      </div>

      {editingSong && (
        <Dialog open={isEditSongDialogOpen} onOpenChange={setIsEditSongDialogOpen}>
          <DialogContent className="sm:max-w-[400px] rounded-xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-black font-lora">Edit Suggestion</DialogTitle>
            </DialogHeader>
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(handleEditSongSubmit)} className="space-y-3 py-3">
                <FormField control={editForm.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Song Title</FormLabel><FormControl><Input {...field} className="h-9 rounded-lg font-bold" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={editForm.control} name="artist" render={({ field }) => (
                  <FormItem><FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Artist</FormLabel><FormControl><Input {...field} className="h-9 rounded-lg font-bold" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={editForm.control} name="reason" render={({ field }) => (
                  <FormItem><FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Why this song?</FormLabel><FormControl><Textarea {...field} className="min-h-[80px] rounded-lg font-medium" /></FormControl><FormMessage /></FormItem>
                )} />
                <DialogFooter>
                  <Button type="submit" className="w-full h-10 font-black text-sm rounded-lg shadow-sm" disabled={editForm.formState.isSubmitting}>Save Changes</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default SongVotingList;