"use client";

import React, { useEffect } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { useSearchParams, useRouter } from "next/navigation";
import { IoArrowBack } from "react-icons/io5";
import { CommunityList } from "@/features/newCommunity/components";
import CommunityTab from "@/features/newCommunity/components/components/CommunityTab";
import MainArea from "@/features/newCommunity/components/chat/MainArea";
import FindCommunity from "@/features/newCommunity/components/findCommunity";
import CommunityRequest from "@/features/newCommunity/components/communityRequest";
import { useCommunityPageState } from "@/features/community/components/chat/state";
import { useColorMode } from "@/components/ui/color-mode";
import useCustomTheme from "@/hooks/useTheme";

export default function Mainscreen() {
  const [activeTab, setActiveTab] = React.useState(0);
  const [show, setShow] = React.useState(false);
  const { activeCommunity } = useCommunityPageState((state) => state);
  const router = useRouter();
  const query = useSearchParams();
  const type = query?.get("tab");

  const { headerTextColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const cardBorder = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";

  const handleTabChange = React.useCallback((tab: number) => {
    setActiveTab(tab);
  }, []);

  const handleMobileBack = () => {
    setShow(false);
    setActiveTab(0);
    router.replace("/dashboard/community");
  };

  useEffect(() => {
    if (!activeCommunity && activeTab === 0) {
      setShow(false);
    }
  }, [activeCommunity, activeTab]);

  useEffect(() => {
    if (type === "request") {
      setActiveTab(2);
      setShow(true);
    } else if (type === "find") {
      setActiveTab(1);
      setShow(true);
    }
  }, [type]);

  return (
    <Flex w="full" h="full" p={["0", "0", "4"]} overflow="hidden">
      <Flex
        w="full"
        h="full"
        bg={cardBg}
        rounded={["0px", "0px", "22px"]}
        borderWidth={["0px", "0px", "1px"]}
        borderColor={cardBorder}
        boxShadow={
          isDark
            ? "0 8px 30px rgba(0, 0, 0, 0.3)"
            : "0 4px 24px rgba(15, 23, 42, 0.05)"
        }
        overflow="hidden"
      >
        {/* Left Sidebar: My Communities */}
        <Box
          display={{ base: show ? "none" : "flex", md: "flex" }}
          w={{ base: "full", md: "320px", lg: "360px" }}
          flexShrink={0}
          h="full"
          borderRightWidth={{ base: "0px", md: "1px" }}
          borderRightColor={cardBorder}
          overflow="hidden"
        >
          <CommunityList tab={activeTab} setTab={setActiveTab} setShow={setShow} />
        </Box>

        {/* Right Main Pane */}
        <Flex
          display={{ base: show ? "flex" : "none", md: "flex" }}
          flex="1"
          minW="0"
          h="full"
          flexDir="column"
          overflow="hidden"
        >
          {/* Desktop Top Tab Bar */}
          <Flex
            display={{ base: "none", md: "flex" }}
            w="full"
            h="68px"
            px="5"
            borderBottomWidth="1px"
            borderBottomColor={cardBorder}
            alignItems="center"
            bg={cardBg}
            flexShrink={0}
          >
            <CommunityTab activeTab={activeTab} setActiveTab={handleTabChange} />
          </Flex>

          {/* Mobile Header for Find / Requests tabs */}
          {activeTab !== 0 && (
            <Flex
              display={{ base: "flex", md: "none" }}
              w="full"
              h="64px"
              px="4"
              gap="3"
              borderBottomWidth="1px"
              borderBottomColor={cardBorder}
              alignItems="center"
              bg={cardBg}
              flexShrink={0}
            >
              <Flex
                as="button"
                w="34px"
                h="34px"
                rounded="full"
                alignItems="center"
                justifyContent="center"
                color={headerTextColor}
                _hover={{ bg: isDark ? "whiteAlpha.100" : "blackAlpha.50" }}
                onClick={handleMobileBack}
              >
                <IoArrowBack size={19} />
              </Flex>
              <Text fontSize="17px" fontWeight="700" color={headerTextColor}>
                {activeTab === 1 ? "Find Communities" : "Requests"}
              </Text>
            </Flex>
          )}

          {/* Active Tab Content */}
          <Flex w="full" flex="1" minH="0" overflow="hidden">
            {activeTab === 0 && <MainArea setShow={setShow} />}
            {activeTab === 1 && <FindCommunity />}
            {activeTab === 2 && <CommunityRequest />}
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
}
