"use client";

import useCustomTheme from "@/hooks/useTheme";
import { Button,Flex,Text } from "@chakra-ui/react";
import { usePathname,useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { useColorMode } from "@/components/ui/color-mode";
import UserImage from "@/components/shared/userimage";
import { HomeIcon,Login,UsersIcon } from "@/svg";
import { SidebarWalletIcon,KisokIcon,NotificationIcon } from "@/svg/sidebarIcons";
import { EXTERNAL_LINKS,ROUTES } from "@/constants/urls";
import useGetUser from "@/hooks/useGetUser";
import ModalLayout from "@/components/shared/modalLayout";

export default function BottomBar({ count }: { count: string }) {
  const pathname = usePathname();
  const { mainBackgroundColor, borderColor, bodyTextColor, primaryColor } =
    useCustomTheme();
  const { user, show } = useGetUser();
  const router = useRouter();
  const { colorMode } = useColorMode();

  const isEventHubActive = Boolean(
    pathname?.includes("product") ||
      pathname?.includes("donation") ||
      pathname?.includes("event")
  );

  const login = () => {
    window.location.href = EXTERNAL_LINKS.LOGOUT;
  };

  return (
    <Flex
      zIndex={20}
      px="3"
      bg={mainBackgroundColor}
      position="fixed"
      bottom="0px"
      alignItems="center"
      justifyContent="space-between"
      width="100%"
      height="70px"
      borderTopWidth="1px"
      borderTopColor={borderColor}
      display={["flex", "flex", "flex", "none", "none"]}
    >
      <Flex
        width="full"
        maxW="50px"
        onClick={() => router.push(ROUTES.DASHBOARD)}
        cursor="pointer"
        flexDir="column"
        color={pathname === ROUTES.DASHBOARD ? primaryColor : bodyTextColor}
        justifyContent="center"
        alignItems="center"
      >
        <Flex justifyContent="center" alignItems="center" h="34px">
          <HomeIcon />
        </Flex>
        <Text fontSize="10px" fontWeight="medium">
          Home
        </Text>
      </Flex>

      <Flex
        width="full"
        maxW="50px"
        bg={mainBackgroundColor}
        onClick={() => router.push(ROUTES.WALLET)}
        flexDir="column"
        cursor="pointer"
        color={pathname?.includes("payment/details") ? primaryColor : bodyTextColor}
        justifyContent="center"
        alignItems="center"
      >
        <Flex justifyContent="center" alignItems="center" h="34px">
          <SidebarWalletIcon size="20px" color={pathname === ROUTES.WALLET} />
        </Flex>
        <Text fontSize="10px" fontWeight="medium">
          Wallet
        </Text>
      </Flex>

      <Flex
        width="full"
        maxW="50px"
        onClick={() => {
          const token = Cookies.get("chase_token");
          window.location.href = EXTERNAL_LINKS.EVENT_PAGE_LIST({
            theme: colorMode,
            token,
          });
        }}
        cursor="pointer"
        flexDir="column"
        color={isEventHubActive ? primaryColor : bodyTextColor}
        justifyContent="center"
        alignItems="center"
      >
        <Flex justifyContent="center" alignItems="center" h="34px">
          <KisokIcon size="20px" color={isEventHubActive} />
        </Flex>
        <Text fontSize="10px" fontWeight={isEventHubActive ? "bold" : "medium"}>
          Event Hub
        </Text>
      </Flex>

      <Flex
        width="full"
        maxW="50px"
        onClick={() => router.push(ROUTES.NOTIFICATION)}
        cursor="pointer"
        flexDir="column"
        alignItems="center"
        color={pathname?.includes("notification") ? primaryColor : bodyTextColor}
        justifyContent="center"
      >
        <Flex justifyContent="center" alignItems="center" h="34px" pos="relative">
          <NotificationIcon
            color={Boolean(pathname?.includes("notification"))}
            size="20px"
          />
          {count && (
            <Flex
              w="5"
              h="5"
              pos="absolute"
              rounded="full"
              bg={primaryColor}
              top="-1"
              right="-10px"
              zIndex={20}
              color="white"
              justifyContent="center"
              alignItems="center"
              pb="2px"
              fontWeight="semibold"
              fontSize="12px"
            >
              {count}
            </Flex>
          )}
        </Flex>
        <Text fontSize="10px" fontWeight="medium">
          Notification
        </Text>
      </Flex>

      <Flex
        width="full"
        maxW="50px"
        onClick={() => router.push(ROUTES.COMMUNITY)}
        cursor="pointer"
        flexDir="column"
        alignItems="center"
        color={pathname?.includes("community") ? primaryColor : bodyTextColor}
        justifyContent="center"
      >
        <Flex justifyContent="center" alignItems="center" h="34px">
          <UsersIcon />
        </Flex>
        <Text fontSize="10px" fontWeight="medium">
          Community
        </Text>
      </Flex>

      <Flex
        width="full"
        maxW="50px"
        onClick={() => router.push(ROUTES.PROFILE(user?.userId ?? ""))}
        flexDir="column"
        alignItems="center"
        cursor="pointer"
      >
        <Flex justifyContent="center" alignItems="center" h="34px">
          <UserImage
            size="30px"
            border="1px"
            font="16px"
            data={user}
            image={user?.data?.imgMain?.value}
          />
        </Flex>
        <Text
          fontSize="10px"
          color={pathname?.includes("profile") ? primaryColor : bodyTextColor}
          fontWeight="medium"
        >
          Profile
        </Text>
      </Flex>

      <ModalLayout size="sm" open={show} close={() => undefined} onOverLay={true}>
        <Flex
          width="100%"
          justifyContent="center"
          rounded="lg"
          flexDirection="column"
          bg={mainBackgroundColor}
          p="6"
          alignItems="center"
        >
          <Flex
            width="60px"
            height="60px"
            borderRadius="full"
            justifyContent="center"
            bg="#df26263b"
            alignItems="center"
          >
            <Login />
          </Flex>
          <Text fontSize="24px" mt="4" fontWeight="600">
            Session Expired
          </Text>
          <Text fontSize="sm" textAlign="center">
            Your session has expired. Please log in again to continue.
          </Text>
          <Flex justifyContent="center" mt={4} gap="3" width="100%">
            <Button
              borderColor={primaryColor}
              borderWidth="1px"
              rounded="full"
              bg={primaryColor}
              width="60%"
              fontWeight="600"
              height="45px"
              color="white"
              onClick={login}
            >
              Login
            </Button>
          </Flex>
        </Flex>
      </ModalLayout>
    </Flex>
  );
}
