"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertTriangle,
  Camera,
  Check,
  Copy,
  Download,
  Link as LinkIcon,
  RefreshCw,
} from "lucide-react";
import {
  differenceInDays,
  format,
  isValid,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns";
import Section from "@/components/ui/section";
import { showError, showSuccess } from "@/utils/toast";

export interface InstagramPostGeneratorProps {
  eventId: string;
  eventTitle: string;
  eventDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  mainSong?: string | null;
  humanitixLink?: string | null;
}

const POST_SIZES = {
  square: { width: 1080, height: 1080, label: "Square" },
  portrait: { width: 1080, height: 1350, label: "Portrait" },
  story: { width: 1080, height: 1920, label: "Story" },
  banner: { width: 1920, height: 900, label: "Banner" },
  flyer: { width: 1240, height: 1748, label: "A6 flyer" },
} as const;
type PostSize = keyof typeof POST_SIZES;
type PostLayout = "song" | "announcement" | "reveal" | "brand";

const SEQUENCE_STEPS: {
  id: string;
  title: string;
  when: string;
  description: string;
  layout: PostLayout;
  size: PostSize;
}[] = [
  {
    id: "announcement",
    title: "Announcement",
    when: "2 to 3 weeks out",
    description: "Tickets live. Save the date, swipe for the song.",
    layout: "announcement",
    size: "square",
  },
  {
    id: "reveal",
    title: "Song reveal",
    when: "Slide 2, or when chosen",
    description: "Reveal the song. Early bird line at the bottom.",
    layout: "reveal",
    size: "portrait",
  },
  {
    id: "song",
    title: "Song post",
    when: "About a week out",
    description: "Full details: date, time, venue, booking link.",
    layout: "song",
    size: "square",
  },
  {
    id: "banner",
    title: "Logo banner",
    when: "Any time",
    description: "Just the lockup, for headers and wide placements.",
    layout: "brand",
    size: "banner",
  },
];

function loadDoneSteps(eventId: string): string[] {
  try {
    const raw = localStorage.getItem(`resonance-post-sequence-${eventId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function saveDoneSteps(eventId: string, steps: string[]) {
  try {
    localStorage.setItem(
      `resonance-post-sequence-${eventId}`,
      JSON.stringify(steps),
    );
  } catch {
    // Storage unavailable (private mode etc). Tracking is best-effort only.
  }
}
const INK = "#2E2019";
const LINK_PINK = "#B43C86";
const PINK_WASH = "#FBF0F7";
const SERIF = '"Playfair Display", Georgia, serif';
const SANS = 'Poppins, "Segoe UI", sans-serif';

type EditableFields = {
  brandName: string;
  brandLine: string;
  song: string;
  dateLine: string;
  timeLine: string;
  venue: string;
  tagline: string;
};

const DEFAULT_BRAND_NAME = "Resonance";
const DEFAULT_BRAND_LINE = "Melbourne's conscious pop-up choir";
// Footer line is hidden by default: empty means nothing prints on the image.
const DEFAULT_TAGLINE = "";

function sequenceDateForStep(
  stepId: string,
  eventDateIso?: string | null,
): Date | null {
  if (!eventDateIso) return null;
  const eventDate = parseISO(eventDateIso);
  if (!isValid(eventDate)) return null;
  if (stepId === "announcement" || stepId === "reveal")
    return subDays(eventDate, 21);
  if (stepId === "song") return subDays(eventDate, 7);
  return null;
}

function formatDateLine(isoDate?: string | null): string {
  if (!isoDate) return "";
  const parsed = parseISO(isoDate);
  if (!isValid(parsed)) return "";
  return format(parsed, "EEEE d MMMM yyyy");
}

function normalizeTimeToken(raw: string): string {
  const clean = raw.trim();
  const match = clean.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i);
  if (!match) return clean;
  const hour = match[1];
  const minutes = match[2] || "00";
  const meridiem = match[3].toUpperCase();
  return minutes === "00" ? `${hour}${meridiem}` : `${hour}:${minutes}${meridiem}`;
}

function buildTimeLine(start?: string | null, end?: string | null): string {
  const startClean = start?.trim() ? normalizeTimeToken(start) : "";
  const endClean = end?.trim() ? normalizeTimeToken(end) : "";
  if (startClean && endClean) return `${startClean} - ${endClean}`;
  return startClean || endClean;
}

function stripScheme(url?: string | null): string {
  if (!url) return "";
  return url.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

function songHashtag(song: string): string {
  const core = song.split("(")[0] || "";
  const words = core
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  const joined = words.join("");
  return joined.length >= 4 ? `#${joined}` : "";
}

function parseSongCredit(songRaw: string): { title: string; artist: string } {
  let core = songRaw.trim();
  for (const separator of [
    ` ${String.fromCharCode(8211)} `,
    ` ${String.fromCharCode(8212)} `,
    " - ",
  ]) {
    const separatorIndex = core.indexOf(separator);
    if (separatorIndex >= 0) core = core.slice(0, separatorIndex).trim();
  }
  const match = core.match(/\(([^)]+)\)/);
  const artist = match ? match[1].trim() : "";
  const title = core.split("(")[0].trim() || core;
  return { title, artist };
}

function buildCaption(
  fields: EditableFields,
  bookingUrl?: string | null,
  layout: PostLayout = "song",
): string {
  const song = fields.song.trim();
  const dateLine = fields.dateLine.trim();
  const timeLine = fields.timeLine.trim();
  const venue = fields.venue.trim();
  const link = bookingUrl?.trim() || "";

  const revealCredit = parseSongCredit(song);
  const intro =
    layout === "announcement"
      ? "A new Resonance session is coming up. 🎶"
      : layout === "reveal"
        ? revealCredit.title
          ? `This time we're singing ${revealCredit.title}${revealCredit.artist ? ` by ${revealCredit.artist}` : ""}. 🎶`
          : "Our next session is coming up. 🎶"
        : song
          ? `Our next song is ${song}. 🎶`
          : "Our next session is coming up. 🎶";

  let joinLine = "Join us";
  if (dateLine) joinLine += ` on ${dateLine}`;
  if (timeLine) joinLine += `${dateLine ? "," : ""} ${timeLine}`;
  if (venue) joinLine += ` at ${venue}`;
  joinLine += ".";

  const hashtags = [
    "#ResonanceChoir",
    "#PopUpChoir",
    "#MelbourneChoir",
    "#MelbourneSingers",
    "#CommunityChoir",
    "#SingTogether",
    "#MelbourneEvents",
  ];
  if (/armadale/i.test(venue)) hashtags.push("#Armadale", "#Stonnington");
  const songTag =
    layout === "song" || layout === "reveal" ? songHashtag(song) : "";
  if (songTag) hashtags.push(songTag);

  const bookingLine = link
    ? `Book your spot: ${link}`
    : "Bookings are open via the link in bio.";

  if (layout === "brand") {
    const brandLines: string[] = [
      "Resonance is Melbourne's conscious pop-up choir. 🎶",
      "",
    ];
    if (dateLine || venue) {
      brandLines.push(joinLine, "");
    }
    brandLines.push(
      "Come as you are. All are welcome.",
      "",
      bookingLine,
      "",
      hashtags.join(" "),
    );
    return brandLines.join("\n");
  }

  return [
    intro,
    "",
    joinLine,
    "",
    "We learn in four part harmony together, at the piano, on the day.",
    "",
    "Come as you are. All are welcome.",
    "",
    bookingLine,
    "",
    hashtags.join(" "),
  ].join("\n");
}

function defaultsFromProps(props: InstagramPostGeneratorProps): EditableFields {
  return {
    brandName: DEFAULT_BRAND_NAME,
    brandLine: DEFAULT_BRAND_LINE,
    song: props.mainSong?.trim() || "",
    dateLine: formatDateLine(props.eventDate),
    timeLine: buildTimeLine(props.startTime, props.endTime),
    venue: props.location?.trim() || "",
    tagline: DEFAULT_TAGLINE,
  };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth || !current) {
        current = test;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, value: string) {
  const target = ctx as unknown as { letterSpacing?: string };
  if ("letterSpacing" in target) target.letterSpacing = value;
}

type TextBlock = {
  kind: "text";
  lines: string[];
  font: string;
  color: string;
  alpha?: number;
  letterSpacing?: string;
  lineHeight: number;
  spaceBefore: number;
};

type RuleBlock = {
  kind: "rule";
  width: number;
  height: number;
  color: string;
  alpha: number;
  spaceBefore: number;
};

type ImageBlock = {
  kind: "image";
  image: HTMLImageElement;
  width: number;
  height: number;
  spaceBefore: number;
};

type Block = TextBlock | RuleBlock | ImageBlock;

const InstagramPostGenerator: React.FC<InstagramPostGeneratorProps> = (props) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fields, setFields] = useState<EditableFields>(() =>
    defaultsFromProps(props),
  );
  // Booking URL hidden by default: tick the box to print it on the image.
  const [showBooking, setShowBooking] = useState<boolean>(false);
  const [caption, setCaption] = useState<string>(() =>
    buildCaption(defaultsFromProps(props), props.humanitixLink),
  );
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [bgFailed, setBgFailed] = useState(false);
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const [postSize, setPostSize] = useState<PostSize>("square");
  const [postLayout, setPostLayout] = useState<PostLayout>("song");
  const [doneSteps, setDoneSteps] = useState<string[]>(() =>
    loadDoneSteps(props.eventId),
  );
  const [revealLine, setRevealLine] = useState(
    "Just come and sing.",
  );
  const [bottomLine, setBottomLine] = useState("Early bird $30 · Link in bio");
  const [fontsReady, setFontsReady] = useState(false);

  // Reset the editor when the selected event changes. Field edits made for one
  // event must never leak into the next one.
  const lastEventIdRef = useRef(props.eventId);
  useEffect(() => {
    if (lastEventIdRef.current === props.eventId) return;
    lastEventIdRef.current = props.eventId;
    const next = defaultsFromProps(props);
    setFields(next);
    setCaption(buildCaption(next, props.humanitixLink, postLayout));
    setShowBooking(false);
    setDoneSteps(loadDoneSteps(props.eventId));
    // props identity changes on each workbench render only through eventId guard
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.eventId]);

  // Safeguard: if this event's source values arrive or change after mount
  // (for example a refetch landing after the panel opened), refill any field
  // that is still empty from the event. Never overwrites typed text, and
  // event switches are handled by the reset above.
  const lastSourceRef = useRef({
    eventId: props.eventId,
    date: props.eventDate,
    start: props.startTime,
    end: props.endTime,
    location: props.location,
    song: props.mainSong,
  });
  useEffect(() => {
    const prev = lastSourceRef.current;
    const sameEvent = prev.eventId === props.eventId;
    lastSourceRef.current = {
      eventId: props.eventId,
      date: props.eventDate,
      start: props.startTime,
      end: props.endTime,
      location: props.location,
      song: props.mainSong,
    };
    if (!sameEvent) return;
    setFields((cur) => {
      let next = cur;
      const fill = (key: keyof EditableFields, incoming: string) => {
        if (incoming && !next[key].trim()) next = { ...next, [key]: incoming };
      };
      fill("dateLine", formatDateLine(props.eventDate));
      fill("timeLine", buildTimeLine(props.startTime, props.endTime));
      fill("venue", props.location?.trim() || "");
      fill("song", props.mainSong?.trim() || "");
      return next;
    });
  }, [
    props.eventId,
    props.eventDate,
    props.startTime,
    props.endTime,
    props.location,
    props.mainSong,
  ]);

  // Load the clean cloud artwork once (same origin, so the canvas can export).
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setBgImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setBgFailed(true);
    };
    img.src = "/texture-bg.png";
    return () => {
      cancelled = true;
    };
  }, []);

  // Load the real brand lockup (transparent PNG, same origin). If it ever
  // fails to load, the canvas falls back to typed brand text.
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLogoImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setLogoFailed(true);
    };
    img.src = "/logo-lockup-dark.png";
    return () => {
      cancelled = true;
    };
  }, []);

  // Wait for the webfonts so the canvas uses the same faces as the preview.
  useEffect(() => {
    let cancelled = false;
    const loads = [
      document.fonts.load('600 150px "Playfair Display"'),
      document.fonts.load('italic 600 80px "Playfair Display"'),
      document.fonts.load('italic 500 46px "Playfair Display"'),
      document.fonts.load('500 32px Poppins'),
      document.fonts.load('600 30px Poppins'),
      document.fonts.load('700 34px Poppins'),
    ];
    Promise.allSettled(loads).then(() => {
      if (!cancelled) setFontsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const bookingDisplay = useMemo(
    () => stripScheme(props.humanitixLink),
    [props.humanitixLink],
  );

  const missingRequired = useMemo(() => {
    const missing: string[] = [];
    if (
      (postLayout === "song" || postLayout === "reveal") &&
      !fields.song.trim()
    )
      missing.push("song");
    if (postLayout === "song" || postLayout === "announcement") {
      if (!fields.dateLine.trim()) missing.push("date");
      if (!fields.venue.trim()) missing.push("venue");
    }
    return missing;
  }, [postLayout, fields.song, fields.dateLine, fields.venue]);


  // Draw the post. This same canvas is what gets downloaded.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const canvasWidth = POST_SIZES[postSize].width;
    const canvasHeight = POST_SIZES[postSize].height;
    const centerX = canvasWidth / 2;
    const CONTENT_WIDTH =
      postSize === "banner" ? 1400 : postSize === "square" ? 900 : 920;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Background: cover-crop the wide cloud artwork to the post shape.
    if (bgImage) {
      const targetAspect = canvasWidth / canvasHeight;
      const sourceWidth = Math.min(
        bgImage.naturalWidth,
        bgImage.naturalHeight * targetAspect,
      );
      const sourceHeight = sourceWidth / targetAspect;
      const sx = Math.max(0, (bgImage.naturalWidth - sourceWidth) / 2);
      const sy = Math.max(0, (bgImage.naturalHeight - sourceHeight) / 2);
      ctx.drawImage(
        bgImage,
        sx,
        sy,
        sourceWidth,
        sourceHeight,
        0,
        0,
        canvasWidth,
        canvasHeight,
      );
    } else {
      ctx.fillStyle = PINK_WASH;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    // A gentle wash keeps the dark text readable over the busiest clouds.
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const blocks: Block[] = [];

    if (
      logoImage &&
      postLayout !== "reveal" &&
      postLayout !== "brand"
    ) {
      const logoWidth =
        postSize === "banner" ? 1080 : postSize === "square" ? 800 : 840;
      const logoHeight =
        logoWidth * (logoImage.naturalHeight / logoImage.naturalWidth);
      blocks.push({
        kind: "image",
        image: logoImage,
        width: logoWidth,
        height: logoHeight,
        spaceBefore: 0,
      });
    } else if (
      logoFailed &&
      postLayout !== "reveal" &&
      postLayout !== "brand"
    ) {
      // Fallback only, used if the logo file cannot be loaded.
      if (fields.brandName.trim()) {
        blocks.push({
          kind: "text",
          lines: [fields.brandName.trim()],
          font: `600 150px ${SERIF}`,
          color: INK,
          letterSpacing: "0px",
          lineHeight: 150,
          spaceBefore: 0,
        });
      }
      if (fields.brandLine.trim()) {
        blocks.push({
          kind: "text",
          lines: [fields.brandLine.trim().toUpperCase()],
          font: `600 30px ${SANS}`,
          color: INK,
          alpha: 0.82,
          letterSpacing: "7px",
          lineHeight: 40,
          spaceBefore: 6,
        });
      }
    }

    if (postLayout !== "reveal" && postLayout !== "brand") {
      blocks.push({
        kind: "rule",
        width: 430,
        height: 2,
        color: INK,
        alpha: 0.5,
        spaceBefore: 30,
      });
    }

    if (postLayout === "song" && fields.song.trim()) {
      blocks.push({
        kind: "text",
        lines: ["WE ARE SINGING"],
        font: `600 28px ${SANS}`,
        color: INK,
        alpha: 0.85,
        letterSpacing: "8px",
        lineHeight: 38,
        spaceBefore: 40,
      });

      const songCredit = parseSongCredit(fields.song);
      const songTitle = songCredit.title || fields.song.trim();
      const songSizes =
        postSize === "banner"
          ? [88, 80, 72, 64, 56, 48, 42, 38, 34]
          : [88, 80, 72, 64, 56, 48, 42];
      const maxSongLines = postSize === "banner" ? 1 : 3;
      let songSize = 42;
      let songLines: string[] = [];
      for (const size of songSizes) {
        ctx.font = `italic 600 ${size}px ${SERIF}`;
        setLetterSpacing(ctx, "0px");
        const wrapped = wrapText(ctx, songTitle, CONTENT_WIDTH);
        songSize = size;
        songLines = wrapped;
        if (wrapped.length <= maxSongLines) break;
      }
      if (songLines.length > 4) {
        songLines = songLines.slice(0, 4);
        songLines[3] = `${songLines[3].replace(/…$/, "")}…`;
      }

      blocks.push({
        kind: "text",
        lines: songLines,
        font: `italic 600 ${songSize}px ${SERIF}`,
        color: INK,
        letterSpacing: "0px",
        lineHeight: Math.round(songSize * 1.12),
        spaceBefore: 16,
      });

      if (songCredit.artist) {
        const artistText = `${songCredit.artist} · IN FOUR-PART HARMONY`;
        ctx.font = `600 26px ${SANS}`;
        setLetterSpacing(ctx, "6px");
        blocks.push({
          kind: "text",
          lines: wrapText(ctx, artistText.toUpperCase(), CONTENT_WIDTH),
          font: `600 26px ${SANS}`,
          color: INK,
          alpha: 0.82,
          letterSpacing: "6px",
          lineHeight: 36,
          spaceBefore: 20,
        });
      }
    }

    const datePart = fields.dateLine.trim().toUpperCase();
    const timePart = fields.timeLine.trim().toUpperCase();
    const dateTimeText = [datePart, timePart].filter(Boolean).join(" · ");

    if (postLayout === "brand") {
      if (logoImage) {
        const brandWidth = postSize === "banner" ? 1240 : 880;
        blocks.push({
          kind: "image",
          image: logoImage,
          width: brandWidth,
          height:
            brandWidth * (logoImage.naturalHeight / logoImage.naturalWidth),
          spaceBefore: 0,
        });
      } else if (logoFailed) {
        if (fields.brandName.trim()) {
          blocks.push({
            kind: "text",
            lines: [fields.brandName.trim()],
            font: `600 150px ${SERIF}`,
            color: INK,
            letterSpacing: "0px",
            lineHeight: 150,
            spaceBefore: 0,
          });
        }
        if (fields.brandLine.trim()) {
          blocks.push({
            kind: "text",
            lines: [fields.brandLine.trim().toUpperCase()],
            font: `600 30px ${SANS}`,
            color: INK,
            alpha: 0.82,
            letterSpacing: "7px",
            lineHeight: 40,
            spaceBefore: 6,
          });
        }
      }
    }

    if (postLayout === "reveal") {
      const credit = parseSongCredit(fields.song);
      const hasTitle = Boolean(credit.title);

      if (logoImage) {
        const markWidth = postSize === "banner" ? 520 : 400;
        blocks.push({
          kind: "image",
          image: logoImage,
          width: markWidth,
          height:
            markWidth * (logoImage.naturalHeight / logoImage.naturalWidth),
          spaceBefore: 0,
        });
      } else if (logoFailed) {
        blocks.push({
          kind: "text",
          lines: ["RESONANCE CHOIR"],
          font: `600 26px ${SANS}`,
          color: INK,
          alpha: 0.75,
          letterSpacing: "8px",
          lineHeight: 34,
          spaceBefore: 0,
        });
      }
      if (hasTitle) blocks.push({
        kind: "text",
        lines: ["THIS TIME WE'RE SINGING"],
        font: `600 30px ${SANS}`,
        color: INK,
        alpha: 0.85,
        letterSpacing: "10px",
        lineHeight: 40,
        spaceBefore: 36,
      });

      let revealSize = 44;
      let revealLines: string[] = [];
      for (const size of [108, 100, 92, 84, 76, 68, 60, 52, 44]) {
        ctx.font = `italic 600 ${size}px ${SERIF}`;
        setLetterSpacing(ctx, "0px");
        const wrapped = wrapText(ctx, credit.title, CONTENT_WIDTH);
        revealSize = size;
        revealLines = wrapped;
        if (wrapped.length <= 3) break;
      }
      if (revealLines.length > 3) {
        revealLines = revealLines.slice(0, 3);
        revealLines[2] = `${revealLines[2].replace(/…$/, "")}…`;
      }
      if (hasTitle) blocks.push({
        kind: "text",
        lines: revealLines.length ? revealLines : [credit.title],
        font: `italic 600 ${revealSize}px ${SERIF}`,
        color: INK,
        letterSpacing: "0px",
        lineHeight: Math.round(revealSize * 1.1),
        spaceBefore: 28,
      });

      const artistLine = `${credit.artist ? `${credit.artist} · ` : ""}IN FOUR-PART HARMONY`;
      ctx.font = `600 30px ${SANS}`;
      setLetterSpacing(ctx, "7px");
      if (hasTitle) blocks.push({
        kind: "text",
        lines: wrapText(ctx, artistLine.toUpperCase(), CONTENT_WIDTH),
        font: `600 30px ${SANS}`,
        color: INK,
        alpha: 0.85,
        letterSpacing: "7px",
        lineHeight: 42,
        spaceBefore: 30,
      });

      blocks.push({
        kind: "rule",
        width: 430,
        height: 2,
        color: INK,
        alpha: 0.5,
        spaceBefore: 36,
      });

      if (revealLine.trim()) {
        ctx.font = `italic 500 46px ${SERIF}`;
        setLetterSpacing(ctx, "0px");
        blocks.push({
          kind: "text",
          lines: wrapText(ctx, revealLine.trim(), CONTENT_WIDTH),
          font: `italic 500 46px ${SERIF}`,
          color: INK,
          letterSpacing: "0px",
          lineHeight: 58,
          spaceBefore: 40,
        });
      }

      if (bottomLine.trim()) {
        ctx.font = `600 28px ${SANS}`;
        setLetterSpacing(ctx, "7px");
        blocks.push({
          kind: "text",
          lines: wrapText(ctx, bottomLine.trim().toUpperCase(), CONTENT_WIDTH),
          font: `600 28px ${SANS}`,
          color: INK,
          alpha: 0.8,
          letterSpacing: "7px",
          lineHeight: 38,
          spaceBefore: 72,
        });
      }
    }

    if (postLayout === "announcement") {
      if (datePart) {
        ctx.font = `600 40px ${SANS}`;
        setLetterSpacing(ctx, "7px");
        blocks.push({
          kind: "text",
          lines: wrapText(ctx, datePart, CONTENT_WIDTH),
          font: `600 40px ${SANS}`,
          color: INK,
          letterSpacing: "7px",
          lineHeight: 54,
          spaceBefore: 44,
        });
      }
      const timeVenue = [timePart, fields.venue.trim().toUpperCase()]
        .filter(Boolean)
        .join(" · ");
      if (timeVenue) {
        ctx.font = `600 29px ${SANS}`;
        setLetterSpacing(ctx, "5px");
        blocks.push({
          kind: "text",
          lines: wrapText(ctx, timeVenue, CONTENT_WIDTH),
          font: `600 29px ${SANS}`,
          color: INK,
          alpha: 0.88,
          letterSpacing: "5px",
          lineHeight: 42,
          spaceBefore: 22,
        });
      }
      if (fields.tagline.trim()) {
        ctx.font = `600 24px ${SANS}`;
        setLetterSpacing(ctx, "5px");
        blocks.push({
          kind: "text",
          lines: wrapText(ctx, fields.tagline.trim().toUpperCase(), CONTENT_WIDTH),
          font: `600 24px ${SANS}`,
          color: INK,
          alpha: 0.72,
          letterSpacing: "5px",
          lineHeight: 34,
          spaceBefore: 58,
        });
      }
      if (bottomLine.trim()) {
        ctx.font = `600 24px ${SANS}`;
        setLetterSpacing(ctx, "5px");
        blocks.push({
          kind: "text",
          lines: wrapText(ctx, bottomLine.trim().toUpperCase(), CONTENT_WIDTH),
          font: `600 24px ${SANS}`,
          color: INK,
          alpha: 0.82,
          letterSpacing: "5px",
          lineHeight: 34,
          spaceBefore: 26,
        });
      }
    }

    if (postLayout === "song" && dateTimeText) {
      ctx.font = `700 32px ${SANS}`;
      setLetterSpacing(ctx, "3px");
      // Keep date and time together on one line when they fit. When they do
      // not, put the time on its own line rather than orphaning a fragment.
      const detailLines =
        ctx.measureText(dateTimeText).width <= CONTENT_WIDTH
          ? [dateTimeText]
          : [
              ...wrapText(ctx, datePart, CONTENT_WIDTH),
              ...wrapText(ctx, timePart, CONTENT_WIDTH),
            ].filter(Boolean);
      blocks.push({
        kind: "text",
        lines: detailLines,
        font: `700 32px ${SANS}`,
        color: INK,
        letterSpacing: "3px",
        lineHeight: 42,
        spaceBefore: 48,
      });
    }

    if (postLayout === "song" && fields.venue.trim()) {
      ctx.font = `600 28px ${SANS}`;
      setLetterSpacing(ctx, "3px");
      blocks.push({
        kind: "text",
        lines: wrapText(ctx, fields.venue.trim().toUpperCase(), CONTENT_WIDTH),
        font: `600 28px ${SANS}`,
        color: INK,
        alpha: 0.82,
        letterSpacing: "3px",
        lineHeight: 40,
        spaceBefore: 14,
      });
    }

    if (postLayout === "song" && fields.tagline.trim()) {
      ctx.font = `600 29px ${SANS}`;
      setLetterSpacing(ctx, "0px");
      blocks.push({
        kind: "text",
        lines: wrapText(ctx, fields.tagline.trim(), CONTENT_WIDTH),
        font: `600 29px ${SANS}`,
        color: INK,
        letterSpacing: "0px",
        lineHeight: 40,
        spaceBefore: 42,
      });
    }

    if (
      (postLayout === "song" || postLayout === "announcement") &&
      showBooking &&
      bookingDisplay
    ) {
      let bookingSize = 28;
      for (let size = 28; size >= 18; size -= 2) {
        ctx.font = `600 ${size}px ${SANS}`;
        setLetterSpacing(ctx, "0px");
        bookingSize = size;
        if (ctx.measureText(bookingDisplay).width <= CONTENT_WIDTH) break;
      }
      blocks.push({
        kind: "text",
        lines: [bookingDisplay],
        font: `600 ${bookingSize}px ${SANS}`,
        color: LINK_PINK,
        letterSpacing: "0px",
        lineHeight: bookingSize + 8,
        spaceBefore: 20,
      });
    }

    const totalHeight = blocks.reduce((sum, block) => {
      const height =
        block.kind === "rule"
          ? block.height
          : block.kind === "image"
            ? block.height
            : block.lines.length * block.lineHeight;
      return sum + block.spaceBefore + height;
    }, 0);
    let y = Math.max(48, (canvasHeight - totalHeight) / 2);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (const block of blocks) {
      y += block.spaceBefore;
      if (block.kind === "rule") {
        ctx.globalAlpha = block.alpha;
        ctx.fillStyle = block.color;
        ctx.fillRect(centerX - block.width / 2, y, block.width, block.height);
        ctx.globalAlpha = 1;
        y += block.height;
        continue;
      }
      if (block.kind === "image") {
        ctx.save();
        ctx.shadowColor = "rgba(46, 32, 24, 0.35)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(
          block.image,
          centerX - block.width / 2,
          y,
          block.width,
          block.height,
        );
        ctx.restore();
        y += block.height;
        continue;
      }
      ctx.font = block.font;
      ctx.fillStyle = block.color;
      ctx.globalAlpha = block.alpha ?? 1;
      setLetterSpacing(ctx, block.letterSpacing || "0px");
      for (const line of block.lines) {
        ctx.fillText(line, centerX, y);
        y += block.lineHeight;
      }
      ctx.globalAlpha = 1;
    }
    setLetterSpacing(ctx, "0px");
  }, [
    fields,
    bgImage,
    logoImage,
    logoFailed,
    postSize,
    postLayout,
    revealLine,
    bottomLine,
    showBooking,
    bookingDisplay,
    fontsReady,
  ]);

  const updateField = (key: keyof EditableFields) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setFields((prev) => ({ ...prev, [key]: e.target.value }));

  const handleCopyCaption = async () => {
    if (!caption.trim()) {
      showError("Nothing to copy for the caption.");
      return;
    }
    try {
      await navigator.clipboard.writeText(caption);
      showSuccess("Caption copied to clipboard.");
    } catch {
      showError("Copy failed. Check browser permissions.");
    }
  };

  const handleRegenerateCaption = () => {
    setCaption(buildCaption(fields, props.humanitixLink, postLayout));
    showSuccess("Caption rebuilt from the fields above.");
  };

  const handleLayoutChange = (layout: PostLayout) => {
    setPostLayout(layout);
    setCaption(buildCaption(fields, props.humanitixLink, layout));
  };

  const handleApplySequenceStep = (step: (typeof SEQUENCE_STEPS)[number]) => {
    setPostSize(step.size);
    handleLayoutChange(step.layout);
  };

  const toggleDoneStep = (stepId: string) => {
    setDoneSteps((prev) => {
      const next = prev.includes(stepId)
        ? prev.filter((id) => id !== stepId)
        : [...prev, stepId];
      saveDoneSteps(props.eventId, next);
      return next;
    });
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        showError("Export failed. Please try again.");
        return;
      }
      const songSlug =
        fields.song
          .split("(")[0]
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "resonance";
      const dateSlug = props.eventDate || "session";
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const sizeSuffix =
        postSize === "portrait"
          ? "-portrait"
          : postSize === "story"
            ? "-story"
            : postSize === "banner"
              ? "-banner"
              : postSize === "flyer"
                ? "-a6"
                : "";
      const layoutSuffix = postLayout === "brand" ? "-brand" : "";
      link.download = `${songSlug}-${dateSlug}${sizeSuffix}${layoutSuffix}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      if (missingRequired.length > 0) {
        showSuccess(
          `Downloaded with missing ${missingRequired.join(", ")}. Review before posting.`,
        );
      } else {
        showSuccess("Instagram image downloaded. Review it before posting.");
      }
    }, "image/png");
  };

  return (
    <Section
      title="Instagram Post Generator"
      description="A post from this session's own details, with your Resonance logo on the cloud artwork. Review the image and caption, then post when ready."
      icon={<Camera className="h-4 w-4" />}
    >
      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-base font-black">Posting sequence</h4>
          <p className="text-xs font-bold text-muted-foreground">
            {doneSteps.length} of {SEQUENCE_STEPS.length} steps ticked off for
            this session
          </p>
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          Work through these in order. Tap Use to load a step in the
          generator below, then tick it off once posted.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {SEQUENCE_STEPS.map((step, index) => {
            const isDone = doneSteps.includes(step.id);
            const isActive =
              postLayout === step.layout && postSize === step.size;
            const stepDate = sequenceDateForStep(step.id, props.eventDate);
            const daysUntil = stepDate
              ? differenceInDays(startOfDay(stepDate), startOfDay(new Date()))
              : null;
            return (
              <div
                key={step.id}
                className={`space-y-2 rounded-2xl border p-4 ${
                  isDone
                    ? "border-primary/40 bg-primary/5"
                    : "border-border/60 bg-muted/20"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    Step {index + 1} · {step.when}
                  </p>
                  <button
                    type="button"
                    aria-pressed={isDone}
                    aria-label={`Tick off ${step.title}`}
                    onClick={() => toggleDoneStep(step.id)}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                      isDone
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-transparent hover:border-primary/50"
                    }`}
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
                <h5 className="font-black leading-tight">{step.title}</h5>
                {stepDate && (
                  <p className="text-xs font-black text-primary">
                    {format(stepDate, "EEE d MMM yyyy")}
                    {daysUntil === 0
                      ? " · today"
                      : daysUntil !== null && daysUntil > 0
                        ? ` · in ${daysUntil} day${daysUntil === 1 ? "" : "s"}`
                        : daysUntil !== null
                          ? ` · ${-daysUntil} day${daysUntil === -1 ? "" : "s"} ago`
                          : ""}
                  </p>
                )}
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant={isActive ? "default" : "outline"}
                  className="rounded-lg font-bold"
                  onClick={() => handleApplySequenceStep(step)}
                >
                  {isActive ? "Loaded below" : "Use this layout"}
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-3">
          <canvas
            ref={canvasRef}
            width={POST_SIZES[postSize].width}
            height={POST_SIZES[postSize].height}
            role="img"
            aria-label={`${POST_SIZES[postSize].label} Instagram preview for ${props.eventTitle}`}
            className={`h-auto rounded-2xl border border-border/60 shadow-sm ${
              postSize === "story"
                ? "w-full max-w-[405px] mx-auto block"
                : postSize === "portrait"
                  ? "w-full max-w-[560px] mx-auto block"
                  : "w-full"
            }`}
          />
          <p className="text-xs font-medium text-muted-foreground leading-relaxed">
            {POST_SIZES[postSize].width} by {POST_SIZES[postSize].height} PNG.
            Post on @daniele.buatti and invite @resonance.choir.melb as
            collaborator.
          </p>
          {bgFailed && (
            <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              The cloud artwork could not be loaded, so the preview is showing
              a plain pink wash. Check the connection and reload before
              exporting.
            </p>
          )}
        </div>

        <div className="space-y-5">
          <div className="space-y-1.5">
            <Label className="font-bold">Post size</Label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(POST_SIZES) as PostSize[]).map((size) => (
                <Button
                  key={size}
                  type="button"
                  variant={postSize === size ? "default" : "outline"}
                  aria-pressed={postSize === size}
                  className="rounded-xl font-bold"
                  onClick={() => setPostSize(size)}
                >
                  {POST_SIZES[size].label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Your Resonance logo lockup sits at the top, exactly as designed.
              Portrait suits the taller feed format, Story fills the phone
              screen.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label className="font-bold">Layout</Label>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={postLayout === "song" ? "default" : "outline"}
                aria-pressed={postLayout === "song"}
                className="rounded-xl font-bold"
                onClick={() => handleLayoutChange("song")}
              >
                Song post
              </Button>
              <Button
                type="button"
                variant={postLayout === "reveal" ? "default" : "outline"}
                aria-pressed={postLayout === "reveal"}
                className="rounded-xl font-bold"
                onClick={() => handleLayoutChange("reveal")}
              >
                Song reveal
              </Button>
              <Button
                type="button"
                variant={postLayout === "announcement" ? "default" : "outline"}
                aria-pressed={postLayout === "announcement"}
                className="rounded-xl font-bold"
                onClick={() => handleLayoutChange("announcement")}
              >
                Announcement
              </Button>
              <Button
                type="button"
                variant={postLayout === "brand" ? "default" : "outline"}
                aria-pressed={postLayout === "brand"}
                className="rounded-xl font-bold"
                onClick={() => handleLayoutChange("brand")}
              >
                Logo only
              </Button>
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              Song post shows logo, song and details. Song reveal is the
              minimal song announcement. Announcement is logo, date and
              venue. Logo only is just the lockup, for banners and headers.
            </p>
          </div>

          {postLayout === "reveal" && (
            <div className="space-y-1.5">
              <Label htmlFor="ig-reveal-line" className="font-bold">
                Reveal line
              </Label>
              <Input
                id="ig-reveal-line"
                value={revealLine}
                onChange={(e) => setRevealLine(e.target.value)}
                className="h-11 rounded-xl font-medium"
              />
            </div>
          )}

          {(postLayout === "reveal" || postLayout === "announcement") && (
            <div className="space-y-1.5">
              <Label htmlFor="ig-bottom-line" className="font-bold">
                Bottom line
              </Label>
              <Input
                id="ig-bottom-line"
                value={bottomLine}
                onChange={(e) => setBottomLine(e.target.value)}
                className="h-11 rounded-xl font-medium"
              />
              <p className="text-xs text-muted-foreground font-medium">
                Shown in spaced capitals at the bottom. Placeholder wording,
                so edit or clear it before posting if the details differ.
              </p>
            </div>
          )}

          {missingRequired.length > 0 && (
            <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
              <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              <p className="text-sm font-medium leading-relaxed">
                Still missing: {missingRequired.join(", ")}. Those lines stay
                blank on the image. Nothing is invented for you, and you can
                still export.
              </p>
            </div>
          )}

          {!props.humanitixLink && (
            <div className="flex gap-2.5 rounded-xl border border-border/60 bg-muted/30 px-4 py-3 text-muted-foreground">
              <LinkIcon className="h-4 w-4 mt-0.5 shrink-0" />
              <p className="text-sm font-medium leading-relaxed">
                No booking link is saved on this event yet, so the image will
                not show a booking URL.
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="ig-song" className="font-bold">Song</Label>
            <Textarea
              id="ig-song"
              value={fields.song}
              onChange={updateField("song")}
              placeholder="No song saved on this event yet. Type one to add it here."
              className="min-h-[76px] rounded-xl font-medium resize-y"
            />
            <p className="text-xs text-muted-foreground font-medium">
              Pulled from this event's song field. Edit freely before exporting.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ig-date" className="font-bold">Date</Label>
              <Input
                id="ig-date"
                value={fields.dateLine}
                onChange={updateField("dateLine")}
                placeholder="Add the date"
                className="h-11 rounded-xl font-medium"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ig-time" className="font-bold">Time (optional)</Label>
              <Input
                id="ig-time"
                value={fields.timeLine}
                onChange={updateField("timeLine")}
                placeholder="No time saved on this event"
                className="h-11 rounded-xl font-medium"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ig-venue" className="font-bold">Venue</Label>
            <Input
              id="ig-venue"
              value={fields.venue}
              onChange={updateField("venue")}
              placeholder="No venue saved on this event yet. Type one to add it here."
              className="h-11 rounded-xl font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ig-tagline" className="font-bold">Footer line</Label>
            <Input
              id="ig-tagline"
              value={fields.tagline}
              onChange={updateField("tagline")}
              placeholder="Optional. Hidden on the image until you type something."
              className="h-11 rounded-xl font-medium"
            />
          </div>

          {(postLayout === "song" || postLayout === "announcement") && (
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="ig-show-booking"
                checked={showBooking}
                onCheckedChange={(value) => setShowBooking(value === true)}
                disabled={!bookingDisplay}
              />
              <Label htmlFor="ig-show-booking" className="font-bold">
                Show booking link on the image
                {bookingDisplay ? (
                  <span className="block text-xs font-medium text-muted-foreground break-all">
                    {bookingDisplay}
                  </span>
                ) : null}
              </Label>
            </div>
          )}

          <div className="space-y-1.5 pt-1 border-t border-border/50">
            <div className="flex items-center justify-between gap-3 pt-2">
              <Label htmlFor="ig-caption" className="font-bold">Caption draft</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-lg font-bold"
                  onClick={handleRegenerateCaption}
                >
                  <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Rebuild
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-lg font-bold"
                  onClick={handleCopyCaption}
                >
                  <Copy className="h-3.5 w-3.5 mr-1.5" /> Copy caption
                </Button>
              </div>
            </div>
            <Textarea
              id="ig-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="min-h-[300px] rounded-xl font-medium resize-y leading-relaxed"
            />
            <p className="text-xs text-muted-foreground font-medium">
              Draft only. Nothing is posted or scheduled by this tool.
            </p>
          </div>

          <Button
            type="button"
            className="w-full h-12 rounded-xl font-black shadow-sm"
            onClick={handleExport}
          >
            <Download className="h-4 w-4 mr-2" /> Download PNG
          </Button>
        </div>
      </div>
    </Section>
  );
};

export default InstagramPostGenerator;
