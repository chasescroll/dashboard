"use client";

import React from "react";
import { Box, Flex, Image, Spinner, Text } from "@chakra-ui/react";
import { Inbox } from "lucide-react";
import { ThreeDots } from "react-loader-spinner";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";

interface LoadingAnimationProps {
  loading: any;
  refeching?: any;
  children: React.ReactNode;
  length?: any;
  fix_height?: boolean;
  color?: string;
  customLoader?: React.ReactNode;
  withimg?: boolean;
  width?: string;
  bgColor?: string;
  emptyState?: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
}

function LoadingAnimation(props: LoadingAnimationProps) {
  const {
    children,
    loading,
    length,
    refeching,
    fix_height,
    customLoader,
    width,
    bgColor,
    emptyState,
    emptyTitle = "No records yet",
    emptyDescription = "There is nothing to show here right now.",
    emptyIcon,
  } = props;

  const {
    secondaryBackgroundColor,
    headerTextColor,
    bodyTextColor,
    primaryColor,
  } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const isEmpty = !loading && !refeching && length === 0;

  return (
    <Flex
      flexDir="column"
      w="full"
      h={fix_height || isEmpty ? "full" : "fit-content"}
    >
      {!loading && !isEmpty && (
        <Flex w="full" h="full" flexDir="column">
          {children}
          {refeching && (
            <Flex
              w={width ? width : "full"}
              minW="100px"
              bg={secondaryBackgroundColor}
              height="50px"
            >
              <Flex
                width="full"
                justifyContent="center"
                alignItems="center"
                height="full"
                fontSize="20px"
              >
                <ThreeDots
                  visible={true}
                  height="40"
                  width="40"
                  color={primaryColor}
                  radius="9"
                  ariaLabel="three-dots-loading"
                  wrapperStyle={{}}
                  wrapperClass=""
                />
              </Flex>
            </Flex>
          )}
        </Flex>
      )}

      {isEmpty && (
        <Flex
          w="full"
          h="full"
          minH="220px"
          flexDir="column"
          bg={bgColor ?? "transparent"}
          justifyContent="center"
          alignItems="center"
          textAlign="center"
          px="6"
          py="10"
          gap="3"
          fontFamily="var(--font-raleway), Raleway, sans-serif"
        >
          {emptyState ? (
            emptyState
          ) : (
            <>
              <Flex
                w="56px"
                h="56px"
                rounded="full"
                bg={isDark ? "rgba(93, 112, 249, 0.16)" : "#EEF0FF"}
                color={primaryColor}
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
              >
                {emptyIcon ?? <Inbox size={24} />}
              </Flex>
              <Flex flexDir="column" gap="1" alignItems="center">
                <Text
                  fontSize="15.5px"
                  fontWeight="700"
                  color={headerTextColor}
                >
                  {emptyTitle}
                </Text>
                {emptyDescription && (
                  <Text
                    fontSize="13px"
                    color={bodyTextColor}
                    maxW="280px"
                    lineHeight="1.45"
                  >
                    {emptyDescription}
                  </Text>
                )}
              </Flex>
            </>
          )}
        </Flex>
      )}

      {loading && (
        <Flex
          w="full"
          height={fix_height ? "full" : "auto"}
          minH={fix_height ? "60vh" : "240px"}
        >
          {!customLoader && (
            <Flex
              width="full"
              bg={bgColor ?? "transparent"}
              justifyContent="center"
              alignItems="center"
              flexDir="column"
              gap="3"
              height={fix_height ? "full" : "auto"}
              minH={fix_height ? "60vh" : "240px"}
              py="10"
            >
              <Box
                position="relative"
                w="68px"
                h="68px"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Spinner
                  size="xl"
                  color={primaryColor}
                  borderWidth="3px"
                  w="68px"
                  h="68px"
                  position="absolute"
                />
                <Image
                  alt="logo"
                  src="/images/logo.png"
                  w="36px"
                  h="36px"
                  objectFit="contain"
                />
              </Box>
              <Text
                fontSize="xs"
                fontWeight="500"
                color={bodyTextColor}
                letterSpacing="0.5px"
              >
                Loading...
              </Text>
            </Flex>
          )}
          {customLoader}
        </Flex>
      )}
    </Flex>
  );
}

export default LoadingAnimation;
