/* eslint-disable react/display-name */
"use client";

import React, { useState } from "react";
import { Box, Flex, HStack, Spinner, Text, VStack } from "@chakra-ui/react";
import { Heart } from "lucide-react";
import moment from "moment";
import { useRouter } from "next/navigation";
import { IComment } from "@/types/comment";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import { useMutation } from "@/lib/queryCompat";
import UserImage from "@/components/shared/userimage";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { capitalizeFLetter } from "@/utils/capitalLetter";

const CommentCard = React.forwardRef<HTMLDivElement, { comment: IComment }>(
  ({ comment }, ref) => {
    const router = useRouter();
    const { bodyTextColor, headerTextColor } = useCustomTheme();
    const { colorMode } = useColorMode();
    const isDark = colorMode === "dark";

    const [isLiked, setIsLiked] = useState(
      (comment as any)?.likeStatus === "LIKED"
    );
    const [likeCount, setLikeCount] = useState<number>(
      Number((comment as any)?.likeCount) || 0
    );

    const likeCommentMutation = useMutation({
      mutationFn: () => httpService.post(`${URLS.LIKE_COMMENT}/${comment?.id}`),
      onSuccess: () => {
        setIsLiked((prev) => {
          const next = !prev;
          setLikeCount((c) => Math.max(0, c + (next ? 1 : -1)));
          return next;
        });
      },
    });

    const displayName =
      `${capitalizeFLetter(comment?.user?.firstName || "")} ${capitalizeFLetter(
        comment?.user?.lastName || ""
      )}`.trim() ||
      comment?.user?.username ||
      "Member";

    return (
      <HStack
        ref={ref}
        w="full"
        alignItems="flex-start"
        gap="2.5"
        mb="3.5"
        fontFamily="var(--font-raleway), Raleway, sans-serif"
      >
        <Box
          flexShrink={0}
          cursor="pointer"
          onClick={() =>
            comment?.user?.userId &&
            router.push(`/dashboard/profile/${comment.user.userId}`)
          }
        >
          <UserImage
            size="34px"
            font="12px"
            border="1.5px"
            fontWeight="semibold"
            allrounded={true}
            data={comment?.user}
            image={comment?.user?.data?.imgMain?.value}
          />
        </Box>

        <VStack alignItems="stretch" gap="1.5" flex="1" minW={0}>
          <Box
            w="full"
            rounded="14px"
            borderTopLeftRadius="4px"
            bg={isDark ? "#22252D" : "#F3F4F8"}
            borderWidth="1px"
            borderColor={isDark ? "rgba(255,255,255,0.06)" : "#E9ECF2"}
            px="3.5"
            py="2.5"
          >
            <Flex
              alignItems="center"
              justifyContent="space-between"
              gap="2"
              mb="1"
            >
              <Text
                fontSize="13px"
                fontWeight="700"
                color={headerTextColor}
                lineClamp={1}
                cursor="pointer"
                onClick={() =>
                  comment?.user?.userId &&
                  router.push(`/dashboard/profile/${comment.user.userId}`)
                }
                _hover={{ textDecoration: "underline" }}
              >
                {displayName}
              </Text>
              <Text
                fontSize="11px"
                fontWeight="500"
                color={bodyTextColor}
                whiteSpace="nowrap"
                flexShrink={0}
              >
                {comment?.timeInMilliseconds
                  ? moment(comment.timeInMilliseconds).fromNow()
                  : ""}
              </Text>
            </Flex>

            <Text
              fontSize="13.5px"
              color={isDark ? "#E5E7EB" : "#1F2937"}
              lineHeight="1.45"
              wordBreak="break-word"
              whiteSpace="pre-wrap"
            >
              {comment?.comment}
            </Text>
          </Box>

          <HStack px="1" gap="3">
            <HStack
              as="button"
              gap="1"
              px="2"
              py="0.5"
              rounded="full"
              cursor="pointer"
              bg={
                isLiked
                  ? isDark
                    ? "rgba(239, 68, 68, 0.16)"
                    : "#FEF2F2"
                  : "transparent"
              }
              color={isLiked ? "#EF4444" : bodyTextColor}
              _hover={{
                bg: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F8",
                color: isLiked ? "#EF4444" : "#5D70F9",
              }}
              transition="all 0.15s ease"
              onClick={() =>
                !likeCommentMutation.isLoading && likeCommentMutation.mutate()
              }
            >
              {likeCommentMutation.isLoading ? (
                <Spinner size="xs" />
              ) : (
                <Heart size={12} fill={isLiked ? "currentColor" : "none"} />
              )}
              <Text fontSize="11.5px" fontWeight="600">
                {likeCount > 0 ? `${likeCount} Like${likeCount > 1 ? "s" : ""}` : "Like"}
              </Text>
            </HStack>
          </HStack>
        </VStack>
      </HStack>
    );
  }
);

export default CommentCard;
