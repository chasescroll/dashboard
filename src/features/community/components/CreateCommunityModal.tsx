"use client";

import React, { useRef, useState } from "react";
import { Box, Image, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { UploadCloud } from "lucide-react";
import { useToast } from "@/lib/chakraCompat";
import { useMutation } from "@/lib/queryCompat";
import httpService from "@/lib/httpService";
import { URLS } from "@/constants/urls";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";
import { CustomButton, CustomInput, CustomSwitch } from "@/components/custom";

const validationSchema = Yup.object({
  name: Yup.string().trim().required("Community name is required"),
  description: Yup.string().trim().required("Community description is required"),
});

export default function CreateCommunityModal({
  eventId,
  onClose,
}: {
  eventId: string;
  onClose: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const pendingRef = useRef<{ name: string; description: string; isPublic: boolean } | null>(null);

  const { userId, email } = useDetails((state) => state);
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const { headerTextColor, primaryColor, secondaryBackgroundColor, borderColor } =
    useCustomTheme();

  const addCommunityFunnel = useMutation({
    mutationFn: (groupId: string) =>
      httpService.put(`${URLS.UPDATE_EVENT}`, {
        id: eventId,
        eventFunnelGroupID: groupId,
      }),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Community funnel added successfully.",
        position: "top-right",
        status: "success",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while linking the community funnel.",
        position: "top-right",
        status: "error",
      });
    },
  });

  const createCommunity = useMutation({
    mutationFn: (data: any) => httpService.post(`${URLS.CREATE_COMMUNITY}`, data),
    onSuccess: (res: any) => {
      addCommunityFunnel.mutate(res?.data?.id);
      setPreviewUrl("");
      setFile(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while creating the community.",
        isClosable: true,
        position: "top-right",
        duration: 4000,
        status: "error",
      });
    },
  });

  const uploadImage = useMutation({
    mutationFn: (data: FormData) =>
      httpService.post(`${URLS.UPLOAD_IMAGE}/${userId}`, data),
    onSuccess: (res: any) => {
      createCommunity.mutate({
        data: {
          name: pendingRef.current?.name,
          description: pendingRef.current?.description,
          email,
          isPublic: pendingRef.current?.isPublic ?? true,
          imgSrc: res?.data?.fileName,
        },
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while uploading the image.",
        isClosable: true,
        position: "top-right",
        duration: 4000,
        status: "error",
      });
    },
  });

  const handleFilePicked = (files: FileList | null) => {
    const image = files?.[0];
    if (!image) return;
    if (!image.type.startsWith("image")) {
      toast({
        title: "Warning",
        description: "Please select an image file.",
        position: "top-right",
        isClosable: true,
        status: "warning",
        duration: 4000,
      });
      return;
    }
    setFile(image);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result || ""));
    reader.readAsDataURL(image);
  };

  return (
    <Box w="full" px="5" pb="6" pt="2" fontFamily="var(--font-raleway), Raleway, sans-serif">
      <input
        hidden
        type="file"
        accept="image/*"
        ref={inputRef}
        onChange={(e) => {
          handleFilePicked(e.target.files);
          e.target.value = "";
        }}
      />

      <Formik
        initialValues={{ name: "", description: "", isPublic: true }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          if (!file || !previewUrl) {
            toast({
              title: "Warning",
              description: "Please upload a community cover image.",
              isClosable: true,
              position: "top-right",
              duration: 4000,
              status: "warning",
            });
            return;
          }
          pendingRef.current = values;
          const formData = new FormData();
          formData.append("file", file);
          uploadImage.mutate(formData);
        }}
      >
        {({ values, setFieldValue, handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <VStack w="full" gap="4" alignItems="stretch">
              <Box
                role="button"
                tabIndex={0}
                cursor="pointer"
                onClick={() => inputRef.current?.click()}
                w="full"
                h="170px"
                borderWidth="2px"
                borderColor={borderColor}
                borderStyle="dashed"
                rounded="16px"
                overflow="hidden"
                bg={secondaryBackgroundColor}
              >
                {previewUrl ? (
                  <Image src={previewUrl} alt="Community preview" w="full" h="full" objectFit="cover" />
                ) : (
                  <VStack w="full" h="full" justifyContent="center" alignItems="center" gap="2">
                    <UploadCloud size={32} color={primaryColor} />
                    <Text fontSize="13.5px" fontWeight="600" color={headerTextColor}>
                      Upload community cover image
                    </Text>
                  </VStack>
                )}
              </Box>

              <CustomInput name="name" label="Community Name *" placeholder="Enter community name" />

              <CustomInput
                name="description"
                label="Community Description *"
                textarea
                rows={4}
                placeholder="Describe what your community is about..."
              />

              <CustomSwitch
                card
                checked={values.isPublic}
                onChange={(checked) => setFieldValue("isPublic", checked)}
                label={values.isPublic ? "Public Community" : "Private Community"}
                description={
                  values.isPublic
                    ? "Anyone can find and join this community."
                    : "New members require approval to join."
                }
              />

              <CustomButton
                type="submit"
                text="Create Community"
                width="full"
                height="44px"
                isLoading={
                  uploadImage.isLoading ||
                  createCommunity.isLoading ||
                  addCommunityFunnel.isLoading
                }
              />
            </VStack>
          </Form>
        )}
      </Formik>
    </Box>
  );
}
