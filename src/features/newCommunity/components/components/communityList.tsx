"use client";

import React, { useEffect, useMemo } from "react";
import { Box, Flex, Image, Input, Text } from "@chakra-ui/react";
import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { ListHeader, useCommunity } from "@/features/newCommunity/components";
import { ICommunity } from "@/types/community";
import { assetUrl } from "@/constants/urls";
import { useCommunityPageState } from "@/features/community/components/chat/state";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { formatTimeAgo } from "@/utils/helpers";

interface IProps {
  tab: number;
  setTab?: (tab: number) => void;
  setShow?: (show: boolean) => void;
}

export default function CommunityList({ tab, setTab, setShow }: IProps) {
  const {
    communites,
    loadingCommunity,
    refCommunity,
    refectingCommunity,
    setSearchTextMyCommunity,
    searchTextMyCommunity,
  } = useCommunity();
  const { setAll, activeCommunity } = useCommunityPageState((state) => state);

  const { bodyTextColor, primaryColor, headerTextColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const query = useSearchParams();
  const activeID = query?.get("activeID");
  const router = useRouter();

  const inputBg = isDark ? "#22252D" : "#F3F4F8";
  const borderSubtle = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";
  const activeBg = isDark ? "rgba(93, 112, 249, 0.16)" : "#EEF0FF";
  const hoverBg = isDark ? "rgba(255,255,255,0.05)" : "#F6F7FB";

  const selectCommunity = (item: ICommunity) => {
    setAll({
      activeCommunity: item,
      pageNumber: 0,
      messages: [],
      hasNext: false,
    });
    setShow?.(true);
    setTab?.(0);
  };

  useEffect(() => {
    if (!activeID || !Array.isArray(communites)) return;
    const match = communites.find((item: ICommunity) => item?.id === activeID);
    if (match && activeCommunity?.id !== match.id) {
      selectCommunity(match);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeID, communites, loadingCommunity]);

  const filteredCommunities = useMemo(() => {
    const list = Array.isArray(communites) ? communites : [];
    const q = (searchTextMyCommunity || "").trim().toLowerCase();
    if (!q) return list;
    return list.filter((item: ICommunity) => {
      const name = String(item?.data?.name ?? "").toLowerCase();
      const desc = String(item?.data?.description ?? "").toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
  }, [communites, searchTextMyCommunity]);

  return (
    <Flex w="full" h="full" flexDir="column" overflow="hidden">
      {/* Header + Pill Search Bar (matching Chat Sidebar) */}
      <Flex
        w="full"
        flexDir="column"
        gap="3"
        px="4"
        pt="5"
        pb="4"
        borderBottomWidth="1px"
        borderColor={borderSubtle}
        flexShrink={0}
      >
        <ListHeader
          tab={tab}
          setTab={setTab}
          setShow={setShow}
          count={Array.isArray(communites) ? communites.length : 0}
        />

        {/* Clean Pill Search Bar */}
        <Flex
          w="full"
          h="42px"
          bg={inputBg}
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
            value={searchTextMyCommunity}
            onChange={(e) => setSearchTextMyCommunity(e.target.value)}
            placeholder="Search communities..."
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
          {searchTextMyCommunity && (
            <Flex
              as="button"
              onClick={() => setSearchTextMyCommunity("")}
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

      {/* Communities List */}
      <Box
        flex="1"
        w="full"
        overflowY="auto"
        px="2.5"
        py="2.5"
        css={{
          "&::-webkit-scrollbar": { width: "4px" },
          "&::-webkit-scrollbar-thumb": {
            background: "rgba(148,163,184,0.3)",
            borderRadius: "999px",
          },
        }}
      >
        <LoadingAnimation
          loading={loadingCommunity}
          refeching={refectingCommunity}
          length={filteredCommunities.length}
          emptyTitle="No communities found"
          emptyDescription={
            searchTextMyCommunity
              ? "Try searching with a different keyword."
              : "Join or create a community to get started."
          }
        >
          <Flex w="full" flexDir="column" gap="1" pb="16">
            {filteredCommunities.map((item: ICommunity, index: number) => {
              const isLast = index === filteredCommunities.length - 1;
              const isSelected = activeCommunity?.id === item?.id && tab === 0;
              const imgUrl = assetUrl(item?.data?.imgSrc);
              const name = item?.data?.name || "Community";
              const initials = name.slice(0, 2).toUpperCase();

              return (
                <Flex
                  key={item?.id ?? index.toString()}
                  ref={isLast ? refCommunity : undefined}
                  onClick={() => {
                    selectCommunity(item);
                    router.push(`/dashboard/community?activeID=${item?.id}`);
                  }}
                  w="full"
                  px="3"
                  py="3"
                  rounded="14px"
                  alignItems="center"
                  justifyContent="space-between"
                  gap="3"
                  bg={isSelected ? activeBg : "transparent"}
                  _hover={{ bg: isSelected ? activeBg : hoverBg }}
                  cursor="pointer"
                  transition="background 0.15s ease"
                >
                  <Flex alignItems="center" gap="3" minW="0" flex="1">
                    <Flex
                      w="44px"
                      h="44px"
                      rounded="full"
                      flexShrink={0}
                      overflow="hidden"
                      bg={isDark ? "#22252D" : "#EEF0FF"}
                      color={primaryColor}
                      alignItems="center"
                      justifyContent="center"
                      borderWidth="1.5px"
                      borderColor={isSelected ? primaryColor : borderSubtle}
                    >
                      {imgUrl ? (
                        <Image
                          src={imgUrl}
                          alt={name}
                          w="full"
                          h="full"
                          objectFit="cover"
                        />
                      ) : (
                        <Text fontSize="13px" fontWeight="700">
                          {initials}
                        </Text>
                      )}
                    </Flex>

                    <Flex flexDir="column" minW="0" flex="1" gap="0.5">
                      <Text
                        fontSize="14.5px"
                        fontWeight={isSelected ? "700" : "600"}
                        color={isSelected ? primaryColor : headerTextColor}
                        lineClamp={1}
                        lineHeight="1.25"
                      >
                        {name}
                      </Text>
                      <Text
                        fontSize="12.5px"
                        color={bodyTextColor}
                        lineClamp={1}
                        lineHeight="1.3"
                      >
                        {item?.data?.description || "No description"}
                      </Text>
                    </Flex>
                  </Flex>

                  <Flex
                    flexDir="column"
                    alignItems="flex-end"
                    gap="1.5"
                    flexShrink={0}
                  >
                    <Text
                      fontSize="11px"
                      color={bodyTextColor}
                      whiteSpace="nowrap"
                    >
                      {item?.lastModifiedDate
                        ? formatTimeAgo(item.lastModifiedDate)
                        : ""}
                    </Text>
                    {typeof item?.data?.memberCount === "number" &&
                      item.data.memberCount > 0 && (
                        <Flex
                          px="1.5"
                          h="18px"
                          rounded="full"
                          bg={
                            isSelected
                              ? primaryColor
                              : isDark
                              ? "rgba(255,255,255,0.08)"
                              : "#F1F5F9"
                          }
                          color={isSelected ? "white" : bodyTextColor}
                          alignItems="center"
                          justifyContent="center"
                          fontSize="10px"
                          fontWeight="700"
                        >
                          {item.data.memberCount}
                        </Flex>
                      )}
                  </Flex>
                </Flex>
              );
            })}
          </Flex>
        </LoadingAnimation>
      </Box>
    </Flex>
  );
}
