"use client";

import React, { useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/integrations/supabase/auth";
import { showSuccess, showError } from "@/utils/toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThumbsUp, Loader2, Music, User as UserIcon, Search, Trash2, Edit as EditIcon, AlertCircle, Clock, MoreVertical, Copy, Info, X, Trophy, LogIn, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
      <Card className="p-4 shadow-sm rounded-xl border-none">
        <Skeleton className="h-6 w-1/3 mb-4" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
        </div>
      </Card>
    );
  }

  if (suggestionsError) {
    return (
      <Card className="soft-shadow rounded-2xl border-none p-8 text-center">
        <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-4 opacity-40" />
        <p className="text-lg font-bold font-lora">The song list didn't load just now.</p>
        <p className="text-sm text-muted-foreground mt-1">Check your connection and have another go.</p>
        <Button variant="outline" className="mt-5 rounded-xl font-bold" onClick={() => refetchSuggestions()}>
          <RefreshCw className="mr-2 h-4 w-4" /> Try again
        </Button>
      </Card>
    );
  }

  return (
    <Card className="rounded-[2rem] border-border/60 shadow-xl shadow-primary/5 overflow-hidden animate-fade-in-up bg-card">
      <CardHeader className="p-6 md:p-8 pb-2">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ThumbsUp className="h-5 w-5" />
          </span>
          <div className="space-y-0.5">
            <CardTitle className="text-xl font-black font-lora">Cast your vote</CardTitle>
            <CardDescription className="text-sm font-medium text-muted-foreground">Tap a thumb to vote, tap it again to undo.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-4 space-y-5">
        {!user && !loadingSession && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-primary/15 bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 px-5 py-4">
            <div className="space-y-0.5">
              <p className="text-sm font-black">Love a song? Make it count.</p>
              <p className="text-xs font-medium text-muted-foreground">Log in as a member to vote on this month's shortlist.</p>
            </div>
            <Button asChild className="h-10 rounded-full font-bold px-5 shrink-0 shadow-md shadow-primary/20">
              <Link to="/login"><LogIn className="mr-2 h-4 w-4" /> Log in to vote</Link>
            </Button>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search the ballot..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 rounded-full font-medium shadow-sm border-border/70 bg-muted/40 focus-visible:bg-card transition-colors"
            />
            {searchTerm && (
              <Button variant="ghost" size="icon" aria-label="Clear search" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg" onClick={() => setSearchTerm("")}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          <Select value={sortOrder} onValueChange={(value: string) => setSortOrder(value as 'votes_desc' | 'newest')}>
            <SelectTrigger className="w-full sm:w-[190px] h-11 rounded-full font-bold shadow-sm border-border/70 bg-muted/40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="votes_desc" className="font-bold">Most Popular</SelectItem>
              <SelectItem value="newest" className="font-bold">Recently Added</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          {filteredAndSortedSuggestions.length > 0 ? filteredAndSortedSuggestions.map((song, index) => {
            const isTopVoted = sortOrder === "votes_desc" && index === 0 && song.total_votes > 0;
            const isSuggestedByCurrentUser = user && song.user_id === user.id;
            const votedByCurrentUser = hasVoted(song.id);
            const suggestedByName = song.user_id === null ? "Anonymous" : (song.profiles?.first_name || "Member");

            return (
              <div
                key={song.id}
                style={{ animationDelay: `${index * 80}ms` }}
                className={cn(
                  "group flex items-start gap-3 sm:gap-4 p-5 rounded-3xl border transition-all duration-300 animate-fade-in-up",
                  isTopVoted
                    ? "border-primary/30 bg-gradient-to-br from-primary/[0.08] via-card to-card shadow-lg shadow-primary/10"
                    : "border-border/70 bg-card hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5",
                  isSuggestedByCurrentUser && "border-l-4 border-l-accent"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-lora text-lg font-black",
                    isTopVoted
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/30"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {index + 1}
                </span>

                <div className="flex-1 min-w-0 space-y-1.5 pt-0.5">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 className="text-lg md:text-xl font-black font-lora leading-snug">{song.title}</h3>
                    {isTopVoted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-primary-foreground shrink-0">
                        <Trophy className="h-3 w-3" /> Leading
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-muted-foreground">by {song.artist}</p>

                  {song.reason && (
                    <p className="border-l-2 border-primary/30 pl-3 text-sm italic leading-relaxed text-muted-foreground">
                      <span className="line-clamp-3">{song.reason}</span>
                    </p>
                  )}

                  <div className="flex items-center gap-3 pt-1.5">
                    <div className="flex items-center gap-2 px-2.5 py-1 bg-muted/70 rounded-full">
                      <Avatar className="h-4 w-4 border border-background">
                        <AvatarImage src={song.profiles?.avatar_url || ""} />
                        <AvatarFallback className="bg-primary/10 text-primary text-[8px] font-black"><UserIcon className="h-2 w-2" /></AvatarFallback>
                      </Avatar>
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{suggestedByName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-center">
                  <Button
                    variant={votedByCurrentUser ? "default" : "outline"}
                    onClick={() => handleVote(song.id)}
                    title={!user ? "Log in to vote" : votedByCurrentUser ? "Remove your vote" : "Vote for this song"}
                    aria-label={`${votedByCurrentUser ? "Remove vote from" : "Vote for"} ${song.title}`}
                    className={cn(
                      "w-[72px] rounded-2xl px-2 py-3 flex flex-col items-center gap-1 transition-all duration-200 border h-auto",
                      !user && "opacity-80",
                      votedByCurrentUser
                        ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/30 hover:bg-primary/90"
                        : "bg-muted/50 border-border/70 hover:border-primary/40 hover:bg-primary/5"
                    )}
                  >
                    <ThumbsUp className={cn("h-4 w-4", votedByCurrentUser ? "fill-current" : "text-primary")} />
                    <span className="text-base font-black leading-none">{song.total_votes}</span>
                    <span className="text-[9px] font-black uppercase tracking-widest leading-none opacity-80">{votedByCurrentUser ? "Voted" : "Vote"}</span>
                  </Button>
                </div>

                {(user?.is_admin || isSuggestedByCurrentUser) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label={`Actions for ${song.title}`} className="h-9 w-9 rounded-lg text-muted-foreground opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all hover:bg-muted">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl p-2 shadow-xl border-none">
                      <DropdownMenuItem onClick={() => { setEditingSong(song); setIsEditSongDialogOpen(true); }} className="rounded-lg p-2 font-black text-[10px] uppercase tracking-widest">
                        <EditIcon className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="my-1" />
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="rounded-lg p-2 font-black text-[10px] uppercase tracking-widest text-destructive focus:bg-destructive/10 focus:text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-2xl">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-xl font-black font-lora">Delete Suggestion?</AlertDialogTitle>
                            <AlertDialogDescription className="text-sm font-medium">This will remove "{song.title}" from the community list.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="gap-2">
                            <AlertDialogCancel className="rounded-xl font-black h-10 px-4">Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteSongSuggestion(song.id)} className="bg-destructive hover:bg-destructive/90 rounded-xl font-black h-10 px-4">Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            );
          }) : (
            <div className="text-center py-14 px-4 bg-muted/30 rounded-3xl border-2 border-dashed border-border">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Music className="h-6 w-6" />
              </span>
              <p className="text-base font-black text-foreground font-lora">
                {searchTerm ? "No songs match your search." : !user ? "Log in to see the ballot." : "The ballot is empty for now."}
              </p>
              <p className="text-sm font-medium text-muted-foreground mt-1">
                {searchTerm ? "Try a different title or artist." : !user ? "Sign in as a member and the shortlist will be right here." : "Check back soon, the shortlist is on its way."}
              </p>
            </div>
          )}
        </div>
      </CardContent>

      {editingSong && (
        <Dialog open={isEditSongDialogOpen} onOpenChange={setIsEditSongDialogOpen}>
          <DialogContent className="sm:max-w-[400px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-black font-lora">Edit Suggestion</DialogTitle>
            </DialogHeader>
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(handleEditSongSubmit)} className="space-y-4 py-4">
                <FormField control={editForm.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Song Title</FormLabel><FormControl><Input {...field} className="h-10 rounded-xl font-bold" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={editForm.control} name="artist" render={({ field }) => (
                  <FormItem><FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Artist</FormLabel><FormControl><Input {...field} className="h-10 rounded-xl font-bold" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={editForm.control} name="reason" render={({ field }) => (
                  <FormItem><FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Why this song?</FormLabel><FormControl><Textarea {...field} className="min-h-[100px] rounded-xl font-medium" /></FormControl><FormMessage /></FormItem>
                )} />
                <DialogFooter>
                  <Button type="submit" className="w-full h-12 font-black text-base rounded-xl shadow-lg" disabled={editForm.formState.isSubmitting}>Save Changes</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};

export default SongVotingList;