/* eslint-disable react/display-name */
"use client";

import React, { useEffect } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useRouter, useSearchParams } from "next/navigation";
import moment from "moment";
import { Chat } from "@/types/chat";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useQuery } from "@/lib/queryCompat";
import { useChatPageState } from "@/features/chat/components/state";
import UserImage from "@/components/shared/userimage";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { capitalizeFLetter } from "@/utils/capitalLetter";

interface IProps {
  chat: Chat;
}

const SidebarCard = React.forwardRef<HTMLDivElement, IProps>(
  ({ chat }, ref) => {
    const { setAll, activeChat } = useChatPageState((state) => state);
    const [count, setCount] = React.useState(0);
    const router = useRouter();
    const { bodyTextColor, headerTextColor, primaryColor } = useCustomTheme();
    const { colorMode } = useColorMode();
    const isDark = colorMode === "dark";

    const { isLoading } = useQuery(
      ["getChat", chat?.id],
      () =>
        httpService.get(`${URLS.GET_MESSAGE_COUNT}`, {
          params: { chatID: chat?.id },
        }),
      {
        onSuccess: (data) => {
          setCount(Number(data?.data) || 0);
        },
      }
    );

    const query = useSearchParams();
    const activeID = query?.get("activeID");
    const lastSyncedIdRef = React.useRef<string | null>(null);

    useEffect(() => {
      if (!activeID) {
        lastSyncedIdRef.current = null;
        return;
      }
      if (activeID === chat?.id && lastSyncedIdRef.current !== activeID) {
        lastSyncedIdRef.current = activeID;
        setAll({
          activeChat: chat,
          messages: [],
          pageNumber: 0,
          hasNext: false,
        });
      }
    }, [activeID, chat, setAll]);

    const isSelected = activeChat?.id === chat?.id;
    const displayName =
      chat?.type === "GROUP"
        ? chat?.name || "Group Chat"
        : `${capitalizeFLetter(chat?.otherUser?.firstName || "")} ${capitalizeFLetter(chat?.otherUser?.lastName || "")}`.trim() ||
          "User";

    const activeBg = isDark ? "rgba(93, 112, 249, 0.16)" : "#EEF0FF";
    const hoverBg = isDark ? "rgba(255,255,255,0.05)" : "#F6F7FB";

    return (
      <Flex
        ref={ref}
        onClick={() => {
          setAll({
            activeChat: chat,
            messages: [],
            pageNumber: 0,
            hasNext: false,
          });
          router.push(`/dashboard/chats?activeID=${chat?.id}`);
        }}
        w="full"
        px="3"
        py="3"
        rounded="14px"
        alignItems="center"
        justifyContent="space-between"
        gap="3"
        bg={isSelected ? activeBg : "transparent"}
        _hover={{ bg: isSelected ? activeBg : hoverBg }}
        cursor="pointer"
        transition="background 0.15s ease"
      >
        <Flex alignItems="center" gap="3" minW="0" flex="1">
          <Box flexShrink={0}>
            <UserImage
              size="44px"
              font="15px"
              border="1.5px"
              allrounded={true}
              data={chat?.otherUser}
              image={chat?.otherUser?.data?.imgMain?.value ?? null}
            />
          </Box>

          <Flex flexDir="column" minW="0" flex="1" gap="0.5">
            <Text
              fontSize="14.5px"
              fontWeight={isSelected ? "700" : "600"}
              color={isSelected ? primaryColor : headerTextColor}
              lineClamp={1}
              lineHeight="1.25"
            >
              {displayName}
            </Text>
            <Text
              fontSize="12.5px"
              color={bodyTextColor}
              lineClamp={1}
              lineHeight="1.3"
            >
              {chat?.lastMessage || "No messages yet"}
            </Text>
          </Flex>
        </Flex>

        <Flex
          flexDir="column"
          alignItems="flex-end"
          gap="1.5"
          flexShrink={0}
        >
          <Text fontSize="11px" color={bodyTextColor} whiteSpace="nowrap">
            {chat?.lastModifiedDate
              ? moment(chat.lastModifiedDate).fromNow(true)
              : ""}
          </Text>
          {!isLoading && count > 0 && (
            <Flex
              minW="20px"
              h="20px"
              px="1.5"
              rounded="full"
              bg={primaryColor}
              color="white"
              alignItems="center"
              justifyContent="center"
              fontSize="10px"
              fontWeight="700"
            >
              {count}
            </Flex>
          )}
        </Flex>
      </Flex>
    );
  }
);

export default SidebarCard;
