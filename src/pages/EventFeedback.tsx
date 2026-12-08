"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/integrations/supabase/auth";
import { showSuccess, showError } from "@/utils/toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, CheckCircle2, MapPin, Music, EyeOff, UserPlus, Search, Calendar, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSaturday, isSunday, parseISO } from "date-fns";
import BackButton from "@/components/ui/BackButton";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const feedbackSchema = z.object({
  event_id: z.string().min(1, "Please select which event you attended"),
  overall_feeling: z.string().min(1, "Please select how the session felt"),
  is_first_time: z.boolean().optional(),
  how_heard: z.string().optional(),
  what_worked: z.array(z.string()).optional(),
  difficulty: z.string().optional(),
  enjoyed_most: z.string().optional(),
  improvements: z.string().optional(),
  venue_feedback: z.string().optional(),
  repertoire_feedback: z.string().optional(),
  time_slot_rating: z.string().optional(),
  future_ideas: z.string().optional(),
  price_point: z.string().optional(),
  interest_next_month: z.array(z.string()).optional(),
  best_times_ongoing: z.array(z.string()).optional(),
  regular_attendance_interest: z.string().optional(),
  attendance_frequency: z.string().optional(),
  recommend_score: z.string().min(1, "Please provide a score"),
  bring_friend: z.string().optional(),
  come_back: z.string().optional(),
  contact_name: z.string().optional(),
  contact_email: z.string().email("Please enter a valid email address").optional().or(z.literal("")),
  additional_comments: z.string().optional(),
  is_anonymous: z.boolean().default(false),
});

type FeedbackFormData = z.infer<typeof feedbackSchema>;

const EventFeedback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { eventId: routeEventId } = useParams();
  const urlEventId = routeEventId || searchParams.get("eventId");
  const { user, loading: loadingSession } = useSession();
  const navigate = useNavigate();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { data: pastEvents, isLoading: loadingEvents, isError: eventsError, refetch: refetchEvents } = useQuery({
    queryKey: ["pastEventsForFeedback"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("id, title, date")
        .lte("date", new Date().toISOString())
        .order("date", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const form = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      event_id: urlEventId || "",
      interest_next_month: [],
      best_times_ongoing: [],
      is_anonymous: false,
    },
  });

  useEffect(() => {
    if (urlEventId) {
      form.setValue("event_id", urlEventId);
    }
  }, [urlEventId, form]);

  const selectedEventId = form.watch("event_id");
  const isAnonymous = form.watch("is_anonymous");
  const selectedEvent = useMemo(() => 
    pastEvents?.find(e => e.id === selectedEventId),
    [pastEvents, selectedEventId]
  );

  const nextMonthData = useMemo(() => {
    if (!selectedEvent?.date) return { monthName: "Next Month", dates: [] };
    const eventDate = new Date(selectedEvent.date);
    const nextMonth = addMonths(eventDate, 1);
    const monthName = format(nextMonth, "MMMM");
    const start = startOfMonth(nextMonth);
    const end = endOfMonth(start);
    const allDays = eachDayOfInterval({ start, end });
    const weekends = allDays
      .filter(day => isSaturday(day) || isSunday(day))
      .map(day => format(day, "EEEE MMMM do"));
    return { monthName, dates: weekends };
  }, [selectedEvent?.date]);

  const onSubmit = async (data: FeedbackFormData) => {
    try {
      const { error } = await supabase.from("event_feedback").insert({
        event_id: data.event_id,
        user_id: user?.id || null,
        overall_feeling: data.overall_feeling,
        is_first_time: data.is_first_time ?? false,
        how_heard: data.how_heard || null,
        what_worked: data.what_worked || null,
        difficulty: data.difficulty || null,
        venue_feedback: data.venue_feedback || null,
        repertoire_feedback: data.repertoire_feedback || null,
        enjoyed_most: data.enjoyed_most || null,
        improvements: data.improvements || null,
        time_slot_rating: data.time_slot_rating || null,
        future_ideas: data.future_ideas || null,
        price_point: data.price_point || null,
        interest_next_month: data.interest_next_month,
        best_times_ongoing: data.best_times_ongoing,
        regular_attendance_interest: data.regular_attendance_interest || null,
        attendance_frequency: data.attendance_frequency || null,
        recommend_score: parseInt(data.recommend_score),
        bring_friend: data.bring_friend || null,
        come_back: data.come_back || null,
        contact_name: data.is_anonymous ? null : (data.contact_name || null),
        contact_email: data.is_anonymous ? null : (data.contact_email || null),
        additional_comments: data.additional_comments || null,
        is_anonymous: data.is_anonymous,
      });
      if (error) throw error;
      showSuccess("Thank you for your feedback!");
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error: unknown) {
      showError("Failed to submit feedback: " + (error instanceof Error ? error.message : "Unknown error"));
    }
  };

  if (loadingSession || loadingEvents) {
    return (
      <div className="py-20 px-4 text-center" role="status" aria-live="polite">
        <Loader2 className="animate-spin h-10 w-10 mx-auto text-primary" />
        <p className="mt-4 text-sm font-bold uppercase tracking-widest text-muted-foreground">Loading your sessions...</p>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="py-20 px-4 text-center space-y-8">
        <div className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 p-6 rounded-full w-20 h-20 flex items-center justify-center mx-auto shadow-lg"><CheckCircle2 className="h-10 w-10" /></div>
        <h1 className="text-4xl font-black font-lora">Thank you for sharing</h1>
        <p className="text-xl text-muted-foreground max-w-md mx-auto font-medium">Your feedback helps me make the next session even better. I really appreciate it.</p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Button size="lg" className="rounded-xl font-bold" onClick={() => navigate("/")}>Back to home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 px-4 sm:px-6 space-y-12 max-w-3xl mx-auto">
      <BackButton to="/" />
      
      <header className="space-y-4">
        <Badge className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Post-Session Feedback</Badge>
        <h1 className="text-4xl md:text-6xl font-black font-lora tracking-tighter">Share Your Thoughts</h1>
        <p className="text-xl text-muted-foreground font-medium">Help me make the next session even better.</p>
        <p className="text-sm text-muted-foreground font-medium">
          Only three answers are required: the session you attended, how it felt, and your recommendation score. Everything else is optional.
        </p>
      </header>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-16">
          
          <div className="space-y-8 p-5 md:p-8 bg-muted/30 rounded-[2rem] border border-border/50">
            <FormField
              control={form.control}
              name="event_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xl font-black font-lora flex items-center gap-2">
                    <Calendar className="h-6 w-6 text-primary" /> Which session did you attend?
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-14 rounded-xl text-lg font-bold border-2 border-primary/10 bg-background">
                        <SelectValue placeholder="Select an event..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-xl">
                      {pastEvents?.map((event) => (
                        <SelectItem key={event.id} value={event.id} className="font-bold py-3">
                          {event.title} ({format(parseISO(event.date), "MMM do, yyyy")})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                  {eventsError && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-muted-foreground">
                      <span>The session list didn't load just now.</span>
                      <Button type="button" variant="outline" size="sm" className="rounded-lg font-bold" onClick={() => refetchEvents()}>
                        Try again
                      </Button>
                    </div>
                  )}
                  {!eventsError && pastEvents?.length === 0 && (
                    <p className="text-sm text-muted-foreground">No past sessions found yet. Check back after your next session.</p>
                  )}
                </FormItem>
              )}
            />
          </div>

          {selectedEventId && (
            <div className="space-y-16 animate-fade-in-up">
              <div className="space-y-10">
                <div className="flex items-center gap-3">
                  <div className="h-6 w-1 bg-primary rounded-full" />
                  <h2 className="text-2xl font-black font-lora">The Experience</h2>
                </div>

                <FormField
                  control={form.control}
                  name="overall_feeling"
                  render={({ field }) => (
                    <FormItem className="space-y-6">
                      <FormLabel className="text-lg font-bold">How did the session feel for you overall?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {["Loved It", "Good", "Neutral", "Not for me"].map((option) => (
                            <FormItem key={option}>
                              <FormControl><RadioGroupItem value={option} className="sr-only" /></FormControl>
                              <FormLabel className={cn("flex flex-col items-center justify-center p-5 rounded-2xl border-2 cursor-pointer transition-all text-center font-black h-full focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background", field.value === option ? "border-primary bg-primary/5 text-primary shadow-lg" : "border-border bg-card hover:border-primary/20")}>{option}</FormLabel>
                            </FormItem>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <FormField
                    control={form.control}
                    name="is_first_time"
                    render={({ field }) => (
                      <FormItem className="space-y-4">
                        <FormLabel className="text-lg font-bold flex items-center gap-2"><UserPlus className="h-5 w-5 text-primary" /> Was this your first time?</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={(val) => field.onChange(val === "true")}
                            value={field.value === true ? "true" : field.value === false ? "false" : ""}
                            className="flex flex-wrap gap-x-6 gap-y-3"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="true" id="first-yes" />
                              <FormLabel htmlFor="first-yes" className="font-bold">Yes, first time!</FormLabel>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="false" id="first-no" />
                              <FormLabel htmlFor="first-no" className="font-bold">No, I'm a regular.</FormLabel>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="how_heard"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold flex items-center gap-2"><Search className="h-5 w-5 text-primary" /> How did you hear about us?</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger className="rounded-xl h-12 font-bold"><SelectValue placeholder="Select source" /></SelectTrigger></FormControl>
                          <SelectContent className="rounded-xl">
                            {["Instagram", "Facebook", "Friend / Word of Mouth", "Email Newsletter", "Google Search", "Flyer / Poster", "Other"].map(opt => (<SelectItem key={opt} value={opt} className="font-bold">{opt}</SelectItem>))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <FormField
                    control={form.control}
                    name="enjoyed_most"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold">What did you enjoy most?</FormLabel>
                        <FormControl><Textarea placeholder="The harmonies, the people, the energy..." {...field} className="rounded-xl min-h-[120px] font-medium" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="improvements"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold">What could be improved?</FormLabel>
                        <FormControl><Textarea placeholder="Anything that didn't quite land..." {...field} className="rounded-xl min-h-[120px] font-medium" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="what_worked"
                  render={() => (
                    <FormItem>
                      <FormLabel className="text-lg font-bold">What worked well? (Pick any)</FormLabel>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                        {["Warm-up", "Learning the parts", "The harmonies", "Pace", "The group energy", "Song choice", "The room"].map((opt) => (
                          <FormField key={opt} control={form.control} name="what_worked" render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-3 rounded-xl bg-background border border-border/50">
                              <FormControl><Checkbox checked={field.value?.includes(opt)} onCheckedChange={(checked) => checked ? field.onChange([...(field.value || []), opt]) : field.onChange(field.value?.filter((v) => v !== opt))} /></FormControl>
                              <FormLabel className="font-bold cursor-pointer text-sm">{opt}</FormLabel>
                            </FormItem>
                          )} />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="difficulty"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-bold">How was the level of the singing?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger className="rounded-xl h-12 font-bold"><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                        <SelectContent className="rounded-xl">
                          {["Too easy", "Just right", "A bit hard", "Too hard"].map(opt => (<SelectItem key={opt} value={opt} className="font-bold">{opt}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-10">
                <div className="flex items-center gap-3">
                  <div className="h-6 w-1 bg-primary rounded-full" />
                  <h2 className="text-2xl font-black font-lora">Logistics</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <FormField
                    control={form.control}
                    name="venue_feedback"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /> The Venue</FormLabel>
                        <FormControl><Textarea placeholder="Location, acoustics, comfort..." {...field} className="rounded-xl min-h-[100px] font-medium" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="repertoire_feedback"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold flex items-center gap-2"><Music className="h-5 w-5 text-primary" /> The Repertoire</FormLabel>
                        <FormControl><Textarea placeholder="Song choice, difficulty, style..." {...field} className="rounded-xl min-h-[100px] font-medium" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <FormField
                    control={form.control}
                    name="time_slot_rating"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold">10am to 1pm time slot</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger className="rounded-xl h-12 font-bold"><SelectValue placeholder="How was the timing?" /></SelectTrigger></FormControl>
                          <SelectContent className="rounded-xl">
                            {["Perfect", "A bit early", "A bit late", "Too long", "Too short", "Other"].map(opt => (<SelectItem key={opt} value={opt} className="font-bold">{opt}</SelectItem>))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="price_point"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold">Price point ($30)</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger className="rounded-xl h-12 font-bold"><SelectValue placeholder="Does the price feel right?" /></SelectTrigger></FormControl>
                          <SelectContent className="rounded-xl">
                            {["Perfect", "A bit high", "A bit low", "Other"].map(opt => (<SelectItem key={opt} value={opt} className="font-bold">{opt}</SelectItem>))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-10 p-5 md:p-8 bg-muted/30 rounded-[2rem] border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="h-6 w-1 bg-primary rounded-full" />
                  <h2 className="text-2xl font-black font-lora">Planning Ahead</h2>
                </div>

                <FormField
                  control={form.control}
                  name="future_ideas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-bold flex items-center gap-2"><Music className="h-5 w-5 text-primary" /> Any songs or styles for next time?</FormLabel>
                      <FormControl><Textarea placeholder="I'd love to sing some..." {...field} className="rounded-xl min-h-[100px] bg-background font-medium" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="interest_next_month"
                  render={() => (
                    <FormItem>
                      <FormLabel className="text-sm font-black uppercase tracking-widest text-muted-foreground">Would you be free for another session in {nextMonthData.monthName}?</FormLabel>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                        {nextMonthData.dates.map((dateStr) => (
                          <FormField key={dateStr} control={form.control} name="interest_next_month" render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 rounded-xl bg-background border border-border/50 hover:border-primary/30 transition-all shadow-sm">
                              <FormControl><Checkbox checked={field.value?.includes(dateStr)} onCheckedChange={(checked) => checked ? field.onChange([...(field.value || []), dateStr]) : field.onChange(field.value?.filter((value) => value !== dateStr))} /></FormControl>
                              <FormLabel className="font-bold cursor-pointer">{dateStr}</FormLabel>
                            </FormItem>
                          )} />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="best_times_ongoing"
                  render={() => (
                    <FormItem>
                      <FormLabel className="text-lg font-bold flex items-center gap-2"><Clock className="h-5 w-5 text-primary" /> What times of day work best for you for ongoing sessions? (Select all that apply)</FormLabel>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                        {["Morning (10am - 1pm)", "Afternoon (2pm - 5pm)", "Evening (7pm - 10pm)", "Weekends"].map((timeStr) => (
                          <FormField key={timeStr} control={form.control} name="best_times_ongoing" render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 rounded-xl bg-background border border-border/50 hover:border-primary/30 transition-all shadow-sm">
                              <FormControl>
                                <Checkbox 
                                  checked={field.value?.includes(timeStr)} 
                                  onCheckedChange={(checked) => 
                                    checked 
                                      ? field.onChange([...(field.value || []), timeStr]) 
                                      : field.onChange(field.value?.filter((value) => value !== timeStr))
                                  } 
                                />
                              </FormControl>
                              <FormLabel className="font-bold cursor-pointer">{timeStr}</FormLabel>
                            </FormItem>
                          )} />
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <FormField
                    control={form.control}
                    name="regular_attendance_interest"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold">Interest in regular sessions?</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger className="rounded-xl h-12 bg-background font-bold"><SelectValue placeholder="Select interest level" /></SelectTrigger></FormControl>
                          <SelectContent className="rounded-xl">
                            {["Very Interested", "Somewhat Interested", "Neutral", "Not for me"].map(opt => (<SelectItem key={opt} value={opt} className="font-bold">{opt}</SelectItem>))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="attendance_frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-lg font-bold">Preferred Frequency?</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger className="rounded-xl h-12 bg-background font-bold"><SelectValue placeholder="How often?" /></SelectTrigger></FormControl>
                          <SelectContent className="rounded-xl">
                            {["Weekly", "Fortnightly", "Monthly", "Occasionally"].map(opt => (<SelectItem key={opt} value={opt} className="font-bold">{opt}</SelectItem>))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <FormField
                control={form.control}
                name="recommend_score"
                render={({ field }) => (
                  <FormItem className="space-y-8">
                    <FormLabel className="text-2xl font-black font-lora text-center block">How likely are you to recommend this to a friend?</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-5 gap-2 sm:flex sm:justify-between">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <button
                            key={num}
                            type="button"
                            aria-pressed={field.value === num.toString()}
                            aria-label={`${num} out of 10`}
                            onClick={() => field.onChange(num.toString())}
                            className={cn(
                              "h-12 sm:h-14 sm:flex-1 rounded-xl font-black transition-all border-2",
                              field.value === num.toString()
                                ? "bg-primary border-primary text-primary-foreground shadow-lg sm:scale-110"
                                : "bg-background border-border text-muted-foreground hover:border-primary/40"
                            )}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </FormControl>
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">
                      <span>Not Likely</span>
                      <span>Extremely Likely</span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <FormField
                  control={form.control}
                  name="bring_friend"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-bold">Would you bring a friend next time?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger className="rounded-xl h-12 font-bold"><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                        <SelectContent className="rounded-xl">
                          {["Yes, definitely", "Maybe", "Not this time"].map(opt => (<SelectItem key={opt} value={opt} className="font-bold">{opt}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="come_back"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-bold">What would make you come back?</FormLabel>
                      <FormControl><Textarea placeholder="More songs, a different time, a friend..." {...field} className="rounded-xl min-h-[100px] font-medium" /></FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 p-5 md:p-8 bg-muted/30 rounded-[2rem] border border-border/50">
                <FormField
                  control={form.control}
                  name="contact_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-bold">Your name (optional)</FormLabel>
                      <FormControl><Input placeholder="So I can say hello next time" {...field} disabled={isAnonymous} className="rounded-xl h-12 font-medium disabled:opacity-60" /></FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contact_email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-lg font-bold">Your email (optional)</FormLabel>
                      <FormControl><Input type="email" placeholder="For a personal follow up" {...field} disabled={isAnonymous} className="rounded-xl h-12 font-medium disabled:opacity-60" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {isAnonymous && (
                  <p className="md:col-span-2 text-sm font-medium text-muted-foreground">
                    You've chosen to stay anonymous, so your name and email won't be saved.
                  </p>
                )}
              </div>

              <FormField
                control={form.control}
                name="is_anonymous"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-4 space-y-0 rounded-[2rem] border-2 border-primary/10 p-5 md:p-8 bg-primary/5">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="h-6 w-6 rounded-lg border-2"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-xl font-black flex items-center gap-2">
                        <EyeOff className="h-5 w-5 text-primary" /> Submit Anonymously
                      </FormLabel>
                      <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                        If checked, your name will not be visible to Daniele.
                      </p>
                    </div>
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-16 md:h-20 text-xl md:text-2xl font-black rounded-2xl md:rounded-[2rem] shadow-2xl transition-all hover:scale-[1.02] active:scale-[0.98]" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <><Loader2 className="mr-3 h-8 w-8 animate-spin" /> Submitting...</> : "Send My Feedback"}
              </Button>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
};

export default EventFeedback;