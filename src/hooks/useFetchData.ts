"use client";
import { fetchSecureData,fetchUnsecureData } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export const useFetchData = <T>({
  endpoint,
  params,
  id,
  queryKey = [],
  name,
  enable = true,
  refetchInterval,
}: {
  endpoint: string;
  name?: string;
  params?: any;
  id?: any;
  queryKey?: any;
  enable?: boolean;
  refetchInterval?: number | false;
}) => {
  const arr = [...queryKey];

  return useQuery({
    queryKey: [name, endpoint, id, ...arr],
    queryFn: () => fetchSecureData<T>(endpoint, params),
    enabled: enable,
    refetchInterval: refetchInterval || false,
  });
};

export const useUnsecureFetchData = <T>(endpoint: string, name: string) => {
  return useQuery({
    queryKey: [name, endpoint],
    queryFn: () => fetchUnsecureData<T>(endpoint),
  });
};
