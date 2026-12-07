import React from "react";
import { Box, Button, Flex, HStack, Image, Link, Text, VStack } from "@chakra-ui/react";
import { Menu, MenuButton, MenuItem, MenuList, useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { FiAlertTriangle } from "react-icons/fi";
import { ArrowLeft2 } from "iconsax-react";
import moment from "moment";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@/lib/queryCompat";
import { assetUrl, URLS } from "@/constants/urls";
import { bus } from "@/lib/bus";
import httpService from "@/lib/httpService";
import { useChatPageState } from "@/features/chat/components/state";
import ReportUserModal from "@/features/modals/components/chat/ReportUser";
import ReportGroupChatModal from "@/features/modals/components/chat/ReportGroupChat";
import UserImage from "@/components/shared/userimage";
import useCustomTheme from "@/hooks/useTheme";
import ModalLayout from "@/components/shared/modalLayout";

function ChatSectionHeader() {
  const { activeChat, setAll } = useChatPageState((state) => state);
  const [showModal, setShowModal] = React.useState(false);
  const [showReportGroup, setShowReportGroup] = React.useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  const queryClient = useQueryClient();
  const router = useRouter();
  const toast = useToast();

  const {
    bodyTextColor,
    headerTextColor,
    mainBackgroundColor,
    borderColor,
  } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const isGroup = activeChat?.type === "GROUP";
  const chatName = isGroup
    ? activeChat?.name || "this group"
    : `${activeChat?.otherUser?.firstName || ""} ${activeChat?.otherUser?.lastName || ""}`.trim() ||
      "this user";

  const leaveGroup = useMutation({
    mutationFn: () =>
      httpService.delete(`${URLS.LEAVE_CHAT}`, {
        params: {
          chatID: activeChat?.id,
        },
      }),
    onSuccess: () => {
      toast({
        title: isGroup ? "Left group chat" : "Chat deleted",
        description: isGroup
          ? "You have left the group chat."
          : "The conversation has been deleted.",
        status: "success",
        position: "top-right",
        duration: 4000,
      });
      setShowDeleteConfirm(false);
      setAll({ activeChat: null, pageNumber: 0, hasNext: false, messages: [] });
      bus.emit("REFRESH", "getSingleDataMessages");
      queryClient.invalidateQueries(["getChats"]);
      queryClient.invalidateQueries(["getSingleDataMessages"]);
      router.replace("/dashboard/chats");
    },
    onError: () => {
      toast({
        title: "Error",
        description: isGroup
          ? "Could not leave the group chat. Please try again."
          : "Could not delete the chat. Please try again.",
        status: "error",
        position: "top-right",
        duration: 4000,
      });
    },
  });

  return (
    <HStack
      width="100%"
      height="72px"
      bg={mainBackgroundColor}
      borderBottomWidth="1px"
      borderBottomColor={borderColor}
      paddingX={["12px", "20px"]}
      justifyContent="space-between"
      flexShrink={0}
    >
      {/* REPORT MODALS */}
      <ReportUserModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        typeID={activeChat?.id as string}
        REPORT_TYPE="REPORT_USER"
      />

      <ReportGroupChatModal
        isOpen={showReportGroup}
        onClose={() => setShowReportGroup(false)}
        typeID={activeChat?.id as string}
        REPORT_TYPE="REPORT_COMMUNITY"
      />

      {/* DELETE / LEAVE CHAT CONFIRMATION MODAL */}
      <ModalLayout
        open={showDeleteConfirm}
        close={setShowDeleteConfirm}
        title={isGroup ? "Leave Group Chat" : "Delete Chat"}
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
            <FiAlertTriangle size={24} />
          </Flex>

          <VStack gap="1.5">
            <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
              {isGroup ? "Leave this group chat?" : "Delete this conversation?"}
            </Text>
            <Text fontSize="13.5px" color={bodyTextColor} lineHeight="1.5">
              {isGroup
                ? `Are you sure you want to leave "${chatName}"? You will no longer receive messages from this group.`
                : `Are you sure you want to delete your chat with ${chatName}? This action cannot be undone.`}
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
              fontFamily="var(--font-raleway), Raleway, sans-serif"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={leaveGroup.isLoading}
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
              fontFamily="var(--font-raleway), Raleway, sans-serif"
              loading={leaveGroup.isLoading}
              onClick={() => leaveGroup.mutate()}
            >
              {isGroup ? "Leave Group" : "Delete Chat"}
            </Button>
          </Flex>
        </VStack>
      </ModalLayout>

      <HStack gap="3">
        <Box
          display={["flex", "flex", "none"]}
          alignItems="center"
          pr="1"
          cursor="pointer"
          onClick={() => {
            setAll({ activeChat: null });
            router.replace("/dashboard/chats");
          }}
        >
          <ArrowLeft2 color="grey" size="20px" variant="Outline" />
        </Box>

        {activeChat?.type === "ONE_TO_ONE" && (
          <Link href={`/dashboard/profile/${activeChat?.otherUser?.userId}`}>
            <Box width="fit-content">
              <UserImage
                size="40px"
                border="1.5px"
                font="15px"
                allrounded={true}
                data={activeChat?.otherUser}
                image={activeChat?.otherUser?.data?.imgMain?.value}
              />
            </Box>
          </Link>
        )}

        {activeChat?.type === "GROUP" && (
          <Box
            width="42px"
            height="42px"
            rounded="full"
            borderWidth="1.5px"
            borderColor="brand.chasescrollBlue"
            overflow="hidden"
          >
            {!activeChat?.image ? (
              <VStack width="100%" height="100%" justifyContent="center" alignItems="center">
                <Text fontSize="14px" fontWeight="700" color={headerTextColor}>
                  {activeChat?.name?.slice(0, 2).toUpperCase()}
                </Text>
              </VStack>
            ) : (
              <Image
                src={assetUrl(activeChat.image)}
                alt={activeChat?.name || "Group"}
                width="100%"
                height="100%"
                objectFit="cover"
              />
            )}
          </Box>
        )}

        <VStack alignItems="flex-start" gap={0}>
          {activeChat?.type === "ONE_TO_ONE" && (
            <Link href={`/dashboard/profile/${activeChat?.otherUser?.userId}`}>
              <Text
                fontSize="15.5px"
                fontWeight="700"
                color={isDark ? headerTextColor : "#111827"}
                lineHeight="1.25"
              >
                {activeChat?.otherUser?.firstName} {activeChat?.otherUser?.lastName}
              </Text>
            </Link>
          )}
          {activeChat?.type === "GROUP" && (
            <Text fontSize="15.5px" fontWeight="700" color={headerTextColor} lineHeight="1.25">
              {activeChat?.name}
            </Text>
          )}
          <Text fontSize="11.5px" color={bodyTextColor}>
            Active {moment(activeChat?.lastModifiedDate).fromNow()}
          </Text>
        </VStack>
      </HStack>

      <HStack>
        <Menu>
          <MenuButton>
            <IoMdInformationCircleOutline color="grey" fontSize="25px" />
          </MenuButton>
          <MenuList padding="0px">
            {activeChat?.type === "GROUP" && (
              <Link href={`/dashboard/community/info/${activeChat?.id}`}>
                <MenuItem height="46px">Group information</MenuItem>
              </Link>
            )}
            {activeChat?.type === "ONE_TO_ONE" && (
              <MenuItem height="46px" color="#EF4444" onClick={() => setShowModal(true)}>
                Report user
              </MenuItem>
            )}
            {activeChat?.type === "GROUP" && (
              <MenuItem height="46px" color="#EF4444" onClick={() => setShowReportGroup(true)}>
                Report Group
              </MenuItem>
            )}
            {activeChat?.type === "ONE_TO_ONE" && (
              <MenuItem
                height="46px"
                color="#EF4444"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Chat
              </MenuItem>
            )}
            {activeChat?.type === "GROUP" && (
              <MenuItem
                height="46px"
                color="#EF4444"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Leave Group Chat
              </MenuItem>
            )}
          </MenuList>
        </Menu>
      </HStack>
    </HStack>
  );
}

export default ChatSectionHeader;
