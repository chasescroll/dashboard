"use client";

import Cookies from "js-cookie";
import { useQuery } from "@tanstack/react-query";
import { Box,Flex,Skeleton,Spinner,Text } from "@chakra-ui/react";
import { CreatePost,PostCard } from "@/features/home/components";
import TrendingCommunities from "@/features/home/components/trendingCommunities";
import EventCard from "@/features/events/components/eventCard";
import useHome from "@/features/home/hooks/useHome";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import httpService from "@/lib/httpService";
import { API_ENDPOINTS,EXTERNAL_LINKS } from "@/constants/urls";
import type { IMediaContent } from "@/types/mediaPost";
import type { IEventType } from "@/types/event";

function PostSkeletonCard({
  cardBg,
  cardBorder,
}: {
  cardBg: string;
  cardBorder: string;
}) {
  return (
    <Flex
      w="full"
      p="5"
      rounded="18px"
      bg={cardBg}
      borderWidth="1px"
      borderColor={cardBorder}
      flexDir="column"
      gap="4"
    >
      <Flex alignItems="center" gap="3">
        <Skeleton w="42px" h="42px" rounded="full" />
        <Flex flexDir="column" gap="2" flex="1">
          <Skeleton h="14px" w="140px" rounded="md" />
          <Skeleton h="11px" w="95px" rounded="md" />
        </Flex>
      </Flex>
      <Flex flexDir="column" gap="2">
        <Skeleton h="14px" w="92%" rounded="md" />
        <Skeleton h="14px" w="65%" rounded="md" />
      </Flex>
      <Skeleton h="280px" w="full" rounded="14px" />
    </Flex>
  );
}

export default function Home() {
  const { postData, refetchingPost, loadingPost, postRef } = useHome();
  const { headerTextColor, bodyTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const cardBorder = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";

  const { data: featuredEvents = [], isLoading: loadingEvents } = useQuery({
    queryKey: ["dashboard-featured-events"],
    queryFn: async () => {
      const res = await httpService.get(API_ENDPOINTS.GET_EVENTS, {
        params: { page: 0, size: 2 },
      });
      return (res.data?.content ?? []) as IEventType[];
    },
  });

  const handleViewAllEvents = () => {
    const token = Cookies.get("chase_token");
    window.location.href = EXTERNAL_LINKS.EVENT_PAGE_LIST({
      theme: colorMode,
      token,
    });
  };

  return (
    <Flex
      w="full"
      h={["auto", "auto", "auto", "full"]}
      justifyContent="center"
      overflow={["visible", "visible", "visible", "hidden"]}
    >
      <Flex
        w="full"
        maxW="1120px"
        h={["auto", "auto", "auto", "full"]}
        px={["4", "5", "6"]}
        flexDir={["column", "column", "column", "row"]}
        alignItems={["start", "start", "start", "stretch"]}
        gap="6"
        overflow={["visible", "visible", "visible", "hidden"]}
      >
        {/* Main Post Feed Column (Independent Scroll on Desktop) */}
        <Flex
          flex="1"
          minW="0"
          w="full"
          maxW={["full", "full", "full", "680px"]}
          h={["auto", "auto", "auto", "full"]}
          overflowY={["visible", "visible", "visible", "auto"]}
          overflowX="hidden"
          pt={["5", "6", "7"]}
          pb={["6", "6", "6", "20"]}
          pr={["0", "0", "0", "2"]}
          flexDir="column"
          gap="5"
          css={{
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
          }}
        >
          <CreatePost />

          {loadingPost && (!postData || postData.length === 0) ? (
            <Flex w="full" flexDir="column" gap="5">
              <PostSkeletonCard cardBg={cardBg} cardBorder={cardBorder} />
              <PostSkeletonCard cardBg={cardBg} cardBorder={cardBorder} />
            </Flex>
          ) : !postData || postData.length === 0 ? (
            <Flex
              w="full"
              py="14"
              px="6"
              rounded="18px"
              borderWidth="1px"
              borderColor={cardBorder}
              bg={cardBg}
              flexDir="column"
              alignItems="center"
              justifyContent="center"
              textAlign="center"
              gap="2"
            >
              <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
                No posts yet
              </Text>
              <Text fontSize="13px" color={bodyTextColor}>
                Share your thoughts with the community above to get started.
              </Text>
            </Flex>
          ) : (
            <Flex w="full" flexDir="column" gap="5">
              {postData.map((item: IMediaContent, index: number) => {
                const isLast = index === postData.length - 1;
                return (
                  <Box
                    key={item?.id ?? index}
                    w="full"
                    ref={isLast ? postRef : undefined}
                  >
                    <PostCard {...item} />
                  </Box>
                );
              })}
              {refetchingPost && (
                <Flex w="full" py="6" justifyContent="center">
                  <Spinner size="md" color={primaryColor} />
                </Flex>
              )}
            </Flex>
          )}
        </Flex>

        {/* Right Column: Featured Events + Trending Communities (Desktop Only, Independent Scroll) */}
        <Flex
          display={["none", "none", "none", "flex"]}
          w={["full", "full", "full", "360px", "390px"]}
          h={["auto", "auto", "auto", "full"]}
          flexShrink={0}
          overflowY={["visible", "visible", "visible", "auto"]}
          overflowX="hidden"
          pt={["0", "0", "0", "7"]}
          pb="20"
          pr={["0", "0", "0", "1"]}
          flexDir="column"
          gap="5"
          css={{
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
          }}
        >
          {/* Featured Events Header */}
          <Flex w="full" alignItems="center" justifyContent="space-between" px="1">
            <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
              Featured Events
            </Text>
            <Box
              as="button"
              onClick={handleViewAllEvents}
              fontSize="13.5px"
              fontWeight="600"
              color={primaryColor}
              cursor="pointer"
              _hover={{ textDecoration: "underline" }}
            >
              View all
            </Box>
          </Flex>

          {/* Featured Event Cards */}
          {loadingEvents ? (
            <Flex flexDir="column" gap="4">
              <Skeleton h="360px" w="full" rounded="26px" />
              <Skeleton h="360px" w="full" rounded="26px" />
            </Flex>
          ) : (
            <Flex flexDir="column" gap="4">
              {featuredEvents.slice(0, 2).map((evt) => (
                <EventCard key={evt.id} event={evt} />
              ))}
            </Flex>
          )}

          {/* Trending Communities + Footer */}
          <TrendingCommunities />
        </Flex>
      </Flex>
    </Flex>
  );
}
