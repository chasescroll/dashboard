"use client";

import { useMemo,useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchEvents,type FetchEventsParams } from "../api/eventsApi";
import { eventsQueryKeys } from "../api/queryKeys";
import { filterEventsByQuery,sortEventsByDate } from "../utils";

export function useEvents(initialParams: FetchEventsParams = {}) {
  const [search, setSearch] = useState(initialParams.search ?? "");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const query = useQuery({
    queryKey: eventsQueryKeys.list({
      search: initialParams.search,
      category: initialParams.category,
      page: initialParams.page,
    }),
    queryFn: () => fetchEvents(initialParams),
  });

  const events = useMemo(() => {
    const raw = query.data?.content ?? [];
    const filtered = filterEventsByQuery(raw, search);
    return sortEventsByDate(filtered, sortOrder);
  }, [query.data, search, sortOrder]);

  return {
    ...query,
    events,
    totalCount: query.data?.totalElements ?? 0,
    search,
    setSearch,
    sortOrder,
    setSortOrder,
  };
}
