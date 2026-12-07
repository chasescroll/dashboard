"use client";

import React, { ReactNode } from "react";
import { Box, Button, Flex, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, ReceiptText } from "lucide-react";
import { useRouter } from "next/navigation";
import UserImage from "@/components/shared/userimage";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { capitalizeFLetter } from "@/utils/capitalLetter";

export default function PaymentDetailsLayout({ children }: { children: ReactNode }) {
  const { firstName, lastName, user, userId } = useDetails((state) => state);
  const router = useRouter();
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const fullName = `${capitalizeFLetter(firstName || "")} ${capitalizeFLetter(lastName || "")}`.trim();

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      px={{ base: "4", md: "6" }}
      py={{ base: "5", md: "7" }}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <VStack w="full" maxW="580px" mx="auto" gap="6" alignItems="stretch" pb="12">
        {/* Top Bar */}
        <Flex flexDir={["column", "row", "row"]} justifyContent="space-between" gap="3">
          <Flex alignItems="center" gap="3">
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

            <Flex
              as="button"
              onClick={() => router.push(`/dashboard/profile/${userId}`)}
              alignItems="center"
              gap="2.5"
              cursor="pointer"
              textAlign="left"
            >
              <UserImage
                data={user}
                size="42px"
                font="15px"
                border="1.5px"
                allrounded={true}
                image={user?.data?.imgMain?.value}
              />
              <Box>
                <Text fontSize="11.5px" color={bodyTextColor} lineHeight="1.2">
                  Wallet Overview
                </Text>
                <Text fontSize="15.5px" fontWeight="700" color={headerTextColor}>
                  {fullName || "My Wallet"}
                </Text>
              </Box>
            </Flex>
          </Flex>

          <Button
            size="sm"
            h="36px"
            px="3.5"
            rounded="full"
            variant="outline"
            borderColor={borderColor}
            bg={cardBg}
            color={headerTextColor}
            _hover={{ borderColor: primaryColor, color: primaryColor }}
            fontSize="12.5px"
            fontWeight="600"
            gap="1.5"
            onClick={() => router.push("/dashboard/settings/payment/transaction")}
          >
            <ReceiptText size={14} />
            All Transactions
          </Button>
        </Flex>

        <Box w="full">{children}</Box>
      </VStack>
    </Box>
  );
}
