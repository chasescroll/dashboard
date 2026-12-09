"use client";

import { Box, Flex, Text } from "@chakra-ui/react";
import ExploreCarousel from "@/features/explore/components/carousel";
import SugestedUserSection from "@/features/explore/components/suggestedusersection";
import SearchBar from "@/features/explore/components/searchbar";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";

export default function Explore() {
  const { firstName, lastName } = useDetails((state) => state);
  const { headerTextColor, bodyTextColor } = useCustomTheme();

  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

  return (
    <Flex
      w="full"
      minH="full"
      justifyContent="center"
      overflowY="auto"
      overflowX="hidden"
    >
      <Flex
        w="full"
        maxW="1120px"
        px={["4", "5", "6"]}
        pt={["5", "6", "8"]}
        pb="20"
        flexDir="column"
        gap={["6", "7", "8"]}
      >
        {/* Welcome Header */}
        <Flex flexDir="column" gap="1">
          <Text
            fontSize={["22px", "26px", "28px"]}
            fontWeight="800"
            color={headerTextColor}
            letterSpacing="-0.02em"
            lineHeight="1.2"
          >
            {fullName ? `Explore, ${fullName}` : "Explore"}
          </Text>
          <Text fontSize="13.5px" color={bodyTextColor}>
            Discover top events and connect with people across Chasescroll
          </Text>
        </Flex>

        {/* Mobile Search Bar */}
        {/* <Box w="full" display={["block", "block", "block", "none"]}>
          <SearchBar />
        </Box> */}

        {/* Top Events */}
        <ExploreCarousel />

        {/* People You May Know */}
        <SugestedUserSection />
      </Flex>
    </Flex>
  );
}
