export const eventsQueryKeys = {
  all: ["events"] as const,
  lists: () => [...eventsQueryKeys.all, "list"] as const,
  list: (filters: { search?: string; category?: string; page?: number }) =>
    [...eventsQueryKeys.lists(), filters] as const,
  detail: (id: string) => [...eventsQueryKeys.all, "detail", id] as const,
};
