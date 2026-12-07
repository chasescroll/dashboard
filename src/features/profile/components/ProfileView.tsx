"use client";

import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  Image,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  Calendar,
  Car,
  HeartHandshake,
  LayoutGrid,
  MoreHorizontal,
  Play,
  Settings,
  Share2,
  Store,
  Users,
  UsersRound,
  Wrench,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@/lib/queryCompat";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { assetUrl, EXTERNAL_LINKS, URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";
import useInfiniteScroller from "@/hooks/useInfiniteScroller";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import UserImage from "@/components/shared/userimage";
import ModalLayout from "@/components/shared/modalLayout";
import BlockBtn from "@/components/shared/blockbtn";
import AddOrRemoveUserBtn from "@/components/shared/add_remove_user_btn";
import EventCard from "@/features/events/components/eventCard";
import ConnectedUser from "@/features/profile/components/connected_user";
import RequestUser from "@/features/profile/components/request_user";
import {
  FundraisingProfileCard,
  MarketplaceProfileCard,
} from "@/features/profile/components/profileCards";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { handleLinks } from "@/components/shared/general/LinkExtractor";

export type ProfileTabKey =
  | "post"
  | "network"
  | "event"
  | "communities"
  | "kiosk"
  | "rentals"
  | "services"
  | "fundraising";

interface ProfileViewProps {
  userIdSlug: string;
  initialTab?: ProfileTabKey;
}

export default function ProfileView({
  userIdSlug,
  initialTab = "post",
}: ProfileViewProps) {
  const router = useRouter();
  const toast = useToast();
  const { userId: myUserId, user: myUser } = useDetails((state) => state);
  const { bodyTextColor, headerTextColor, primaryColor, borderColor, mainBackgroundColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const [activeTab, setActiveTab] = useState<ProfileTabKey>(initialTab);
  const [networkSubTab, setNetworkSubTab] = useState<"connects" | "requests">("connects");
  const [profile, setProfile] = useState<any>(null);
  const [joinStatus, setJoinStatus] = useState<string | null>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any>(null);

  const isOwnProfile = Boolean(myUserId && myUserId === userIdSlug);

  // Fetch user profile by slug
  const { isLoading: loadingProfile } = useQuery(
    ["get-user-profile-view", userIdSlug],
    () => httpService.get(`${URLS.GET_USER_DETAILS}/${userIdSlug}`),
    {
      enabled: Boolean(userIdSlug),
      onSuccess: (res: any) => {
        setProfile(res?.data);
        setJoinStatus(res?.data?.joinStatus ?? null);
      },
    }
  );

  // Start direct chat with this user
  const startChatMutation = useMutation({
    mutationFn: () =>
      httpService.post(`${URLS.CREATE_CHAT}`, {
        type: "ONE_TO_ONE",
        typeID: userIdSlug,
        users: [userIdSlug],
      }),
    onSuccess: (res: any) => {
      const chatId = res?.data?.id;
      router.push(chatId ? `/dashboard/chats?activeID=${chatId}` : "/dashboard/chats");
    },
    onError: () => {
      router.push("/dashboard/chats");
    },
  });

  // Memoized params per tab
  const eventParams = useMemo(() => ({ createdBy: userIdSlug }), [userIdSlug]);
  const communityParams = useMemo(() => ({ userID: userIdSlug }), [userIdSlug]);
  const kioskParams = useMemo(() => ({ creatorID: userIdSlug }), [userIdSlug]);
  const rentalParams = useMemo(() => ({ userId: userIdSlug }), [userIdSlug]);
  const serviceParams = useMemo(() => ({ vendorID: userIdSlug }), [userIdSlug]);
  const fundraisingParams = useMemo(() => ({ creatorID: userIdSlug }), [userIdSlug]);

  // Tab data fetchers (all keyed by slug/userId)
  const postsQuery = useInfiniteScroller({
    url: `${URLS.GET_MEDIA_POST}${userIdSlug}`,
    limit: 16,
    filter: "id",
    name: `profile-posts-${userIdSlug}`,
    enable: Boolean(userIdSlug),
  });

  const networkQuery = useInfiniteScroller({
    url: `${URLS.GET_USER_CONNECTION_LIST}${userIdSlug}`,
    limit: 16,
    filter: "userId",
    name: `profile-network-${userIdSlug}`,
    enable: Boolean(userIdSlug),
  });

  const eventsQuery = useInfiniteScroller({
    url: URLS.GET_EVENTS,
    paramsObj: eventParams,
    limit: 16,
    filter: "id",
    name: `profile-events-${userIdSlug}`,
    enable: Boolean(userIdSlug),
  });

  const communitiesQuery = useInfiniteScroller({
    url: URLS.GET_JOINED_GROUPS,
    paramsObj: communityParams,
    limit: 16,
    filter: "id",
    name: `profile-communities-${userIdSlug}`,
    enable: Boolean(userIdSlug),
  });

  const kioskQuery = useInfiniteScroller({
    url: URLS.PRODUCTS_SEARCH,
    paramsObj: kioskParams,
    limit: 16,
    filter: "id",
    name: `profile-kiosk-${userIdSlug}`,
    enable: Boolean(userIdSlug),
  });

  const rentalsQuery = useInfiniteScroller({
    url: URLS.RENTALS_SEARCH,
    paramsObj: rentalParams,
    limit: 16,
    filter: "id",
    name: `profile-rentals-${userIdSlug}`,
    enable: Boolean(userIdSlug),
  });

  const servicesQuery = useInfiniteScroller({
    url: URLS.GET_BUSINESS_SERVICES,
    paramsObj: serviceParams,
    limit: 16,
    filter: "id",
    name: `profile-services-${userIdSlug}`,
    enable: Boolean(userIdSlug),
  });

  const fundraisingQuery = useInfiniteScroller({
    url: URLS.FUNDRAISER_SEARCH,
    paramsObj: fundraisingParams,
    limit: 16,
    filter: "id",
    name: `profile-fundraising-${userIdSlug}`,
    enable: Boolean(userIdSlug),
  });

  const extractCount = (query: any) =>
    Number(query?.data?.totalElements ?? query?.results?.length ?? 0);

  const tabs: Array<{
    key: ProfileTabKey;
    label: string;
    icon: React.ComponentType<{ size?: number }>;
    count: number;
  }> = [
    { key: "post", label: "Post", icon: LayoutGrid, count: extractCount(postsQuery) },
    { key: "network", label: "My Network", icon: Users, count: extractCount(networkQuery) },
    { key: "event", label: "Event", icon: Calendar, count: extractCount(eventsQuery) },
    { key: "communities", label: "Communities", icon: UsersRound, count: extractCount(communitiesQuery) },
    { key: "kiosk", label: "Kiosk", icon: Store, count: extractCount(kioskQuery) },
    { key: "rentals", label: "Rentals", icon: Car, count: extractCount(rentalsQuery) },
    { key: "services", label: "Services", icon: Wrench, count: extractCount(servicesQuery) },
    { key: "fundraising", label: "Fundraising", icon: HeartHandshake, count: extractCount(fundraisingQuery) },
  ];

  const handleShareProfile = async () => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({
          title: fullName,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Profile link copied",
          status: "success",
          position: "top-right",
          duration: 3000,
        });
      }
    } catch {
      // ignore cancelled share
    }
  };

  const fullName =
    `${capitalizeFLetter(profile?.firstName || "")} ${capitalizeFLetter(
      profile?.lastName || ""
    )}`.trim() || "User";
  const username = profile?.username || "";
  const bio = profile?.data?.about?.value || "";
  const website = profile?.data?.webAddress?.value || "";
  const avatarPath =
    profile?.data?.imgMain?.value ||
    (isOwnProfile ? myUser?.data?.imgMain?.value : null);
  const coverUrl = avatarPath ? assetUrl(avatarPath) : "";

  const followLabel =
    joinStatus === "CONNECTED" || joinStatus === "CONNECTFriend"
      ? "Following"
      : joinStatus === "FRIEND_REQUEST_RECIEVED" || joinStatus === "FRIEND_REQUEST_SENT"
      ? "Pending"
      : "Follow";

  const visiblePosts = (postsQuery.results || []).filter(
    (item: any) => item?.joinStatus !== "SELF"
  );

  return (
    <Box
      w="full"
      maxW="1280px"
      mx="auto"
      px={{ base: "3", sm: "5", md: "6" }}
      py={{ base: "4", md: "5" }}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <LoadingAnimation loading={loadingProfile && !profile}>
        {/* HERO COVER BANNER */}
        <Box
          position="relative"
          w="full"
          h={{ base: "190px", sm: "225px", md: "260px" }}
          rounded="20px"
          overflow="hidden"
          bg={isDark ? "#1C1F26" : "#1E293B"}
          bgGradient={
            !coverUrl
              ? "to-br"
              : undefined
          }
          gradientFrom={!coverUrl ? "#1E293B" : undefined}
          gradientTo={!coverUrl ? "#3B4CB8" : undefined}
        >
          {coverUrl && (
            <Image
              src={coverUrl}
              alt={fullName}
              w="full"
              h="full"
              objectFit="cover"
              filter="brightness(0.75)"
            />
          )}

          {/* Subtle dark vignette for legibility */}
          <Box
            position="absolute"
            inset="0"
            bgGradient="to-t"
            gradientFrom="rgba(15, 23, 42, 0.55)"
            gradientVia="transparent"
            gradientTo="rgba(15, 23, 42, 0.2)"
            pointerEvents="none"
          />

          {/* Top-right Settings / More Menu */}
          <Box position="absolute" top="16px" right="16px" zIndex="20">
            {isOwnProfile ? (
              <Button
                onClick={() => router.push("/dashboard/settings")}
                h="38px"
                px="4"
                rounded="full"
                bg="white"
                color="#1F2937"
                _hover={{ bg: "#F3F4F6" }}
                fontSize="13px"
                fontWeight="700"
                boxShadow="0 4px 14px rgba(0,0,0,0.16)"
                gap="2"
              >
                <Settings size={15} color="#5D70F9" />
                Settings
              </Button>
            ) : (
              <Box position="relative">
                <Flex
                  as="button"
                  w="38px"
                  h="38px"
                  rounded="full"
                  bg="rgba(15, 23, 42, 0.58)"
                  color="white"
                  backdropFilter="blur(6px)"
                  alignItems="center"
                  justifyContent="center"
                  cursor="pointer"
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                >
                  <MoreHorizontal size={18} />
                </Flex>

                {showMoreMenu && (
                  <>
                    <Box
                      position="fixed"
                      inset="0"
                      zIndex="10"
                      onClick={() => setShowMoreMenu(false)}
                    />
                    <VStack
                      position="absolute"
                      top="44px"
                      right="0"
                      zIndex="20"
                      w="150px"
                      bg={isDark ? "#1C1F26" : "#FFFFFF"}
                      borderWidth="1px"
                      borderColor={borderColor}
                      rounded="14px"
                      boxShadow="0 10px 30px rgba(0,0,0,0.18)"
                      p="2"
                      gap="1"
                    >
                      <Box w="full">
                        <BlockBtn data={profile} isprofile={true} user_index={userIdSlug} />
                      </Box>
                      <Button
                        size="sm"
                        w="full"
                        variant="ghost"
                        color="#EF4444"
                        onClick={() => setShowMoreMenu(false)}
                      >
                        Cancel
                      </Button>
                    </VStack>
                  </>
                )}
              </Box>
            )}
          </Box>

          {/* Circular Avatar inside bottom-left of banner (matching screenshot) */}
          <Box
            position="absolute"
            bottom={{ base: "14px", md: "20px" }}
            left={{ base: "16px", md: "26px" }}
            zIndex="15"
            rounded="full"
            p="3px"
            bg="white"
            boxShadow="0 8px 24px rgba(0, 0, 0, 0.28)"
          >
            <UserImage
              data={profile}
              rounded="99999px"
              allrounded={true}
              image={avatarPath}
              size={["76px", "88px", "96px"]}
              font={["24px", "28px", "32px"]}
            />
          </Box>
        </Box>

        {/* PROFILE INFO CARD */}
        <Flex
          mt="4"
          w="full"
          rounded="18px"
          bg={isDark ? "#1C1F26" : "#F5F6F9"}
          borderWidth="1px"
          borderColor={isDark ? "rgba(255,255,255,0.06)" : "#ECEEF4"}
          px={{ base: "4", md: "6" }}
          py={{ base: "4", md: "5" }}
          flexDir={{ base: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ base: "flex-start", md: "center" }}
          gap="4"
        >
          <VStack alignItems="flex-start" gap="1" flex="1" minW={0}>
            <Text
              fontSize={{ base: "19px", md: "22px" }}
              fontWeight="800"
              color={headerTextColor}
              lineHeight="1.25"
            >
              {fullName}
            </Text>

            {username && (
              <Text fontSize="13.5px" fontWeight="500" color={bodyTextColor}>
                @{username.replace(/^@/, "")}
              </Text>
            )}

            {(bio || website) && (
              <Text
                fontSize="13.5px"
                color={bodyTextColor}
                lineHeight="1.5"
                mt="0.5"
                css={{
                  "& a": { color: primaryColor, textDecoration: "underline" },
                }}
              >
                <Text as="span" fontWeight="600" color={headerTextColor}>
                  Bio :{" "}
                </Text>
                {handleLinks(bio || website, true)}
              </Text>
            )}
          </VStack>

          {/* Action Buttons */}
          <HStack gap="2.5" flexShrink={0} flexWrap="wrap">
            {!isOwnProfile && myUserId && (
              <>
                <Button
                  h="40px"
                  px="6"
                  rounded="full"
                  bg="#233DF3"
                  color="white"
                  _hover={{ bg: "#1C32D6" }}
                  fontSize="13.5px"
                  fontWeight="700"
                  loading={startChatMutation.isLoading}
                  onClick={() => startChatMutation.mutate()}
                >
                  Message
                </Button>

                {joinStatus !== null && (
                  <Box>
                    <AddOrRemoveUserBtn
                      profile={true}
                      icon={false}
                      name={followLabel}
                      setJoinStatus={setJoinStatus}
                      user_index={userIdSlug}
                    />
                  </Box>
                )}
              </>
            )}

            {isOwnProfile && (
              <Button
                h="40px"
                px="5"
                rounded="full"
                bg="#233DF3"
                color="white"
                _hover={{ bg: "#1C32D6" }}
                fontSize="13.5px"
                fontWeight="700"
                onClick={() => router.push("/dashboard/settings")}
              >
                Edit Profile
              </Button>
            )}

            <Flex
              as="button"
              w="40px"
              h="40px"
              rounded="full"
              bg={isDark ? "#252932" : "#FFFFFF"}
              borderWidth="1px"
              borderColor={borderColor}
              color={headerTextColor}
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              _hover={{ borderColor: primaryColor, color: primaryColor }}
              transition="all 0.15s ease"
              onClick={handleShareProfile}
              title="Share profile"
            >
              <Share2 size={16} />
            </Flex>
          </HStack>
        </Flex>

        {/* HORIZONTAL TABS BAR */}
        <Flex
          mt="6"
          w="full"
          borderBottomWidth="1px"
          borderBottomColor={borderColor}
          overflowX="auto"
          gap={{ base: "4", md: "6" }}
          css={{
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {tabs.map(({ key, label, icon: Icon, count }) => {
            const isActive = activeTab === key;
            return (
              <Flex
                key={key}
                as="button"
                onClick={() => setActiveTab(key)}
                alignItems="center"
                gap="2"
                pb="3"
                pt="1"
                flexShrink={0}
                cursor="pointer"
                position="relative"
                color={isActive ? primaryColor : bodyTextColor}
                fontWeight={isActive ? "700" : "600"}
                fontSize="13.5px"
                borderBottomWidth="2.5px"
                borderBottomColor={isActive ? primaryColor : "transparent"}
                _hover={{ color: isActive ? primaryColor : headerTextColor }}
                transition="all 0.15s ease"
              >
                <Icon size={16} />
                <Text whiteSpace="nowrap">{label}</Text>
                <Flex
                  px="2"
                  h="20px"
                  minW="22px"
                  rounded="full"
                  bg={
                    isActive
                      ? isDark
                        ? "rgba(93,112,249,0.22)"
                        : "#EEF0FF"
                      : isDark
                      ? "#22252D"
                      : "#F1F3F9"
                  }
                  color={isActive ? primaryColor : bodyTextColor}
                  fontSize="11px"
                  fontWeight="700"
                  alignItems="center"
                  justifyContent="center"
                >
                  {count}
                </Flex>
              </Flex>
            );
          })}
        </Flex>

        {/* TAB CONTENT */}
        <Box w="full" pt="6" pb="12">
          {/* 1. POSTS TAB */}
          {activeTab === "post" && (
            <LoadingAnimation
              loading={postsQuery.isLoading}
              refeching={postsQuery.isRefetching}
              length={visiblePosts.length}
              emptyIcon={<LayoutGrid size={24} />}
              emptyTitle="No posts yet"
              emptyDescription="Posts shared by this user will appear here."
            >
              <Grid
                w="full"
                templateColumns={{
                  base: "repeat(2, 1fr)",
                  md: "repeat(3, 1fr)",
                  lg: "repeat(4, 1fr)",
                }}
                gap={{ base: "3", md: "5" }}
              >
                {visiblePosts.map((item: any, idx: number) => {
                  const isLast = idx === visiblePosts.length - 1;
                  const rawSrc = item?.mediaRef || item?.multipleMediaRef?.[0];
                  const mediaSrc = rawSrc ? assetUrl(rawSrc) : "";
                  const isVideo = item?.type === "WITH_VIDEO_POST";

                  return (
                    <Box
                      key={item?.id ?? idx.toString()}
                      ref={isLast ? postsQuery.ref : undefined}
                      onClick={() => setSelectedPost(item)}
                      position="relative"
                      w="full"
                      h={{ base: "170px", sm: "200px", md: "220px" }}
                      rounded="18px"
                      overflow="hidden"
                      bg={isDark ? "#1C1F26" : "#F1F3F9"}
                      cursor="pointer"
                      borderWidth="1px"
                      borderColor={borderColor}
                      transition="transform 0.2s ease, box-shadow 0.2s ease"
                      _hover={{ transform: "translateY(-2px)", shadow: "md" }}
                    >
                      {isVideo && mediaSrc ? (
                        <>
                          <video
                            muted
                            playsInline
                            preload="metadata"
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          >
                            <source src={mediaSrc} />
                          </video>
                          <Flex
                            position="absolute"
                            top="3"
                            right="3"
                            w="30px"
                            h="30px"
                            rounded="full"
                            bg="rgba(15,23,42,0.65)"
                            color="white"
                            alignItems="center"
                            justifyContent="center"
                          >
                            <Play size={14} fill="white" />
                          </Flex>
                        </>
                      ) : mediaSrc ? (
                        <Image
                          src={mediaSrc}
                          alt={item?.text || "Post"}
                          w="full"
                          h="full"
                          objectFit="cover"
                        />
                      ) : (
                        <Flex
                          w="full"
                          h="full"
                          p="4"
                          alignItems="center"
                          justifyContent="center"
                          textAlign="center"
                        >
                          <Text fontSize="13.5px" color={headerTextColor} lineClamp={5}>
                            {item?.text || "Post"}
                          </Text>
                        </Flex>
                      )}
                    </Box>
                  );
                })}
              </Grid>
            </LoadingAnimation>
          )}

          {/* 2. MY NETWORK TAB */}
          {activeTab === "network" && (
            <Flex flexDir="column" alignItems="center" w="full" gap="5">
              {isOwnProfile && (
                <Flex
                  p="1"
                  rounded="full"
                  bg={isDark ? "#22252D" : "#F3F4F8"}
                  gap="1"
                >
                  <Button
                    size="sm"
                    h="36px"
                    px="5"
                    rounded="full"
                    bg={networkSubTab === "connects" ? (isDark ? "#181A20" : "#FFFFFF") : "transparent"}
                    color={networkSubTab === "connects" ? primaryColor : bodyTextColor}
                    fontWeight="700"
                    onClick={() => setNetworkSubTab("connects")}
                  >
                    Connects
                  </Button>
                  <Button
                    size="sm"
                    h="36px"
                    px="5"
                    rounded="full"
                    bg={networkSubTab === "requests" ? (isDark ? "#181A20" : "#FFFFFF") : "transparent"}
                    color={networkSubTab === "requests" ? primaryColor : bodyTextColor}
                    fontWeight="700"
                    onClick={() => setNetworkSubTab("requests")}
                  >
                    Requests
                  </Button>
                </Flex>
              )}
              <Box w="full">
                {networkSubTab === "connects" ? (
                  <ConnectedUser user_index={userIdSlug} />
                ) : (
                  <RequestUser />
                )}
              </Box>
            </Flex>
          )}

          {/* 3. EVENTS TAB (chasescrolleventproject EventCard -> redirects to EVENT_PAGE) */}
          {activeTab === "event" && (
            <LoadingAnimation
              loading={eventsQuery.isLoading}
              refeching={eventsQuery.isRefetching}
              length={eventsQuery.results?.length}
              emptyIcon={<Calendar size={24} />}
              emptyTitle="No events yet"
              emptyDescription="Events created by this user will appear here."
            >
              <Grid
                w="full"
                templateColumns={{
                  base: "repeat(1, 1fr)",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(3, 1fr)",
                  xl: "repeat(4, 1fr)",
                }}
                gap="5"
              >
                {(eventsQuery.results || []).map((event: any, idx: number) => {
                  const isLast = idx === eventsQuery.results.length - 1;
                  return (
                    <Box
                      key={event?.id ?? idx.toString()}
                      ref={isLast ? eventsQuery.ref : undefined}
                      w="full"
                    >
                      <EventCard event={event} />
                    </Box>
                  );
                })}
              </Grid>
            </LoadingAnimation>
          )}

          {/* 4. COMMUNITIES TAB */}
          {activeTab === "communities" && (
            <LoadingAnimation
              loading={communitiesQuery.isLoading}
              refeching={communitiesQuery.isRefetching}
              length={communitiesQuery.results?.length}
              emptyIcon={<UsersRound size={24} />}
              emptyTitle="No communities yet"
              emptyDescription="Communities this user belongs to will appear here."
            >
              <Grid
                w="full"
                templateColumns={{
                  base: "repeat(1, 1fr)",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(3, 1fr)",
                  xl: "repeat(4, 1fr)",
                }}
                gap="5"
              >
                {(communitiesQuery.results || []).map((community: any, idx: number) => {
                  const isLast = idx === communitiesQuery.results.length - 1;
                  const imgSrc = assetUrl(community?.data?.imgSrc);
                  const isPub = Boolean(community?.data?.isPublic);
                  return (
                    <Flex
                      key={community?.id ?? idx.toString()}
                      ref={isLast ? communitiesQuery.ref : undefined}
                      onClick={() =>
                        router.push(`/dashboard/community?activeID=${community?.id}`)
                      }
                      flexDir="column"
                      bg={mainBackgroundColor}
                      borderWidth="1px"
                      borderColor={borderColor}
                      rounded="20px"
                      overflow="hidden"
                      cursor="pointer"
                      transition="all 0.2s ease"
                      _hover={{ transform: "translateY(-3px)", shadow: "md", borderColor: primaryColor }}
                    >
                      <Box w="full" h="170px" bg={isDark ? "#22252D" : "#F3F4F8"}>
                        {imgSrc && (
                          <Image
                            src={imgSrc}
                            alt={community?.data?.name || "Community"}
                            w="full"
                            h="full"
                            objectFit="cover"
                          />
                        )}
                      </Box>
                      <Flex flexDir="column" p="4" gap="1.5">
                        <Flex alignItems="center" justifyContent="space-between" gap="2">
                          <Text fontSize="15px" fontWeight="700" color={headerTextColor} lineClamp={1}>
                            {capitalizeFLetter(community?.data?.name || "Community")}
                          </Text>
                          <Box
                            px="2"
                            py="0.5"
                            rounded="full"
                            fontSize="10.5px"
                            fontWeight="700"
                            bg={isPub ? "#EEF0FF" : "#FEF2F2"}
                            color={isPub ? primaryColor : "#EF4444"}
                            flexShrink={0}
                          >
                            {isPub ? "Public" : "Private"}
                          </Box>
                        </Flex>
                        <Text fontSize="12.5px" color={bodyTextColor} lineClamp={2}>
                          {community?.data?.description || "No description"}
                        </Text>
                      </Flex>
                    </Flex>
                  );
                })}
              </Grid>
            </LoadingAnimation>
          )}

          {/* 5. KIOSK TAB (redirects to chasescrolleventpage /product/details/kiosk/:id) */}
          {activeTab === "kiosk" && (
            <LoadingAnimation
              loading={kioskQuery.isLoading}
              refeching={kioskQuery.isRefetching}
              length={kioskQuery.results?.length}
              emptyIcon={<Store size={24} />}
              emptyTitle="No kiosk products yet"
              emptyDescription="Products listed by this user will appear here."
            >
              <Grid
                w="full"
                templateColumns={{
                  base: "repeat(1, 1fr)",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(3, 1fr)",
                  xl: "repeat(4, 1fr)",
                }}
                gap="5"
              >
                {(kioskQuery.results || []).map((item: any, idx: number) => {
                  const isLast = idx === kioskQuery.results.length - 1;
                  return (
                    <Box
                      key={item?.id ?? idx.toString()}
                      ref={isLast ? kioskQuery.ref : undefined}
                      w="full"
                    >
                      <MarketplaceProfileCard
                        title={item?.name}
                        category={item?.category}
                        description={item?.description}
                        location={item?.location?.state || item?.location?.locationDetails}
                        images={item?.images}
                        price={item?.price}
                        rating={item?.rating}
                        ctaLabel="View Product"
                        detailUrl={EXTERNAL_LINKS.KIOSK_PAGE_DETAIL(item?.id)}
                      />
                    </Box>
                  );
                })}
              </Grid>
            </LoadingAnimation>
          )}

          {/* 6. RENTALS TAB (redirects to chasescrolleventpage /product/details/rental/:id) */}
          {activeTab === "rentals" && (
            <LoadingAnimation
              loading={rentalsQuery.isLoading}
              refeching={rentalsQuery.isRefetching}
              length={rentalsQuery.results?.length}
              emptyIcon={<Car size={24} />}
              emptyTitle="No rentals yet"
              emptyDescription="Rental items listed by this user will appear here."
            >
              <Grid
                w="full"
                templateColumns={{
                  base: "repeat(1, 1fr)",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(3, 1fr)",
                  xl: "repeat(4, 1fr)",
                }}
                gap="5"
              >
                {(rentalsQuery.results || []).map((item: any, idx: number) => {
                  const isLast = idx === rentalsQuery.results.length - 1;
                  return (
                    <Box
                      key={item?.id ?? idx.toString()}
                      ref={isLast ? rentalsQuery.ref : undefined}
                      w="full"
                    >
                      <MarketplaceProfileCard
                        title={item?.name}
                        category={item?.category}
                        description={item?.description}
                        location={item?.location?.state || item?.location?.locationDetails}
                        images={item?.images}
                        price={item?.price}
                        priceSuffix={item?.frequency?.toLowerCase()}
                        rating={item?.rating}
                        ctaLabel="View Rental"
                        detailUrl={EXTERNAL_LINKS.RENTAL_PAGE_DETAIL(item?.id)}
                      />
                    </Box>
                  );
                })}
              </Grid>
            </LoadingAnimation>
          )}

          {/* 7. SERVICES TAB (redirects to chasescrolleventpage /product/details/service/:id) */}
          {activeTab === "services" && (
            <LoadingAnimation
              loading={servicesQuery.isLoading}
              refeching={servicesQuery.isRefetching}
              length={servicesQuery.results?.length}
              emptyIcon={<Wrench size={24} />}
              emptyTitle="No services yet"
              emptyDescription="Services offered by this user will appear here."
            >
              <Grid
                w="full"
                templateColumns={{
                  base: "repeat(1, 1fr)",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(3, 1fr)",
                  xl: "repeat(4, 1fr)",
                }}
                gap="5"
              >
                {(servicesQuery.results || []).map((item: any, idx: number) => {
                  const isLast = idx === servicesQuery.results.length - 1;
                  return (
                    <Box
                      key={item?.id ?? idx.toString()}
                      ref={isLast ? servicesQuery.ref : undefined}
                      w="full"
                    >
                      <MarketplaceProfileCard
                        title={item?.name}
                        category={item?.category}
                        description={item?.description}
                        location={item?.state || item?.location?.locationDetails}
                        images={item?.images}
                        price={item?.price}
                        rating={item?.rating}
                        ctaLabel="View Service"
                        detailUrl={EXTERNAL_LINKS.SERVICE_PAGE_DETAIL(item?.id)}
                      />
                    </Box>
                  );
                })}
              </Grid>
            </LoadingAnimation>
          )}

          {/* 8. FUNDRAISING TAB (redirects to chasescrolleventpage /product/details/fundraising/:id) */}
          {activeTab === "fundraising" && (
            <LoadingAnimation
              loading={fundraisingQuery.isLoading}
              refeching={fundraisingQuery.isRefetching}
              length={fundraisingQuery.results?.length}
              emptyIcon={<HeartHandshake size={24} />}
              emptyTitle="No fundraising campaigns yet"
              emptyDescription="Fundraising campaigns created by this user will appear here."
            >
              <Grid
                w="full"
                templateColumns={{
                  base: "repeat(1, 1fr)",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(3, 1fr)",
                  xl: "repeat(4, 1fr)",
                }}
                gap="5"
              >
                {(fundraisingQuery.results || []).map((item: any, idx: number) => {
                  const isLast = idx === fundraisingQuery.results.length - 1;
                  return (
                    <Box
                      key={item?.id ?? idx.toString()}
                      ref={isLast ? fundraisingQuery.ref : undefined}
                      w="full"
                    >
                      <FundraisingProfileCard item={item} />
                    </Box>
                  );
                })}
              </Grid>
            </LoadingAnimation>
          )}
        </Box>

        {/* POST PREVIEW MODAL */}
        <ModalLayout
          open={Boolean(selectedPost)}
          close={() => setSelectedPost(null)}
          title={fullName}
          size="lg"
        >
          {selectedPost && (
            <VStack w="full" px="5" pb="5" pt="2" gap="4" alignItems="stretch">
              {(selectedPost?.mediaRef || selectedPost?.multipleMediaRef?.[0]) && (
                <Box
                  w="full"
                  maxH="60vh"
                  rounded="14px"
                  overflow="hidden"
                  bg={isDark ? "#14161B" : "#F3F4F8"}
                >
                  {selectedPost?.type === "WITH_VIDEO_POST" ? (
                    <video
                      controls
                      playsInline
                      style={{
                        width: "100%",
                        maxHeight: "55vh",
                        backgroundColor: "#000",
                        display: "block",
                      }}
                    >
                      <source
                        src={assetUrl(
                          selectedPost?.mediaRef || selectedPost?.multipleMediaRef?.[0]
                        )}
                      />
                    </video>
                  ) : (
                    <Image
                      src={assetUrl(
                        selectedPost?.mediaRef || selectedPost?.multipleMediaRef?.[0]
                      )}
                      alt={selectedPost?.text || "Post media"}
                      w="full"
                      maxH="55vh"
                      objectFit="contain"
                    />
                  )}
                </Box>
              )}
              {selectedPost?.text && (
                <Text fontSize="14px" color={headerTextColor} lineHeight="1.55">
                  {handleLinks(selectedPost.text, true)}
                </Text>
              )}
            </VStack>
          )}
        </ModalLayout>
      </LoadingAnimation>
    </Box>
  );
}
