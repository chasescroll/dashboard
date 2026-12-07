"use client";

import React, { useEffect, useState } from "react";
import { Box, Flex, Spinner, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { Camera, Globe, Lock } from "lucide-react";
import CommunityImage from "@/components/shared/community_image";
import { useCommunity } from "@/features/newCommunity/components";
import useCustomTheme from "@/hooks/useTheme";
import { useColorMode } from "@/components/ui/color-mode";
import { CustomButton, CustomInput } from "@/components/custom";

interface IProps {
  onSaved?: () => void;
}

const validationSchema = Yup.object({
  name: Yup.string().trim().required("Community name is required"),
  description: Yup.string().nullable(),
});

export default function EditComunity({ onSaved }: IProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [imgSrc, setImgSrc] = useState("");

  const {
    updateGroup,
    activeCommunity,
    handleUpdateGroup,
    fileUploadHandler,
    uploadedFile,
    loadingImage,
  } = useCommunity();

  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  useEffect(() => {
    const first = uploadedFile?.[0];
    const uploadedUrl = typeof first === "string" ? first : first?.url;
    if (uploadedUrl) {
      setImgSrc(uploadedUrl);
    } else if (activeCommunity?.data?.imgSrc) {
      setImgSrc(activeCommunity.data.imgSrc);
    }
  }, [uploadedFile, activeCommunity?.data?.imgSrc]);

  useEffect(() => {
    if (updateGroup?.isSuccess) {
      onSaved?.();
    }
  }, [updateGroup?.isSuccess, onSaved]);

  const inputBg = isDark ? "#1C1F26" : "#F8F9FC";

  return (
    <Box w="full" fontFamily="var(--font-raleway), Raleway, sans-serif">
      <input
        type="file"
        ref={inputRef}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            fileUploadHandler(e.target.files);
          }
          e.target.value = "";
        }}
        accept="image/png, image/jpeg, image/jpg, image/webp"
        hidden
      />

      <Formik
        enableReinitialize
        initialValues={{
          name: activeCommunity?.data?.name ?? "",
          description: activeCommunity?.data?.description ?? "",
          isPublic: Boolean(activeCommunity?.data?.isPublic),
        }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          handleUpdateGroup({
            groupID: activeCommunity?.id ?? "",
            groupData: {
              name: values.name.trim(),
              imgSrc,
              description: values.description.trim(),
              isPublic: values.isPublic,
            },
          });
        }}
      >
        {({ values, setFieldValue, handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <Flex flexDir="column" alignItems="center" w="full" gap="5" pb="6">
              {/* Avatar Picker */}
              <VStack gap="2">
                <Box
                  role="button"
                  tabIndex={0}
                  pos="relative"
                  cursor={loadingImage ? "not-allowed" : "pointer"}
                  onClick={() => !loadingImage && inputRef.current?.click()}
                  rounded="full"
                >
                  <Box
                    rounded="full"
                    overflow="hidden"
                    borderWidth="2px"
                    borderColor={borderColor}
                  >
                    <CommunityImage src={imgSrc} rounded="full" size="108px" />
                  </Box>
                  <Flex
                    pos="absolute"
                    bottom="1"
                    right="1"
                    w="34px"
                    h="34px"
                    rounded="full"
                    bg={primaryColor}
                    color="white"
                    alignItems="center"
                    justifyContent="center"
                    borderWidth="2px"
                    borderColor={isDark ? "#181A20" : "#FFFFFF"}
                    boxShadow="0 2px 8px rgba(0,0,0,0.2)"
                  >
                    {loadingImage ? (
                      <Spinner size="xs" color="white" />
                    ) : (
                      <Camera size={16} />
                    )}
                  </Flex>
                </Box>
                <Text fontSize="12px" color={bodyTextColor}>
                  Tap photo to change community image
                </Text>
              </VStack>

              <CustomInput
                name="name"
                label="Community Name *"
                placeholder="Enter community name"
              />

              <CustomInput
                name="description"
                label="Community Description"
                textarea
                rows={4}
                placeholder="Describe what your community is about..."
              />

              {/* Visibility Selector */}
              <Flex w="full" flexDir="column" gap="2">
                <Text fontSize="13px" fontWeight="600" color={headerTextColor}>
                  Visibility
                </Text>
                <Flex w="full" gap="2.5">
                  {[
                    {
                      value: true,
                      label: "Public",
                      desc: "Anyone can find and join",
                      icon: Globe,
                    },
                    {
                      value: false,
                      label: "Private",
                      desc: "Approval required to join",
                      icon: Lock,
                    },
                  ].map(({ value, label, desc, icon: Icon }) => {
                    const active = values.isPublic === value;
                    return (
                      <Flex
                        key={label}
                        role="button"
                        tabIndex={0}
                        flex="1"
                        flexDir="column"
                        alignItems="flex-start"
                        gap="1"
                        p="3"
                        rounded="12px"
                        borderWidth="1.5px"
                        borderColor={active ? primaryColor : borderColor}
                        bg={
                          active
                            ? isDark
                              ? "rgba(93,112,249,0.14)"
                              : "#EEF0FF"
                            : inputBg
                        }
                        cursor="pointer"
                        transition="all 0.15s ease"
                        textAlign="left"
                        onClick={() => setFieldValue("isPublic", value)}
                      >
                        <Flex
                          alignItems="center"
                          gap="1.5"
                          color={active ? primaryColor : headerTextColor}
                          fontWeight="700"
                          fontSize="13.5px"
                        >
                          <Icon size={15} />
                          {label}
                        </Flex>
                        <Text
                          fontSize="11.5px"
                          color={bodyTextColor}
                          lineHeight="1.35"
                        >
                          {desc}
                        </Text>
                      </Flex>
                    );
                  })}
                </Flex>
              </Flex>

              <CustomButton
                type="submit"
                text="Save Changes"
                width="full"
                height="46px"
                isLoading={updateGroup.isLoading}
                isDisabled={loadingImage}
              />
            </Flex>
          </Form>
        )}
      </Formik>
    </Box>
  );
}
