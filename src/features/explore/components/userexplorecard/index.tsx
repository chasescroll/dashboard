"use client";

import React,{ useState } from "react";
import { Box,Flex,Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import BlockBtn from "@/components/shared/blockbtn";
import UserImage from "@/components/shared/userimage";
import AddOrRemoveUserBtn from "@/components/shared/add_remove_user_btn";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { ROUTES } from "@/constants/urls";

interface UserExploreCardProps {
  mutuals?: number;
  data: any;
  firstName: string;
  lastName: string;
  publicProfile: boolean;
  userId: string;
  setDeleted?: any;
  deleted?: any;
  mutualFriends?: number;
}

export default function UserExploreCard({
  data,
  firstName,
  lastName,
  userId,
  setDeleted,
  deleted,
  mutualFriends = 0,
}: UserExploreCardProps) {
  const [isFriend, setIsFriend] = useState(data?.joinStatus);
  const router = useRouter();
  const { headerTextColor, bodyTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const cardBorder = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";

  const fullName = `${capitalizeFLetter(firstName || "")} ${capitalizeFLetter(lastName || "")}`.trim() || "Chasescroll User";
  const count = Number(mutualFriends) || 0;

  const buttonLabel =
    isFriend === "FRIEND_REQUEST_SENT" || isFriend === "FRIEND_REQUEST_RECIEVED"
      ? "Pending"
      : isFriend === "CONNECTED" || isFriend === "CONNECTFriend"
        ? "Disconnect"
        : "Connect";

  return (
    <Flex
      pos="relative"
      w="full"
      h="full"
      flexDir="column"
      alignItems="center"
      justifyContent="space-between"
      gap="3"
      p="4"
      pt="6"
      rounded="20px"
      bg={cardBg}
      borderWidth="1px"
      borderColor={cardBorder}
      boxShadow={
        isDark
          ? "0 4px 16px rgba(0, 0, 0, 0.22)"
          : "0 2px 12px rgba(15, 23, 42, 0.04)"
      }
      cursor="pointer"
      transition="all 0.2s ease"
      _hover={{
        transform: "translateY(-2px)",
        borderColor: primaryColor,
        boxShadow: isDark
          ? "0 8px 24px rgba(0, 0, 0, 0.35)"
          : "0 8px 24px rgba(15, 23, 42, 0.08)",
      }}
      onClick={() => router.push(ROUTES.PROFILE(userId))}
    >
      {/* Top-Right Block/Dismiss Action */}
      <Box
        pos="absolute"
        top="2.5"
        right="2.5"
        zIndex={2}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <BlockBtn
          data={data}
          setDeleted={setDeleted}
          deleted={deleted}
          user_index={userId}
        />
      </Box>

      {/* Avatar + Name + Mutuals */}
      <Flex flexDir="column" alignItems="center" gap="2.5" w="full">
        <UserImage
          data={data}
          size="72px"
          font="22px"
          border="2px"
          allrounded={true}
          image={data?.data?.imgMain?.value ?? null}
        />

        <Flex flexDir="column" alignItems="center" gap="0.5" w="full" px="1">
          <Text
            fontWeight="700"
            fontSize="15px"
            color={headerTextColor}
            textAlign="center"
            lineClamp={1}
          >
            {fullName}
          </Text>
          <Text
            fontSize="12px"
            fontWeight="500"
            color={bodyTextColor}
            textAlign="center"
            lineClamp={1}
          >
            {count} Mutual Connection{count === 1 ? "" : "s"}
          </Text>
        </Flex>
      </Flex>

      {/* Connect Button */}
      <Box
        w="full"
        pt="1"
        display="flex"
        justifyContent="center"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <AddOrRemoveUserBtn
          name={buttonLabel}
          setJoinStatus={setIsFriend}
          user_index={userId}
        />
      </Box>
    </Flex>
  );
}
