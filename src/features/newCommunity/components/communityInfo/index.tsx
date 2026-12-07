"use client";

import React, { useState } from "react";
import { Box, Button, Flex, Text, VStack } from "@chakra-ui/react";
import { AlertTriangle, Globe, Lock, LogOut, Pencil, Trash2, Users } from "lucide-react";
import CommunityImage from "@/components/shared/community_image";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { useCommunity } from "@/features/newCommunity/components";
import PeopleCard from "@/features/search/components/other_components/people_card";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import MediaTab from "@/features/newCommunity/components/communityInfo/mediaTab";
import { useDetails } from "@/store/useUserDetails";
import ModalLayout from "@/components/shared/modalLayout";

interface IProps {
  setTab?: (val: boolean) => void;
  onCloseDrawer?: () => void;
}

export default function CommunityInfo({ setTab, onCloseDrawer }: IProps) {
  const {
    members,
    loadingMembers,
    refectingMembers,
    refMembers,
    deleteGroup,
    leaveGroup,
    activeCommunity,
  } = useCommunity();

  const [openDelete, setOpenDelete] = useState(false);
  const [openLeave, setOpenLeave] = useState(false);
  const { userId } = useDetails((state) => state);

  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const self = userId === activeCommunity?.creator?.userId;
  const isPublic = Boolean(activeCommunity?.data?.isPublic);
  const communityName = activeCommunity?.data?.name || "this community";

  return (
    <Flex
      flexDir="column"
      alignItems="center"
      w="full"
      gap="5"
      pb="6"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      {/* Community Profile Summary */}
      <VStack gap="2.5" w="full" textAlign="center">
        <Box rounded="full" overflow="hidden" borderWidth="2px" borderColor={borderColor}>
          <CommunityImage
            src={activeCommunity?.data?.imgSrc}
            rounded="full"
            size="88px"
          />
        </Box>

        <VStack gap="1">
          <Text fontWeight="800" fontSize="18px" color={headerTextColor} lineHeight="1.3">
            {activeCommunity?.data?.name}
          </Text>
          {activeCommunity?.data?.description && (
            <Text
              fontSize="13px"
              color={bodyTextColor}
              lineHeight="1.5"
              maxW="280px"
            >
              {activeCommunity.data.description}
            </Text>
          )}
        </VStack>

        <Flex alignItems="center" gap="2" pt="0.5">
          <Flex
            alignItems="center"
            gap="1.5"
            px="2.5"
            py="1"
            rounded="full"
            bg={isDark ? "#22252D" : "#F3F4F8"}
            color={bodyTextColor}
            fontSize="12px"
            fontWeight="600"
          >
            <Users size={13} />
            {activeCommunity?.data?.memberCount ?? 0} Members
          </Flex>

          <Flex
            alignItems="center"
            gap="1"
            px="2.5"
            py="1"
            rounded="full"
            bg={
              isPublic
                ? isDark
                  ? "rgba(93,112,249,0.2)"
                  : "#EEF0FF"
                : isDark
                ? "rgba(239,68,68,0.18)"
                : "#FEF2F2"
            }
            color={isPublic ? primaryColor : "#EF4444"}
            fontSize="12px"
            fontWeight="700"
          >
            {isPublic ? <Globe size={12} /> : <Lock size={12} />}
            {isPublic ? "Public" : "Private"}
          </Flex>
        </Flex>
      </VStack>

      {/* Action Buttons */}
      <Flex w="full" gap="2.5" justifyContent="center">
        {self && (
          <Button
            flex="1"
            h="42px"
            rounded="12px"
            bg={isDark ? "rgba(93,112,249,0.18)" : "#EEF0FF"}
            color={primaryColor}
            _hover={{ bg: primaryColor, color: "white" }}
            fontSize="13.5px"
            fontWeight="700"
            gap="2"
            onClick={() => setTab?.(true)}
          >
            <Pencil size={15} />
            Edit
          </Button>
        )}

        {self ? (
          <Button
            flex="1"
            h="42px"
            rounded="12px"
            bg={isDark ? "rgba(239,68,68,0.16)" : "#FEF2F2"}
            color="#EF4444"
            _hover={{ bg: "#EF4444", color: "white" }}
            fontSize="13.5px"
            fontWeight="700"
            gap="2"
            onClick={() => setOpenDelete(true)}
          >
            <Trash2 size={15} />
            Delete
          </Button>
        ) : (
          <Button
            w="full"
            h="42px"
            rounded="12px"
            bg={isDark ? "rgba(239,68,68,0.16)" : "#FEF2F2"}
            color="#EF4444"
            _hover={{ bg: "#EF4444", color: "white" }}
            fontSize="13.5px"
            fontWeight="700"
            gap="2"
            onClick={() => setOpenLeave(true)}
          >
            <LogOut size={15} />
            Leave Community
          </Button>
        )}
      </Flex>

      {/* Members List */}
      <Flex w="full" flexDir="column" gap="2">
        <Text fontSize="13.5px" fontWeight="700" color={headerTextColor}>
          Members ({activeCommunity?.data?.memberCount ?? members?.length ?? 0})
        </Text>
        <Flex
          w="full"
          rounded="16px"
          maxH="280px"
          overflowY="auto"
          borderWidth="1px"
          borderColor={borderColor}
          bg={isDark ? "#1C1F26" : "#FAFBFD"}
          p="3"
          flexDir="column"
        >
          <LoadingAnimation
            length={members?.length}
            loading={loadingMembers}
            refeching={refectingMembers}
            emptyIcon={<Users size={22} />}
            emptyTitle="No members found"
            emptyDescription="Members of this community will appear here."
          >
            {members?.map((person: any, i: number) => {
              const isLast = members.length === i + 1;
              return (
                <Box
                  key={person?.userId ?? i.toString()}
                  width="full"
                  ref={isLast ? refMembers : undefined}
                >
                  <PeopleCard
                    community={true}
                    role={person?.role}
                    search={true}
                    person={person?.user}
                  />
                </Box>
              );
            })}
          </LoadingAnimation>
        </Flex>
      </Flex>

      {/* Shared Media */}
      <Box w="full">
        <MediaTab />
      </Box>

      {/* Delete Community Warning Modal */}
      <ModalLayout
        open={openDelete}
        close={setOpenDelete}
        title="Delete Community"
        size="sm"
      >
        <VStack
          w="full"
          px="5"
          pb="6"
          pt="2"
          gap="4"
          alignItems="center"
          textAlign="center"
          fontFamily="var(--font-raleway), Raleway, sans-serif"
        >
          <Flex
            w="52px"
            h="52px"
            rounded="full"
            bg={isDark ? "rgba(239, 68, 68, 0.16)" : "#FEF2F2"}
            color="#EF4444"
            alignItems="center"
            justifyContent="center"
          >
            <AlertTriangle size={24} />
          </Flex>

          <VStack gap="1.5">
            <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
              Delete &ldquo;{communityName}&rdquo;?
            </Text>
            <Text fontSize="13.5px" color={bodyTextColor} lineHeight="1.5">
              Are you sure you want to permanently delete this community? All messages and member access will be removed. This action cannot be undone.
            </Text>
          </VStack>

          <Flex w="full" gap="3" pt="2">
            <Button
              flex="1"
              h="42px"
              rounded="10px"
              variant="outline"
              borderColor={borderColor}
              color={headerTextColor}
              fontSize="14px"
              fontWeight="600"
              onClick={() => setOpenDelete(false)}
              disabled={deleteGroup?.isLoading}
            >
              Cancel
            </Button>
            <Button
              flex="1"
              h="42px"
              rounded="10px"
              bg="#EF4444"
              color="white"
              _hover={{ bg: "#DC2626" }}
              fontSize="14px"
              fontWeight="600"
              loading={deleteGroup?.isLoading}
              disabled={deleteGroup?.isLoading}
              onClick={() =>
                deleteGroup.mutate(undefined, {
                  onSuccess: () => {
                    setOpenDelete(false);
                    onCloseDrawer?.();
                  },
                })
              }
            >
              Delete
            </Button>
          </Flex>
        </VStack>
      </ModalLayout>

      {/* Leave Community Warning Modal */}
      <ModalLayout
        open={openLeave}
        close={setOpenLeave}
        title="Leave Community"
        size="sm"
      >
        <VStack
          w="full"
          px="5"
          pb="6"
          pt="2"
          gap="4"
          alignItems="center"
          textAlign="center"
          fontFamily="var(--font-raleway), Raleway, sans-serif"
        >
          <Flex
            w="52px"
            h="52px"
            rounded="full"
            bg={isDark ? "rgba(239, 68, 68, 0.16)" : "#FEF2F2"}
            color="#EF4444"
            alignItems="center"
            justifyContent="center"
          >
            <AlertTriangle size={24} />
          </Flex>

          <VStack gap="1.5">
            <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
              Leave &ldquo;{communityName}&rdquo;?
            </Text>
            <Text fontSize="13.5px" color={bodyTextColor} lineHeight="1.5">
              Are you sure you want to leave this community? You will no longer receive updates or messages from it.
            </Text>
          </VStack>

          <Flex w="full" gap="3" pt="2">
            <Button
              flex="1"
              h="42px"
              rounded="10px"
              variant="outline"
              borderColor={borderColor}
              color={headerTextColor}
              fontSize="14px"
              fontWeight="600"
              onClick={() => setOpenLeave(false)}
              disabled={leaveGroup?.isLoading}
            >
              Cancel
            </Button>
            <Button
              flex="1"
              h="42px"
              rounded="10px"
              bg="#EF4444"
              color="white"
              _hover={{ bg: "#DC2626" }}
              fontSize="14px"
              fontWeight="600"
              loading={leaveGroup?.isLoading}
              disabled={leaveGroup?.isLoading}
              onClick={() =>
                leaveGroup.mutate(undefined, {
                  onSuccess: () => {
                    setOpenLeave(false);
                    onCloseDrawer?.();
                  },
                })
              }
            >
              Leave
            </Button>
          </Flex>
        </VStack>
      </ModalLayout>
    </Flex>
  );
}
