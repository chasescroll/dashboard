"use client";

import React, { useState } from "react";
import { Box, Flex } from "@chakra-ui/react";
import { UserPlus } from "lucide-react";
import { useCommunity } from "@/features/newCommunity/components";
import RequestCard from "@/features/newCommunity/components/components/RequestCard";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import { ICommunityRequest } from "@/types/community";
import { useColorMode } from "@/components/ui/color-mode";
import useCustomTheme from "@/hooks/useTheme";

export default function CommunityRequest() {
  const {
    communityRequest,
    loadingCommunityRequest,
    refCommunityRequest,
    refectingCommunityRequest,
  } = useCommunity();

  const [filter, setFilter] = useState<Array<any>>([]);
  const { borderColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const visibleRequests = (communityRequest || []).filter(
    (item: any) => !filter?.includes(item?.id)
  );

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      bg={isDark ? "#14161B" : "#FAFBFD"}
      px={{ base: "4", md: "6" }}
      py="5"
    >
      <LoadingAnimation
        loading={loadingCommunityRequest}
        length={visibleRequests.length}
        refeching={refectingCommunityRequest}
        emptyIcon={<UserPlus size={24} />}
        emptyTitle="No Pending Requests"
        emptyDescription="When someone requests to join one of your communities, it will appear here."
      >
        <Flex w="full" maxW="720px" mx="auto" flexDir="column" gap="3">
          {visibleRequests.map((item: ICommunityRequest, index: number) => {
            const isLast = index === visibleRequests.length - 1;
            return (
              <Box
                key={item?.id ?? index.toString()}
                ref={isLast ? refCommunityRequest : undefined}
                w="full"
                bg={isDark ? "#181A20" : "#FFFFFF"}
                borderWidth="1px"
                borderColor={borderColor}
                rounded="16px"
                p="4"
              >
                <RequestCard community={item} setIndex={setFilter} />
              </Box>
            );
          })}
        </Flex>
      </LoadingAnimation>
    </Box>
  );
}
