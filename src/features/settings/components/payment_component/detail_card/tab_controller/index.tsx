"use client";

import React from "react";
import { Flex, Grid, Text } from "@chakra-ui/react";
import {
  CashoutIcon,
  CashoutIconActive,
  FundWalletIcon,
  FundWalletIconActive,
  MiniTicketIcon,
  MiniWithdrawIcon,
  MiniWithdrawIconActive,
} from "@/svg";
import { EVENTPAGE_URL } from "@/constants/urls";
import { useSearchParams } from "next/navigation";
import { useColorMode } from "@/components/ui/color-mode";

interface Props {
  tab: number;
  setTab: (val: number) => void;
  type?: boolean;
}

export default function TabController({ tab, setTab, type }: Props) {
  const { colorMode } = useColorMode();
  const query = useSearchParams();
  const frame = query?.get("frame");

  const tabList = [
    {
      name: "Buy Ticket",
      icon: <MiniTicketIcon />,
      disabledInEscrow: false,
    },
    {
      name: "Cash Out",
      icon: tab === 1 ? <CashoutIconActive /> : <CashoutIcon />,
      disabledInEscrow: true,
    },
    {
      name: "Fund Wallet",
      icon: tab === 2 ? <FundWalletIconActive /> : <FundWalletIcon />,
      disabledInEscrow: true,
    },
    {
      name: "History",
      icon: tab === 3 ? <MiniWithdrawIconActive /> : <MiniWithdrawIcon />,
      disabledInEscrow: false,
    },
  ];

  const clickHandler = (index: number, disabled: boolean) => {
    if (disabled) return;
    if (index === 0) {
      window.location.href = `${EVENTPAGE_URL}/product/events${
        frame ? `?frame=true&theme=${colorMode}` : `?theme=${colorMode}`
      }`;
      return;
    }
    setTab(index);
  };

  return (
    <Grid templateColumns="repeat(4, 1fr)" gap="2" width="full" pt="1">
      {tabList.map((item, index) => {
        const disabled = Boolean(item.disabledInEscrow && type);
        const isActive = tab === index;
        return (
          <Flex
            as="button"
            key={item.name}
            cursor={disabled ? "not-allowed" : "pointer"}
            opacity={disabled ? 0.4 : 1}
            aria-disabled={disabled}
            onClick={() => clickHandler(index, disabled)}
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            py="2"
            px="1"
            rounded="12px"
            bg={isActive ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.3)"}
            _hover={disabled ? undefined : { bg: "rgba(255, 255, 255, 0.65)" }}
            transition="all 0.15s ease"
          >
            <Flex
              width="38px"
              height="38px"
              justifyContent="center"
              alignItems="center"
              rounded="full"
            >
              {item.icon}
            </Flex>
            <Text
              fontWeight={isActive ? "700" : "600"}
              fontSize="11px"
              mt="1"
              color={isActive ? "#12299C" : "#121212"}
              whiteSpace="nowrap"
            >
              {item.name}
            </Text>
          </Flex>
        );
      })}
    </Grid>
  );
}
