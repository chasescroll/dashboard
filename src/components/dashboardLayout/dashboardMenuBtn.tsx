"use client";

import useCustomTheme from "@/hooks/useTheme";
import { Box,Button,Flex,Menu,Portal,Switch,Text } from "@chakra-ui/react";
import { LogoutCurve,SearchNormal1,Setting } from "iconsax-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Cookies from "js-cookie";
import { useColorMode } from "@/components/ui/color-mode";
import { EXTERNAL_LINKS,ROUTES } from "@/constants/urls";
import { DashboardMenuIcon,LoginTwo } from "@/svg";
import { NewChatIcon } from "@/svg/sidebarIcons";
import { useModal } from "@/store/useRootModalStore";
import { IoClose } from "react-icons/io5";

export default function DashboardMenuBtn() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);

  const { bodyTextColor, primaryColor, mainBackgroundColor } = useCustomTheme();
  const router = useRouter();
  const { colorMode, toggleColorMode } = useColorMode();

  const handleNavigate = (route: string) => {
    router.push(route);
    setOpen(false);
  };

  const handleLogout = () => {
    Cookies.remove("chase_token");
    window.location.href = EXTERNAL_LINKS.LOGOUT;
    setOpen(false);
  };

  useModal({
    size: "xs",
    open: show,
    close: () => setShow(false),
    children: (
      <Flex
        width="100%"
        height="100%"
        justifyContent="center"
        gap={6}
        rounded="lg"
        flexDirection="column"
        bgColor={mainBackgroundColor}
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
        <Text fontWeight="600">Are you sure you want to logout?</Text>
        <Flex
          justifyContent="center"
          flexDirection="column-reverse"
          roundedBottom="lg"
          gap="3"
          width="100%"
        >
          <Button
            borderColor={primaryColor}
            borderWidth="1px"
            width="full"
            maxW="370px"
            fontWeight="600"
            outline="none"
            _hover={{ backgroundColor: "white" }}
            bg="white"
            rounded="full"
            height="45px"
            color={primaryColor}
            onClick={() => setShow(false)}
          >
            Cancel
          </Button>
          <Button
            borderColor="red"
            borderWidth="1px"
            rounded="full"
            _hover={{ backgroundColor: "red" }}
            bg="red"
            width="full"
            maxW="370px"
            fontWeight="600"
            height="45px"
            color="white"
            onClick={handleLogout}
          >
            Log out
          </Button>
        </Flex>
      </Flex>
    ),
  });

  return (
    <Box w="fit-content" h="fit-content">
      <Menu.Root open={open} onOpenChange={(details) => setOpen(details.open)}>
        <Menu.Trigger asChild>
          <Box
            cursor="pointer"
            mt="8px"
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? (
              <Flex w="40px" justifyContent="center">
                <IoClose size="25px" color={bodyTextColor} />
              </Flex>
            ) : (
              <DashboardMenuIcon color={bodyTextColor} />
            )}
          </Box>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner zIndex={6000}>
            <Menu.Content>
              <Menu.Item
                onClick={() => handleNavigate(ROUTES.CHATS)}
                px="2"
                py="1"
                gap="1"
                alignItems="center"
                display="flex"
                value="message"
              >
                <Flex justifyContent="center" w="20px">
                  <NewChatIcon />
                </Flex>
                <Text fontSize="12px">Message</Text>
              </Menu.Item>
              <Menu.Item
                onClick={() => handleNavigate(ROUTES.EXPLORE)}
                px="2"
                py="1"
                gap="1"
                alignItems="center"
                display="flex"
                value="explore"
              >
                <Flex justifyContent="center" w="20px">
                  <SearchNormal1 color={bodyTextColor} size="20px" />
                </Flex>
                <Text fontSize="12px">Explore</Text>
              </Menu.Item>
              <Menu.Item
                px="2"
                py="1"
                gap="1"
                alignItems="center"
                display="flex"
                value="dark"
                closeOnSelect={false}
              >
                <Box>
                  <Switch.Root
                    size="lg"
                    checked={colorMode === "dark"}
                    onCheckedChange={() => toggleColorMode()}
                  >
                    <Switch.HiddenInput />
                    <Switch.Control />
                  </Switch.Root>
                </Box>
                <Text fontSize="12px">Dark Mode</Text>
              </Menu.Item>
              <Menu.Item
                onClick={() => handleNavigate(ROUTES.SETTINGS)}
                px="2"
                py="1"
                gap="1"
                alignItems="center"
                display="flex"
                value="setting"
              >
                <Flex justifyContent="center" w="20px">
                  <Setting color={bodyTextColor} size="20px" />
                </Flex>
                <Text fontSize="12px">Settings</Text>
              </Menu.Item>
              <Menu.Item
                onClick={() => {
                  setShow(true);
                  setOpen(false);
                }}
                px="2"
                py="1"
                gap="1"
                alignItems="center"
                display="flex"
                value="logout"
              >
                <Flex justifyContent="center" w="20px">
                  <LogoutCurve color="red" size="20px" variant="Outline" />
                </Flex>
                <Text fontSize="12px">Log Out</Text>
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Box>
  );
}
