"use client";

import React, { useEffect, useRef, useState } from "react";
import { Box, Flex, HStack, Image, Spinner, Text, VStack } from "@chakra-ui/react";
import { FileText, Paperclip, Send, Smile, X } from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import { useColorMode } from "@/components/ui/color-mode";
import { useToast } from "@/lib/chakraCompat";
import { useMutation, useQueryClient } from "@/lib/queryCompat";
import { assetUrl } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useCommunityPageState } from "@/features/community/components/chat/state";
import AWSHook from "@/hooks/awsHook";
import useCustomTheme from "@/hooks/useTheme";

const IMAGE_FORM = ["jpeg", "jpg", "png", "svg", "webp", "gif", "avif"];
const VIDEO_FORM = ["mp4", "mov", "webm", "m4v", "ogg"];

function getFileExt(raw: string): string {
  const clean = raw.split("?")[0].split("#")[0];
  const parts = clean.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
}

function getFileDisplayName(raw: string): string {
  const clean = raw.split("?")[0].split("#")[0];
  const seg = clean.substring(clean.lastIndexOf("/") + 1) || clean;
  try {
    return decodeURIComponent(seg.replace(/\+/g, " "));
  } catch {
    return seg;
  }
}

function CommunityTextArea() {
  const [text, setText] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emojiWrapperRef = useRef<HTMLDivElement>(null);

  const toast = useToast();
  const queryClient = useQueryClient();
  const { activeCommunity } = useCommunityPageState((state) => state);
  const { fileUploadHandler, loading, uploadedFile, reset, deleteFile } = AWSHook();

  const { bodyTextColor, headerTextColor, mainBackgroundColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const createPost = useMutation({
    mutationFn: (data: any) => httpService.post("/group/create-group-post", data),
    onSuccess: () => {
      queryClient.invalidateQueries([`getMessage-${activeCommunity?.id}`]);
      setText("");
      reset();
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while posting your message.",
        status: "error",
        position: "top-right",
      });
    },
  });

  // Reset draft when switching communities
  useEffect(() => {
    setText("");
    setShowEmoji(false);
    reset();
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCommunity?.id]);

  // Close emoji picker on outside click
  useEffect(() => {
    if (!showEmoji) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        emojiWrapperRef.current &&
        !emojiWrapperRef.current.contains(event.target as Node)
      ) {
        setShowEmoji(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showEmoji]);

  const handleTextChange = (value: string) => {
    setText(value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (fileList && fileList.length > 0) {
      fileUploadHandler(fileList);
    }
    e.target.value = "";
  };

  const canSend =
    Boolean(activeCommunity?.id) &&
    !loading &&
    !createPost.isLoading &&
    (text.trim().length > 0 || uploadedFile.length > 0);

  const submit = () => {
    if (!activeCommunity?.id || createPost.isLoading) return;

    if (loading) {
      toast({
        title: "Uploading",
        description: "Please wait for your attachment to finish uploading.",
        status: "warning",
        position: "top-right",
      });
      return;
    }

    const trimmedText = text.trim();
    if (!trimmedText && uploadedFile.length === 0) return;

    const normalizedFiles = uploadedFile
      .map((item) => (typeof item === "string" ? item : item?.url ?? ""))
      .filter(Boolean);

    setShowEmoji(false);

    if (normalizedFiles.length === 0) {
      createPost.mutate({
        text: trimmedText,
        type: "NO_IMAGE_POST",
        isGroupFeed: true,
        sourceId: activeCommunity.id,
      });
      return;
    }

    const firstFile = normalizedFiles[0];
    const ext = getFileExt(firstFile);
    const type = IMAGE_FORM.includes(ext)
      ? "WITH_IMAGE"
      : VIDEO_FORM.includes(ext)
      ? "WITH_VIDEO_POST"
      : "WITH_FILE";

    createPost.mutate({
      text: trimmedText,
      type,
      isGroupFeed: true,
      sourceId: activeCommunity.id,
      mediaRef: firstFile,
      multipleMediaRef: normalizedFiles,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <Box
      w="full"
      bg={mainBackgroundColor}
      borderTopWidth="1px"
      borderTopColor={borderColor}
      px={{ base: "3", md: "4" }}
      py="3"
      position="relative"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <input
        ref={fileInputRef}
        type="file"
        hidden
        accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
        onChange={handleFileChange}
      />

      {/* EMOJI PICKER POPOVER */}
      {showEmoji && (
        <Box
          ref={emojiWrapperRef}
          position="absolute"
          bottom="calc(100% + 8px)"
          left={{ base: "10px", md: "16px" }}
          zIndex={60}
          boxShadow="0 12px 32px rgba(15, 23, 42, 0.22)"
          rounded="12px"
          overflow="hidden"
        >
          <EmojiPicker
            onEmojiClick={(emojiData) => {
              handleTextChange(text + emojiData.emoji);
              textareaRef.current?.focus();
            }}
            height={360}
            width={320}
          />
        </Box>
      )}

      {/* ATTACHMENT PREVIEW STRIP */}
      {(uploadedFile.length > 0 || loading) && (
        <HStack
          w="full"
          gap="3"
          mb="2.5"
          pt="2.5"
          pr="2.5"
          pb="1.5"
          overflowX="auto"
          alignItems="center"
        >
          {loading && (
            <HStack
              px="3"
              py="2"
              rounded="12px"
              bg={isDark ? "#22252D" : "#F3F4F8"}
              borderWidth="1px"
              borderColor={borderColor}
              gap="2"
              flexShrink={0}
            >
              <Spinner size="xs" color="#5D70F9" />
              <Text fontSize="12.5px" fontWeight="600" color={bodyTextColor}>
                Uploading attachment...
              </Text>
            </HStack>
          )}

          {uploadedFile.map((item, index) => {
            const rawItem = typeof item === "string" ? item : item?.url ?? "";
            const ext = getFileExt(rawItem);
            const previewUrl = assetUrl(rawItem);
            const displayName = getFileDisplayName(rawItem);
            const isPdf = ext === "pdf";

            return (
              <Box
                key={`${rawItem}-${index}`}
                position="relative"
                flexShrink={0}
                rounded="12px"
                borderWidth="1px"
                borderColor={borderColor}
                bg={isDark ? "#22252D" : "#F8F9FC"}
                p="1.5"
              >
                {IMAGE_FORM.includes(ext) ? (
                  <Image
                    src={previewUrl}
                    alt="Attachment preview"
                    w="58px"
                    h="58px"
                    objectFit="cover"
                    rounded="8px"
                    display="block"
                  />
                ) : VIDEO_FORM.includes(ext) ? (
                  <video
                    muted
                    playsInline
                    style={{
                      width: "76px",
                      height: "58px",
                      borderRadius: "8px",
                      objectFit: "cover",
                      backgroundColor: "#000",
                      display: "block",
                    }}
                  >
                    <source src={previewUrl} />
                  </video>
                ) : (
                  <HStack gap="2" pr="4" pl="1" py="1" maxW="200px">
                    <Flex
                      w="36px"
                      h="36px"
                      rounded="8px"
                      flexShrink={0}
                      alignItems="center"
                      justifyContent="center"
                      bg={
                        isPdf
                          ? isDark
                            ? "rgba(239, 68, 68, 0.2)"
                            : "#FEE2E2"
                          : isDark
                          ? "rgba(93, 112, 249, 0.2)"
                          : "#EEF0FF"
                      }
                      color={isPdf ? "#EF4444" : "#5D70F9"}
                    >
                      <FileText size={18} />
                    </Flex>
                    <VStack alignItems="flex-start" gap="0" minW={0}>
                      <Text
                        fontSize="12.5px"
                        fontWeight="600"
                        color={headerTextColor}
                        lineClamp={1}
                      >
                        {displayName}
                      </Text>
                      <Text fontSize="10.5px" fontWeight="600" color={bodyTextColor}>
                        {ext ? ext.toUpperCase() : "FILE"}
                      </Text>
                    </VStack>
                  </HStack>
                )}

                <Flex
                  as="button"
                  position="absolute"
                  top="-8px"
                  right="-8px"
                  zIndex={10}
                  w="22px"
                  h="22px"
                  rounded="full"
                  bg="#EF4444"
                  color="white"
                  borderWidth="2px"
                  borderColor={mainBackgroundColor}
                  alignItems="center"
                  justifyContent="center"
                  cursor="pointer"
                  boxShadow="0 2px 6px rgba(0,0,0,0.22)"
                  _hover={{ bg: "#DC2626", transform: "scale(1.06)" }}
                  transition="all 0.15s ease"
                  onClick={() => deleteFile(index)}
                  title="Remove attachment"
                >
                  <X size={12} />
                </Flex>
              </Box>
            );
          })}
        </HStack>
      )}

      {/* MAIN INPUT BAR */}
      <Flex
        w="full"
        alignItems="flex-end"
        gap="2"
        bg={isDark ? "#22252D" : "#F3F4F8"}
        borderWidth="1px"
        borderColor={isDark ? "rgba(255,255,255,0.08)" : "transparent"}
        _focusWithin={{
          borderColor: "#5D70F9",
          bg: isDark ? "#1A1D24" : "#FFFFFF",
        }}
        rounded="18px"
        px="2.5"
        py="2"
        transition="all 0.15s ease"
      >
        {/* ATTACH BUTTON */}
        <Flex
          as="button"
          w="36px"
          h="36px"
          rounded="full"
          flexShrink={0}
          alignItems="center"
          justifyContent="center"
          color={bodyTextColor}
          cursor={loading ? "not-allowed" : "pointer"}
          _hover={{
            bg: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)",
            color: "#5D70F9",
          }}
          transition="all 0.15s ease"
          onClick={() => !loading && fileInputRef.current?.click()}
          title="Attach image, video, or PDF"
        >
          {loading ? <Spinner size="xs" color="#5D70F9" /> : <Paperclip size={18} />}
        </Flex>

        {/* EMOJI BUTTON */}
        <Flex
          as="button"
          w="36px"
          h="36px"
          rounded="full"
          flexShrink={0}
          alignItems="center"
          justifyContent="center"
          color={showEmoji ? "#5D70F9" : bodyTextColor}
          bg={showEmoji ? (isDark ? "rgba(93,112,249,0.18)" : "#EEF0FF") : "transparent"}
          cursor="pointer"
          _hover={{
            bg: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)",
            color: "#5D70F9",
          }}
          transition="all 0.15s ease"
          onClick={() => setShowEmoji((prev) => !prev)}
          title="Add emoji"
        >
          <Smile size={19} />
        </Flex>

        {/* AUTO-GROWING TEXTAREA */}
        <Box flex="1" minW={0} py="1.5">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share something with the community..."
            style={{
              width: "100%",
              minHeight: "22px",
              maxHeight: "120px",
              backgroundColor: "transparent",
              outline: "none",
              border: "none",
              resize: "none",
              color: headerTextColor,
              fontSize: "14px",
              lineHeight: "1.45",
              fontFamily: "var(--font-raleway), Raleway, sans-serif",
              display: "block",
            }}
          />
        </Box>

        {/* SEND BUTTON */}
        <Flex
          as="button"
          w="38px"
          h="38px"
          rounded="full"
          flexShrink={0}
          alignItems="center"
          justifyContent="center"
          bg={canSend ? "#5D70F9" : isDark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}
          color={canSend ? "#FFFFFF" : isDark ? "#6B7280" : "#94A3B8"}
          cursor={canSend ? "pointer" : "not-allowed"}
          _hover={canSend ? { bg: "#4B5EE8" } : undefined}
          transition="all 0.15s ease"
          onClick={() => canSend && submit()}
          title="Post message"
        >
          {createPost.isLoading ? <Spinner size="xs" color="white" /> : <Send size={16} />}
        </Flex>
      </Flex>
    </Box>
  );
}

export default CommunityTextArea;
