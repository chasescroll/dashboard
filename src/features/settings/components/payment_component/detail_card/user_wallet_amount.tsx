"use client";

import React from "react";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import { ClosedEyeIcon, OpenEyeIcon } from "@/svg";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { formatNumber } from "@/utils/numberFormat";
import { useToast } from "@/lib/chakraCompat";
import { useQuery } from "@/lib/queryCompat";

interface Props {
  showEscrow: boolean;
  currency?: string;
}

export default function UserWalletAmount({ showEscrow, currency }: Props) {
  const [showText, setShowText] = React.useState(true);
  const [data, setData] = React.useState<any>(null);
  const toast = useToast();

  const { isLoading, isRefetching } = useQuery(
    ["get-wallet-balance", currency],
    () => httpService.get(`${URLS.GET_WALLET_BALANCE}?currency=${currency}`),
    {
      onError: (error: any) => {
        toast({
          status: "error",
          title: error?.response?.data || "Could not load balance",
        });
      },
      onSuccess: (res: any) => {
        setData(res?.data);
      },
    }
  );

  const rawBalance = showEscrow
    ? Number(data?.escrowBalances?.balance || 0) / 100
    : Number(data?.walletBalances?.balance || 0) / 100;
  const symbol = currency === "USD" ? "$" : "₦";

  return (
    <Flex w="full" color="#0C111C" gap="2.5" alignItems="center" py="2">
      {!isLoading ? (
        <Text
          fontSize={{ base: "24px", md: "28px" }}
          fontWeight="800"
          letterSpacing="-0.02em"
          color="#0C111C"
        >
          {showText ? formatNumber(rawBalance, symbol) : `${symbol} ••••••`}
        </Text>
      ) : (
        <Flex alignItems="center" gap="2">
          <Spinner size="sm" color="#12299C" />
          <Text fontSize="20px" fontWeight="700" color="#0C111C">
            Loading...
          </Text>
        </Flex>
      )}

      <Box
        as="button"
        onClick={() => setShowText((prev) => !prev)}
        p="1.5"
        rounded="full"
        bg="rgba(255, 255, 255, 0.55)"
        _hover={{ bg: "rgba(255, 255, 255, 0.85)" }}
        cursor="pointer"
        transition="background-color 0.15s ease"
        title={showText ? "Hide balance" : "Show balance"}
      >
        {!showText ? <ClosedEyeIcon /> : <OpenEyeIcon />}
      </Box>

      {isRefetching && !isLoading && <Spinner size="xs" color="#12299C" />}
    </Flex>
  );
}
