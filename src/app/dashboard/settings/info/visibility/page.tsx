"use client";

import React from "react";
import { Box, Flex, Spinner, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, CheckCircle2, Globe, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useMutation, useQuery, useQueryClient } from "@/lib/queryCompat";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import LoadingAnimation from "@/components/shared/loadingAnimation";

export default function VisibilityPage() {
  const [isPrivate, setIsPrivate] = React.useState(false);

  const queryClient = useQueryClient();
  const { userId } = useDetails((state) => state);
  const router = useRouter();
  const toast = useToast();

  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const cardBg = isDark ? "#181A20" : "#FFFFFF";

  const { isLoading } = useQuery(
    ["getPublicProfile", userId],
    () => httpService.get(`${URLS.GET_PUBLIC_PROIFLE}/${userId}`),
    {
      enabled: Boolean(userId),
      onSuccess: (res: any) => {
        setIsPrivate(res?.data?.publicProfile !== true);
      },
    }
  );

  const { mutate, isLoading: updating } = useMutation({
    mutationFn: (data: any) => httpService.put(`${URLS.UPDATE_PROFILE}`, data),
    onSuccess: (_res: any, variables: any) => {
      setIsPrivate(!variables.publicProfile);
      toast({
        title: "Privacy updated",
        description: variables.publicProfile
          ? "Your account is now public."
          : "Your account is now private.",
        status: "success",
        position: "top-right",
        duration: 3000,
        isClosable: true,
      });
      queryClient.invalidateQueries(["getPublicProfile"]);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not update your privacy setting. Please try again.",
        status: "error",
        position: "top-right",
        duration: 3000,
        isClosable: true,
      });
    },
  });

  const options = [
    {
      key: "public",
      isPublic: true,
      active: !isPrivate,
      title: "Public Account",
      description:
        "Anyone on Chasescroll can discover your profile, view your posts, and follow you immediately.",
      icon: Globe,
    },
    {
      key: "private",
      isPublic: false,
      active: isPrivate,
      title: "Private Account",
      description:
        "Only approved connections can see your posts and network. New requests require your approval.",
      icon: Lock,
    },
  ];

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      px={{ base: "4", md: "6" }}
      py={{ base: "5", md: "7" }}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <VStack w="full" maxW="600px" mx="auto" gap="6" alignItems="stretch" pb="12">
        {/* Header */}
        <Flex alignItems="center" gap="3.5">
          <Flex
            as="button"
            w="40px"
            h="40px"
            rounded="full"
            bg={cardBg}
            borderWidth="1px"
            borderColor={borderColor}
            color={headerTextColor}
            alignItems="center"
            justifyContent="center"
            cursor="pointer"
            _hover={{ borderColor: primaryColor, color: primaryColor }}
            onClick={() => router.back()}
          >
            <ArrowLeft size={18} />
          </Flex>
          <Box>
            <Text fontSize="20px" fontWeight="800" color={headerTextColor}>
              Account Visibility
            </Text>
            <Text fontSize="13px" color={bodyTextColor}>
              Choose who can see your profile and connect with you.
            </Text>
          </Box>
        </Flex>

        <LoadingAnimation loading={isLoading}>
          <VStack w="full" gap="3.5" alignItems="stretch">
            {options.map(({ key, isPublic, active, title, description, icon: Icon }) => (
              <Flex
                key={key}
                as="button"
                w="full"
                p="5"
                rounded="18px"
                bg={
                  active
                    ? isDark
                      ? "rgba(93,112,249,0.12)"
                      : "#F5F7FF"
                    : cardBg
                }
                borderWidth="1.5px"
                borderColor={active ? primaryColor : borderColor}
                alignItems="flex-start"
                justifyContent="space-between"
                gap="4"
                textAlign="left"
                cursor={updating ? "not-allowed" : "pointer"}
                transition="all 0.15s ease"
                _hover={{ borderColor: primaryColor }}
                onClick={() => !updating && !active && mutate({ publicProfile: isPublic })}
              >
                <Flex gap="3.5" alignItems="flex-start" flex="1">
                  <Flex
                    w="42px"
                    h="42px"
                    rounded="12px"
                    flexShrink={0}
                    alignItems="center"
                    justifyContent="center"
                    bg={
                      active
                        ? primaryColor
                        : isDark
                        ? "#22252D"
                        : "#F3F4F8"
                    }
                    color={active ? "white" : primaryColor}
                  >
                    <Icon size={20} />
                  </Flex>
                  <Box>
                    <Text fontSize="15px" fontWeight="700" color={headerTextColor}>
                      {title}
                    </Text>
                    <Text fontSize="13px" color={bodyTextColor} lineHeight="1.5" mt="1">
                      {description}
                    </Text>
                  </Box>
                </Flex>

                <Box flexShrink={0} pt="1">
                  {updating ? (
                    <Spinner size="sm" color={primaryColor} />
                  ) : active ? (
                    <CheckCircle2 size={22} color={primaryColor} />
                  ) : (
                    <Box
                      w="20px"
                      h="20px"
                      rounded="full"
                      borderWidth="2px"
                      borderColor={borderColor}
                    />
                  )}
                </Box>
              </Flex>
            ))}
          </VStack>
        </LoadingAnimation>
      </VStack>
    </Box>
  );
}
