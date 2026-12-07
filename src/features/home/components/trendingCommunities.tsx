"use client";

import { Box,Button,Flex,Skeleton,Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import httpService from "@/lib/httpService";
import { API_ENDPOINTS,ROUTES } from "@/constants/urls";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

interface CommunityItem {
  id: string;
  data?: {
    name?: string;
    memberCount?: number;
  };
  joinStatus?: string;
}

const BADGE_PALETTE = [
  { bg: "#E0E7FF", darkBg: "rgba(93, 112, 249, 0.2)", color: "#5D70F9" },
  { bg: "#FCE7F3", darkBg: "rgba(219, 39, 119, 0.2)", color: "#DB2777" },
  { bg: "#DBEAFE", darkBg: "rgba(37, 99, 235, 0.2)", color: "#2563EB" },
];

export default function TrendingCommunities() {
  const router = useRouter();
  const { headerTextColor, bodyTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const cardBorder = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";

  const { data, isLoading } = useQuery({
    queryKey: ["trending-communities-home"],
    queryFn: async () => {
      const res = await httpService.get(API_ENDPOINTS.FIND_GROUPS, {
        params: { page: 0, size: 3 },
      });
      return (res.data?.content ?? []) as CommunityItem[];
    },
  });

  const communities = (data ?? []).slice(0, 3);

  return (
    <Flex flexDir="column" gap="4" w="full">
      <Flex
        w="full"
        flexDir="column"
        gap="4"
        p="5"
        rounded="20px"
        bg={cardBg}
        borderWidth="1px"
        borderColor={cardBorder}
        boxShadow={
          isDark
            ? "0 4px 20px rgba(0, 0, 0, 0.2)"
            : "0 2px 12px rgba(15, 23, 42, 0.04)"
        }
      >
        <Text
          fontSize="12px"
          fontWeight="700"
          letterSpacing="0.06em"
          color={bodyTextColor}
          textTransform="uppercase"
        >
          Trending Communities
        </Text>

        {isLoading ? (
          <Flex flexDir="column" gap="3">
            {[0, 1, 2].map((i) => (
              <Flex key={i} alignItems="center" gap="3">
                <Skeleton w="36px" h="36px" rounded="10px" />
                <Flex flexDir="column" gap="1.5" flex="1">
                  <Skeleton h="12px" w="120px" rounded="md" />
                  <Skeleton h="10px" w="70px" rounded="md" />
                </Flex>
              </Flex>
            ))}
          </Flex>
        ) : communities.length === 0 ? (
          <Text fontSize="13px" color={bodyTextColor}>
            Explore communities to connect with people near you.
          </Text>
        ) : (
          <Flex flexDir="column" gap="3.5">
            {communities.map((group, idx) => {
              const palette = BADGE_PALETTE[idx % BADGE_PALETTE.length];
              const name = group?.data?.name || "Community";
              const members = group?.data?.memberCount ?? 0;
              const isJoined =
                group?.joinStatus === "CONNECTED" ||
                group?.joinStatus === "JOINED";

              return (
                <Flex
                  key={group.id || idx}
                  alignItems="center"
                  justifyContent="space-between"
                  gap="3"
                  cursor="pointer"
                  onClick={() => router.push(ROUTES.COMMUNITY)}
                >
                  <Flex alignItems="center" gap="3" minW="0" flex="1">
                    <Flex
                      w="36px"
                      h="36px"
                      rounded="10px"
                      bg={isDark ? palette.darkBg : palette.bg}
                      color={palette.color}
                      alignItems="center"
                      justifyContent="center"
                      fontWeight="800"
                      fontSize="15px"
                      flexShrink={0}
                    >
                      #
                    </Flex>
                    <Flex flexDir="column" minW="0">
                      <Text
                        fontSize="14px"
                        fontWeight="600"
                        color={headerTextColor}
                        lineClamp={1}
                        lineHeight="1.25"
                      >
                        {name}
                      </Text>
                      <Text fontSize="12px" color={bodyTextColor}>
                        {members} {members === 1 ? "member" : "members"}
                      </Text>
                    </Flex>
                  </Flex>

                  <Button
                    size="xs"
                    h="28px"
                    px="3"
                    rounded="full"
                    fontSize="12px"
                    fontWeight="600"
                    bg={
                      isJoined
                        ? isDark
                          ? "rgba(239, 68, 68, 0.14)"
                          : "#FEE2E2"
                        : "transparent"
                    }
                    color={isJoined ? "#DC2626" : primaryColor}
                    _hover={{ opacity: 0.85 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(ROUTES.COMMUNITY);
                    }}
                  >
                    {isJoined ? "Following" : "Join"}
                  </Button>
                </Flex>
              );
            })}
          </Flex>
        )}
      </Flex>

      {/* Subtle Footer Links */}
      <Flex flexDir="column" gap="1.5" px="2">
        <Flex flexWrap="wrap" gap="3" fontSize="12px" color={bodyTextColor}>
          <Box as="span" cursor="pointer" _hover={{ color: headerTextColor }}>
            About
          </Box>
          <Box as="span" cursor="pointer" _hover={{ color: headerTextColor }}>
            Help Center
          </Box>
          <Box as="span" cursor="pointer" _hover={{ color: headerTextColor }}>
            Privacy
          </Box>
          <Box as="span" cursor="pointer" _hover={{ color: headerTextColor }}>
            Terms
          </Box>
        </Flex>
        <Text fontSize="11px" color={bodyTextColor} opacity={0.75}>
          © {new Date().getFullYear()} Chasescroll Inc.
        </Text>
      </Flex>
    </Flex>
  );
}
