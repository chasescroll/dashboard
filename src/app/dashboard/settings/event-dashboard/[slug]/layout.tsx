"use client";

import React, { ReactNode, use, useState } from "react";
import { Box, Button, Flex, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, BarChart3, HeartHandshake, Users } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useQuery } from "@/lib/queryCompat";
import InterestedUsers from "@/components/shared/interested_users";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import useCustomTheme from "@/hooks/useTheme";

export default function EventDashboardSlugLayout(props: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const params = use(props.params);
  const { children } = props;

  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const router = useRouter();
  const toast = useToast();
  const pathname = usePathname();
  const [data, setData] = useState<any>(null);

  const isRefund = Boolean(pathname?.includes("/refund"));
  const isDonate = Boolean(pathname?.includes("/donate"));
  const isOverview = !isRefund && !isDonate;

  const { isLoading } = useQuery(
    ["all-events-details", params?.slug],
    () => httpService.get(`${URLS.All_EVENT}?id=${params?.slug}`),
    {
      enabled: Boolean(params?.slug) && !isDonate,
      onError: (error: any) => {
        toast({
          status: "error",
          title: error?.response?.data || "Could not load event details",
        });
      },
      onSuccess: (res: any) => {
        setData(res?.data?.content?.[0] ?? null);
      },
    }
  );

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const basePath = `/dashboard/settings/event-dashboard/${params?.slug}`;

  const navTabs = [
    { label: "Overview", path: basePath, active: isOverview, icon: BarChart3 },
    { label: "Attendees & Refunds", path: `${basePath}/refund`, active: isRefund, icon: Users },
    { label: "Donations", path: `${basePath}/donate`, active: isDonate, icon: HeartHandshake },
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
      <LoadingAnimation loading={isLoading && !isDonate}>
        <VStack
          w="full"
          maxW={isOverview ? "820px" : "1100px"}
          mx="auto"
          gap="6"
          alignItems="stretch"
          pb="12"
        >
          {/* Top Header */}
          <Flex
            w="full"
            flexDir={{ base: "column", md: "row" }}
            alignItems={{ base: "flex-start", md: "center" }}
            justifyContent="space-between"
            gap="4"
          >
            <Flex alignItems="center" gap="3.5" minW={0}>
              <Flex
                as="button"
                w="40px"
                h="40px"
                rounded="full"
                flexShrink={0}
                bg={cardBg}
                borderWidth="1px"
                borderColor={borderColor}
                color={headerTextColor}
                alignItems="center"
                justifyContent="center"
                cursor="pointer"
                _hover={{ borderColor: primaryColor, color: primaryColor }}
                onClick={() => router.push("/dashboard/settings/event-dashboard")}
              >
                <ArrowLeft size={18} />
              </Flex>
              <Box minW={0}>
                <Text
                  fontSize="20px"
                  fontWeight="800"
                  color={headerTextColor}
                  lineClamp={1}
                >
                  {isRefund
                    ? "Attendees & Refunds"
                    : isDonate
                    ? "Event Donations"
                    : data?.eventName || "Event Dashboard"}
                </Text>
                <Text fontSize="13px" color={bodyTextColor}>
                  Manage ticket sales, attendees, and event performance.
                </Text>
              </Box>
            </Flex>

            {/* Sub-route Navigation Pills */}
            <Flex
              p="1"
              rounded="full"
              bg={isDark ? "#22252D" : "#F3F4F8"}
              gap="1"
              overflowX="auto"
              maxW="full"
            >
              {navTabs.map(({ label, path, active, icon: Icon }) => (
                <Button
                  key={path}
                  size="sm"
                  h="34px"
                  px="3.5"
                  rounded="full"
                  fontSize="12.5px"
                  fontWeight={active ? "700" : "600"}
                  bg={active ? cardBg : "transparent"}
                  color={active ? primaryColor : bodyTextColor}
                  boxShadow={active ? "0 1px 4px rgba(15,23,42,0.08)" : "none"}
                  gap="1.5"
                  flexShrink={0}
                  onClick={() => router.push(path)}
                >
                  <Icon size={14} />
                  {label}
                </Button>
              ))}
            </Flex>
          </Flex>

          {/* Interested Users Summary on Overview */}
          {isOverview && data && (
            <Flex
              w="full"
              px="5"
              py="4"
              rounded="18px"
              bg={cardBg}
              borderWidth="1px"
              borderColor={borderColor}
              justifyContent="center"
              alignItems="center"
            >
              <InterestedUsers
                fontSize={14}
                event={data}
                border="2px"
                size="40px"
                refund={true}
              />
            </Flex>
          )}

          {/* Sub-route Content Card */}
          <Box
            w="full"
            bg={cardBg}
            rounded="20px"
            borderWidth="1px"
            borderColor={borderColor}
            p={{ base: "4", md: "6" }}
            boxShadow={
              isDark
                ? "0 4px 16px rgba(0,0,0,0.22)"
                : "0 2px 12px rgba(15,23,42,0.04)"
            }
          >
            {children}
          </Box>
        </VStack>
      </LoadingAnimation>
    </Box>
  );
}
