"use client";

import React from "react";
import Link from "next/link";
import { Box, Flex, Image, Spinner, Text } from "@chakra-ui/react";
import { X } from "lucide-react";
import { IEvent } from "@/types/events";
import { assetUrl, EXTERNAL_LINKS, URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useMutation } from "@/lib/queryCompat";
import { useCommunityPageState } from "@/features/newCommunity/components/chat/state";
import { useDetails } from "@/store/useUserDetails";
import { useCommunity } from "@/features/newCommunity/components";
import useCustomTheme from "@/hooks/useTheme";

function EventCard({
  event,
  communityId,
  userId: userIndex,
  index,
}: {
  event?: IEvent;
  userId: any;
  communityId: any;
  index?: number;
}) {
  const { refectEvent } = useCommunity();
  const toast = useToast();
  const { removeEvent } = useCommunityPageState((state) => state);
  const { userId } = useDetails((state) => state);
  const { headerTextColor, borderColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { mutate, isLoading } = useMutation({
    mutationFn: (data: any) => httpService.post(`${URLS.REMOVE_EVENT}`, data),
    onSuccess: () => {
      refectEvent();
      removeEvent(index as number);
      toast({
        title: "Event unpinned",
        description: "The event has been removed from this community.",
        status: "success",
        position: "top-right",
        duration: 4000,
        isClosable: true,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not remove this event. Please try again.",
        status: "error",
        position: "top-right",
        duration: 4000,
        isClosable: true,
      });
    },
  });

  const handleDelete = React.useCallback(() => {
    mutate({
      eventID: event?.id,
      type: "EVENT",
      typeID: communityId,
    });
  }, [communityId, event?.id, mutate]);

  const canRemove = userIndex === userId;
  const imgSrc = assetUrl(event?.currentPicUrl);

  return (
    <Box
      position="relative"
      flexShrink={0}
      mr="3"
      w="110px"
      rounded="12px"
      borderWidth="1px"
      borderColor={borderColor}
      bg={isDark ? "#1C1F26" : "#FFFFFF"}
      p="1.5"
      boxShadow={
        isDark
          ? "0 2px 8px rgba(0,0,0,0.25)"
          : "0 1px 4px rgba(15,23,42,0.06)"
      }
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <Link href={EXTERNAL_LINKS.EVENT_PAGE_DETAIL(event?.id)}>
        <Box
          w="full"
          h="52px"
          rounded="8px"
          overflow="hidden"
          bg={isDark ? "#22252D" : "#F3F4F8"}
          mb="1.5"
        >
          {imgSrc && (
            <Image
              alt={event?.eventName || "Pinned event"}
              src={imgSrc}
              w="full"
              h="full"
              objectFit="cover"
            />
          )}
        </Box>
        <Text
          fontSize="11px"
          fontWeight="700"
          color={headerTextColor}
          lineClamp={1}
          lineHeight="1.25"
        >
          {event?.eventName || "Event"}
        </Text>
      </Link>

      {canRemove && (
        <Flex
          as="button"
          onClick={handleDelete}
          cursor="pointer"
          alignItems="center"
          justifyContent="center"
          w="20px"
          h="20px"
          rounded="full"
          bg="#EF4444"
          color="white"
          position="absolute"
          top="-7px"
          right="-7px"
          zIndex={10}
          boxShadow="0 2px 6px rgba(0,0,0,0.2)"
          _hover={{ bg: "#DC2626" }}
          title="Unpin event"
        >
          {isLoading ? <Spinner size="xs" /> : <X size={11} />}
        </Flex>
      )}
    </Box>
  );
}

export default EventCard;
