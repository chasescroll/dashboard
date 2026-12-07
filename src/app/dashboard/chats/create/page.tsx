"use client";

import React, { useRef, useState } from "react";
import { Box, Flex, Image, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { UploadCloud, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/lib/chakraCompat";
import { useMutation, useQueryClient } from "@/lib/queryCompat";
import httpService from "@/lib/httpService";
import { URLS } from "@/constants/urls";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";
import GetUserModal from "@/features/modals/components/chat/GetUserModal";
import {
  CustomButton,
  CustomFormShell,
  CustomInput,
} from "@/components/custom";

const validationSchema = Yup.object({
  name: Yup.string().trim().required("Group name is required"),
  description: Yup.string().max(150, "Keep description under 150 characters"),
});

export default function CreateChat() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const pendingValues = useRef<{ name: string; description: string } | null>(null);

  const { userId } = useDetails((state) => state);
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const router = useRouter();
  const { bodyTextColor, headerTextColor, primaryColor, borderColor, secondaryBackgroundColor } =
    useCustomTheme();

  const createGroupChat = useMutation({
    mutationFn: (data: any) => httpService.post(`${URLS.CHAT_MESSGAE}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["getMyCommunities"]);
      queryClient.invalidateQueries(["getChats"]);
      toast({
        title: "Group created",
        description: "Your group chat has been created.",
        isClosable: true,
        position: "top-right",
        duration: 4000,
        status: "success",
      });
      setPreviewUrl("");
      setFile(null);
      setIds([]);
      router.back();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while creating the group chat.",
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
      createGroupChat.mutate({
        image: res?.data?.fileName,
        name: pendingValues.current?.name,
        type: "GROUP",
        typeID: userId,
        users: ids,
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

  const handlePick = (id: string) => {
    setIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <Box w="full" h="full" overflowY="auto" fontFamily="var(--font-raleway), Raleway, sans-serif">
      <GetUserModal
        userIds={ids}
        addID={handlePick}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />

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
        initialValues={{ name: "", description: "" }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          if (!file || !previewUrl) {
            toast({
              title: "Warning",
              description: "Please upload a group image.",
              isClosable: true,
              position: "top-right",
              duration: 4000,
              status: "warning",
            });
            return;
          }
          pendingValues.current = values;
          const formData = new FormData();
          formData.append("file", file);
          uploadImage.mutate(formData);
        }}
      >
        {({ handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <CustomFormShell
              title="Create Group Chat"
              subtitle="Set a group photo, name, and invite members."
              onBack={() => router.back()}
              maxW="580px"
            >
              <VStack w="full" gap="5" alignItems="stretch">
                <Box
                  role="button"
                  tabIndex={0}
                  cursor="pointer"
                  onClick={() => inputRef.current?.click()}
                  w="full"
                  h="190px"
                  borderWidth="2px"
                  borderColor={borderColor}
                  borderStyle="dashed"
                  rounded="18px"
                  overflow="hidden"
                  bg={secondaryBackgroundColor}
                >
                  {previewUrl ? (
                    <Image src={previewUrl} alt="Group preview" w="full" h="full" objectFit="cover" />
                  ) : (
                    <VStack w="full" h="full" justifyContent="center" alignItems="center" gap="2">
                      <UploadCloud size={36} color={primaryColor} />
                      <Text fontSize="14px" fontWeight="600" color={headerTextColor}>
                        Upload group image
                      </Text>
                    </VStack>
                  )}
                </Box>

                <CustomInput name="name" label="Group Name *" placeholder="Enter group name" />

                <CustomInput
                  name="description"
                  label="Group Description"
                  textarea
                  rows={3}
                  placeholder="Optional short description"
                />

                <Flex
                  role="button"
                  tabIndex={0}
                  onClick={() => setShowModal(true)}
                  w="full"
                  p="4"
                  rounded="14px"
                  borderWidth="1px"
                  borderColor={borderColor}
                  bg={secondaryBackgroundColor}
                  alignItems="center"
                  justifyContent="space-between"
                  cursor="pointer"
                  _hover={{ borderColor: primaryColor }}
                >
                  <Flex alignItems="center" gap="3">
                    <Users size={18} color={primaryColor} />
                    <Text fontSize="14px" fontWeight="600" color={headerTextColor}>
                      {ids.length > 0 ? `${ids.length} member(s) selected` : "Select members"}
                    </Text>
                  </Flex>
                  <Text fontSize="13px" fontWeight="700" color={primaryColor}>
                    Choose
                  </Text>
                </Flex>

                <CustomButton
                  type="submit"
                  text="Create Group"
                  width="full"
                  height="46px"
                  isLoading={uploadImage.isLoading || createGroupChat.isLoading}
                />
              </VStack>
            </CustomFormShell>
          </Form>
        )}
      </Formik>
    </Box>
  );
}
