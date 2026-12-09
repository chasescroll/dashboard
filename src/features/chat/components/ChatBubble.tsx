/* eslint-disable react/display-name */
import React, { useEffect, useState } from "react";
import { Box, Flex, HStack, Image, Spinner, Text, VStack } from "@chakra-ui/react";
import { FiDownload, FiExternalLink, FiFileText, FiTrash2, FiMaximize2 } from "react-icons/fi";
import { IoCheckmarkDoneSharp } from "react-icons/io5";
import { useColorMode } from "@/components/ui/color-mode";
import { assetUrl } from "@/constants/urls";
import { useDetails } from "@/store/useUserDetails";
import { ChatMessage } from "@/types/chatMessage";
import { handleLinks } from "@/components/shared/general/LinkExtractor";
import UserImage from "@/components/shared/userimage";
import { formatTimeAgo } from "@/utils/helpers";
import useCustomTheme from "@/hooks/useTheme";
import ModalLayout from "@/components/shared/modalLayout";
import useChat from "@/features/chat/hooks/chat";
import { textLimit } from "@/utils/textlimit";
import CustomButton from "@/components/custom/customButton";

interface IProps {
  message: ChatMessage;
  id: string | undefined;
  index?: number;
  refetch?: any;
}

const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "avif"]);
const VIDEO_EXTENSIONS = new Set(["mp4", "mov", "webm", "m4v", "ogg", "avi", "mkv"]);
const DOCUMENT_EXTENSIONS = new Set(["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv"]);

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
  mediaType?: string | null,
  rawUrl?: string | null
): "PICTURE" | "VIDEO" | "DOCUMENT" | null {
  if (!rawUrl) return null;
  const ext = getFileExtension(rawUrl);
  const type = (mediaType ?? "").toUpperCase();

  if (type === "PICTURE" || type === "IMAGE") return "PICTURE";
  if (type === "VIDEO") return "VIDEO";
  if (type === "DOCUMENT" || type === "PDF" || type === "FILE") return "DOCUMENT";

  if (IMAGE_EXTENSIONS.has(ext)) return "PICTURE";
  if (VIDEO_EXTENSIONS.has(ext)) return "VIDEO";
  if (DOCUMENT_EXTENSIONS.has(ext)) return "DOCUMENT";
  return "DOCUMENT";
}

const ChatBubble = React.forwardRef<HTMLDivElement, IProps>(
  ({ message, id = undefined }, ref) => {
    const [post, setPost] = useState<ChatMessage>(message);
    const [showAll, setShowAll] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);

    useEffect(() => {
      setPost(message);
    }, [message]);

    const { mainBackgroundColor, secondaryBackgroundColor } = useCustomTheme();
    const { colorMode } = useColorMode();
    const isDark = colorMode === "dark";

    const { deleteMutation } = useChat();
    const { userId: myId } = useDetails((state) => state);
    const self = post?.createdBy?.userId === myId;

    const rawMedia =
      post?.media && String(post.media).trim() !== ""
        ? post.media
        : post?.multipleMedia?.[0] ?? null;

    const mediaUrl = rawMedia ? assetUrl(rawMedia) : "";
    const mediaKind = resolveMediaKind(post?.mediaType, rawMedia);
    const fileExt = getFileExtension(rawMedia).toUpperCase() || "FILE";
    const fileName = getFileName(rawMedia);
    const isPdf = fileExt === "PDF";
    const hasMedia = Boolean(mediaUrl && mediaKind);
    const hasText = Boolean(post?.message && post.message.trim().length > 0);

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

    return (
      <HStack
        id={id}
        display={deleteMutation?.isSuccess ? "none" : "flex"}
        ref={ref}
        w="full"
        justifyContent={self ? "flex-end" : "flex-start"}
        alignItems="flex-end"
        gap="2.5"
        onMouseEnter={() => setShowDelete(true)}
        onMouseLeave={() => setShowDelete(false)}
      >
        {!self && (
          <Box flexShrink={0} mb="1">
            <UserImage
              size="32px"
              font="12px"
              border="1.5px"
              fontWeight="semibold"
              data={post?.createdBy}
              image={post?.createdBy?.data?.imgMain?.value}
            />
          </Box>
        )}

        {self && showDelete && (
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
            onClick={() => !deleteMutation.isLoading && deleteMutation.mutate(post?.id)}
            title="Delete message"
          >
            {deleteMutation.isLoading ? <Spinner size="xs" /> : <FiTrash2 size={14} />}
          </Flex>
        )}

        <VStack
          alignItems="stretch"
          gap={hasMedia && hasText ? "2" : "1"}
          bg={bubbleBg}
          borderWidth={self ? "0px" : "1px"}
          borderColor={bubbleBorder}
          px={hasMedia ? "2.5" : "3.5"}
          py={hasMedia ? "2.5" : "2.5"}
          rounded="18px"
          borderBottomRightRadius={self ? "4px" : "18px"}
          borderBottomLeftRadius={self ? "18px" : "4px"}
          w="fit-content"
          minW={hasMedia ? { base: "230px", sm: "260px" } : "88px"}
          maxW={{ base: "82%", sm: "72%", md: "420px" }}
          boxShadow={
            self
              ? "0 2px 10px rgba(93, 112, 249, 0.22)"
              : isDark
              ? "0 2px 8px rgba(0, 0, 0, 0.24)"
              : "0 1px 4px rgba(15, 23, 42, 0.06)"
          }
        >
          {/* MEDIA ATTACHMENTS */}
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
              role="group"
            >
              <Image
                src={mediaUrl}
                alt="Chat attachment"
                w="full"
                maxH="280px"
                minH="120px"
                objectFit="cover"
                display="block"
                transition="transform 0.2s ease"
                _hover={{ transform: "scale(1.015)" }}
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
                <FiMaximize2 size={13} />
              </Flex>
            </Box>
          )}

          {hasMedia && mediaKind === "VIDEO" && (
            <Box
              w="full"
              maxW="340px"
              rounded="12px"
              overflow="hidden"
              bg="#000000"
            >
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
                w="42px"
                h="42px"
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
                <FiFileText size={20} />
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
                <Text
                  fontSize="11px"
                  fontWeight="600"
                  color={timestampColor}
                  letterSpacing="0.02em"
                >
                  {isPdf ? "PDF Document" : `${fileExt} File`}
                </Text>
              </VStack>

              <HStack gap="1.5" flexShrink={0}>
                <a
                  href={mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={isPdf ? "Open PDF" : "Open file"}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "32px",
                    height: "32px",
                    borderRadius: "8px",
                    backgroundColor: self
                      ? "rgba(255, 255, 255, 0.2)"
                      : isDark
                      ? "rgba(255, 255, 255, 0.08)"
                      : "#FFFFFF",
                    color: self ? "#FFFFFF" : isDark ? "#F3F4F6" : "#374151",
                  }}
                >
                  <FiExternalLink size={15} />
                </a>
                <Flex
                  as="button"
                  w="32px"
                  h="32px"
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
                  _hover={{ opacity: 0.85 }}
                  onClick={() => downloadFile(mediaUrl, fileName)}
                  title="Download file"
                >
                  <FiDownload size={15} />
                </Flex>
              </HStack>
            </Flex>
          )}

          {/* MESSAGE TEXT */}
          {hasText && (
            <Box px={hasMedia ? "1" : "0"} pt={hasMedia ? "0.5" : "0"}>
              <Text
                color={messageTextColor}
                fontSize="14px"
                lineHeight="1.5"
                wordBreak="break-word"
                whiteSpace="pre-wrap"
                css={
                  self
                    ? {
                        "& a": {
                          color: "#FFFFFF",
                          textDecoration: "underline",
                        },
                      }
                    : {
                        "& a": {
                          color: "#5D70F9",
                          textDecoration: "underline",
                        },
                      }
                }
              >
                {handleLinks(
                  showAll || post.message.length <= 260
                    ? post.message
                    : textLimit(post.message, 260),
                  true
                )}
                {post.message.length > 260 && (
                  <Text
                    as="span"
                    ml="1.5"
                    fontSize="12px"
                    fontWeight="700"
                    textDecoration="underline"
                    cursor="pointer"
                    onClick={() => setShowAll((prev) => !prev)}
                  >
                    {showAll ? "Show less" : "Show more"}
                  </Text>
                )}
              </Text>
            </Box>
          )}

          {/* TIMESTAMP & STATUS */}
          <HStack
            justifyContent="flex-end"
            alignItems="center"
            gap="1"
            pt="0.5"
            px={hasMedia ? "1" : "0"}
          >
            <Text
              color={timestampColor}
              fontSize="11px"
              fontWeight="500"
              lineHeight="1"
              whiteSpace="nowrap"
            >
              {formatTimeAgo(post?.createdDate)}
            </Text>
            {self && (
              <IoCheckmarkDoneSharp
                size={14}
                color="rgba(255, 255, 255, 0.9)"
              />
            )}
          </HStack>
        </VStack>

        {self && (
          <Box flexShrink={0} mb="1">
            <UserImage
              size="32px"
              font="12px"
              border="1.5px"
              fontWeight="semibold"
              data={post?.createdBy}
              image={post?.createdBy?.data?.imgMain?.value}
            />
          </Box>
        )}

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

export default ChatBubble;
