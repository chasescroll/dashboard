"use client";

import React, { useState } from "react";
import { Box, Flex, Input } from "@chakra-ui/react";
import { Search, X } from "lucide-react";
import ExploreCommunity from "@/features/search/components/explore_communities";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

export default function FindCommunity() {
  const { bodyTextColor, headerTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const [search, setSearch] = useState("");

  const inputBg = isDark ? "#22252D" : "#F3F4F8";
  const borderSubtle = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";

  return (
    <Flex
      w="full"
      h="full"
      flexDir="column"
      bg={isDark ? "#14161B" : "#FAFBFD"}
      overflow="hidden"
    >
      {/* Search Header */}
      <Flex
        w="full"
        px={{ base: "4", md: "6" }}
        py="4"
        borderBottomWidth="1px"
        borderColor={borderSubtle}
        bg={isDark ? "#181A20" : "#FFFFFF"}
        justifyContent="center"
        flexShrink={0}
      >
        <Flex
          w="full"
          maxW="520px"
          h="44px"
          bg={inputBg}
          rounded="full"
          px="4"
          alignItems="center"
          gap="2.5"
          borderWidth="1px"
          borderColor="transparent"
          _focusWithin={{
            borderColor: primaryColor,
            bg: isDark ? "#14161B" : "#FFFFFF",
          }}
          transition="all 0.15s ease"
        >
          <Box color={bodyTextColor} flexShrink={0} display="flex">
            <Search size={17} />
          </Box>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Discover communities to join..."
            w="full"
            h="full"
            bg="transparent"
            borderWidth="0px"
            outline="none"
            p="0"
            fontSize="14px"
            color={headerTextColor}
            _placeholder={{ color: bodyTextColor, opacity: 0.75 }}
          />
          {search && (
            <Flex
              as="button"
              onClick={() => setSearch("")}
              w="22px"
              h="22px"
              rounded="full"
              bg={isDark ? "whiteAlpha.200" : "blackAlpha.100"}
              color={headerTextColor}
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              flexShrink={0}
            >
              <X size={13} />
            </Flex>
          )}
        </Flex>
      </Flex>

      {/* Results Area */}
      <Box flex="1" w="full" overflowY="auto" px={{ base: "4", md: "6" }} py="5">
        <ExploreCommunity searchData={search} community={true} />
      </Box>
    </Flex>
  );
}
