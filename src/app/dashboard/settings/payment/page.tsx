"use client";

import React from "react";
import { Box, Flex, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, ChevronRight, ReceiptText, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

export default function PaymentPage() {
  const router = useRouter();
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const hoverBg = isDark ? "rgba(255,255,255,0.04)" : "#F8F9FC";
  const iconBg = isDark ? "rgba(93,112,249,0.16)" : "#EEF0FF";

  const items = [
    {
      name: "Wallet & Payment Details",
      description: "Check your wallet & escrow balance, fund wallet, or cash out",
      route: "/dashboard/settings/payment/details",
      icon: Wallet,
    },
    {
      name: "Transaction History",
      description: "Browse all deposits, ticket purchases, donations, and withdrawals",
      route: "/dashboard/settings/payment/transaction",
      icon: ReceiptText,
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
      <VStack w="full" maxW="720px" mx="auto" gap="6" alignItems="stretch" pb="12">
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
            onClick={() => router.push("/dashboard/settings")}
          >
            <ArrowLeft size={18} />
          </Flex>
          <Box>
            <Text fontSize="22px" fontWeight="800" color={headerTextColor} lineHeight="1.2">
              Payments &amp; Wallet
            </Text>
            <Text fontSize="13.5px" color={bodyTextColor}>
              Manage your balances, payouts, and transaction records.
            </Text>
          </Box>
        </Flex>

        <Box
          w="full"
          bg={cardBg}
          rounded="18px"
          borderWidth="1px"
          borderColor={borderColor}
          overflow="hidden"
          boxShadow={
            isDark
              ? "0 4px 16px rgba(0,0,0,0.22)"
              : "0 2px 12px rgba(15,23,42,0.04)"
          }
        >
          {items.map((item, index) => {
            const Icon = item.icon;
            const isLast = index === items.length - 1;
            return (
              <Flex
                key={item.name}
                as="button"
                w="full"
                px={{ base: "4", md: "5" }}
                py="4"
                alignItems="center"
                justifyContent="space-between"
                gap="3.5"
                textAlign="left"
                cursor="pointer"
                borderBottomWidth={isLast ? "0px" : "1px"}
                borderBottomColor={borderColor}
                _hover={{ bg: hoverBg }}
                transition="background 0.15s ease"
                onClick={() => router.push(item.route)}
              >
                <Flex alignItems="center" gap="3.5" minW={0} flex="1">
                  <Flex
                    w="42px"
                    h="42px"
                    rounded="12px"
                    flexShrink={0}
                    alignItems="center"
                    justifyContent="center"
                    bg={iconBg}
                    color={primaryColor}
                  >
                    <Icon size={20} />
                  </Flex>
                  <Box minW={0} flex="1">
                    <Text fontSize="15px" fontWeight="700" color={headerTextColor}>
                      {item.name}
                    </Text>
                    <Text fontSize="12.5px" color={bodyTextColor} lineClamp={1} mt="0.5">
                      {item.description}
                    </Text>
                  </Box>
                </Flex>
                <Box color={bodyTextColor} opacity={0.7} flexShrink={0}>
                  <ChevronRight size={18} />
                </Box>
              </Flex>
            );
          })}
        </Box>
      </VStack>
    </Box>
  );
}
