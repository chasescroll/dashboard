"use client";

import React from "react";
import { Box, Button, Flex, Input, Spinner, Text } from "@chakra-ui/react";
import { Calendar, Pin, Search, X } from "lucide-react";
import { useCommunityPageState } from "@/features/community/components/chat/state";
import useDebounce from "@/hooks/useDebounce";
import { IEvent } from "@/types/events";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useMutation } from "@/lib/queryCompat";
import ModalLayout from "@/components/shared/modalLayout";
import useCustomTheme from "@/hooks/useTheme";
import EventImage from "@/components/shared/eventimage";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import EventLocationDetail from "@/components/shared/event_location";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import InfiniteScrollerComponent from "@/hooks/useInfiniteScroller";
import useCommunityEvent from "@/features/newCommunity/hooks/communityEvent";

function AddEventsModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [search, setSearch] = React.useState("");
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { communityEvent, refectEvent } = useCommunityEvent();
  const ids = (communityEvent || []).map((item: any) => item.id);
  const debounceValue = useDebounce(search, 400);

  const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({
    url: `${URLS.GET_EVENTS}?myEvents=true&eventName=${debounceValue ?? ""}`,
    limit: 15,
    filter: "id",
    newdata: debounceValue,
    name: `pinCommunityEvents-${debounceValue ?? ""}`,
    enable: isOpen,
  });

  const availableEvents = (results || []).filter(
    (item: IEvent) => !ids.includes(item.id)
  );

  const EventRow = ({ event }: { event: IEvent }) => {
    const toast = useToast();
    const { activeCommunity } = useCommunityPageState((state) => state);

    const savedEvent = useMutation({
      mutationFn: (data: any) => httpService.post(`${URLS.SAVE_EVENT}`, data),
      onSuccess: () => {
        toast({
          title: "Event pinned",
          description: "The event has been pinned to your community.",
          status: "success",
          position: "top-right",
          duration: 4000,
        });
        refectEvent();
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not pin this event. Please try again.",
          status: "error",
          position: "top-right",
          duration: 4000,
        });
      },
    });

    return (
      <Flex
        w="full"
        alignItems="center"
        justifyContent="space-between"
        gap="3"
        p="3"
        rounded="14px"
        borderWidth="1px"
        borderColor={borderColor}
        bg={isDark ? "#1C1F26" : "#FFFFFF"}
        _hover={{ borderColor: primaryColor }}
        transition="border-color 0.15s ease"
      >
        <Flex gap="3" alignItems="center" minW={0} flex="1">
          <Box
            w="68px"
            h="68px"
            flexShrink={0}
            rounded="10px"
            overflow="hidden"
          >
            <EventImage data={event} width="68px" height="68px" />
          </Box>
          <Flex flexDir="column" minW={0} flex="1" gap="0.5">
            <Text
              fontSize="14.5px"
              fontWeight="700"
              color={headerTextColor}
              lineClamp={1}
            >
              {capitalizeFLetter(event.eventName)}
            </Text>
            {event.eventDescription && (
              <Text fontSize="12.5px" color={bodyTextColor} lineClamp={1}>
                {capitalizeFLetter(event.eventDescription)}
              </Text>
            )}
            <Box mt="0.5">
              <EventLocationDetail
                iconsize="13px"
                fontWeight="medium"
                fontsize="12px"
                location={event?.location}
                locationType={event?.locationType}
                length={28}
              />
            </Box>
          </Flex>
        </Flex>

        <Button
          size="sm"
          h="36px"
          px="3.5"
          rounded="full"
          flexShrink={0}
          bg={isDark ? "rgba(93, 112, 249, 0.18)" : "#EEF0FF"}
          color={primaryColor}
          _hover={{ bg: primaryColor, color: "white" }}
          fontSize="12.5px"
          fontWeight="700"
          gap="1.5"
          disabled={savedEvent.isLoading}
          onClick={() =>
            savedEvent.mutate({
              eventID: event.id,
              typeID: activeCommunity?.id,
              type: "EVENT",
            })
          }
        >
          {savedEvent.isLoading ? (
            <Spinner size="xs" />
          ) : (
            <>
              <Pin size={14} />
              Pin
            </>
          )}
        </Button>
      </Flex>
    );
  };

  return (
    <ModalLayout
      open={isOpen}
      size="lg"
      close={onClose}
      title="Pin Event to Community"
    >
      <Flex
        w="full"
        flexDir="column"
        fontFamily="var(--font-raleway), Raleway, sans-serif"
      >
        {/* Subtitle + Pill Search Bar */}
        <Flex
          w="full"
          flexDir="column"
          gap="3"
          px="5"
          pt="1"
          pb="4"
          borderBottomWidth="1px"
          borderBottomColor={borderColor}
        >
          <Text fontSize="13.5px" color={bodyTextColor}>
            Select an event to pin at the top of this community conversation.
          </Text>

          <Flex
            w="full"
            h="42px"
            bg={isDark ? "#22252D" : "#F3F4F8"}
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
              placeholder="Search your events..."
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

        {/* Scrollable Event List */}
        <Box w="full" h="420px" overflowY="auto" px="5" py="4">
          <LoadingAnimation
            loading={isLoading}
            length={availableEvents.length}
            refeching={isRefetching}
            emptyIcon={<Calendar size={24} />}
            emptyTitle="No events to pin"
            emptyDescription={
              search
                ? "No matching events were found for your search."
                : "Create an event or unpin an existing one to see it here."
            }
          >
            <Flex w="full" flexDir="column" gap="3">
              {availableEvents.map((event: IEvent, index: number) => {
                const isLast = index === availableEvents.length - 1;
                return (
                  <Box
                    key={event?.id ?? index.toString()}
                    ref={isLast ? ref : undefined}
                    w="full"
                  >
                    <EventRow event={event} />
                  </Box>
                );
              })}
            </Flex>
          </LoadingAnimation>
        </Box>
      </Flex>
    </ModalLayout>
  );
}

export default AddEventsModal;
