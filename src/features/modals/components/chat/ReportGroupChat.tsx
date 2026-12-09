"use client";

import React from "react";
import { Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { useToast } from "@/lib/chakraCompat";
import { useMutation } from "@/lib/queryCompat";
import httpService from "@/lib/httpService";
import { URLS } from "@/constants/urls";
import useCustomTheme from "@/hooks/useTheme";
import ModalLayout from "@/components/shared/modalLayout";
import { CustomButton, CustomInput, CustomSelect } from "@/components/custom";

interface IProps {
  isOpen: boolean;
  typeID: string;
  REPORT_TYPE: "REPORT_USER" | "REPORT_COMMUNITY";
  onClose: () => void;
}

const REPORT_OPTIONS = [
  "Scam or fraud",
  "Fake news",
  "Bullying or harassment",
  "Suicidal content",
  "Nudity or sexual post",
  "Hate speech",
  "Wrong contact",
].map((label) => ({ value: label, label }));

const validationSchema = Yup.object({
  title: Yup.string().required("Please select a report reason"),
  description: Yup.string()
    .trim()
    .max(300, "Please keep details under 300 characters")
    .required("Please provide some details"),
});

function ReportGroupChatModal({ isOpen, onClose, typeID, REPORT_TYPE }: IProps) {
  const toast = useToast();
  const { bodyTextColor, headerTextColor, borderColor } = useCustomTheme();

  const { isLoading, mutate } = useMutation({
    mutationFn: (payload: { title: string; description: string }) =>
      httpService.post(`${URLS.CREATE_REPORT}`, {
        typeID,
        title: payload.title,
        description: payload.description.trim(),
        reportType: REPORT_TYPE,
      }),
    onSuccess: () => {
      toast({
        title: "Report submitted",
        description: "Thank you. Our team will review your report.",
        position: "top-right",
        isClosable: true,
        status: "success",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while submitting your report.",
        position: "top-right",
        isClosable: true,
        status: "error",
      });
    },
  });

  return (
    <ModalLayout
      open={isOpen}
      close={() => onClose()}
      title="Report Group Chat"
      size="md"
    >
      <Formik
        enableReinitialize
        initialValues={{ title: "", description: "" }}
        validationSchema={validationSchema}
        onSubmit={(values, { resetForm }) => {
          mutate(values, { onSuccess: () => resetForm() });
        }}
      >
        {({ values, handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <VStack
              w="full"
              px="5"
              pb="6"
              pt="2"
              gap="4"
              alignItems="stretch"
              fontFamily="var(--font-raleway), Raleway, sans-serif"
            >
              <Text fontSize="13.5px" color={bodyTextColor} lineHeight="1.5">
                Let us know why you are reporting this group chat. Your report is confidential.
              </Text>

              <CustomSelect
                name="title"
                label="Reason *"
                placeholder="Select a report reason"
                options={REPORT_OPTIONS}
              />

              <VStack w="full" gap="1" alignItems="stretch">
                <CustomInput
                  name="description"
                  label="Details *"
                  textarea
                  rows={5}
                  placeholder="Please provide some details..."
                />
                <HStack w="full" justifyContent="flex-end">
                  <Text fontSize="12px" color={bodyTextColor}>
                    {values.description.length} / 300
                  </Text>
                </HStack>
              </VStack>

              <Flex w="full" gap="3" pt="2" justifyContent="flex-end">
                <CustomButton
                  type="button"
                  text="Cancel"
                  onClick={onClose}
                  backgroundColor="transparent"
                  color={headerTextColor}
                  borderWidth="1px"
                  borderColor={borderColor}
                  width="110px"
                  height="42px"
                  borderRadius="10px"
                />
                <CustomButton
                  type="submit"
                  text="Submit Report"
                  isLoading={isLoading}
                  width="145px"
                  height="42px"
                  borderRadius="10px"
                />
              </Flex>
            </VStack>
          </Form>
        )}
      </Formik>
    </ModalLayout>
  );
}

export default ReportGroupChatModal;
