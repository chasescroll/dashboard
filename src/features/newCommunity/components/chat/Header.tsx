"use client";

import React, { useState } from "react";
import { Box, Button, Flex, Image, Text, VStack } from "@chakra-ui/react";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerOverlay } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { ArrowLeft, Info, Pin, X } from "lucide-react";
import { useCommunityPageState } from "@/features/community/components/chat/state";
import ReportCommunityModal from "@/features/modals/components/community/ReportCommunityModal";
import { assetUrl } from "@/constants/urls";
import useCustomTheme from "@/hooks/useTheme";
import CommunityInfo from "@/features/newCommunity/components/communityInfo";
import EditComunity from "@/features/newCommunity/components/communityInfo/editComunity";
import { useCommunity } from "@/features/newCommunity/components";
import { capitalizeFLetter } from "@/utils/capitalLetter";

function CommunityChatHeader() {
  const { activeCommunity, setAll, showEvents } = useCommunityPageState(
    (state) => state
  );
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(false);

  const { communityEvent } = useCommunity();
  const { bodyTextColor, headerTextColor, mainBackgroundColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const communityName = capitalizeFLetter(activeCommunity?.data?.name || "Community");
  const imgUrl = assetUrl(activeCommunity?.data?.imgSrc);
  const initials = communityName.slice(0, 2).toUpperCase();

  const handleCloseDrawer = () => {
    setOpen(false);
    setTab(false);
  };

  return (
    <Flex
      width="100%"
      height="72px"
      bg={mainBackgroundColor}
      alignItems="center"
      borderBottomWidth="1px"
      borderBottomColor={borderColor}
      px={{ base: "3", md: "5" }}
      justifyContent="space-between"
      flexShrink={0}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <ReportCommunityModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        typeID={activeCommunity?.id as string}
        REPORT_TYPE="REPORT_COMMUNITY"
      />

      {/* Left: Back + Avatar + Name */}
      <Flex alignItems="center" gap="3" minW={0} flex="1">
        <Flex
          as="button"
          display={{ base: "flex", md: "none" }}
          w="34px"
          h="34px"
          rounded="full"
          alignItems="center"
          justifyContent="center"
          color={headerTextColor}
          _hover={{ bg: isDark ? "whiteAlpha.100" : "blackAlpha.50" }}
          onClick={() => setAll({ activeCommunity: null })}
          flexShrink={0}
        >
          <ArrowLeft size={18} />
        </Flex>

        <Flex
          w="42px"
          h="42px"
          rounded="full"
          flexShrink={0}
          overflow="hidden"
          bg={isDark ? "#22252D" : "#EEF0FF"}
          color={primaryColor}
          borderWidth="1.5px"
          borderColor={borderColor}
          alignItems="center"
          justifyContent="center"
        >
          {imgUrl ? (
            <Image src={imgUrl} alt={communityName} w="full" h="full" objectFit="cover" />
          ) : (
            <Text fontSize="13px" fontWeight="700">
              {initials}
            </Text>
          )}
        </Flex>

        <VStack alignItems="flex-start" gap="0.5" minW={0}>
          <Text
            fontSize="15.5px"
            fontWeight="700"
            color={headerTextColor}
            lineClamp={1}
            lineHeight="1.25"
          >
            {communityName}
          </Text>
          <Text fontSize="11.5px" fontWeight="600" color={bodyTextColor}>
            {activeCommunity?.data?.memberCount ?? 0} Members
          </Text>
        </VStack>
      </Flex>

      {/* Right: Pinned Events toggle + Details button */}
      <Flex alignItems="center" gap="2.5" flexShrink={0}>
        {communityEvent.length > 0 && (
          <Button
            size="sm"
            h="36px"
            px="3"
            rounded="full"
            bg={
              showEvents
                ? isDark
                  ? "rgba(239, 68, 68, 0.16)"
                  : "#FEF2F2"
                : isDark
                ? "rgba(93, 112, 249, 0.18)"
                : "#EEF0FF"
            }
            color={showEvents ? "#EF4444" : primaryColor}
            fontSize="12.5px"
            fontWeight="700"
            gap="1.5"
            onClick={() => setAll({ showEvents: !showEvents })}
            title={showEvents ? "Hide pinned events" : "Show pinned events"}
          >
            {showEvents ? <X size={14} /> : <Pin size={14} />}
            <Text display={{ base: "none", sm: "inline" }}>
              {showEvents ? "Hide Events" : `${communityEvent.length} Pinned`}
            </Text>
            <Text display={{ base: "inline", sm: "none" }}>
              {communityEvent.length}
            </Text>
          </Button>
        )}

        <Button
          size="sm"
          h="36px"
          px="3.5"
          rounded="full"
          variant="outline"
          borderColor={borderColor}
          bg={isDark ? "#1C1F26" : "#FFFFFF"}
          color={headerTextColor}
          _hover={{ bg: isDark ? "#252932" : "#F3F4F8" }}
          fontSize="13px"
          fontWeight="600"
          gap="1.5"
          onClick={() => {
            setTab(false);
            setOpen(true);
          }}
        >
          <Info size={15} />
          Details
        </Button>
      </Flex>

      {/* Community Info / Edit Side Drawer */}
      <Drawer isOpen={open} onClose={handleCloseDrawer} placement="right" size="sm">
        <DrawerOverlay />
        <DrawerContent
          bg={isDark ? "#181A20" : "#FFFFFF"}
          fontFamily="var(--font-raleway), Raleway, sans-serif"
        >
          <DrawerHeader>
            <Flex alignItems="center" justifyContent="space-between" gap="3">
              <Flex alignItems="center" gap="2.5" minW={0}>
                {tab && (
                  <Flex
                    as="button"
                    w="32px"
                    h="32px"
                    rounded="full"
                    alignItems="center"
                    justifyContent="center"
                    color={headerTextColor}
                    bg={isDark ? "rgba(255,255,255,0.06)" : "#F3F4F8"}
                    _hover={{ bg: isDark ? "rgba(255,255,255,0.12)" : "#E5E7EB" }}
                    onClick={() => setTab(false)}
                    cursor="pointer"
                    flexShrink={0}
                  >
                    <ArrowLeft size={16} />
                  </Flex>
                )}
                <Text
                  fontSize="17px"
                  fontWeight="700"
                  color={headerTextColor}
                  lineClamp={1}
                >
                  {!tab ? "Community Info" : "Edit Community"}
                </Text>
              </Flex>

              <Flex
                as="button"
                w="32px"
                h="32px"
                rounded="full"
                alignItems="center"
                justifyContent="center"
                color={bodyTextColor}
                _hover={{ bg: isDark ? "rgba(255,255,255,0.08)" : "#EEF0F6" }}
                onClick={handleCloseDrawer}
                cursor="pointer"
                flexShrink={0}
              >
                <X size={18} />
              </Flex>
            </Flex>
          </DrawerHeader>

          <DrawerBody px="5" py="5">
            {!tab ? (
              <CommunityInfo setTab={setTab} onCloseDrawer={handleCloseDrawer} />
            ) : (
              <EditComunity onSaved={() => setTab(false)} />
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Flex>
  );
}

export default CommunityChatHeader;
