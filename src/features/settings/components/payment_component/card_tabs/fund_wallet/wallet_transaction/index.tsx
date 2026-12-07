"use client";

import React from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  HeartHandshake,
  ReceiptText,
  ShoppingBag,
  Ticket,
} from "lucide-react";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import InfiniteScrollerComponent from "@/hooks/useInfiniteScroller";
import { URLS } from "@/constants/urls";
import { dateFormat } from "@/utils/dateFormat";
import { formatNumber } from "@/utils/numberFormat";
import { useColorMode } from "@/components/ui/color-mode";
import useCustomTheme from "@/hooks/useTheme";

interface TransactionItem {
  id?: string;
  purpose: string;
  description?: string;
  title?: string;
  timestamp: number;
  currency?: string;
  payableAmount?: number;
  value?: number;
  status?: string;
}

function getStatusBadge(status?: string, isDark?: boolean) {
  switch (status) {
    case "PAID":
      return {
        label: "Successful",
        bg: isDark ? "rgba(34, 197, 94, 0.16)" : "#DCFCE7",
        color: isDark ? "#4ADE80" : "#15803D",
      };
    case "STARTED":
      return {
        label: "Pending",
        bg: isDark ? "rgba(234, 179, 8, 0.16)" : "#FEF9C3",
        color: isDark ? "#FACC15" : "#A16207",
      };
    case "CANCELLED":
      return {
        label: "Cancelled",
        bg: isDark ? "rgba(239, 68, 68, 0.16)" : "#FEE2E2",
        color: isDark ? "#F87171" : "#B91C1C",
      };
    case "REFUNDED":
      return {
        label: "Refunded",
        bg: isDark ? "rgba(59, 130, 246, 0.16)" : "#DBEAFE",
        color: isDark ? "#60A5FA" : "#1D4ED8",
      };
    case "ERROR":
      return {
        label: "Failed",
        bg: isDark ? "rgba(239, 68, 68, 0.16)" : "#FEE2E2",
        color: isDark ? "#F87171" : "#B91C1C",
      };
    default:
      return null;
  }
}

function getTransactionMeta(purpose?: string) {
  switch (purpose) {
    case "PAY_FOR_TICKET":
      return { label: "Ticket Purchase", icon: Ticket, isCredit: true };
    case "DONATION":
      return { label: "Fundraising", icon: HeartHandshake, isCredit: true };
    case "FUND_WALLET":
      return { label: "Wallet Deposit", icon: ArrowDownLeft, isCredit: true };
    case "CASHOUT":
      return { label: "Withdrawal", icon: ArrowUpRight, isCredit: false };
    case "BUY_PRODUCT":
      return { label: "Order Payment", icon: ShoppingBag, isCredit: false };
    default:
      return { label: "Transaction", icon: ReceiptText, isCredit: true };
  }
}

export default function WalletTransaction() {
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({
    url: URLS.GET_TRANSACTIONS,
    limit: 15,
    filter: "id",
    name: "wallet-transactions",
  });

  return (
    <LoadingAnimation
      loading={isLoading}
      refeching={isRefetching}
      length={results?.length}
      emptyIcon={<ReceiptText size={24} />}
      emptyTitle="No transactions yet"
      emptyDescription="Your wallet deposits, ticket sales, and withdrawals will appear here."
    >
      <Flex w="full" flexDir="column" fontFamily="var(--font-raleway), Raleway, sans-serif">
        {(results || []).map((item: TransactionItem, index: number) => {
          const isLast = index === results.length - 1;
          const meta = getTransactionMeta(item?.purpose);
          const Icon = meta.icon;
          const badge = getStatusBadge(item?.status, isDark);
          const title = item?.description || item?.title || meta.label;
          const rawAmount = item?.payableAmount
            ? item.payableAmount / 100
            : (item?.value || 0) / 100;
          const currencySymbol = item?.currency === "USD" ? "$" : "₦";
          const prefix =
            item?.purpose === "FUND_WALLET" || item?.purpose === "PAY_FOR_TICKET"
              ? "+ "
              : item?.purpose === "CASHOUT"
              ? "- "
              : "";

          return (
            <Flex
              key={item?.id ?? index.toString()}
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
                <Flex
                  w="40px"
                  h="40px"
                  rounded="12px"
                  flexShrink={0}
                  alignItems="center"
                  justifyContent="center"
                  bg={
                    meta.isCredit
                      ? isDark
                        ? "rgba(93,112,249,0.18)"
                        : "#EEF0FF"
                      : isDark
                      ? "rgba(239,68,68,0.16)"
                      : "#FEF2F2"
                  }
                  color={meta.isCredit ? primaryColor : "#EF4444"}
                >
                  <Icon size={18} />
                </Flex>

                <Box minW={0} flex="1">
                  <Text
                    fontSize="14px"
                    fontWeight="700"
                    color={headerTextColor}
                    lineClamp={1}
                  >
                    {title}
                  </Text>
                  <Text fontSize="12px" color={bodyTextColor} mt="0.5">
                    {item?.timestamp ? dateFormat(item.timestamp * 1000) : ""}
                  </Text>
                </Box>
              </Flex>

              <Flex flexDir="column" alignItems="flex-end" gap="1" flexShrink={0}>
                <Text
                  fontSize="14px"
                  fontWeight="800"
                  color={
                    prefix === "+ "
                      ? isDark
                        ? "#4ADE80"
                        : "#16A34A"
                      : prefix === "- "
                      ? "#EF4444"
                      : headerTextColor
                  }
                  whiteSpace="nowrap"
                >
                  {prefix}
                  {formatNumber(rawAmount, currencySymbol)}
                </Text>
                {badge && (
                  <Box
                    px="2"
                    py="0.5"
                    rounded="full"
                    bg={badge.bg}
                    color={badge.color}
                    fontSize="10.5px"
                    fontWeight="700"
                    lineHeight="1.2"
                  >
                    {badge.label}
                  </Box>
                )}
              </Flex>
            </Flex>
          );
        })}
      </Flex>
    </LoadingAnimation>
  );
}
