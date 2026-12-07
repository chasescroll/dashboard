"use client";

import React from "react";
import { Button, Flex } from "@chakra-ui/react";
import { Compass, UserPlus, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

interface IProps {
  activeTab: number;
  setActiveTab: (num: number) => void;
}

const TABS = [
  { index: 0, title: "Conversations", icon: MessageSquare },
  { index: 1, title: "Find Communities", icon: Compass },
  { index: 2, title: "Requests", icon: UserPlus },
];

function CommunityTab({ activeTab, setActiveTab }: IProps) {
  const { bodyTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const router = useRouter();

  const handleSelect = (idx: number) => {
    setActiveTab(idx);
    if (idx === 0) {
      router.replace("/dashboard/community");
    } else if (idx === 1) {
      router.push("/dashboard/community?tab=find");
    } else if (idx === 2) {
      router.push("/dashboard/community?tab=request");
    }
  };

  return (
    <Flex
      alignItems="center"
      gap="1.5"
      p="1"
      rounded="full"
      bg={isDark ? "#22252D" : "#F3F4F8"}
    >
      {TABS.map(({ index, title, icon: Icon }) => {
        const isActive = activeTab === index;
        return (
          <Button
            key={index}
            onClick={() => handleSelect(index)}
            h="36px"
            px="4"
            rounded="full"
            fontSize="13.5px"
            fontWeight={isActive ? "700" : "600"}
            bg={isActive ? (isDark ? "#181A20" : "#FFFFFF") : "transparent"}
            color={isActive ? primaryColor : bodyTextColor}
            boxShadow={
              isActive
                ? isDark
                  ? "0 2px 8px rgba(0,0,0,0.3)"
                  : "0 1px 4px rgba(15,23,42,0.08)"
                : "none"
            }
            _hover={{
              color: isActive ? primaryColor : isDark ? "white" : "#111827",
            }}
            transition="all 0.15s ease"
            gap="2"
          >
            <Icon size={15} />
            {title}
          </Button>
        );
      })}
    </Flex>
  );
}

export default CommunityTab;
