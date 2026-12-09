"use client";

import Cookies from "js-cookie";
import { Box,Flex,Grid,GridItem,Skeleton,Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import httpService from "@/lib/httpService";
import { EXTERNAL_LINKS } from "@/constants/urls";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import EventCard from "@/features/events/components/eventCard";

export default function ExploreCarousel() {
  const { headerTextColor, bodyTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["explore-top-events"],
    queryFn: async () => {
      const res = await httpService.get("/events/get-top-events");
      return (res.data?.content ?? []) as any[];
    },
  });

  const handleViewAll = () => {
    const token = Cookies.get("chase_token");
    window.location.href = EXTERNAL_LINKS.EVENT_PAGE_LIST({
      theme: colorMode,
      token,
    });
  };

  const visibleEvents = events.slice(0, 6);

  return (
    <Flex w="full" flexDir="column" gap="4">
      {/* Section Header */}
      <Flex w="full" alignItems="center" justifyContent="space-between">
        <Flex flexDir="column" gap="0.5">
          <Text fontSize={["17px", "19px"]} fontWeight="800" color={headerTextColor}>
            Top Events
          </Text>
          <Text fontSize="12.5px" color={bodyTextColor}>
            Trending experiences happening near you
          </Text>
        </Flex>

        <Box
          as="button"
          onClick={handleViewAll}
          fontSize="13.5px"
          fontWeight="600"
          color={primaryColor}
          cursor="pointer"
          _hover={{ textDecoration: "underline" }}
        >
          View all
        </Box>
      </Flex>

      {/* Loading State */}
      {isLoading ? (
        <Grid
          w="full"
          templateColumns={["1fr", "repeat(2, 1fr)", "repeat(2, 1fr)", "repeat(3, 1fr)"]}
          gap={["4", "5"]}
        >
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} h="380px" w="full" rounded="26px" />
          ))}
        </Grid>
      ) : visibleEvents.length === 0 ? (
        <Flex
          w="full"
          py="12"
          px="6"
          rounded="20px"
          borderWidth="1px"
          alignItems="center"
          justifyContent="center"
          textAlign="center"
        >
          <Text fontSize="14px" color={bodyTextColor}>
            No top events available right now.
          </Text>
        </Flex>
      ) : (
        <>
          {/* Mobile Horizontal Snap Carousel */}
          <Flex
            display={["flex", "none"]}
            w="full"
            gap="4"
            overflowX="auto"
            pb="2"
            css={{
              scrollSnapType: "x mandatory",
              "&::-webkit-scrollbar": { display: "none" },
              scrollbarWidth: "none",
            }}
          >
            {visibleEvents.map((item: any, idx: number) => (
              <Box
                key={item?.id ?? idx}
                minW="84vw"
                maxW="340px"
                flexShrink={0}
                css={{ scrollSnapAlign: "start" }}
              >
                <EventCard event={item} />
              </Box>
            ))}
          </Flex>

          {/* Tablet & Desktop Responsive Grid */}
          <Grid
            display={["none", "grid"]}
            w="full"
            templateColumns={[
              "1fr",
              "repeat(2, 1fr)",
              "repeat(2, 1fr)",
              "repeat(3, 1fr)",
            ]}
            gap={["4", "5"]}
            alignItems="stretch"
          >
            {visibleEvents.map((item: any, idx: number) => (
              <GridItem key={item?.id ?? idx} display="flex" h="full">
                <EventCard event={item} />
              </GridItem>
            ))}
          </Grid>
        </>
      )}
    </Flex>
  );
}
