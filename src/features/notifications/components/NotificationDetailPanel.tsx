"use client";

import React, { useState } from "react";
import { Box, Button, Flex, HStack, Image, Spinner, Text, VStack } from "@chakra-ui/react";
import {
  Bell,
  Calendar,
  ExternalLink,
  ArrowRight,
  Clock,
} from "lucide-react";
import moment from "moment";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@/lib/queryCompat";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { assetUrl, URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { INotification } from "@/types/notifications";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";
import UserImage from "@/components/shared/userimage";
import { formatNumber } from "@/utils/numberFormat";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import {
  formatNotificationMessage,
  formatNotificationTitle,
  isActionableRequestNotification,
  resolveNotificationTarget,
} from "@/features/notifications/utils/notificationHelpers";

interface NotificationDetailPanelProps {
  notification: INotification | null;
  onActionComplete?: () => void;
  onMarkRead?: (id: string) => void;
}

export default function NotificationDetailPanel({
  notification,
  onActionComplete,
  onMarkRead,
}: NotificationDetailPanelProps) {
  const router = useRouter();
  const toast = useToast();
  const { userId } = useDetails((state) => state);
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const [showIsLoading, setShowLoading] = useState("")

  const isBooking = Boolean(notification?.type?.startsWith("BOOKING_"));
  const isServiceRequest = notification?.type === "SERVICE_REQUEST";
  const isRentalRequest = notification?.type === "RENTAL_REQUEST";
  const isReceipt = Boolean(
    notification?.type?.startsWith("RECIEPT_") ||
    notification?.type?.startsWith("RECEIPT_")
  );
  const isEventInvite =
    notification?.type === "ADMIN_MEMBER_INVITE_REQUEST" ||
    notification?.type === "COLLABORATOR_MEMBER_INVITE_REQUEST" ||
    notification?.type === "EVENT_PR_REQUEST";
  const isDonationInvite =
    notification?.type === "DONATION_COLLABORATOR_REQUEST";

  // Fetch booking details when a BOOKING_* notification is selected
  const { data: bookingRes, isLoading: loadingBooking } = useQuery(
    ["notification-booking-detail", notification?.typeID],
    () =>
      httpService.get(`${URLS.GET_BOOKING}`, {
        params: { id: notification?.typeID },
      }),
    {
      enabled: Boolean(isBooking && notification?.typeID),
    }
  );

  // Fetch service details when SERVICE_REQUEST is selected (to determine ownership)
  const { data: serviceRes } = useQuery(
    ["notification-service-detail", notification?.typeID],
    () =>
      httpService.get(`${URLS.GET_BUSINESS_SERVICES}`, {
        params: { id: notification?.typeID },
      }),
    {
      enabled: Boolean(isServiceRequest && notification?.typeID),
    }
  );

  // Fetch rental details when RENTAL_REQUEST is selected (to determine ownership)
  const { data: rentalRes } = useQuery(
    ["notification-rental-detail", notification?.typeID],
    () =>
      httpService.get(`${URLS.RENTALS_SEARCH}`, {
        params: { id: notification?.typeID },
      }),
    {
      enabled: Boolean(isRentalRequest && notification?.typeID),
    }
  );

  // Fetch receipt details when RECIEPT_* / RECEIPT_* is selected (to determine rental ownership)
  const { data: receiptRes } = useQuery(
    ["notification-receipt-detail", notification?.typeID],
    () =>
      httpService.get("/reciept/search", {
        params: { id: notification?.typeID },
      }),
    {
      enabled: Boolean(isReceipt && notification?.typeID),
    }
  );

  const booking = bookingRes?.data?.content?.[0] ?? null;
  const serviceItem = serviceRes?.data?.content?.[0] ?? serviceRes?.data ?? null;
  const rentalItem = rentalRes?.data?.content?.[0] ?? rentalRes?.data ?? null;
  const receiptItem = receiptRes?.data?.content?.[0] ?? receiptRes?.data ?? null;

  const serviceCreatorId =
    booking?.service?.vendor?.userId ||
    booking?.service?.vendorID ||
    booking?.vendor?.userId ||
    booking?.vendorID ||
    serviceItem?.vendor?.userId ||
    serviceItem?.vendorID ||
    serviceItem?.creator?.userId ||
    null;

  const rentalCreatorId =
    rentalItem?.creator?.userId ||
    rentalItem?.userId ||
    receiptItem?.rental?.creator?.userId ||
    receiptItem?.rental?.userId ||
    receiptItem?.vendor?.userId ||
    receiptItem?.vendorID ||
    null;

  const isServiceOwner = Boolean(
    userId && serviceCreatorId && String(serviceCreatorId) === String(userId)
  );
  const isRentalOwner = Boolean(
    userId && rentalCreatorId && String(rentalCreatorId) === String(userId)
  );

  // Booking accept / decline
  const bookingAction = useMutation({
    mutationFn: (accepted: boolean) =>
      httpService.put("/booking/accept-or-decline", {
        bookingID: notification?.typeID,
        accepted,
      }),
    onSuccess: (_res: any, accepted: boolean) => {
      toast({
        title: accepted ? "Request accepted" : "Request declined",
        status: "success",
        position: "top-right",
        duration: 3500,
        isClosable: true,
      });
      if (notification?.id) onMarkRead?.(notification.id);
      onActionComplete?.();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not update this booking request.",
        status: "error",
        position: "top-right",
        duration: 3500,
        isClosable: true,
      });
    },
  });

  // Event invite accept / decline
  const eventResolveMutation = useMutation({
    mutationFn: (resolve: boolean) =>
      httpService.post("/events/resolve-request", {
        id: notification?.typeID,
        resolve,
      }),
    onSuccess: (_res: any, resolve: boolean) => {
      toast({
        title: resolve ? "Invite accepted" : "Invite declined",
        status: "success",
        position: "top-right",
        duration: 3500,
        isClosable: true,
      });
      if (notification?.id) onMarkRead?.(notification.id);
      onActionComplete?.();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not process this event invitation.",
        status: "error",
        position: "top-right",
        duration: 3500,
        isClosable: true,
      });
    },
  });

  // Fundraising invite accept / decline
  const donationResolveMutation = useMutation({
    mutationFn: (accepted: boolean) =>
      httpService.put("/collaborator-request/accept-or-decline", {
        id: notification?.typeID,
        accepted,
      }),
    onSuccess: (_res: any, accepted: boolean) => {
      toast({
        title: accepted ? "Invite accepted" : "Invite declined",
        status: "success",
        position: "top-right",
        duration: 3500,
        isClosable: true,
      });
      if (notification?.id) onMarkRead?.(notification.id);
      onActionComplete?.();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not process this fundraising invitation.",
        status: "error",
        position: "top-right",
        duration: 3500,
        isClosable: true,
      });
    },
  });

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const subtleBg = isDark ? "#1F222A" : "#F8F9FC";

  if (!notification) {
    return (
      <Flex
        w="full"
        minH="380px"
        bg={cardBg}
        rounded="22px"
        borderWidth="1px"
        borderColor={borderColor}
        p="8"
        flexDir="column"
        alignItems="center"
        justifyContent="center"
        textAlign="center"
        gap="3"
        boxShadow={
          isDark
            ? "0 4px 20px rgba(0,0,0,0.25)"
            : "0 4px 24px rgba(15, 23, 42, 0.04)"
        }
      >
        <Flex
          w="56px"
          h="56px"
          rounded="full"
          bg={isDark ? "rgba(93,112,249,0.16)" : "#EEF0FF"}
          color={primaryColor}
          alignItems="center"
          justifyContent="center"
        >
          <Bell size={24} />
        </Flex>
        <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
          Select a notification
        </Text>
        <Text fontSize="13.5px" color={bodyTextColor} maxW="280px">
          Click any notification on the left to inspect its details and take action.
        </Text>
      </Flex>
    );
  }

  const title = formatNotificationTitle(notification);
  const message = formatNotificationMessage(notification);
  const sender = booking?.user || notification?.createdBy;
  const senderName =
    `${capitalizeFLetter(sender?.firstName || "")} ${capitalizeFLetter(
      sender?.lastName || ""
    )}`.trim() || "Chasescroll User";
  const bannerImage = booking?.service?.images?.[0]
    ? assetUrl(booking.service.images[0])
    : "";

  const bookingPrice = Number(booking?.price ?? booking?.service?.price ?? 0);
  const bookingCharge = Number(booking?.additionalCharge ?? 0);
  const bookingTotal = Number(booking?.totalPrice ?? bookingPrice + bookingCharge);

  const target = resolveNotificationTarget(notification, userId, {
    isServiceOwner,
    isRentalOwner,
  });

  const handleNavigate = () => {
    if (!target) return;
    if (
      notification.status === "UNREAD" &&
      !isActionableRequestNotification(notification.type)
    ) {
      onMarkRead?.(notification.id);
    }
    if (target.isExternal) {
      window.location.href = target.url;
    } else {
      router.push(target.url);
    }
  };

  const needsResponse =
    notification.status === "UNREAD" &&
    (notification.type === "BOOKING_CREATED" ||
      isEventInvite ||
      isDonationInvite);

  return (
    <VStack
      w="full"
      bg={cardBg}
      rounded="22px"
      borderWidth="1px"
      borderColor={borderColor}
      p={{ base: "5", md: "6" }}
      gap="5"
      alignItems="stretch"
      boxShadow={
        isDark
          ? "0 6px 24px rgba(0,0,0,0.28)"
          : "0 4px 24px rgba(15, 23, 42, 0.05)"
      }
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      {/* Top Row: Title + Timestamp + Status Pill */}
      <Flex justifyContent="space-between" alignItems="flex-start" gap="3">
        <VStack alignItems="flex-start" gap="2" flex="1" minW={0}>
          <Text
            fontSize={{ base: "19px", md: "22px" }}
            fontWeight="800"
            color={headerTextColor}
            lineHeight="1.25"
          >
            {isBooking ? "Booking request" : title}
          </Text>

          <Flex
            alignItems="center"
            gap="1.5"
            px="3"
            py="1"
            rounded="full"
            bg={
              needsResponse
                ? isDark
                  ? "rgba(245, 158, 11, 0.16)"
                  : "#FEF3C7"
                : notification.status === "UNREAD"
                  ? isDark
                    ? "rgba(93, 112, 249, 0.18)"
                    : "#EEF0FF"
                  : subtleBg
            }
            color={
              needsResponse
                ? isDark
                  ? "#FBBF24"
                  : "#B45309"
                : notification.status === "UNREAD"
                  ? primaryColor
                  : bodyTextColor
            }
            fontSize="11.5px"
            fontWeight="700"
          >
            <Box
              w="6px"
              h="6px"
              rounded="full"
              bg="currentColor"
            />
            {needsResponse
              ? "Awaiting your response"
              : notification.status === "UNREAD"
                ? "Unread"
                : "Read"}
          </Flex>
        </VStack>

        <HStack gap="1" color={bodyTextColor} flexShrink={0} pt="1">
          <Clock size={13} />
          <Text fontSize="12px" fontWeight="500" whiteSpace="nowrap">
            {moment(notification.createdDate).fromNow()}
          </Text>
        </HStack>
      </Flex>

      {/* Booking Banner + Pricing Card (matches screenshot) */}
      {isBooking && (
        <>
          {loadingBooking ? (
            <Flex w="full" h="140px" alignItems="center" justifyContent="center">
              <Spinner color={primaryColor} />
            </Flex>
          ) : (
            <VStack w="full" gap="4" alignItems="stretch">
              {bannerImage && (
                <Box
                  position="relative"
                  w="full"
                  h="175px"
                  rounded="16px"
                  overflow="hidden"
                  bg={subtleBg}
                >
                  <Image
                    src={bannerImage}
                    alt={booking?.service?.name || "Service"}
                    w="full"
                    h="full"
                    objectFit="cover"
                  />
                  <Flex
                    position="absolute"
                    top="12px"
                    left="12px"
                    alignItems="center"
                    gap="2.5"
                    px="3"
                    py="1.5"
                    rounded="full"
                    bg="rgba(15, 23, 42, 0.62)"
                    backdropFilter="blur(8px)"
                    color="white"
                  >
                    <UserImage
                      size="28px"
                      font="11px"
                      allrounded={true}
                      data={sender}
                      image={sender?.data?.imgMain?.value}
                    />
                    <Box>
                      <Text fontSize="12px" fontWeight="700" lineHeight="1.2">
                        {senderName}
                      </Text>
                      <Text fontSize="10px" color="whiteAlpha.800" lineHeight="1.2">
                        Client
                      </Text>
                    </Box>
                  </Flex>
                </Box>
              )}

              {booking?.service?.name && (
                <VStack alignItems="flex-start" gap="1">
                  <Text fontSize="17px" fontWeight="800" color={headerTextColor}>
                    {capitalizeFLetter(booking.service.name)}
                  </Text>
                  {booking?.bookingDate && (
                    <HStack gap="1.5" color={primaryColor}>
                      <Calendar size={14} />
                      <Text fontSize="12.5px" fontWeight="600">
                        Booking date · {moment(booking.bookingDate).format("ddd, D MMM YYYY")}
                      </Text>
                    </HStack>
                  )}
                </VStack>
              )}

              {booking && (
                <VStack
                  w="full"
                  p="4"
                  rounded="16px"
                  bg={subtleBg}
                  borderWidth="1px"
                  borderColor={borderColor}
                  gap="2.5"
                  alignItems="stretch"
                >
                  <Flex justifyContent="space-between" fontSize="13px">
                    <Text color={bodyTextColor}>Client</Text>
                    <Text fontWeight="700" color={headerTextColor}>
                      {senderName}
                    </Text>
                  </Flex>
                  <Flex justifyContent="space-between" fontSize="13px">
                    <Text color={bodyTextColor}>Service initial price</Text>
                    <Text fontWeight="700" color={headerTextColor}>
                      {formatNumber(bookingPrice, "₦")}
                    </Text>
                  </Flex>
                  <Flex justifyContent="space-between" fontSize="13px">
                    <Text color={bodyTextColor}>Additional charge</Text>
                    <Text fontWeight="700" color={headerTextColor}>
                      {bookingCharge > 0 ? formatNumber(bookingCharge, "₦") : "0%"}
                    </Text>
                  </Flex>
                  <Box h="1px" bg={borderColor} my="0.5" />
                  <Flex justifyContent="space-between" alignItems="center">
                    <Text fontSize="14px" fontWeight="700" color={headerTextColor}>
                      Total price
                    </Text>
                    <Text fontSize="18px" fontWeight="800" color={headerTextColor}>
                      {formatNumber(bookingTotal, "₦")}
                    </Text>
                  </Flex>
                </VStack>
              )}
            </VStack>
          )}
        </>
      )}

      {/* Non-Booking Sender + Message Detail */}
      {!isBooking && (
        <VStack w="full" gap="4" alignItems="stretch">
          <Flex
            w="full"
            p="4"
            rounded="16px"
            bg={subtleBg}
            borderWidth="1px"
            borderColor={borderColor}
            alignItems="center"
            gap="3"
          >
            <UserImage
              size="44px"
              font="15px"
              border="1.5px"
              allrounded={true}
              data={notification.createdBy}
              image={notification.createdBy?.data?.imgMain?.value}
            />
            <Box minW={0} flex="1">
              <Text fontSize="14.5px" fontWeight="700" color={headerTextColor} lineClamp={1}>
                {senderName}
              </Text>
              {notification.createdBy?.username && (
                <Text fontSize="12.5px" color={bodyTextColor}>
                  @{notification.createdBy.username}
                </Text>
              )}
            </Box>
          </Flex>

          <Box px="1">
            <Text fontSize="14.5px" color={headerTextColor} lineHeight="1.65" whiteSpace="pre-wrap">
              {message || title}
            </Text>
          </Box>
        </VStack>
      )}

      {/* Message body fallback for booking if booking details didn't load */}
      {isBooking && !loadingBooking && !booking && message && (
        <Text fontSize="14px" color={bodyTextColor} lineHeight="1.6">
          {message}
        </Text>
      )}

      {/* Action Buttons */}
      {notification.type === "BOOKING_CREATED" && notification.status === "UNREAD" ? (
        <Flex w="full" gap="3" pt="1">
          <Button
            flex="1"
            h="46px"
            rounded="full"
            variant="outline"
            borderColor="#FCA5A5"
            color="#EF4444"
            _hover={{ bg: isDark ? "rgba(239,68,68,0.12)" : "#FEF2F2" }}
            fontSize="14px"
            fontWeight="700"
            loading={bookingAction.isLoading && showIsLoading === "1"}
            onClick={() => { setShowLoading("1"); bookingAction.mutate(false) }}
          >
            Decline
          </Button>
          <Button
            flex="1"
            h="46px"
            rounded="full"
            bg="#5D70F9"
            color="white"
            _hover={{ bg: "#4B5EE8" }}
            fontSize="14px"
            fontWeight="700"
            loading={bookingAction.isLoading && showIsLoading === "2"}
            onClick={() => { setShowLoading("2"); bookingAction.mutate(true) }}
          >
            Accept Request
          </Button>
        </Flex>
      ) : isEventInvite && notification.status === "UNREAD" ? (
        <Flex w="full" gap="3" pt="1">
          <Button
            flex="1"
            h="46px"
            rounded="full"
            variant="outline"
            borderColor="#FCA5A5"
            color="#EF4444"
            _hover={{ bg: isDark ? "rgba(239,68,68,0.12)" : "#FEF2F2" }}
            fontSize="14px"
            fontWeight="700"
            loading={eventResolveMutation.isLoading && showIsLoading === "3"}
            onClick={() => { setShowLoading("3"); eventResolveMutation.mutate(false) }}
          >
            Decline
          </Button>
          <Button
            flex="1"
            h="46px"
            rounded="full"
            bg="#5D70F9"
            color="white"
            _hover={{ bg: "#4B5EE8" }}
            fontSize="14px"
            fontWeight="700"
            loading={eventResolveMutation.isLoading && showIsLoading === "4"}
            onClick={() => { setShowLoading("4"); eventResolveMutation.mutate(true) }}
          >
            Accept Request
          </Button>
        </Flex>
      ) : isDonationInvite && notification.status === "UNREAD" ? (
        <Flex w="full" gap="3" pt="1">
          <Button
            flex="1"
            h="46px"
            rounded="full"
            variant="outline"
            borderColor="#FCA5A5"
            color="#EF4444"
            _hover={{ bg: isDark ? "rgba(239,68,68,0.12)" : "#FEF2F2" }}
            fontSize="14px"
            fontWeight="700"
            loading={donationResolveMutation.isLoading && showIsLoading === "5"}
            onClick={() => { setShowLoading("5"); donationResolveMutation.mutate(false) }}
          >
            Decline
          </Button>
          <Button
            flex="1"
            h="46px"
            rounded="full"
            bg="#5D70F9"
            color="white"
            _hover={{ bg: "#4B5EE8" }}
            fontSize="14px"
            fontWeight="700"
            loading={donationResolveMutation.isLoading && showIsLoading === "6"}
            onClick={() => { setShowLoading("6"); donationResolveMutation.mutate(true) }}
          >
            Accept Request
          </Button>
        </Flex>
      ) : null}

      {/* Primary Redirect / Open Action */}
      {target && (
        <Button
          w="full"
          h="46px"
          rounded="full"
          bg={needsResponse ? "transparent" : "#5D70F9"}
          color={needsResponse ? primaryColor : "white"}
          borderWidth={needsResponse ? "1.5px" : "0px"}
          borderColor={needsResponse ? primaryColor : "transparent"}
          _hover={{
            bg: needsResponse
              ? isDark
                ? "rgba(93,112,249,0.14)"
                : "#EEF0FF"
              : "#4B5EE8",
          }}
          fontSize="14px"
          fontWeight="700"
          gap="2"
          onClick={handleNavigate}
        >
          <Text>{target.label}</Text>
          {target.isExternal ? <ExternalLink size={15} /> : <ArrowRight size={15} />}
        </Button>
      )}
    </VStack>
  );
}
