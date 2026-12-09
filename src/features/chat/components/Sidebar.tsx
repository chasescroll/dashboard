"use client";

import React, { useMemo, useState } from "react";
import { Box, Flex, Input, Text } from "@chakra-ui/react";
import { Search, X } from "lucide-react";
import SidebarCard from "@/features/chat/components/SidebarCard";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import useChat from "@/features/chat/hooks/chat";

export default function Sidebar() {
  const [search, setSearch] = useState("");
  const { bodyTextColor, headerTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { results, isLoading, isRefetching, chatref } = useChat();

  const inputBg = isDark ? "#22252D" : "#F3F4F8";
  const borderSubtle = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";

  const filteredChats = useMemo(() => {
    const list = Array.isArray(results) ? results : [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item: any) => {
      const fullName = `${item?.otherUser?.firstName ?? ""} ${item?.otherUser?.lastName ?? ""}`.toLowerCase();
      const groupName = String(item?.name ?? "").toLowerCase();
      const lastMsg = String(item?.lastMessage ?? "").toLowerCase();
      return (
        fullName.includes(q) || groupName.includes(q) || lastMsg.includes(q)
      );
    });
  }, [results, search]);

  return (
    <Flex w="full" h="full" flexDir="column" overflow="hidden">
      {/* Header + Search */}
      <Flex
        w="full"
        flexDir="column"
        gap="3"
        px="4"
        pt="5"
        pb="4"
        borderBottomWidth="1px"
        borderColor={borderSubtle}
        flexShrink={0}
      >
        <Flex alignItems="center" justifyContent="space-between">
          <Flex alignItems="center" gap="2.5">
            <Text
              fontSize="20px"
              fontWeight="800"
              color={headerTextColor}
              letterSpacing="-0.02em"
            >
              Messages
            </Text>
            {results?.length > 0 && (
              <Flex
                px="2"
                h="22px"
                minW="22px"
                rounded="full"
                bg={isDark ? "rgba(93,112,249,0.2)" : "#EEF0FF"}
                color={primaryColor}
                fontSize="11px"
                fontWeight="700"
                alignItems="center"
                justifyContent="center"
              >
                {results.length}
              </Flex>
            )}
          </Flex>
        </Flex>

        {/* Clean Pill Search Bar */}
        <Flex
          w="full"
          h="42px"
          bg={inputBg}
          rounded="full"
          px="3.5"
          alignItems="center"
          gap="2.5"
          borderWidth="1px"
          borderColor="transparent"
          _focusWithin={{
            borderColor: primaryColor,
            bg: isDark ? "#181A20" : "#FFFFFF",
          }}
          transition="all 0.15s ease"
        >
          <Box color={bodyTextColor} flexShrink={0} display="flex">
            <Search size={16} />
          </Box>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            w="full"
            h="full"
            bg="transparent"
            borderWidth="0px"
            outline="none"
            p="0"
            fontSize="13.5px"
            color={headerTextColor}
            _placeholder={{ color: bodyTextColor, opacity: 0.75 }}
          />
          {search && (
            <Flex
              as="button"
              onClick={() => setSearch("")}
              w="20px"
              h="20px"
              rounded="full"
              bg={isDark ? "whiteAlpha.200" : "blackAlpha.100"}
              color={headerTextColor}
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              flexShrink={0}
            >
              <X size={12} />
            </Flex>
          )}
        </Flex>
      </Flex>

      {/* Conversation List */}
      <Box
        flex="1"
        w="full"
        overflowY="auto"
        px="2.5"
        py="2.5"
        css={{
          "&::-webkit-scrollbar": { width: "4px" },
          "&::-webkit-scrollbar-thumb": {
            background: "rgba(148,163,184,0.3)",
            borderRadius: "999px",
          },
        }}
      >
        <LoadingAnimation
          loading={isLoading}
          refeching={isRefetching}
          length={filteredChats.length}
          emptyTitle="No conversations yet"
          emptyDescription={
            search
              ? "No conversations match your search."
              : "Start a new conversation to see it here."
          }
        >
          <Flex w="full" flexDir="column" gap="1" pb="16">
            {filteredChats.map((item: any, index: number) => {
              const isLast = index === filteredChats.length - 1;
              return (
                <SidebarCard
                  ref={isLast ? chatref : undefined}
                  key={item?.id ?? index.toString()}
                  chat={item}
                />
              );
            })}
          </Flex>
        </LoadingAnimation>
      </Box>
    </Flex>
  );
}
