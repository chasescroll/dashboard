"use client";

import React from "react";
import { Flex } from "@chakra-ui/react";
import { useColorMode } from "@/components/ui/color-mode";
import useCustomTheme from "@/hooks/useTheme";
import SideBar from "./sidebar";
import Navbar from "./navbar";
import { usePathname,useSearchParams } from "next/navigation";
import BottomBar from "./bottomBar";
import LogInSpinner from "@/components/shared/loginSpinner";
import useNotificationHook from "@/hooks/useNotificationHook";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { headerTextColor } = useCustomTheme();
  const pathname = usePathname();
  const query = useSearchParams();
  const frame = query?.get("frame");
  const { count } = useNotificationHook();
  const { colorMode } = useColorMode();

  const canvasBg = colorMode === "dark" ? "#0F1115" : "#F6F7FB";

  const hideNavbarOnDesktop =
    pathname?.includes("create") || pathname?.includes("details");

  return (
    <Flex w="100vw" h="100vh" color={headerTextColor} bg={canvasBg}>
      {!frame && <SideBar count={count} />}
      <Flex w="full" height="100vh" pos="relative" flexDirection="column" minW="0">
        {!frame && (
          <Flex
            w="full"
            display={["flex", "flex", hideNavbarOnDesktop ? "none" : "flex"]}
          >
            <Navbar />
          </Flex>
        )}
        <Flex w="full" pos="relative" h="full" flex="1" minH="0" bg={canvasBg}>
          <Flex
            w="full"
            pos="absolute"
            zIndex={10}
            overflowY="auto"
            bottom={frame ? "0px" : ["70px", "70px", "70px", "0px", "0px"]}
            top={frame ? "0px" : ["76px", "76px", "76px", "0px", "0px"]}
            insetX="0px"
          >
            {children}
          </Flex>
        </Flex>
        {!frame && (
          <Flex w="full" h="fit-content">
            <BottomBar count={count} />
          </Flex>
        )}
      </Flex>
      <LogInSpinner />
    </Flex>
  );
}
