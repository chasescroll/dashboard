"use client";

import useCustomTheme from "@/hooks/useTheme";
import { FundraisingIcon } from "@/svg";
import { Flex,Image,Text } from "@chakra-ui/react";
import { usePathname,useRouter } from "next/navigation";
import { ROUTES } from "@/constants/urls";
import DashboardMenuBtn from "./dashboardMenuBtn";

export default function Navbar() {
  const { mainBackgroundColor, borderColor, headerTextColor, primaryColor } =
    useCustomTheme();
  const router = useRouter();
  const pathname = usePathname();

  const isHiddenRoute =
    pathname === ROUTES.EVENT_CREATE ||
    pathname?.includes("edit_event") ||
    pathname?.includes("edit_draft") ||
    pathname === "/dashboard/event/create_event_promotion" ||
    pathname?.includes("/donation/create") ||
    pathname?.includes("/donation/edit");

  if (isHiddenRoute) return null;

  const showSearch =
    pathname !== "/dashboard/event/my_event" &&
    pathname !== "/dashboard/event/past_event" &&
    pathname !== "/dashboard/event/saved_event" &&
    pathname !== "/dashboard/event/draft" &&
    !pathname?.includes("fundraising") &&
    !pathname?.includes("donation");

  return (
    <Flex
      color={headerTextColor}
      w="full"
      h="76px"
      pos={["fixed", "fixed", "sticky", "sticky", "sticky"]}
      bgColor={mainBackgroundColor}
      zIndex="10"
      insetX="0px"
      top="0px"
      borderBottomColor={borderColor}
      borderBottomWidth="1px"
      alignItems="center"
      px="6"
      justifyContent="space-between"
    >
      <Text
        display={["none", "none", "none", "flex", "flex"]}
        fontSize="24px"
        fontWeight="700"
      >
        Chasescroll
        <span style={{ color: primaryColor, marginLeft: "4px" }}>Versax</span>
      </Text>

      <Flex alignItems="center" gap="2">
        <Flex
          as="button"
          onClick={() => router.push(ROUTES.DASHBOARD)}
          display={["flex", "flex", "flex", "none", "none"]}
          alignItems="center"
          gap="2"
        >
          <Image alt="logo" src="/images/logo.png" w="35.36px" />
        </Flex>
        {(pathname?.includes("fundraising") ||
          pathname?.includes("donation")) && (
            <>
              <Flex
                display={["none", "none", "flex"]}
                alignItems="center"
                gap="2"
              >
                <FundraisingIcon />
                <Text fontSize={["16px", "16px", "24px"]} fontWeight="700">
                  Fundraising
                </Text>
              </Flex>
              <Flex
                display={["flex", "flex", "none"]}
                alignItems="center"
                gap="2"
              >
                <FundraisingIcon height="19" />
                <Text fontSize={["16px", "16px", "24px"]} fontWeight="700">
                  Fundraising
                </Text>
              </Flex>
            </>
          )}
      </Flex>

      <Flex
        display={["flex", "flex", "flex", "none", "none"]}
        alignItems="center"
        gap="3"
      >
        <DashboardMenuBtn />
      </Flex>
    </Flex>
  );
}
