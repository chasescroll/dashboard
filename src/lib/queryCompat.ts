"use client";

import { useEffect,useRef } from "react";
import {
useQuery as useTanStackQuery,
useMutation as useTanStackMutation,
useQueryClient as useTanStackQueryClient,
QueryClient,
QueryClientProvider,
focusManager,
type UseQueryOptions,
type UseMutationOptions,
} from "@tanstack/react-query";

export { QueryClient, QueryClientProvider, focusManager };

export interface LegacyQueryOptions<TData = any, TError = any>
  extends Partial<UseQueryOptions<TData, TError>> {
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
  onSettled?: (data: TData | undefined, error: TError | null) => void;
  cacheTime?: number;
  keepPreviousData?: boolean;
  refetchOnWindowFocus?: boolean;
  refetchOnMount?: boolean | "always";
  enabled?: boolean;
  [key: string]: any;
}

export interface LegacyMutationOptions<
  TData = any,
  TError = any,
  TVariables = any,
  TContext = unknown,
> extends Partial<UseMutationOptions<TData, TError, TVariables, TContext>> {
  onSuccess?: (data: TData, variables: TVariables, context: TContext | undefined) => void;
  onError?: (error: TError, variables: TVariables, context: TContext | undefined) => void;
  onSettled?: (
    data: TData | undefined,
    error: TError | null,
    variables: TVariables,
    context: TContext | undefined
  ) => void;
  [key: string]: any;
}

export function useQueryClient(): any {
  const client = useTanStackQueryClient();
  const originalInvalidate = client.invalidateQueries.bind(client);

  return new Proxy(client, {
    get(target, prop, receiver) {
      if (prop === "invalidateQueries") {
        return (filters?: any, options?: any) => {
          if (typeof filters === "string") {
            return originalInvalidate({ queryKey: [filters] }, options);
          }
          if (Array.isArray(filters)) {
            return originalInvalidate({ queryKey: filters }, options);
          }
          return originalInvalidate(filters, options);
        };
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

export function useQuery<TData = any, TError = any>(
  arg1: any,
  arg2?: ((context?: any) => Promise<TData> | TData) | LegacyQueryOptions<TData, TError>,
  arg3?: LegacyQueryOptions<TData, TError>
): any {
  const isObjectSyntax =
    typeof arg1 === "object" &&
    arg1 !== null &&
    !Array.isArray(arg1) &&
    "queryKey" in arg1;

  const rawOptions: LegacyQueryOptions<TData, TError> = isObjectSyntax
    ? arg1
    : typeof arg2 === "function"
      ? (arg3 ?? {})
      : (arg2 ?? {});

  const { onSuccess, onError, onSettled, cacheTime, keepPreviousData, ...v5Rest } =
    rawOptions;

  const queryOptions: UseQueryOptions<TData, TError> = isObjectSyntax
    ? (v5Rest as UseQueryOptions<TData, TError>)
    : {
        queryKey: Array.isArray(arg1) ? arg1 : [arg1],
        queryFn: typeof arg2 === "function" ? arg2 : undefined,
        ...(cacheTime !== undefined ? { gcTime: cacheTime } : {}),
        ...(v5Rest as Partial<UseQueryOptions<TData, TError>>),
      };

  const result = useTanStackQuery<TData, TError>(queryOptions);

  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const onSettledRef = useRef(onSettled);
  onSuccessRef.current = onSuccess;
  onErrorRef.current = onError;
  onSettledRef.current = onSettled;

  useEffect(() => {
    if (result.isSuccess && onSuccessRef.current) {
      onSuccessRef.current(result.data);
    }
  }, [result.isSuccess, result.data, result.dataUpdatedAt]);

  useEffect(() => {
    if (result.isError && onErrorRef.current) {
      onErrorRef.current(result.error);
    }
  }, [result.isError, result.error]);

  useEffect(() => {
    if ((result.isSuccess || result.isError) && onSettledRef.current) {
      onSettledRef.current(result.data, result.error);
    }
  }, [result.isSuccess, result.isError, result.data, result.error]);

  return result;
}

export function useMutation<
  TData = any,
  TError = any,
  TVariables = any,
  TContext = unknown,
>(
  arg1:
    | ((variables: TVariables) => Promise<TData>)
    | LegacyMutationOptions<TData, TError, TVariables, TContext>,
  arg2?: LegacyMutationOptions<TData, TError, TVariables, TContext>
): any {
  const isObjectSyntax = typeof arg1 === "object" && arg1 !== null;
  const mutationOptions: UseMutationOptions<TData, TError, TVariables, TContext> =
    isObjectSyntax
      ? (arg1 as UseMutationOptions<TData, TError, TVariables, TContext>)
      : ({
          mutationFn: arg1,
          ...(arg2 ?? {}),
        } as UseMutationOptions<TData, TError, TVariables, TContext>);

  const mutation = useTanStackMutation<TData, TError, TVariables, TContext>(
    mutationOptions
  );

  return {
    ...mutation,
    isLoading: mutation.isPending,
  };
}
