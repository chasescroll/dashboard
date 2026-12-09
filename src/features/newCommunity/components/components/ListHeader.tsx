"use client";

import React from "react";
import { Button, Flex, Portal, Text } from "@chakra-ui/react";
import {
  Popover,
  PopoverArrow,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  useDisclosure,
} from "@/lib/chakraCompat";
import { useRouter } from "next/navigation";
import { Menu, Plus } from "lucide-react";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

interface IProps {
  tab: number;
  setTab?: (tab: number) => void;
  setShow?: (show: boolean) => void;
  count?: number;
}

export default function ListHeader({ tab, setTab, setShow, count }: IProps) {
  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const { onOpen, onClose, isOpen } = useDisclosure();
  const router = useRouter();

  const clickHandler = (index: number) => {
    setTab?.(index);
    if (index === 0) {
      setShow?.(false);
      router.replace("/dashboard/community");
    } else {
      setShow?.(true);
      router.push(
        index === 1
          ? "/dashboard/community?tab=find"
          : "/dashboard/community?tab=request"
      );
    }
    onClose();
  };

  return (
    <Flex w="full" alignItems="center" justifyContent="space-between" gap="2">
      <Flex alignItems="center" gap="2.5">
        {/* Mobile Tab Switcher Menu */}
        <Popover isOpen={isOpen} onOpen={onOpen} onClose={onClose}>
          <PopoverTrigger>
            <Flex
              as="button"
              display={{ base: "flex", md: "none" }}
              w="34px"
              h="34px"
              rounded="10px"
              alignItems="center"
              justifyContent="center"
              bg={isDark ? "#22252D" : "#F3F4F8"}
              color={headerTextColor}
              cursor="pointer"
              title="Menu"
            >
              <Menu size={18} />
            </Flex>
          </PopoverTrigger>
          <Portal>
            <PopoverContent
              ml="4"
              w="210px"
              bg={isDark ? "#1C1F26" : "#FFFFFF"}
              borderColor={borderColor}
              rounded="14px"
              boxShadow="0 10px 30px rgba(15, 23, 42, 0.16)"
            >
              <PopoverArrow />
              <PopoverBody p="2" display="flex" flexDir="column" gap="1.5">
                {[
                  { label: "My Communities", idx: 0 },
                  { label: "Find Communities", idx: 1 },
                  { label: "Requests", idx: 2 },
                ].map((item) => {
                  const active = tab === item.idx;
                  return (
                    <Button
                      key={item.idx}
                      size="sm"
                      justifyContent="flex-start"
                      rounded="10px"
                      h="38px"
                      px="3"
                      fontWeight={active ? "700" : "500"}
                      bg={
                        active
                          ? isDark
                            ? "rgba(93,112,249,0.2)"
                            : "#EEF0FF"
                          : "transparent"
                      }
                      color={active ? primaryColor : bodyTextColor}
                      _hover={{
                        bg: isDark ? "whiteAlpha.100" : "#F3F4F8",
                      }}
                      onClick={() => clickHandler(item.idx)}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </PopoverBody>
            </PopoverContent>
          </Portal>
        </Popover>

        <Text
          fontSize="20px"
          fontWeight="800"
          color={headerTextColor}
          letterSpacing="-0.02em"
        >
          Communities
        </Text>

        {typeof count === "number" && count > 0 && (
          <Flex
            px="2"
            h="22px"
            minW="22px"
            rounded="full"
            bg={isDark ? "rgba(93,112,249,0.2)" : "#EEF0FF"}
            color={primaryColor}
            fontSize="11px"
            fontWeight="700"
            alignItems="center"
            justifyContent="center"
          >
            {count}
          </Flex>
        )}
      </Flex>

      {/* Create Community Button */}
      <Flex
        as="button"
        w="36px"
        h="36px"
        rounded="full"
        bg={isDark ? "rgba(93,112,249,0.2)" : "#EEF0FF"}
        color={primaryColor}
        alignItems="center"
        justifyContent="center"
        cursor="pointer"
        transition="all 0.15s ease"
        _hover={{
          bg: primaryColor,
          color: "white",
        }}
        onClick={() => router.push("/dashboard/community/create")}
        title="Create Community"
      >
        <Plus size={18} />
      </Flex>
    </Flex>
  );
}
