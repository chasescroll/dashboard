"use client";

import { useState } from "react";
import { Box,Flex,Grid,GridItem,Link,Skeleton,Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import UserExploreCard from "@/features/explore/components/userexplorecard";
import useCustomTheme from "@/hooks/useTheme";

export default function SugestedUserSection() {
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const { headerTextColor, bodyTextColor, primaryColor } = useCustomTheme();

  const { data: suggestions = [], isLoading } = useQuery({
    queryKey: ["get-suggested-user"],
    queryFn: async () => {
      const res = await httpService.get(URLS.GET_SUGGESTED_FRIENDS);
      return (res.data?.content ?? []) as any[];
    },
  });

  const visibleUsers = suggestions
    .filter((item: any) => !blockedUsers.includes(item?.userId))
    .slice(0, 8);

  return (
    <Flex w="full" flexDir="column" gap="4" pb="8">
      {/* Section Header */}
      <Flex w="full" alignItems="center" justifyContent="space-between">
        <Flex flexDir="column" gap="0.5">
          <Text fontSize={["17px", "19px"]} fontWeight="800" color={headerTextColor}>
            People You May Know
          </Text>
          <Text fontSize="12.5px" color={bodyTextColor}>
            Grow your network with suggested connections
          </Text>
        </Flex>

        <Link
          href="/dashboard/explore/suggested"
          color={primaryColor}
          fontSize="13.5px"
          fontWeight="600"
          _hover={{ textDecoration: "underline" }}
        >
          See all
        </Link>
      </Flex>

      {isLoading ? (
        <Grid
          w="full"
          templateColumns={[
            "repeat(2, 1fr)",
            "repeat(2, 1fr)",
            "repeat(3, 1fr)",
            "repeat(4, 1fr)",
          ]}
          gap="4"
        >
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} h="230px" w="full" rounded="20px" />
          ))}
        </Grid>
      ) : visibleUsers.length === 0 ? (
        <Flex
          w="full"
          py="10"
          px="6"
          rounded="20px"
          borderWidth="1px"
          alignItems="center"
          justifyContent="center"
        >
          <Text fontSize="14px" color={bodyTextColor}>
            No suggested connections right now.
          </Text>
        </Flex>
      ) : (
        <>
          {/* Mobile Horizontal Snap Row */}
          <Flex
            display={["flex", "none"]}
            w="full"
            gap="3.5"
            overflowX="auto"
            pb="2"
            css={{
              scrollSnapType: "x mandatory",
              "&::-webkit-scrollbar": { display: "none" },
              scrollbarWidth: "none",
            }}
          >
            {visibleUsers.map((suggestion: any) => (
              <Box
                key={suggestion?.userId ?? suggestion?.id}
                minW="200px"
                maxW="200px"
                flexShrink={0}
                css={{ scrollSnapAlign: "start" }}
              >
                <UserExploreCard
                  userId={suggestion?.userId}
                  data={suggestion}
                  firstName={suggestion?.firstName}
                  mutualFriends={suggestion?.mutualFriends}
                  lastName={suggestion?.lastName}
                  publicProfile={suggestion?.publicProfile}
                  setDeleted={setBlockedUsers}
                  deleted={blockedUsers}
                />
              </Box>
            ))}
          </Flex>

          {/* Tablet & Desktop Grid */}
          <Grid
            display={["none", "grid"]}
            w="full"
            templateColumns={[
              "repeat(2, 1fr)",
              "repeat(2, 1fr)",
              "repeat(3, 1fr)",
              "repeat(4, 1fr)",
            ]}
            gap="4"
            alignItems="stretch"
          >
            {visibleUsers.map((suggestion: any) => (
              <GridItem
                key={suggestion?.userId ?? suggestion?.id}
                display="flex"
                h="full"
              >
                <UserExploreCard
                  userId={suggestion?.userId}
                  data={suggestion}
                  firstName={suggestion?.firstName}
                  mutualFriends={suggestion?.mutualFriends}
                  lastName={suggestion?.lastName}
                  publicProfile={suggestion?.publicProfile}
                  setDeleted={setBlockedUsers}
                  deleted={blockedUsers}
                />
              </GridItem>
            ))}
          </Grid>
        </>
      )}
    </Flex>
  );
}
