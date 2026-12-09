import React, { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { URLS } from "@/constants/urls";
import { bus } from "@/lib/bus";
import httpService from "@/lib/httpService";
import { useToast } from "@/lib/chakraCompat";
import { useMutation } from "@/lib/queryCompat";
import useDebounce from "@/hooks/useDebounce";
import InfiniteScrollerComponent from "@/hooks/useInfiniteScroller";
import { useChatPageState } from "@/features/chat/components/state";

const useChat = () => {
  const [search, setSearch] = React.useState("");
  const query = useSearchParams();
  const { activeChat } = useChatPageState((state) => state);
  const activeChatId = activeChat?.id || query?.get("activeID") || "";

  const debounceValue = useDebounce(search);

  const {
    results,
    isLoading,
    ref: chatref,
    isRefetching,
    refetch,
  } = InfiniteScrollerComponent({
    url: `${URLS.GET_CHATS}?searchText=${debounceValue ?? ""}`,
    limit: 15,
    filter: "id",
    newdata: debounceValue,
    name: "getSingleDataMessages",
  });

  const messageParams = useMemo(
    () => (activeChatId ? { chatID: activeChatId } : {}),
    [activeChatId]
  );

  const {
    results: chatList,
    isLoading: loadingChatList,
    ref,
    isRefetching: refetchingChatList,
    refetch: refechChatList,
  } = InfiniteScrollerComponent({
    url: URLS.CHAT_MESSGAE,
    paramsObj: messageParams,
    limit: 15,
    filter: "id",
    name: `getMessages-${activeChatId}`,
    enable: Boolean(activeChatId),
    refetchInterval: activeChatId ? 2500 : undefined,
  });

  const toast = useToast();

  const createPost = useMutation({
    mutationFn: (data: any) => httpService.post(`${URLS.CHAT_MESSGAE}`, data),
    onSuccess: () => {
      refechChatList();
      refetch();
      if (activeChatId) {
        bus.emit("REFRESH", `getMessages-${activeChatId}`);
      }
      bus.emit("REFRESH", "getSingleDataMessages");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while sending your message.",
        status: "error",
        position: "top-right",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (data: any) =>
      httpService.delete(`${URLS.DELETE_MESSAGE}`, {
        params: {
          messageID: data,
        },
      }),
    onSuccess: () => {
      refetch();
      refechChatList();
      if (activeChatId) {
        bus.emit("REFRESH", `getMessages-${activeChatId}`);
      }
      bus.emit("REFRESH", "getSingleDataMessages");
    },
    onError: () => {},
  });

  return {
    results,
    isLoading,
    chatref,
    isRefetching,
    refetch,
    createPost,
    deleteMutation,
    chatList,
    loadingChatList,
    ref,
    refechChatList,
    refetchingChatList,
    search,
    setSearch,
  };
};

export default useChat;
