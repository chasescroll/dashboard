"use client";

import React from "react";
import { Box, Flex, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import WalletTransaction from "@/features/settings/components/payment_component/card_tabs/fund_wallet/wallet_transaction";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

export default function TransactionPage() {
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const router = useRouter();

  const cardBg = isDark ? "#181A20" : "#FFFFFF";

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
            onClick={() => router.push("/dashboard/settings/payment")}
          >
            <ArrowLeft size={18} />
          </Flex>
          <Box>
            <Text fontSize="22px" fontWeight="800" color={headerTextColor} lineHeight="1.2">
              Transaction History
            </Text>
            <Text fontSize="13.5px" color={bodyTextColor}>
              All your wallet deposits, purchases, donations, and withdrawals.
            </Text>
          </Box>
        </Flex>

        <Box
          w="full"
          bg={cardBg}
          rounded="20px"
          borderWidth="1px"
          borderColor={borderColor}
          overflow="hidden"
          boxShadow={
            isDark
              ? "0 4px 16px rgba(0,0,0,0.22)"
              : "0 2px 12px rgba(15,23,42,0.04)"
          }
        >
          <WalletTransaction />
        </Box>
      </VStack>
    </Box>
  );
}
