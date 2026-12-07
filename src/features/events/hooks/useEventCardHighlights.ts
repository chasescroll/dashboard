"use client";

import { useEffect,useMemo,useState } from "react";
import type { IEventType } from "@/types/event";
import { formatNumber } from "@/utils/numberFormat";

export type EventHighlightKind = "fundraising" | "product" | "pr";

export interface EventHighlightItem {
  kind: EventHighlightKind;
  title: string;
  subtext: string;
  ctaLabel: string;
  bg: string;
  border: string;
  darkBg: string;
  darkBorder: string;
  iconBg: string;
  titleColor: string;
  darkTitleColor: string;
  subtextColor: string;
  darkSubtextColor: string;
  ctaColor: string;
  darkCtaColor: string;
}

export function useEventCardHighlights(event: IEventType, draft = false) {
  const [activeIndex, setActiveIndex] = useState(0);

  const highlights = useMemo<EventHighlightItem[]>(() => {
    if (draft || !event) return [];
    const list: EventHighlightItem[] = [];
    const currencySymbol = event?.currency === "USD" ? "$" : "₦";

    if (event?.donationEnabled && event?.donationName) {
      const target = Number(event?.donationTargetAmount || 0);
      const donated = Number(event?.totalDonated || 0);
      list.push({
        kind: "fundraising",
        title: event.donationName,
        subtext:
          target > 0
            ? `${formatNumber(donated, currencySymbol)} raised of ${formatNumber(target, currencySymbol)}`
            : "Support this cause",
        ctaLabel: "Donate",
        bg: "#FFF1F2",
        border: "#FECDD3",
        darkBg: "rgba(225, 29, 72, 0.14)",
        darkBorder: "rgba(225, 29, 72, 0.3)",
        iconBg: "#E11D48",
        titleColor: "#9F1239",
        darkTitleColor: "#FDA4AF",
        subtextColor: "#BE123C",
        darkSubtextColor: "#FECDD3",
        ctaColor: "#E11D48",
        darkCtaColor: "#FB7185",
      });
    }

    if (event?.affiliates && event.affiliates.length > 0) {
      const topPercent = event.affiliates[0]?.percent ?? 0;
      list.push({
        kind: "pr",
        title: "Become a Promoter",
        subtext:
          topPercent > 0
            ? `Earn ${topPercent}% commission per ticket`
            : "Earn rewards promoting this event",
        ctaLabel: "Join PR",
        bg: "#EEF2FF",
        border: "#C7D2FE",
        darkBg: "rgba(93, 112, 249, 0.14)",
        darkBorder: "rgba(93, 112, 249, 0.3)",
        iconBg: "#5D70F9",
        titleColor: "#3730A3",
        darkTitleColor: "#C7D2FE",
        subtextColor: "#4338CA",
        darkSubtextColor: "#A5B4FC",
        ctaColor: "#5D70F9",
        darkCtaColor: "#818CF8",
      });
    }

    return list;
  }, [event, draft]);

  const hasCarousel = highlights.length > 1;

  useEffect(() => {
    if (!hasCarousel) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % highlights.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [hasCarousel, highlights.length]);

  const currentHighlight = highlights[activeIndex] ?? highlights[0] ?? null;

  return {
    highlights,
    currentHighlight,
    activeIndex,
    setActiveIndex,
    hasCarousel,
  };
}
