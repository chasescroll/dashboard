"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Box, Flex, Grid, HStack, Spinner, Text, VStack } from "@chakra-ui/react";
import {
  Bell,
  Calendar,
  CheckCheck,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import moment from "moment";
import { useMutation } from "@/lib/queryCompat";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { bus } from "@/lib/bus";
import { INotification } from "@/types/notifications";
import useCustomTheme from "@/hooks/useTheme";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import UserImage from "@/components/shared/userimage";
import ModalLayout from "@/components/shared/modalLayout";
import NotificationDetailPanel from "@/features/notifications/components/NotificationDetailPanel";
import {
  BOOKING_NOTIFICATION_TYPES,
  formatNotificationMessage,
  formatNotificationTitle,
  isActionableRequestNotification,
  isTodayTimestamp,
  matchesNotificationFilter,
  NotificationFilterKey,
} from "@/features/notifications/utils/notificationHelpers";

const FILTER_TABS: Array<{ key: NotificationFilterKey; label: string }> = [
  { key: "ALL", label: "All" },
  { key: "BOOKINGS", label: "Bookings" },
  { key: "EVENTS", label: "Events" },
  { key: "MESSAGES", label: "Messages" },
];

function NotificationAvatarOrIcon({
  notification,
  isDark,
}: {
  notification: INotification;
  isDark: boolean;
}) {
  const type = notification?.type || "";

  if (type === "CHAT" || type === "FRIEND_REQUEST" || type === "FRIEND_REQUEST_ACCEPTED") {
    return (
      <Box flexShrink={0}>
        <UserImage
          size="40px"
          font="14px"
          border="1.5px"
          allrounded={true}
          data={notification.createdBy}
          image={notification.createdBy?.data?.imgMain?.value}
        />
      </Box>
    );
  }

  if (BOOKING_NOTIFICATION_TYPES.has(type)) {
    return (
      <Flex
        w="40px"
        h="40px"
        rounded="full"
        flexShrink={0}
        alignItems="center"
        justifyContent="center"
        bg={isDark ? "rgba(93, 112, 249, 0.18)" : "#EEF0FF"}
        color="#5D70F9"
      >
        <Calendar size={18} />
      </Flex>
    );
  }

  if (type === "EVENT_ROLE_UPDATE") {
    return (
      <Flex
        w="40px"
        h="40px"
        rounded="full"
        flexShrink={0}
        alignItems="center"
        justifyContent="center"
        bg={isDark ? "rgba(245, 158, 11, 0.16)" : "#FEF3C7"}
        color="#D97706"
      >
        <RefreshCw size={17} />
      </Flex>
    );
  }

  if (type.includes("INVITE_ACCEPTED") || type.includes("ACCEPTED")) {
    return (
      <Flex
        w="40px"
        h="40px"
        rounded="full"
        flexShrink={0}
        alignItems="center"
        justifyContent="center"
        bg={isDark ? "rgba(139, 92, 246, 0.18)" : "#F3E8FF"}
        color="#7C3AED"
      >
        <ShieldCheck size={18} />
      </Flex>
    );
  }

  if (type.includes("INVITE") || type.includes("REQUEST")) {
    return (
      <Flex
        w="40px"
        h="40px"
        rounded="full"
        flexShrink={0}
        alignItems="center"
        justifyContent="center"
        bg={isDark ? "rgba(139, 92, 246, 0.18)" : "#F3E8FF"}
        color="#7C3AED"
      >
        <UserPlus size={18} />
      </Flex>
    );
  }

  return (
    <Flex
      w="40px"
      h="40px"
      rounded="full"
      flexShrink={0}
      alignItems="center"
      justifyContent="center"
      bg={isDark ? "rgba(93, 112, 249, 0.18)" : "#EEF0FF"}
      color="#5D70F9"
    >
      <Bell size={18} />
    </Flex>
  );
}

export default function NotificationsPage() {
  const [activeFilter, setActiveFilter] = useState<NotificationFilterKey>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const toast = useToast();
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  // Query GET /notifications/notification (Swagger getNotification_1)
  // For MESSAGES tab we also pass type=CHAT when querying directly; for ALL/BOOKINGS/EVENTS we fetch all and filter accurately across all 44 enum types.
  const paramsObj = useMemo(
    () => (activeFilter === "MESSAGES" ? { type: "CHAT" } : {}),
    [activeFilter]
  );

  const queryName = `notifications-list-${activeFilter === "MESSAGES" ? "CHAT" : "ALL"}`;

  const { results, isLoading, isRefetching, ref, data, refetch } =
    useInfiniteScroller({
      url: URLS.GET_NOTIFICATIONS,
      paramsObj,
      limit: 30,
      filter: "id",
      name: queryName,
    });

  const notifications: INotification[] = useMemo(() => {
    const raw: INotification[] = Array.isArray(results) ? results : [];
    return raw.map((n) =>
      readIds[n.id] ? { ...n, status: "READ" as const } : n
    );
  }, [results, readIds]);

  const filteredNotifications = useMemo(() => {
    if (activeFilter === "MESSAGES") return notifications;
    return notifications.filter((n) =>
      matchesNotificationFilter(n, activeFilter)
    );
  }, [notifications, activeFilter]);

  const unreadList = useMemo(
    () => notifications.filter((n) => n.status === "UNREAD"),
    [notifications]
  );

  const totalCount = Number(data?.totalElements ?? notifications.length ?? 0);

  // Auto-select first item on desktop when list loads or filter changes
  useEffect(() => {
    if (filteredNotifications.length === 0) {
      setSelectedId(null);
      return;
    }
    const stillExists = filteredNotifications.some((n) => n.id === selectedId);
    if (!stillExists) {
      setSelectedId(filteredNotifications[0].id);
    }
  }, [filteredNotifications, selectedId]);

  const selectedNotification = useMemo(
    () => filteredNotifications.find((n) => n.id === selectedId) ?? null,
    [filteredNotifications, selectedId]
  );

  const markAsReadMutation = useMutation({
    mutationFn: (ids: string[]) =>
      httpService.put(
        `${URLS.MARK_NOTIFICATIONS_AS_READ}?notificationIDs=${ids.join(",")}&read=true`
      ),
    onSuccess: (_res: any, ids: string[]) => {
      setReadIds((prev) => {
        const next = { ...prev };
        ids.forEach((id) => {
          next[id] = true;
        });
        return next;
      });
    },
  });

  const handleMarkOneRead = (id: string) => {
    setReadIds((prev) => ({ ...prev, [id]: true }));
    markAsReadMutation.mutate([id]);
  };

  const handleMarkAllRead = () => {
    const ids = unreadList
      .filter((n) => !isActionableRequestNotification(n.type))
      .map((n) => n.id);
    if (ids.length === 0) return;
    markAsReadMutation.mutate(ids, {
      onSuccess: () => {
        toast({
          title: "All caught up",
          description: "All non-pending notifications marked as read.",
          status: "success",
          position: "top-right",
          duration: 3000,
          isClosable: true,
        });
        refetch();
      },
    });
  };

  const handleSelectCard = (item: INotification) => {
    setSelectedId(item.id);
    if (
      item.status === "UNREAD" &&
      !isActionableRequestNotification(item.type)
    ) {
      handleMarkOneRead(item.id);
    }
    if (typeof window !== "undefined" && window.innerWidth < 992) {
      setMobileDetailOpen(true);
    }
  };

  const { todayItems, earlierItems } = useMemo(() => {
    const today: INotification[] = [];
    const earlier: INotification[] = [];
    filteredNotifications.forEach((n) => {
      if (isTodayTimestamp(n.createdDate)) {
        today.push(n);
      } else {
        earlier.push(n);
      }
    });
    return { todayItems: today, earlierItems: earlier };
  }, [filteredNotifications]);

  const lastNotificationId =
    filteredNotifications[filteredNotifications.length - 1]?.id;

  const pageBg = isDark ? "#111318" : "#F8F9FC";
  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const selectedBg = isDark ? "rgba(93, 112, 249, 0.14)" : "#F4F6FF";

  const renderCard = (item: INotification) => {
    const isSelected = item.id === selectedId;
    const isUnread = item.status === "UNREAD";
    const isLast = item.id === lastNotificationId;

    return (
      <Flex
        key={item.id}
        ref={isLast ? ref : undefined}
        onClick={() => handleSelectCard(item)}
        w="full"
        px="4"
        py="3.5"
        rounded="16px"
        bg={isSelected ? selectedBg : cardBg}
        borderWidth="1.5px"
        borderColor={
          isSelected
            ? primaryColor
            : isDark
            ? "rgba(255,255,255,0.06)"
            : "#ECEEF4"
        }
        alignItems="center"
        gap="3.5"
        cursor="pointer"
        transition="all 0.15s ease"
        _hover={{
          borderColor: isSelected ? primaryColor : isDark ? "whiteAlpha.200" : "#D6DCF0",
        }}
        boxShadow={
          isSelected
            ? "0 4px 16px rgba(93, 112, 249, 0.12)"
            : isDark
            ? "none"
            : "0 1px 4px rgba(15, 23, 42, 0.03)"
        }
      >
        <NotificationAvatarOrIcon notification={item} isDark={isDark} />

        <Box flex="1" minW={0}>
          <Flex justifyContent="space-between" alignItems="center" gap="2" mb="0.5">
            <Text
              fontSize="14px"
              fontWeight="700"
              color={isUnread ? primaryColor : headerTextColor}
              lineClamp={1}
            >
              {formatNotificationTitle(item)}
            </Text>
            <HStack gap="1.5" flexShrink={0}>
              <Text fontSize="11.5px" color={bodyTextColor} whiteSpace="nowrap">
                {moment(item.createdDate).fromNow()}
              </Text>
              {isUnread && (
                <Box w="7px" h="7px" rounded="full" bg={primaryColor} flexShrink={0} />
              )}
            </HStack>
          </Flex>

          <Text
            fontSize="13px"
            color={bodyTextColor}
            lineHeight="1.45"
            lineClamp={2}
          >
            {formatNotificationMessage(item)}
          </Text>
        </Box>
      </Flex>
    );
  };

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      bg={pageBg}
      px={{ base: "4", md: "8" }}
      py={{ base: "5", md: "7" }}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <VStack w="full" maxW="1220px" mx="auto" gap="6" alignItems="stretch" pb="12">
        {/* TOP HEADER ROW (matches screenshot) */}
        <Flex
          w="full"
          flexDir={{ base: "column", md: "row" }}
          alignItems={{ base: "flex-start", md: "center" }}
          justifyContent="space-between"
          gap="4"
        >
          <Box>
            <Text
              fontSize={{ base: "24px", md: "28px" }}
              fontWeight="800"
              color={headerTextColor}
              letterSpacing="-0.02em"
              lineHeight="1.2"
            >
              Notification
            </Text>
            <Text fontSize="13.5px" color={bodyTextColor} mt="1">
              {unreadList.length > 0
                ? `You have ${unreadList.length} unread notification${
                    unreadList.length === 1 ? "" : "s"
                  }`
                : "You're all caught up"}
            </Text>
          </Box>

          {/* Filter Pills + Mark all read */}
          <Flex alignItems="center" gap="4" flexWrap="wrap">
            <Flex
              p="1"
              rounded="full"
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              gap="1"
              boxShadow={
                isDark ? "none" : "0 2px 10px rgba(15, 23, 42, 0.04)"
              }
              overflowX="auto"
            >
              {FILTER_TABS.map(({ key, label }) => {
                const isActive = activeFilter === key;
                return (
                  <Flex
                    key={key}
                    as="button"
                    onClick={() => setActiveFilter(key)}
                    h="34px"
                    px="4"
                    rounded="full"
                    alignItems="center"
                    justifyContent="center"
                    gap="1.5"
                    fontSize="13px"
                    fontWeight={isActive ? "700" : "600"}
                    bg={isActive ? primaryColor : "transparent"}
                    color={isActive ? "white" : bodyTextColor}
                    _hover={{
                      color: isActive ? "white" : headerTextColor,
                    }}
                    cursor="pointer"
                    transition="all 0.15s ease"
                    whiteSpace="nowrap"
                  >
                    <Text>{label}</Text>
                    {key === "ALL" && totalCount > 0 && (
                      <Text fontSize="12px" opacity={isActive ? 0.9 : 0.7}>
                        · {totalCount}
                      </Text>
                    )}
                  </Flex>
                );
              })}
            </Flex>

            <HStack
              as="button"
              gap="1.5"
              color={unreadList.length > 0 ? primaryColor : bodyTextColor}
              opacity={unreadList.length > 0 ? 1 : 0.5}
              cursor={unreadList.length > 0 ? "pointer" : "not-allowed"}
              fontSize="13px"
              fontWeight="700"
              _hover={unreadList.length > 0 ? { opacity: 0.8 } : undefined}
              onClick={handleMarkAllRead}
            >
              {markAsReadMutation.isLoading ? (
                <Spinner size="xs" />
              ) : (
                <CheckCheck size={16} />
              )}
              <Text whiteSpace="nowrap">Mark all read</Text>
            </HStack>
          </Flex>
        </Flex>

        {/* TWO-COLUMN CONTENT */}
        <Grid
          w="full"
          templateColumns={{ base: "1fr", lg: "1fr 1.02fr" }}
          gap="6"
          alignItems="start"
        >
          {/* LEFT COLUMN: Notification List */}
          <Box w="full">
            <LoadingAnimation
              loading={isLoading}
              refeching={isRefetching}
              length={filteredNotifications.length}
              emptyIcon={<Bell size={24} />}
              emptyTitle="No notifications"
              emptyDescription={
                activeFilter === "ALL"
                  ? "When you receive activity, bookings, or messages, they will show up here."
                  : `No ${activeFilter.toLowerCase()} notifications right now.`
              }
            >
              <VStack w="full" gap="5" alignItems="stretch">
                {todayItems.length > 0 && (
                  <VStack w="full" gap="2.5" alignItems="stretch">
                    <Text
                      fontSize="11px"
                      fontWeight="700"
                      letterSpacing="0.06em"
                      textTransform="uppercase"
                      color={bodyTextColor}
                      px="1"
                    >
                      TODAY
                    </Text>
                    {todayItems.map(renderCard)}
                  </VStack>
                )}

                {earlierItems.length > 0 && (
                  <VStack w="full" gap="2.5" alignItems="stretch">
                    <Text
                      fontSize="11px"
                      fontWeight="700"
                      letterSpacing="0.06em"
                      textTransform="uppercase"
                      color={bodyTextColor}
                      px="1"
                    >
                      EARLIER
                    </Text>
                    {earlierItems.map(renderCard)}
                  </VStack>
                )}
              </VStack>
            </LoadingAnimation>
          </Box>

          {/* RIGHT COLUMN: Sticky Detail Preview Panel (Desktop) */}
          <Box
            display={{ base: "none", lg: "block" }}
            position="sticky"
            top="20px"
            w="full"
          >
            <NotificationDetailPanel
              notification={selectedNotification}
              onMarkRead={handleMarkOneRead}
              onActionComplete={() => {
                refetch();
                bus.emit("REFRESH", queryName);
              }}
            />
          </Box>
        </Grid>
      </VStack>

      {/* MOBILE DETAIL MODAL */}
      <ModalLayout
        open={mobileDetailOpen}
        close={setMobileDetailOpen}
        title="Notification Details"
        size="md"
      >
        <Box p="4">
          <NotificationDetailPanel
            notification={selectedNotification}
            onMarkRead={handleMarkOneRead}
            onActionComplete={() => {
              refetch();
              bus.emit("REFRESH", queryName);
              setMobileDetailOpen(false);
            }}
          />
        </Box>
      </ModalLayout>
    </Box>
  );
}
