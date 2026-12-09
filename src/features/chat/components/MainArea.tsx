import React from "react";
import { Box, Flex, Text, VStack } from "@chakra-ui/react";
import { MessageSquare } from "lucide-react";
import { useColorMode } from "@/components/ui/color-mode";
import { useChatPageState } from "@/features/chat/components/state";
import ChatSectionHeader from "@/features/chat/components/ChatSectionHeader";
import { ChatMessage } from "@/types/chatMessage";
import ChatBubble from "@/features/chat/components/ChatBubble";
import useCustomTheme from "@/hooks/useTheme";
import BlockBtn from "@/components/shared/blockbtn";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import useChat from "@/features/chat/hooks/chat";

function MainArea() {
  const { activeChat } = useChatPageState((state) => state);
  const { bodyTextColor, primaryColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { ref, chatList, refetch, loadingChatList } = useChat();

  if (activeChat === null) {
    return (
      <Flex
        w="full"
        h="full"
        bg={isDark ? "#14161B" : "#FAFBFD"}
        justifyContent="center"
        alignItems="center"
        flexDir="column"
        px="6"
        textAlign="center"
        gap="3"
      >
        <Flex
          w="64px"
          h="64px"
          rounded="full"
          bg={isDark ? "rgba(93,112,249,0.18)" : "#EEF0FF"}
          color={primaryColor}
          alignItems="center"
          justifyContent="center"
        >
          <MessageSquare size={28} />
        </Flex>
        <Text fontSize="18px" fontWeight="700" color={isDark ? "white" : "#111827"}>
          Your Messages
        </Text>
        <Text fontSize="13.5px" color={bodyTextColor} maxW="320px">
          Select a conversation from the list to view messages or start chatting with your network.
        </Text>
      </Flex>
    );
  }

  return (
    <VStack overflow="hidden" height="100%" width="100%" gap={0}>
      <ChatSectionHeader />

      {/* MESSAGE AREA */}
      <Box
        key={activeChat?.id}
        flex="1"
        width="100%"
        overflowY="auto"
        overflowX="hidden"
        bg={isDark ? "#14161B" : "#F8F9FC"}
      >
        <LoadingAnimation loading={loadingChatList}>
          <Flex
            gap="3.5"
            px={{ base: "3", md: "5" }}
            py="5"
            alignItems="stretch"
            width="100%"
            flexDir="column-reverse"
            minH="100%"
          >
            {chatList.map((item: ChatMessage, index: number) => {
              const isLast = index === chatList.length - 1;
              return (
                <ChatBubble
                  key={item?.id || index.toString()}
                  index={index}
                  refetch={refetch}
                  id={isLast ? "lastMsg" : undefined}
                  ref={isLast ? ref : undefined}
                  message={item}
                />
              );
            })}
          </Flex>
        </LoadingAnimation>
      </Box>

      {/* COMPOSER */}
      <Flex w="full" mt="auto">
        <BlockBtn isChat={true} user_index={activeChat?.otherUser?.userId} />
      </Flex>
    </VStack>
  );
}

export default MainArea;
