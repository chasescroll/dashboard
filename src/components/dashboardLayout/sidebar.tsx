"use client";

import { type ReactNode,useState } from "react";
import { Box,Button,Flex,Image,Spinner,Text } from "@chakra-ui/react";
import { usePathname,useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { useColorMode } from "@/components/ui/color-mode";
import { CustomSwitch } from "@/components/custom";
import useCustomTheme from "@/hooks/useTheme";
import useGetUser from "@/hooks/useGetUser";
import UserImage from "@/components/shared/userimage";
import ModalLayout from "@/components/shared/modalLayout";
import useModalStore from "@/store/useModalSwitch";
import NotificationBar from "@/features/notifications/components";
import {
KisokIcon,
NotificationIcon,
SidebarEventIcon,
SidebarHomeIcon,
SidebarLogoutIcon,
SidebarMessageIcon,
SidebarSearchIcon,
SidebarWalletIcon,
} from "@/svg/sidebarIcons";
import { EXTERNAL_LINKS,ROUTES } from "@/constants/urls";
import { Login,LoginTwo } from "@/svg";

interface NavRoute {
  icon: ReactNode;
  text: string;
  route: string;
}

export default function SideBar({ count }: { count: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loadingUserInfo, show } = useGetUser();
  const [open, setOpen] = useState(false);
  const [activeBar, setActiveBar] = useState("");
  const { borderColor, mainBackgroundColor, secondaryBackgroundColor, primaryColor } =
    useCustomTheme();
  const { colorMode, toggleColorMode } = useColorMode();
  const { notifyModal, setNotifyModal } = useModalStore((state) => state);

  const logout = () => {
    window.location.href = EXTERNAL_LINKS.LOGOUT;
  };

  const isEventHubActive = Boolean(
    pathname?.includes("product") ||
      pathname?.includes("donation") ||
      pathname?.includes("event")
  );

  const routes: NavRoute[] = [
    {
      route: ROUTES.DASHBOARD,
      icon: <SidebarHomeIcon color={pathname === ROUTES.DASHBOARD} />,
      text: "Home",
    },
    {
      route: ROUTES.EXPLORE,
      icon: <SidebarSearchIcon color={Boolean(pathname?.includes("explore"))} />,
      text: "Explore",
    },
    {
      route: "/dashboard/event",
      icon: <KisokIcon color={isEventHubActive} />,
      text: "Event Hub",
    },
    {
      route: ROUTES.CHATS,
      icon: <SidebarMessageIcon color={pathname === ROUTES.CHATS} />,
      text: "Chats",
    },
    {
      route: ROUTES.COMMUNITY,
      icon: <SidebarEventIcon color={pathname === ROUTES.COMMUNITY} />,
      text: "Community",
    },
    {
      route: ROUTES.NOTIFICATION,
      icon: <NotificationIcon color={pathname === ROUTES.NOTIFICATION} />,
      text: "Notification",
    },
    {
      route: ROUTES.WALLET,
      icon: <SidebarWalletIcon color={pathname === ROUTES.WALLET} />,
      text: "Wallet",
    },
  ];

  const clickHandler = (route: string) => {
    if (route === "/dashboard/event") {
      const token = Cookies.get("chase_token");
      window.location.href = EXTERNAL_LINKS.EVENT_PAGE_LIST({
        theme: colorMode,
        token,
      });
      return;
    }
    router.push(route);
  };

  const renderTooltip = (content: string) => {
    if (activeBar !== content) return null;
    return (
      <Flex
        pos="absolute"
        justifyContent="center"
        alignItems="center"
        py="1"
        fontSize="12px"
        fontWeight="medium"
        rounded="6px"
        bottom="-13px"
        w="fit-content"
        px="2"
        bg={secondaryBackgroundColor}
      >
        {content}
      </Flex>
    );
  };

  return (
    <Flex
      w="fit-content"
      h="100vh"
      bg={mainBackgroundColor}
      display={["none", "none", "none", "flex", "flex"]}
    >
      <Flex
        w="110px"
        h="100vh"
        gap="4"
        overflowY="auto"
        flexDir="column"
        py="4"
        alignItems="center"
        justifyContent="space-between"
        borderRightColor={borderColor}
        borderRightWidth="1px"
      >
        <Box as="button" onClick={() => router.push(ROUTES.HOME)}>
          <Image alt="logo" src="/images/logo.png" w="50px" />
        </Box>

        <Flex flexDir="column" alignItems="center" gap="3">
          {routes.map((item) => (
            <Flex
              key={item.text}
              onMouseOver={() => setActiveBar(item.text)}
              onMouseOut={() => setActiveBar("")}
              pos="relative"
              cursor="pointer"
              onClick={() => clickHandler(item.route)}
              w="75px"
              h="56px"
              justifyContent="center"
              alignItems="center"
            >
              <Box>{item.icon}</Box>
              {renderTooltip(item.text)}
              {item.text === "Notification" && count && (
                <Flex
                  w="5"
                  h="5"
                  rounded="full"
                  bg={primaryColor}
                  color="white"
                  justifyContent="center"
                  position="absolute"
                  top="1"
                  right="2"
                  alignItems="center"
                  fontWeight="semibold"
                  fontSize="12px"
                >
                  {count}
                </Flex>
              )}
            </Flex>
          ))}
        </Flex>

        <Flex flexDir="column" alignItems="center">
          <Flex
            position="relative"
            onMouseOver={() => setActiveBar("darkmode")}
            onMouseOut={() => setActiveBar("")}
            w="75px"
            h="56px"
            justifyContent="center"
            alignItems="center"
          >
            <CustomSwitch
              checked={colorMode === "dark"}
              onChange={() => toggleColorMode()}
            />
            {renderTooltip("darkmode")}
          </Flex>

          <Flex
            cursor="pointer"
            onClick={() => router.push(ROUTES.PROFILE(user?.userId ?? ""))}
            position="relative"
            onMouseOver={() => setActiveBar("profile")}
            onMouseOut={() => setActiveBar("")}
            w="75px"
            h="72px"
            justifyContent="center"
            alignItems="center"
          >
            <Flex w="full" h="60px" justifyContent="center" pt="3">
              {loadingUserInfo ? (
                <Spinner color={primaryColor} />
              ) : (
                <UserImage
                  size="36px"
                  border="1px"
                  font="16px"
                  data={user}
                  image={user?.data?.imgMain?.value}
                />
              )}
            </Flex>
            {renderTooltip("profile")}
          </Flex>

          <Flex
            cursor="pointer"
            onClick={() => setOpen(true)}
            position="relative"
            onMouseOver={() => setActiveBar("logout")}
            onMouseOut={() => setActiveBar("")}
            w="75px"
            h="56px"
            justifyContent="center"
            alignItems="center"
          >
            <Box>
              <SidebarLogoutIcon />
            </Box>
            {renderTooltip("logout")}
          </Flex>
        </Flex>
      </Flex>

      <ModalLayout size="sm" open={open} close={setOpen}>
        <Flex
          width="100%"
          justifyContent="center"
          gap={6}
          rounded="lg"
          flexDirection="column"
          bg={mainBackgroundColor}
          p="6"
          alignItems="center"
        >
          <Flex
            borderRadius="full"
            justifyContent="center"
            bg="#df26263b"
            alignItems="center"
          >
            <LoginTwo />
          </Flex>
          <Text fontSize="18px" fontWeight="600">
            Are you sure you want to logout?
          </Text>
          <Flex
            justifyContent="center"
            flexDirection="column-reverse"
            gap="3"
            width="100%"
          >
            <Button
              borderColor={primaryColor}
              borderWidth="1px"
              width="full"
              fontWeight="600"
              bg="white"
              rounded="full"
              height="45px"
              color={primaryColor}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              borderColor="red"
              borderWidth="1px"
              rounded="full"
              bg="red.500"
              width="full"
              fontWeight="600"
              height="45px"
              color="white"
              onClick={logout}
            >
              Log out
            </Button>
          </Flex>
        </Flex>
      </ModalLayout>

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
              onClick={logout}
            >
              Login
            </Button>
          </Flex>
        </Flex>
      </ModalLayout>

      <ModalLayout
        open={notifyModal}
        size="xl"
        title="Notification"
        close={setNotifyModal}
        closeIcon={true}
      >
        <NotificationBar />
      </ModalLayout>
    </Flex>
  );
}
