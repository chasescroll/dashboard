/* eslint-disable react/display-name */
"use client";

import React, { useEffect, useState } from "react";
import { Box, Flex, HStack, Image, Spinner, Text, VStack } from "@chakra-ui/react";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerOverlay } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import {
  Download,
  ExternalLink,
  FileText,
  Heart,
  Maximize2,
  MessageCircle,
  Send,
  Smile,
  Trash2,
  X,
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@/lib/queryCompat";
import { IMediaContent } from "@/types/mediaPost";
import { assetUrl, URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useCommunityPageState } from "@/features/community/components/chat/state";
import { handleLinks } from "@/components/shared/general/LinkExtractor";
import { formatTimeAgo } from "@/utils/helpers";
import useCustomTheme from "@/hooks/useTheme";
import { textLimit } from "@/utils/textlimit";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import CommentCard from "@/features/newCommunity/components/chat/CommentCard";
import { useCommunity } from "@/features/newCommunity/components";
import ModalLayout from "@/components/shared/modalLayout";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import CustomButton from "@/components/custom/customButton";
import UserImage from "@/components/shared/userimage";
import { useDetails } from "@/store/useUserDetails";

interface IProps {
  message: IMediaContent;
  id: string | undefined;
  index?: number;
  refetch?: any;
}

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "avif"]);
const VIDEO_EXTENSIONS = new Set(["mp4", "mov", "webm", "m4v", "ogg", "avi", "mkv"]);

function getFileExtension(rawUrl?: string | null): string {
  if (!rawUrl) return "";
  const clean = rawUrl.split("?")[0].split("#")[0];
  const parts = clean.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
}

function getFileName(rawUrl?: string | null): string {
  if (!rawUrl) return "Document";
  const clean = rawUrl.split("?")[0].split("#")[0];
  const segment = clean.substring(clean.lastIndexOf("/") + 1) || clean;
  try {
    return decodeURIComponent(segment.replace(/\+/g, " "));
  } catch {
    return segment.replace(/%20|\+/g, " ");
  }
}

function resolveMediaKind(
  postType?: string | null,
  rawUrl?: string | null
): "PICTURE" | "VIDEO" | "DOCUMENT" | null {
  if (!rawUrl) return null;
  const ext = getFileExtension(rawUrl);
  if (postType === "WITH_IMAGE" || IMAGE_EXTENSIONS.has(ext)) return "PICTURE";
  if (postType === "WITH_VIDEO_POST" || VIDEO_EXTENSIONS.has(ext)) return "VIDEO";
  if (postType === "WITH_FILE") return "DOCUMENT";
  return "DOCUMENT";
}

const MessageCard = React.forwardRef<HTMLDivElement, IProps>(
  ({ message, id = undefined, index }, ref) => {
    const [post, setPost] = useState<IMediaContent>(message);
    const [showActions, setShowActions] = useState(false);
    const [showMore, setShowMore] = useState(false);
    const [openDrawer, setOpenDrawer] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);

    useEffect(() => {
      setPost(message);
    }, [message]);

    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeCommunity, removeMessage, comments } = useCommunityPageState(
      (state) => state
    );
    const {
      getComments,
      setComment,
      comment,
      commentlastChildRef,
      showEmoji,
      setShowEmoi,
      createComment,
      handleCreateComment,
      setpostID,
    } = useCommunity();

    const {
      bodyTextColor,
      headerTextColor,
      mainBackgroundColor,
      secondaryBackgroundColor,
      borderColor,
    } = useCustomTheme();
    const { colorMode } = useColorMode();
    const isDark = colorMode === "dark";

    const { userId: myId } = useDetails((state) => state);
    const self = post?.user?.userId === myId;

    const likeMutation = useMutation({
      mutationFn: () => httpService.post(`${URLS.LIKE_POST}/${post?.id}`),
      onSuccess: () => {
        setPost((prev) => {
          const liked = prev.likeStatus === "LIKED";
          return {
            ...prev,
            likeStatus: liked ? "UNLIKED" : "LIKED",
            likeCount: Math.max(0, (prev.likeCount ?? 0) + (liked ? -1 : 1)),
          };
        });
        queryClient.invalidateQueries([`getMessage-${activeCommunity?.id}`]);
      },
    });

    const deleteMutation = useMutation({
      mutationFn: () => httpService.delete(`${URLS.DELETE_POST}/${post?.id}`),
      onSuccess: () => {
        queryClient.invalidateQueries([`getMessage-${activeCommunity?.id}`]);
        if (typeof index === "number") {
          removeMessage(index);
        }
      },
    });

    const rawMedia =
      post?.mediaRef && String(post.mediaRef).trim() !== ""
        ? post.mediaRef
        : post?.multipleMediaRef?.[0] ?? null;

    const mediaUrl = rawMedia ? assetUrl(rawMedia) : "";
    const mediaKind = resolveMediaKind(post?.type, rawMedia);
    const fileExt = getFileExtension(rawMedia).toUpperCase() || "FILE";
    const fileName = getFileName(rawMedia);
    const isPdf = fileExt === "PDF";
    const hasMedia = Boolean(mediaUrl && mediaKind);
    const hasText = Boolean(post?.text && post.text.trim().length > 0);
    const isLiked = post?.likeStatus === "LIKED";

    const senderName = `${capitalizeFLetter(post?.user?.firstName || "")} ${capitalizeFLetter(post?.user?.lastName || "")}`.trim() || "Member";

    const downloadFile = (url: string, name: string) => {
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = name;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    };

    const openReplies = () => {
      setpostID(post?.id);
      setOpenDrawer(true);
    };

    const bubbleBg = self ? "#5D70F9" : isDark ? "#22252D" : "#FFFFFF";
    const bubbleBorder = self
      ? "transparent"
      : isDark
      ? "rgba(255,255,255,0.08)"
      : "#E5E7EB";
    const messageTextColor = self ? "#FFFFFF" : isDark ? "#F3F4F6" : "#111827";
    const timestampColor = self
      ? "rgba(255, 255, 255, 0.85)"
      : isDark
      ? "#9CA3AF"
      : "#6B7280";

    const submitReply = () => {
      if (!comment.trim() || createComment.isLoading) return;
      handleCreateComment({
        postID: post.id,
        comment: comment.trim(),
      });
    };

    return (
      <HStack
        id={id}
        ref={ref}
        w="full"
        display={deleteMutation.isSuccess ? "none" : "flex"}
        justifyContent={self ? "flex-end" : "flex-start"}
        alignItems="flex-end"
        gap="2.5"
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
        fontFamily="var(--font-raleway), Raleway, sans-serif"
      >
        {!self && (
          <Box
            flexShrink={0}
            mb="1"
            cursor="pointer"
            onClick={() => router.push(`/dashboard/profile/${post?.user?.userId}`)}
          >
            <UserImage
              size="32px"
              font="12px"
              border="1.5px"
              fontWeight="semibold"
              data={post?.user}
              image={post?.user?.data?.imgMain?.value}
            />
          </Box>
        )}

        {/* Hover Delete Button for Own Messages */}
        {self && showActions && (
          <Flex
            alignSelf="center"
            alignItems="center"
            justifyContent="center"
            w="30px"
            h="30px"
            rounded="full"
            bg={isDark ? "rgba(239, 68, 68, 0.16)" : "#FEF2F2"}
            color="#EF4444"
            cursor="pointer"
            flexShrink={0}
            transition="all 0.15s ease"
            _hover={{ bg: isDark ? "rgba(239, 68, 68, 0.28)" : "#FEE2E2" }}
            onClick={() => !deleteMutation.isLoading && deleteMutation.mutate()}
            title="Delete message"
          >
            {deleteMutation.isLoading ? <Spinner size="xs" /> : <Trash2 size={14} />}
          </Flex>
        )}

        {/* Chat Bubble */}
        <VStack
          alignItems="stretch"
          gap={hasMedia && hasText ? "2" : "1.5"}
          bg={bubbleBg}
          borderWidth={self ? "0px" : "1px"}
          borderColor={bubbleBorder}
          px={hasMedia ? "2.5" : "3.5"}
          py="2.5"
          rounded="18px"
          borderBottomRightRadius={self ? "4px" : "18px"}
          borderBottomLeftRadius={self ? "18px" : "4px"}
          w="fit-content"
          minW={hasMedia ? { base: "230px", sm: "260px" } : "140px"}
          maxW={{ base: "82%", sm: "72%", md: "430px" }}
          boxShadow={
            self
              ? "0 2px 10px rgba(93, 112, 249, 0.22)"
              : isDark
              ? "0 2px 8px rgba(0, 0, 0, 0.24)"
              : "0 1px 4px rgba(15, 23, 42, 0.06)"
          }
        >
          {/* Sender Name (for received messages) */}
          {!self && (
            <Text
              fontSize="11.5px"
              fontWeight="700"
              color="#5D70F9"
              cursor="pointer"
              px={hasMedia ? "1" : "0"}
              onClick={() => router.push(`/dashboard/profile/${post?.user?.userId}`)}
              _hover={{ textDecoration: "underline" }}
            >
              {senderName}
            </Text>
          )}

          {/* Media Attachments */}
          {hasMedia && mediaKind === "PICTURE" && (
            <Box
              position="relative"
              w="full"
              maxW="340px"
              rounded="12px"
              overflow="hidden"
              bg={isDark ? "#14161B" : "#F3F4F6"}
              cursor="pointer"
              onClick={() => setShowImageModal(true)}
            >
              <Image
                src={mediaUrl}
                alt="Community attachment"
                w="full"
                maxH="280px"
                minH="120px"
                objectFit="cover"
                display="block"
              />
              <Flex
                position="absolute"
                bottom="8px"
                right="8px"
                w="28px"
                h="28px"
                rounded="full"
                bg="rgba(15, 23, 42, 0.65)"
                color="white"
                alignItems="center"
                justifyContent="center"
                backdropFilter="blur(4px)"
              >
                <Maximize2 size={13} />
              </Flex>
            </Box>
          )}

          {hasMedia && mediaKind === "VIDEO" && (
            <Box w="full" maxW="340px" rounded="12px" overflow="hidden" bg="#000000">
              <video
                controls
                playsInline
                preload="metadata"
                style={{
                  width: "100%",
                  maxHeight: "300px",
                  display: "block",
                  borderRadius: "12px",
                  backgroundColor: "#000000",
                }}
              >
                <source src={mediaUrl} />
                Your browser does not support video playback.
              </video>
            </Box>
          )}

          {hasMedia && mediaKind === "DOCUMENT" && (
            <Flex
              w="full"
              maxW="340px"
              alignItems="center"
              gap="3"
              p="2.5"
              rounded="12px"
              bg={
                self
                  ? "rgba(255, 255, 255, 0.14)"
                  : isDark
                  ? "#2B2F3A"
                  : "#F3F4F8"
              }
              borderWidth="1px"
              borderColor={
                self
                  ? "rgba(255, 255, 255, 0.22)"
                  : isDark
                  ? "rgba(255, 255, 255, 0.08)"
                  : "#E5E7EB"
              }
            >
              <Flex
                w="40px"
                h="40px"
                rounded="10px"
                flexShrink={0}
                alignItems="center"
                justifyContent="center"
                bg={
                  self
                    ? "rgba(255, 255, 255, 0.2)"
                    : isPdf
                    ? isDark
                      ? "rgba(239, 68, 68, 0.2)"
                      : "#FEE2E2"
                    : isDark
                    ? "rgba(93, 112, 249, 0.22)"
                    : "#EEF0FF"
                }
                color={self ? "#FFFFFF" : isPdf ? "#EF4444" : "#5D70F9"}
              >
                <FileText size={19} />
              </Flex>

              <VStack alignItems="flex-start" gap="0.5" flex="1" minW={0}>
                <Text
                  fontSize="13px"
                  fontWeight="600"
                  color={messageTextColor}
                  lineClamp={2}
                  wordBreak="break-word"
                  lineHeight="1.3"
                >
                  {fileName}
                </Text>
                <Text fontSize="11px" fontWeight="600" color={timestampColor}>
                  {isPdf ? "PDF Document" : `${fileExt} File`}
                </Text>
              </VStack>

              <HStack gap="1.5" flexShrink={0}>
                <a
                  href={mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open file"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "30px",
                    height: "30px",
                    borderRadius: "8px",
                    backgroundColor: self
                      ? "rgba(255, 255, 255, 0.2)"
                      : isDark
                      ? "rgba(255, 255, 255, 0.08)"
                      : "#FFFFFF",
                    color: self ? "#FFFFFF" : isDark ? "#F3F4F6" : "#374151",
                  }}
                >
                  <ExternalLink size={14} />
                </a>
                <Flex
                  as="button"
                  w="30px"
                  h="30px"
                  rounded="8px"
                  alignItems="center"
                  justifyContent="center"
                  cursor="pointer"
                  bg={
                    self
                      ? "rgba(255, 255, 255, 0.2)"
                      : isDark
                      ? "rgba(255, 255, 255, 0.08)"
                      : "#FFFFFF"
                  }
                  color={self ? "#FFFFFF" : isDark ? "#F3F4F6" : "#374151"}
                  onClick={() => downloadFile(mediaUrl, fileName)}
                  title="Download file"
                >
                  <Download size={14} />
                </Flex>
              </HStack>
            </Flex>
          )}

          {/* Message Text */}
          {hasText && (
            <Box px={hasMedia ? "1" : "0"}>
              <Text
                color={messageTextColor}
                fontSize="14px"
                lineHeight="1.5"
                wordBreak="break-word"
                whiteSpace="pre-wrap"
                css={
                  self
                    ? { "& a": { color: "#FFFFFF", textDecoration: "underline" } }
                    : { "& a": { color: "#5D70F9", textDecoration: "underline" } }
                }
              >
                {handleLinks(
                  showMore || post.text.length <= 260
                    ? post.text
                    : textLimit(post.text, 260),
                  true
                )}
                {post.text.length > 260 && (
                  <Text
                    as="span"
                    ml="1.5"
                    fontSize="12px"
                    fontWeight="700"
                    textDecoration="underline"
                    cursor="pointer"
                    onClick={() => setShowMore((prev) => !prev)}
                  >
                    {showMore ? "Show less" : "Show more"}
                  </Text>
                )}
              </Text>
            </Box>
          )}

          {/* Footer: Likes + Replies + Timestamp */}
          <HStack
            justifyContent="space-between"
            alignItems="center"
            gap="3"
            pt="1.5"
            px={hasMedia ? "1" : "0"}
            borderTopWidth="1px"
            borderTopColor={
              self
                ? "rgba(255,255,255,0.16)"
                : isDark
                ? "rgba(255,255,255,0.06)"
                : "#F1F5F9"
            }
          >
            <HStack gap="2">
              <HStack
                as="button"
                gap="1.5"
                px="2.5"
                py="1"
                rounded="full"
                cursor="pointer"
                bg={
                  isLiked
                    ? self
                      ? "rgba(255, 255, 255, 0.24)"
                      : isDark
                      ? "rgba(239, 68, 68, 0.18)"
                      : "#FEF2F2"
                    : self
                    ? "rgba(255, 255, 255, 0.12)"
                    : isDark
                    ? "rgba(255, 255, 255, 0.06)"
                    : "#F3F4F8"
                }
                color={
                  isLiked
                    ? self
                      ? "#FFF1F2"
                      : "#EF4444"
                    : self
                    ? "#FFFFFF"
                    : isDark
                    ? "#D1D5DB"
                    : "#4B5563"
                }
                _hover={{ opacity: 0.88 }}
                transition="all 0.15s ease"
                onClick={() => !likeMutation.isLoading && likeMutation.mutate()}
                title={isLiked ? "Unlike" : "Like"}
              >
                {likeMutation.isLoading ? (
                  <Spinner size="xs" />
                ) : (
                  <Heart
                    size={13}
                    fill={isLiked ? (self ? "#FDA4AF" : "#EF4444") : "none"}
                    color={isLiked ? (self ? "#FDA4AF" : "#EF4444") : "currentColor"}
                  />
                )}
                <Text fontSize="11.5px" fontWeight="700" lineHeight="1">
                  {post?.likeCount ?? 0}
                </Text>
              </HStack>

              <HStack
                as="button"
                gap="1.5"
                px="2.5"
                py="1"
                rounded="full"
                cursor="pointer"
                bg={
                  self
                    ? "rgba(255, 255, 255, 0.12)"
                    : isDark
                    ? "rgba(255, 255, 255, 0.06)"
                    : "#F3F4F8"
                }
                color={
                  self
                    ? "#FFFFFF"
                    : isDark
                    ? "#D1D5DB"
                    : "#4B5563"
                }
                _hover={{ opacity: 0.88 }}
                transition="all 0.15s ease"
                onClick={openReplies}
                title="View replies"
              >
                <MessageCircle size={13} />
                <Text fontSize="11.5px" fontWeight="700" lineHeight="1">
                  Reply
                </Text>
              </HStack>
            </HStack>

            <Text
              color={timestampColor}
              fontSize="11px"
              fontWeight="500"
              lineHeight="1"
              whiteSpace="nowrap"
            >
              {formatTimeAgo(post?.timeInMilliseconds)}
            </Text>
          </HStack>
        </VStack>

        {self && (
          <Box flexShrink={0} mb="1">
            <UserImage
              size="32px"
              font="12px"
              border="1.5px"
              fontWeight="semibold"
              data={post?.user}
              image={post?.user?.data?.imgMain?.value}
            />
          </Box>
        )}

        {/* REPLIES DRAWER */}
        <Drawer
          isOpen={openDrawer}
          onClose={() => {
            setOpenDrawer(false);
            setShowEmoi(false);
          }}
          placement="right"
          size="sm"
        >
          <DrawerOverlay />
          <DrawerContent
            bg={isDark ? "#181A20" : "#FFFFFF"}
            fontFamily="var(--font-raleway), Raleway, sans-serif"
          >
            <DrawerHeader>
              <Flex alignItems="center" justifyContent="space-between">
                <Text fontSize="17px" fontWeight="700" color={headerTextColor}>
                  Replies
                </Text>
                <Flex
                  as="button"
                  w="32px"
                  h="32px"
                  rounded="full"
                  alignItems="center"
                  justifyContent="center"
                  color={bodyTextColor}
                  _hover={{ bg: isDark ? "rgba(255,255,255,0.08)" : "#EEF0F6" }}
                  onClick={() => setOpenDrawer(false)}
                  cursor="pointer"
                >
                  <X size={18} />
                </Flex>
              </Flex>
            </DrawerHeader>

            <DrawerBody p="0" display="flex" flexDir="column" h="full" overflow="hidden">
              {/* Original Message Context */}
              <Box
                w="full"
                px="4"
                py="3"
                borderBottomWidth="1px"
                borderBottomColor={borderColor}
                bg={isDark ? "#14161B" : "#FAFBFD"}
                flexShrink={0}
              >
                <Flex alignItems="center" justifyContent="space-between" mb="1">
                  <Text fontSize="12px" fontWeight="700" color="#5D70F9">
                    {senderName}
                  </Text>
                  <Text fontSize="11px" color={bodyTextColor}>
                    {formatTimeAgo(post?.timeInMilliseconds)}
                  </Text>
                </Flex>
                {hasText && (
                  <Text
                    fontSize="13px"
                    color={headerTextColor}
                    lineClamp={3}
                    lineHeight="1.45"
                  >
                    {post.text}
                  </Text>
                )}
              </Box>

              {/* Replies List */}
              <Box flex="1" w="full" overflowY="auto" px="4" py="4">
                <LoadingAnimation
                  loading={getComments.isLoading}
                  length={comments.length}
                  emptyIcon={<MessageCircle size={22} />}
                  emptyTitle="No replies yet"
                  emptyDescription="Be the first to reply to this message."
                >
                  {comments.map((item, idx) => {
                    const isLast = idx === comments.length - 1;
                    return (
                      <CommentCard
                        key={item?.id ?? idx.toString()}
                        ref={isLast ? commentlastChildRef : undefined}
                        comment={item}
                      />
                    );
                  })}
                </LoadingAnimation>
              </Box>

              {/* Reply Input */}
              <Box
                w="full"
                px="4"
                py="3"
                bg={mainBackgroundColor}
                borderTopWidth="1px"
                borderTopColor={borderColor}
                position="relative"
                flexShrink={0}
              >
                {showEmoji && (
                  <Box
                    position="absolute"
                    bottom="calc(100% + 8px)"
                    right="12px"
                    zIndex={60}
                    boxShadow="0 12px 32px rgba(15, 23, 42, 0.22)"
                    rounded="12px"
                    overflow="hidden"
                  >
                    <EmojiPicker
                      onEmojiClick={(e) => setComment((prev) => prev + e.emoji)}
                      height={340}
                      width={290}
                    />
                  </Box>
                )}

                <Flex
                  alignItems="flex-end"
                  gap="2"
                  bg={isDark ? "#22252D" : "#F3F4F8"}
                  rounded="18px"
                  px="2.5"
                  py="2"
                  borderWidth="1px"
                  borderColor={isDark ? "rgba(255,255,255,0.08)" : "transparent"}
                  _focusWithin={{
                    borderColor: "#5D70F9",
                    bg: isDark ? "#1A1D24" : "#FFFFFF",
                  }}
                  transition="all 0.15s ease"
                >
                  <Flex
                    as="button"
                    w="34px"
                    h="34px"
                    rounded="full"
                    flexShrink={0}
                    alignItems="center"
                    justifyContent="center"
                    color={showEmoji ? "#5D70F9" : bodyTextColor}
                    bg={
                      showEmoji
                        ? isDark
                          ? "rgba(93,112,249,0.18)"
                          : "#EEF0FF"
                        : "transparent"
                    }
                    _hover={{
                      bg: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)",
                      color: "#5D70F9",
                    }}
                    cursor="pointer"
                    onClick={() => setShowEmoi((prev) => !prev)}
                    title="Add emoji"
                  >
                    <Smile size={18} />
                  </Flex>

                  <Box flex="1" minW={0} py="1.5">
                    <textarea
                      rows={1}
                      value={comment}
                      onChange={(e) => {
                        setComment(e.target.value);
                        e.currentTarget.style.height = "auto";
                        e.currentTarget.style.height = `${Math.min(
                          e.currentTarget.scrollHeight,
                          100
                        )}px`;
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          submitReply();
                        }
                      }}
                      placeholder="Write a reply..."
                      style={{
                        width: "100%",
                        minHeight: "22px",
                        maxHeight: "100px",
                        resize: "none",
                        backgroundColor: "transparent",
                        outline: "none",
                        border: "none",
                        color: headerTextColor,
                        fontSize: "13.5px",
                        lineHeight: "1.45",
                        fontFamily: "var(--font-raleway), Raleway, sans-serif",
                        display: "block",
                      }}
                    />
                  </Box>

                  <Flex
                    as="button"
                    w="36px"
                    h="36px"
                    rounded="full"
                    flexShrink={0}
                    alignItems="center"
                    justifyContent="center"
                    bg={
                      comment.trim()
                        ? "#5D70F9"
                        : isDark
                        ? "rgba(255,255,255,0.08)"
                        : "#E2E8F0"
                    }
                    color={comment.trim() ? "#FFFFFF" : isDark ? "#6B7280" : "#94A3B8"}
                    cursor={comment.trim() ? "pointer" : "not-allowed"}
                    _hover={comment.trim() ? { bg: "#4B5EE8" } : undefined}
                    transition="all 0.15s ease"
                    onClick={submitReply}
                    title="Send reply"
                  >
                    {createComment.isLoading ? (
                      <Spinner size="xs" color="white" />
                    ) : (
                      <Send size={15} />
                    )}
                  </Flex>
                </Flex>
              </Box>
            </DrawerBody>
          </DrawerContent>
        </Drawer>

        {/* IMAGE PREVIEW MODAL */}
        {hasMedia && mediaKind === "PICTURE" && (
          <ModalLayout
            title="Image Preview"
            open={showImageModal}
            close={setShowImageModal}
            size="lg"
          >
            <Flex
              w="full"
              flexDir="column"
              pb="4"
              gap="4"
              bgColor={mainBackgroundColor}
              px="4"
            >
              <Flex
                maxH="70vh"
                minH="260px"
                p="3"
                rounded="16px"
                bgColor={secondaryBackgroundColor}
                justifyContent="center"
                alignItems="center"
                overflow="hidden"
              >
                <Image
                  src={mediaUrl}
                  alt="Full preview"
                  rounded="12px"
                  maxW="100%"
                  maxH="65vh"
                  objectFit="contain"
                />
              </Flex>
              <Flex w="full" justifyContent="flex-end" gap="3" py="1">
                <CustomButton
                  onClick={() => downloadFile(mediaUrl, fileName)}
                  text="Download"
                  width="140px"
                  backgroundColor="transparent"
                  color="#5D70F9"
                  borderWidth="1px"
                  borderColor="#5D70F9"
                />
                <CustomButton
                  onClick={() => setShowImageModal(false)}
                  text="Close"
                  width="120px"
                />
              </Flex>
            </Flex>
          </ModalLayout>
        )}
      </HStack>
    );
  }
);

export default MessageCard;
