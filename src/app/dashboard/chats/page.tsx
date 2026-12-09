"use client";

import React, { useEffect } from "react";
import { Box, Flex } from "@chakra-ui/react";
import { useSearchParams } from "next/navigation";
import MainArea from "@/features/chat/components/MainArea";
import Sidebar from "@/features/chat/components/Sidebar";
import { useChatPageState } from "@/features/chat/components/state";
import { useColorMode } from "@/components/ui/color-mode";

export default function Chat() {
  const { activeChat, setAll } = useChatPageState((state) => state);
  const searchParams = useSearchParams();
  const activeID = searchParams?.get("activeID");
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  // When activeID is cleared from the URL (e.g. after deleting a chat or pressing Back),
  // guarantee the chat area stays in its empty state.
  const prevActiveIdRef = React.useRef<string | null>(activeID ?? null);
  useEffect(() => {
    if (prevActiveIdRef.current && !activeID) {
      setAll({
        activeChat: null,
        messages: [],
        pageNumber: 0,
        hasNext: false,
      });
    }
    prevActiveIdRef.current = activeID ?? null;
  }, [activeID, setAll]);

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const cardBorder = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";

  return (
    <Flex w="full" h="full" p={["0", "0", "4"]} overflow="hidden">
      <Flex
        w="full"
        h="full"
        bg={cardBg}
        rounded={["0px", "0px", "22px"]}
        borderWidth={["0px", "0px", "1px"]}
        borderColor={cardBorder}
        boxShadow={
          isDark
            ? "0 8px 30px rgba(0, 0, 0, 0.3)"
            : "0 4px 24px rgba(15, 23, 42, 0.05)"
        }
        overflow="hidden"
      >
        {/* Sidebar: always visible on desktop, visible on mobile only when no chat is active */}
        <Box
          display={{ base: activeChat === null ? "block" : "none", md: "block" }}
          w={{ base: "full", md: "320px", lg: "360px" }}
          flexShrink={0}
          h="full"
          borderRightWidth={{ base: "0px", md: "1px" }}
          borderRightColor={cardBorder}
          overflow="hidden"
        >
          <Sidebar />
        </Box>

        {/* Main chat area: always visible on desktop, visible on mobile only when a chat is active */}
        <Box
          display={{ base: activeChat === null ? "none" : "block", md: "block" }}
          flex="1"
          minW="0"
          h="full"
          overflow="hidden"
        >
          <MainArea />
        </Box>
      </Flex>
    </Flex>
  );
}
