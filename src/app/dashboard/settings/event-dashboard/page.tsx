"use client";

import React, { useMemo } from "react";
import { Box, Flex, Grid, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { useRouter } from "next/navigation";
import EventCard from "@/features/events/components/eventCard";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import InfiniteScrollerComponent from "@/hooks/useInfiniteScroller";
import useGetUser from "@/hooks/useGetUser";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { URLS } from "@/constants/urls";

export default function EventDashboardPage() {
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const router = useRouter();

  const { user } = useGetUser();
  const userId = user?.userId;

  const paramsObj = useMemo(
    () => (userId ? { createdBy: userId, myEvents: true } : {}),
    [userId]
  );

  const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({
    url: URLS.All_EVENT,
    paramsObj,
    limit: 12,
    filter: "id",
    name: `settings-event-dashboard-${userId ?? ""}`,
    enable: Boolean(userId),
  });

  const cardBg = isDark ? "#181A20" : "#FFFFFF";

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      px={{ base: "4", md: "6" }}
      py={{ base: "5", md: "7" }}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <VStack w="full" maxW="1200px" mx="auto" gap="6" alignItems="stretch" pb="12">
        {/* Header */}
        <Flex alignItems="center" justifyContent="space-between" gap="4">
          <Flex alignItems="center" gap="3.5">
            <Flex
              as="button"
              w="40px"
              h="40px"
              rounded="full"
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              color={headerTextColor}
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              _hover={{ borderColor: primaryColor, color: primaryColor }}
              onClick={() => router.push("/dashboard/settings")}
            >
              <ArrowLeft size={18} />
            </Flex>
            <Box>
              <Text fontSize="22px" fontWeight="800" color={headerTextColor} lineHeight="1.2">
                Event Dashboard
              </Text>
              <Text fontSize="13.5px" color={bodyTextColor}>
                Select an event to manage tickets, attendees, refunds, and donations.
              </Text>
            </Box>
          </Flex>
        </Flex>

        {/* Events Grid using Profile EventCard */}
        <LoadingAnimation
          loading={isLoading}
          refeching={isRefetching}
          length={results?.length}
          emptyIcon={<CalendarDays size={24} />}
          emptyTitle="No events yet"
          emptyDescription="Events you organize will appear here for management and analytics."
        >
          <Grid
            w="full"
            templateColumns={{
              base: "repeat(1, 1fr)",
              sm: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
              xl: "repeat(4, 1fr)",
            }}
            gap="5"
          >
            {(results || []).map((event: any, i: number) => {
              const isLast = i === results.length - 1;
              return (
                <Box
                  key={event?.id ?? i.toString()}
                  w="full"
                  ref={isLast ? ref : undefined}
                >
                  <EventCard
                    event={event}
                    onCardClick={() =>
                      router.push(`/dashboard/settings/event-dashboard/${event?.id}`)
                    }
                  />
                </Box>
              );
            })}
          </Grid>
        </LoadingAnimation>
      </VStack>
    </Box>
  );
}
