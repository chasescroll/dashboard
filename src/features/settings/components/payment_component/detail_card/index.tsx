"use client";

import React, { useMemo, useState } from "react";
import { Box, Flex, Text, VStack } from "@chakra-ui/react";
import { IoIosArrowForward } from "react-icons/io";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import UserWalletAmount from "@/features/settings/components/payment_component/detail_card/user_wallet_amount";
import TabController from "@/features/settings/components/payment_component/detail_card/tab_controller";
import useSettingsStore from "@/store/useSettingsState";
import CardTabs from "@/features/settings/components/payment_component/card_tabs";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { NigeriaIcon } from "@/svg";

const TAB_QUERY_TO_INDEX: Record<string, number> = {
  cashout: 1,
  fund: 2,
  history: 3,
  transaction: 3,
};

const INDEX_TO_TAB_QUERY: Record<number, string> = {
  1: "cashout",
  2: "fund",
  3: "history",
};

export default function DetailCard() {
  const [showEscrow, setShowEscrow] = useState(false);
  const { currency } = useSettingsStore((state) => state);
  const { borderColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = (searchParams?.get("tab") || "history").toLowerCase();

  const tab = useMemo(() => {
    const mapped = TAB_QUERY_TO_INDEX[tabParam] ?? 3;
    // In escrow mode, cash out & fund wallet are disabled so fall back to history
    if (showEscrow && (mapped === 1 || mapped === 2)) {
      return 3;
    }
    return mapped;
  }, [tabParam, showEscrow]);

  const setTab = (nextIndex: number) => {
    const slug = INDEX_TO_TAB_QUERY[nextIndex] || "history";
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("tab", slug);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const toggleEscrow = () => {
    setShowEscrow((prev) => {
      const next = !prev;
      if (next && (tab === 1 || tab === 2)) {
        const params = new URLSearchParams(searchParams?.toString() || "");
        params.set("tab", "history");
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      }
      return next;
    });
  };

  return (
    <VStack
      w="full"
      gap="5"
      alignItems="stretch"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      {/* Classic Soft-Pastel Wallet Card (Polished) */}
      <Flex
        w="full"
        gap="3.5"
        flexDir="column"
        bgColor={showEscrow ? "#F5D29D" : "#DFE3FF"}
        rounded="18px"
        borderWidth="1px"
        borderColor={showEscrow ? "#F0C47C" : "#CFD6FF"}
        py="5"
        px="4"
        boxShadow="0 8px 24px rgba(18, 41, 156, 0.08)"
        transition="background-color 0.2s ease, border-color 0.2s ease"
      >
        <Flex w="full" justifyContent="space-between" alignItems="center">
          <Flex
            rounded="full"
            px="3"
            py="1"
            fontSize="11px"
            fontWeight="700"
            color="#12299C"
            bgColor="#EFF1FB"
          >
            {showEscrow ? "Escrow Balance" : "Balance"}
          </Flex>

          <Flex
            as="button"
            onClick={toggleEscrow}
            rounded="full"
            px="3"
            py="1"
            gap="1"
            fontSize="11px"
            fontWeight="700"
            color="#12299C"
            bgColor="#EFF1FB"
            _hover={{ bgColor: "#FFFFFF" }}
            alignItems="center"
            cursor="pointer"
            transition="background-color 0.15s ease"
          >
            <Text>{showEscrow ? "Escrow" : "Wallet"}</Text>
            <IoIosArrowForward size={12} />
          </Flex>
        </Flex>

        <Flex w="full" justifyContent="space-between" alignItems="center">
          <Flex
            rounded="full"
            bgColor="#EFF1FB"
            color="#0C111C"
            gap="1.5"
            alignItems="center"
            px="2.5"
            py="1"
          >
            <NigeriaIcon />
            <Text fontSize="11.5px" fontWeight="600">
              Nigeria Naira
            </Text>
          </Flex>
        </Flex>

        <UserWalletAmount showEscrow={showEscrow} currency={currency} />
        <TabController tab={tab} type={showEscrow} setTab={setTab} />
      </Flex>

      {/* Active Tab Panel */}
      <Box
        w="full"
        bg={isDark ? "#181A20" : "#FFFFFF"}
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
        <CardTabs tab={tab} currency={currency} />
      </Box>
    </VStack>
  );
}
