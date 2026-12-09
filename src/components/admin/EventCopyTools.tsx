"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Mail, Link as LinkIcon, MessageSquareQuote, Megaphone, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { showSuccess, showError } from "@/utils/toast";
import Section from "@/components/ui/section";

interface EventCopyToolsProps {
  eventId: string;
  eventTitle: string;
  eventDate?: string;
  humanitixLink?: string | null;
  postText?: string;
  mainSong?: string | null;
}

const EventCopyTools: React.FC<EventCopyToolsProps> = ({
  eventId,
  eventTitle,
  eventDate,
  humanitixLink,
  postText,
  mainSong,
}) => {
  const { data: orders } = useQuery({
    queryKey: ["eventOrders", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_orders")
        .select("email")
        .eq("event_id", eventId);
      if (error) throw error;
      return data || [];
    },
    enabled: !!eventId,
  });

  const attendeeEmails = useMemo(() => {
    if (!orders) return "";
    const unique = Array.from(
      new Set(orders.map((o) => o.email?.toLowerCase().trim()).filter(Boolean) as string[])
    );
    return unique.join(", ");
  }, [orders]);

  // Built from this event's own fields only. No song names or links are
  // hardcoded, and lines are omitted when the event has no value for them.
  let songCore = mainSong?.trim() || "";
  for (const separator of [
    ` ${String.fromCharCode(8211)} `,
    ` ${String.fromCharCode(8212)} `,
    " - ",
  ]) {
    const separatorIndex = songCore.indexOf(separator);
    if (separatorIndex >= 0) {
      songCore = songCore.slice(0, separatorIndex).trim();
    }
  }
  const songRevealCaption = [
    "Our next song 🎶",
    ...(songCore ? ["", `We're singing ${songCore}.`] : []),
    "",
    "No experience needed and no music reading required. Just show up and sing together in a room full of warm voices.",
    ...(eventDate ? ["", `📅 ${eventDate}`] : []),
    ...(humanitixLink ? [`Grab your spot: ${humanitixLink.trim()}`] : []),
    "",
    "#ResonanceChoir #PopUpChoir #MelbourneChoir #MelbourneSingers #CommunityChoir #SingTogether",
  ].join("\n");

  const flashSaleEmail = `Subject: A little thank-you (15% off this session)\n\nHi friend,\n\nAs a thank-you for being part of the Resonance community, here's 15% off tickets to our next session${eventTitle ? ` (${eventTitle})` : ""}.\n\nUse code RESONANCE15 at checkout: ${humanitixLink || "https://events.humanitix.com/resonance-choir"}\n\nSee you in the room,\nDaniele`;

  const copy = async (text: string, label: string) => {
    if (!text) {
      showError(`Nothing to copy for ${label}.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showSuccess(`${label} copied to clipboard.`);
    } catch {
      showError("Copy failed. Check browser permissions.");
    }
  };

  const items = [
    { label: "Event post text", icon: <MessageSquareQuote className="h-4 w-4" />, text: postText || "", hint: "Social caption for this event" },
    { label: "Humanitix link", icon: <LinkIcon className="h-4 w-4" />, text: humanitixLink || "", hint: "Booking page URL" },
    { label: "Attendee emails", icon: <Users className="h-4 w-4" />, text: attendeeEmails, hint: "BCC list for email blasts" },
    { label: "Song reveal caption", icon: <Megaphone className="h-4 w-4" />, text: songRevealCaption, hint: "Instagram / Facebook post" },
    { label: "Flash sale email", icon: <Mail className="h-4 w-4" />, text: flashSaleEmail, hint: "Kit.com newsletter (15% off)" },
  ];

  return (
    <Section
      title="Quick Copy"
      description="One-click clipboard shortcuts for the copy you reuse most."
      icon={<Copy className="h-4 w-4" />}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item) => (
          <Button
            key={item.label}
            variant="outline"
            className="h-auto py-3 px-4 flex items-center justify-between gap-3 rounded-xl border-border/60 hover:bg-muted text-left"
            onClick={() => copy(item.text, item.label)}
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="text-muted-foreground shrink-0">{item.icon}</span>
              <span className="flex flex-col min-w-0">
                <span className="text-sm font-bold truncate">{item.label}</span>
                <span className="text-[10px] font-medium text-muted-foreground truncate">{item.hint}</span>
              </span>
            </span>
            <Copy className="h-3.5 w-3.5 opacity-50 shrink-0" />
          </Button>
        ))}
      </div>
    </Section>
  );
};

export default EventCopyTools;
