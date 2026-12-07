"use client";

import React, { useEffect, useState } from "react";
import { Box, Flex, Image, Skeleton, Text } from "@chakra-ui/react";
import { FiArrowRight, FiMapPin } from "react-icons/fi";
import { Star1 } from "iconsax-react";
import Cookies from "js-cookie";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { assetUrl, EXTERNAL_LINKS } from "@/constants/urls";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { formatNumber } from "@/utils/numberFormat";

export function buildEventPageRedirectUrl(baseUrl: string): string {
  const token = Cookies.get("chase_token") || "";
  if (!token) return baseUrl;
  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}token=${encodeURIComponent(token)}`;
}

export function openEventPageDetail(url: string) {
  if (!url) return;
  window.location.href = buildEventPageRedirectUrl(url);
}

interface MarketplaceProfileCardProps {
  title: string;
  category?: string;
  description?: string;
  location?: string;
  images?: string[];
  price?: number | string;
  originalPrice?: number | string;
  priceSuffix?: string;
  rating?: number;
  reviewCount?: number;
  ctaLabel: string;
  detailUrl: string;
  badgeText?: string;
}

export function MarketplaceProfileCard({
  title,
  category,
  description,
  location,
  images = [],
  price,
  originalPrice,
  priceSuffix,
  rating = 0,
  reviewCount,
  ctaLabel,
  detailUrl,
  badgeText,
}: MarketplaceProfileCardProps) {
  const {
    mainBackgroundColor,
    secondaryBackgroundColor,
    headerTextColor,
    bodyTextColor,
    primaryColor,
    borderColor,
  } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const validImages = (images || []).filter(Boolean);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (validImages.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % validImages.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [validImages.length]);

  const resolvedSrc = validImages[activeIdx] ? assetUrl(validImages[activeIdx]) : "";
  const formattedPrice =
    Number(price) > 0 ? formatNumber(Number(price)) : "Contact for price";

  return (
    <Flex
      onClick={() => openEventPageDetail(detailUrl)}
      flexDir="column"
      justifyContent="space-between"
      w="full"
      h="full"
      bgColor={mainBackgroundColor}
      borderWidth="1px"
      borderColor={isDark ? borderColor : "#EAECF0"}
      rounded="22px"
      overflow="hidden"
      shadow="sm"
      cursor="pointer"
      transition="all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1)"
      _hover={{
        transform: "translateY(-3px)",
        shadow: "lg",
        borderColor: primaryColor,
      }}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      {/* Top Media */}
      <Box
        pos="relative"
        w="full"
        h={["190px", "205px", "215px"]}
        bgColor={secondaryBackgroundColor}
        overflow="hidden"
      >
        {(!loaded || !resolvedSrc) && (
          <Skeleton w="full" h="full" pos="absolute" inset="0" />
        )}

        {resolvedSrc && (
          <Image
            src={resolvedSrc}
            alt={title}
            w="full"
            h="full"
            objectFit="cover"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            transition="transform 0.4s ease"
            _hover={{ transform: "scale(1.04)" }}
          />
        )}

        {/* Dots */}
        {validImages.length > 1 && (
          <Flex
            pos="absolute"
            top="3"
            left="3"
            zIndex="3"
            gap="1.5"
            bgColor="rgba(0,0,0,0.45)"
            backdropFilter="blur(6px)"
            px="2.5"
            py="1.5"
            rounded="full"
            onClick={(e) => e.stopPropagation()}
          >
            {validImages.slice(0, 5).map((_, i) => (
              <Box
                key={i}
                w={activeIdx === i ? "14px" : "6px"}
                h="6px"
                rounded="full"
                bg={activeIdx === i ? "white" : "whiteAlpha.600"}
                cursor="pointer"
                onClick={() => setActiveIdx(i)}
                transition="all 0.2s ease"
              />
            ))}
          </Flex>
        )}

        {/* Category / Badge */}
        {(badgeText || category) && (
          <Box
            pos="absolute"
            top="3"
            right="3"
            zIndex="3"
            px="2.5"
            py="1"
            rounded="full"
            bgColor="rgba(15, 23, 42, 0.65)"
            backdropFilter="blur(6px)"
            color="white"
            fontSize="11px"
            fontWeight="700"
          >
            {capitalizeFLetter((badgeText || category || "").replace(/_/g, " "))}
          </Box>
        )}

        {/* Bottom Gradient Overlay with Title & Location */}
        <Flex
          pos="absolute"
          bottom="0"
          insetX="0"
          zIndex="2"
          flexDir="column"
          gap="0.5"
          px="3.5"
          pb="3"
          pt="10"
          bgGradient="to-t"
          gradientFrom="rgba(0,0,0,0.82)"
          gradientVia="rgba(0,0,0,0.4)"
          gradientTo="transparent"
        >
          <Text
            fontSize="15px"
            fontWeight="800"
            color="white"
            lineClamp={1}
          >
            {capitalizeFLetter(title || "Untitled")}
          </Text>
          {location && (
            <Flex alignItems="center" gap="1" color="whiteAlpha.900">
              <FiMapPin size="12px" />
              <Text fontSize="11px" fontWeight="500" color="rgba(255,255,255,0.88)" lineClamp={1}>
                {location}
              </Text>
            </Flex>
          )}
        </Flex>
      </Box>

      {/* Card Body */}
      <Flex flexDir="column" justifyContent="space-between" flex="1" p="4" gap="3">
        <Flex flexDir="column" gap="2">
          <Flex justifyContent="space-between" alignItems="center" gap="2">
            <Flex alignItems="center" gap="1">
              <Star1 size="15" color="#F59E0B" variant="Bold" />
              <Text fontSize="13px" fontWeight="700" color={headerTextColor}>
                {Number(rating || 0).toFixed(1)}
              </Text>
              {reviewCount !== undefined && (
                <Text fontSize="12px" color={bodyTextColor}>
                  ({reviewCount})
                </Text>
              )}
            </Flex>

            <Flex alignItems="baseline" gap="1.5">
              {originalPrice && Number(originalPrice) > Number(price) && (
                <Text fontSize="11px" color={bodyTextColor} textDecor="line-through">
                  {formatNumber(Number(originalPrice))}
                </Text>
              )}
              <Text fontSize="15.5px" fontWeight="800" color={primaryColor}>
                {formattedPrice}
                {priceSuffix && (
                  <span style={{ fontSize: "11px", fontWeight: 500, color: bodyTextColor }}>
                    {" "}
                    / {priceSuffix}
                  </span>
                )}
              </Text>
            </Flex>
          </Flex>

          <Text
            fontSize="13px"
            color={bodyTextColor}
            lineHeight="1.45"
            lineClamp={2}
            minH="37px"
          >
            {description || "No description provided."}
          </Text>
        </Flex>

        <Flex
          w="full"
          h="40px"
          rounded="full"
          borderWidth="1.5px"
          borderColor={primaryColor}
          color={primaryColor}
          alignItems="center"
          justifyContent="center"
          gap="2"
          fontSize="13px"
          fontWeight="700"
          transition="all 0.2s ease"
          _hover={{ bgColor: primaryColor, color: "white" }}
        >
          <Text>{ctaLabel}</Text>
          <FiArrowRight size="14px" />
        </Flex>
      </Flex>
    </Flex>
  );
}

export function FundraisingProfileCard({ item }: { item: any }) {
  const {
    mainBackgroundColor,
    secondaryBackgroundColor,
    headerTextColor,
    bodyTextColor,
    primaryColor,
    borderColor,
  } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const imgSrc = assetUrl(item?.bannerImage);
  const goal = Number(item?.goal) || 0;
  const raised = Number(item?.total) || 0;
  const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  const detailUrl = EXTERNAL_LINKS.FUNDRAISING_PAGE_DETAIL(item?.id);

  return (
    <Flex
      onClick={() => openEventPageDetail(detailUrl)}
      flexDir="column"
      justifyContent="space-between"
      w="full"
      h="full"
      bgColor={mainBackgroundColor}
      borderWidth="1px"
      borderColor={isDark ? borderColor : "#EAECF0"}
      rounded="22px"
      overflow="hidden"
      shadow="sm"
      cursor="pointer"
      transition="all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1)"
      _hover={{
        transform: "translateY(-3px)",
        shadow: "lg",
        borderColor: primaryColor,
      }}
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      {/* Banner */}
      <Box
        pos="relative"
        w="full"
        h={["185px", "195px", "205px"]}
        bgColor={secondaryBackgroundColor}
        overflow="hidden"
      >
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={item?.name || "Fundraising"}
            w="full"
            h="full"
            objectFit="cover"
            transition="transform 0.4s ease"
            _hover={{ transform: "scale(1.04)" }}
          />
        ) : (
          <Skeleton w="full" h="full" />
        )}

        <Box
          pos="absolute"
          top="3"
          right="3"
          px="2.5"
          py="1"
          rounded="full"
          bg="rgba(15, 23, 42, 0.65)"
          backdropFilter="blur(6px)"
          color="white"
          fontSize="11px"
          fontWeight="700"
        >
          {pct}% funded
        </Box>
      </Box>

      {/* Body */}
      <Flex flexDir="column" justifyContent="space-between" flex="1" p="4" gap="3">
        <Flex flexDir="column" gap="2.5">
          <Text fontSize="15px" fontWeight="800" color={headerTextColor} lineClamp={1}>
            {capitalizeFLetter(item?.name || "Fundraising Campaign")}
          </Text>

          {/* Progress bar */}
          <Box
            w="full"
            h="7px"
            rounded="full"
            bg={isDark ? "#22252D" : "#EDF0F7"}
            overflow="hidden"
          >
            <Box
              w={`${pct}%`}
              h="full"
              rounded="full"
              bg={primaryColor}
              transition="width 0.3s ease"
            />
          </Box>

          <Flex justifyContent="space-between" alignItems="center">
            <Flex flexDir="column">
              <Text fontSize="11px" color={bodyTextColor}>
                Amount Raised
              </Text>
              <Text fontSize="14px" fontWeight="800" color={primaryColor}>
                {formatNumber(raised)}
              </Text>
            </Flex>
            <Flex flexDir="column" alignItems="flex-end">
              <Text fontSize="11px" color={bodyTextColor}>
                Target
              </Text>
              <Text fontSize="14px" fontWeight="700" color={headerTextColor}>
                {formatNumber(goal)}
              </Text>
            </Flex>
          </Flex>
        </Flex>

        <Flex
          w="full"
          h="40px"
          rounded="full"
          borderWidth="1.5px"
          borderColor={primaryColor}
          color={primaryColor}
          alignItems="center"
          justifyContent="center"
          gap="2"
          fontSize="13px"
          fontWeight="700"
          transition="all 0.2s ease"
          _hover={{ bgColor: primaryColor, color: "white" }}
        >
          <Text>View Campaign</Text>
          <FiArrowRight size="14px" />
        </Flex>
      </Flex>
    </Flex>
  );
}
