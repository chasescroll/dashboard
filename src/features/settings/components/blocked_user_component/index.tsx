"use client";

import React from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { UserX } from "lucide-react";
import { AxiosError, AxiosResponse } from "axios";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useMutation, useQueryClient } from "@/lib/queryCompat";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import UserImage from "@/components/shared/userimage";
import InfiniteScrollerComponent from "@/hooks/useInfiniteScroller";
import httpService from "@/lib/httpService";
import { bus } from "@/lib/bus";
import useCustomTheme from "@/hooks/useTheme";
import { capitalizeFLetter } from "@/utils/capitalLetter";

export default function BlockedUsersComponent() {
  const toast = useToast();
  const [unblockingId, setUnblockingId] = React.useState("");
  const queryClient = useQueryClient();
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({
    url: "/user/blocklist",
    limit: 15,
    filter: "id",
    name: "blocked-users-list",
  });

  const unblockUser = useMutation({
    mutationFn: (data: { id: string }) =>
      httpService.delete(`/user/delete-block/${data.id}`),
    onError: (_error: AxiosError<any, any>) => {
      setUnblockingId("");
      toast({
        title: "Error",
        description: "Could not unblock this user. Please try again.",
        status: "error",
        isClosable: true,
        duration: 4000,
        position: "top-right",
      });
    },
    onSuccess: (res: AxiosResponse<any>) => {
      toast({
        title: "User unblocked",
        description: res?.data?.message || "This user has been unblocked.",
        status: "success",
        isClosable: true,
        duration: 4000,
        position: "top-right",
      });
      setUnblockingId("");
      bus.emit("REFRESH", "blocked-users-list");
      queryClient.invalidateQueries(["/user/blocklist"]);
    },
  });

  const unblockHandler = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setUnblockingId(id);
    unblockUser.mutate({ id });
  };

  return (
    <Flex w="full" flexDir="column">
      <LoadingAnimation
        loading={isLoading}
        length={results?.length}
        refeching={isRefetching}
        emptyIcon={<UserX size={24} />}
        emptyTitle="No blocked users"
        emptyDescription="Accounts you block will appear here so you can unblock them anytime."
      >
        {(results || []).map((person: any, i: number) => {
          const isLast = i === results.length - 1;
          const fullName =
            `${capitalizeFLetter(person?.blockObject?.firstName || "")} ${capitalizeFLetter(
              person?.blockObject?.lastName || ""
            )}`.trim() || "User";
          const subtitle =
            person?.blockObject?.username
              ? `@${person.blockObject.username}`
              : person?.blockObject?.email || "";

          return (
            <Flex
              key={person?.id ?? i.toString()}
              ref={isLast ? ref : undefined}
              w="full"
              px={{ base: "4", md: "5" }}
              py="3.5"
              alignItems="center"
              justifyContent="space-between"
              gap="3"
              borderBottomWidth={isLast ? "0px" : "1px"}
              borderBottomColor={borderColor}
              _hover={{
                bg: isDark ? "rgba(255,255,255,0.03)" : "#F8F9FC",
              }}
              transition="background 0.15s ease"
            >
              <Flex alignItems="center" gap="3" minW={0} flex="1">
                <Box flexShrink={0}>
                  <UserImage
                    fontWeight="semibold"
                    image={person?.blockObject?.data?.imgMain?.value}
                    border="1.5px"
                    allrounded={true}
                    data={person?.blockObject}
                    size="44px"
                    font="15px"
                  />
                </Box>
                <Box minW={0} flex="1">
                  <Text
                    fontSize="14.5px"
                    fontWeight="700"
                    color={headerTextColor}
                    lineClamp={1}
                  >
                    {fullName}
                  </Text>
                  {subtitle && (
                    <Text fontSize="12.5px" color={bodyTextColor} lineClamp={1}>
                      {subtitle}
                    </Text>
                  )}
                </Box>
              </Flex>

              <Button
                size="sm"
                h="36px"
                px="4"
                rounded="full"
                flexShrink={0}
                bg={isDark ? "rgba(93,112,249,0.18)" : "#EEF0FF"}
                color={primaryColor}
                _hover={{ bg: primaryColor, color: "white" }}
                fontSize="12.5px"
                fontWeight="700"
                loading={unblockingId === person?.id}
                onClick={(e) => unblockHandler(e, person?.id)}
              >
                Unblock
              </Button>
            </Flex>
          );
        })}
      </LoadingAnimation>
    </Flex>
  );
}
