"use client";
import { useEffect,useMemo,useState,useRef,useCallback } from "react";
import { useFetchData } from "@/hooks/useFetchData";
import lodash from "lodash";
import { cleanup } from "@/utils/cleanupObj";
import { bus } from "@/lib/bus";

interface Props {
  url: string;
  filter?: string;
  limit: number;
  array?: any;
  name?: string;
  search?: string;
  paramsObj?: any;
  newdata?: any;
  refetchInterval?: number;
  enable?: boolean;
}

function useInfiniteScroller(props: Props) {
  const {
    url,
    filter = "id",
    limit,
    array,
    name: rawName,
    search,
    paramsObj = {},
    refetchInterval,
    enable = true,
  } = props;

  const name = rawName ?? url;

  const [size, setSize] = useState(limit);
  const [inView, setInView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refetching, setRefetching] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [results, setResults] = useState<any>([]);

  const intObserver = useRef<IntersectionObserver | null>(null);

  const baseKey = useMemo(() => [name], [name]);

  const cleanedParams = useMemo(
    () => cleanup({ ...paramsObj, search }),
    [paramsObj, search]
  );

  const queryKey = useMemo(
    () => [name, size, cleanedParams],
    [name, size, cleanedParams]
  );

  const { data, isLoading, isError, refetch, isFetching } = useFetchData<any>({
    queryKey,
    endpoint: url,
    params: { size, ...cleanedParams },
    enable,
    refetchInterval: refetchInterval ? refetchInterval : false,
  });

  useEffect(() => {
    setResults([]);
    setSize(limit);
    setHasNextPage(true);
    setInView(false);
  }, [url, name, limit]);

  const ref = useCallback(
    (node: HTMLElement | null) => {
      if (isLoading) return;
      if (intObserver.current) intObserver.current.disconnect();

      intObserver.current = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && hasNextPage) {
          setInView(true);
        } else {
          setInView(false);
        }
      });

      if (node) intObserver.current.observe(node);
    },
    [isLoading, hasNextPage]
  );

  useEffect(() => {
    if (inView && hasNextPage) {
      setSize((prev) => prev + limit);
      refetch();
    }
  }, [inView, hasNextPage, limit, refetch]);

  useEffect(() => {
    if (data === undefined) return;
    const dataContent = array ? data : data?.content || [];

    if (dataContent?.length > 0) {
      setResults((prev: any) => {
        const mergedData =
          size !== limit ? [...prev, ...dataContent] : dataContent;
        return lodash.uniqBy(mergedData, filter);
      });

      const noMoreData = array ? data?.length < size : data?.last !== true;
      setHasNextPage(noMoreData);

      if (size === limit) window.scrollTo(0, 0);
    } else if (size === limit) {
      setResults([]);
      setHasNextPage(false);
    }
  }, [data, size, limit, filter, array, isFetching, url, name]);

  useEffect(() => {
    setLoading(results.length === 0 && (isLoading || isFetching));
    setRefetching(results.length > 0 && isFetching);
  }, [isLoading, isFetching, results.length]);

  useEffect(() => {
    const handler = (target: string) => {
      if (target === name) {
        setSize(limit);
        refetch();
      }
    };

    bus.on("REFRESH", handler);
    return () => {
      bus.off("REFRESH", handler);
    };
  }, [name, limit, refetch]);

  return {
    data,
    isLoading: loading,
    results,
    ref,
    isError,
    isRefetching: refetching,
    refetch,
    queryKey: baseKey,
  };
}

export default useInfiniteScroller;
