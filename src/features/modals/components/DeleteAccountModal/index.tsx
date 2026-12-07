"use client";

import React from "react";
import { Button, Flex, Text, VStack } from "@chakra-ui/react";
import { AlertTriangle } from "lucide-react";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useMutation } from "@/lib/queryCompat";
import { LANDINGPAGE_URL, URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import useCustomTheme from "@/hooks/useTheme";
import ModalLayout from "@/components/shared/modalLayout";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

function DeleteAccoutModal({ isOpen, onClose }: Props) {
  const toast = useToast();
  const { bodyTextColor, headerTextColor, borderColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const { isLoading, mutate } = useMutation({
    mutationFn: () => httpService.delete(`${URLS.DELETE_ACCOUNT}`),
    onSuccess: () => {
      toast({
        title: "Account deleted",
        description: "Your account has been permanently deleted.",
        status: "success",
        position: "top-right",
        duration: 3000,
        isClosable: true,
      });
      window.location.href = `${LANDINGPAGE_URL}/logout`;
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while deleting your account.",
        status: "error",
        position: "top-right",
        isClosable: true,
        duration: 3000,
      });
    },
  });

  return (
    <ModalLayout
      open={isOpen}
      close={() => onClose()}
      title="Delete Account"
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
          w="56px"
          h="56px"
          rounded="full"
          bg={isDark ? "rgba(239, 68, 68, 0.16)" : "#FEF2F2"}
          color="#EF4444"
          alignItems="center"
          justifyContent="center"
        >
          <AlertTriangle size={26} />
        </Flex>

        <VStack gap="1.5">
          <Text fontSize="16.5px" fontWeight="700" color={headerTextColor}>
            Permanently delete your account?
          </Text>
          <Text fontSize="13.5px" color={bodyTextColor} lineHeight="1.55">
            This will remove your profile, posts, events, and messages permanently. This action cannot be undone.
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
            onClick={onClose}
            disabled={isLoading}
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
            loading={isLoading}
            onClick={() => mutate()}
          >
            Delete Account
          </Button>
        </Flex>
      </VStack>
    </ModalLayout>
  );
}

export default DeleteAccoutModal;
