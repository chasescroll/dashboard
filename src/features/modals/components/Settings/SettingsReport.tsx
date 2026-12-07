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
  REPORT_TYPE: "REPORT_USER" | "REPORT_COMMUNITY" | "REPORT_BUG" | "REPORT_ENHANCEMENT";
  onClose: () => void;
}

const BUG_OPTIONS = [
  "UI / Visual issue",
  "Crash or freeze",
  "Chat / Messaging issue",
  "Events or tickets issue",
  "Payment or wallet issue",
  "Performance / Slow loading",
  "Other bug",
].map((label) => ({ value: label, label }));

const validationSchema = Yup.object({
  title: Yup.string().required("Please select a bug category"),
  description: Yup.string()
    .trim()
    .max(300, "Please keep details under 300 characters")
    .required("Please describe the issue you encountered"),
});

function ReportBug({ isOpen, onClose, typeID, REPORT_TYPE }: IProps) {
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
        title: "Bug reported",
        description: "Thank you for helping us improve Chasescroll.",
        position: "top-right",
        isClosable: true,
        status: "success",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while submitting your bug report.",
        position: "top-right",
        isClosable: true,
        status: "error",
      });
    },
  });

  return (
    <ModalLayout open={isOpen} close={() => onClose()} title="Report a Bug" size="md">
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
                Tell us what went wrong and how to reproduce it so our team can fix it quickly.
              </Text>

              <CustomSelect
                name="title"
                label="Category *"
                placeholder="Select a bug category"
                options={BUG_OPTIONS}
              />

              <VStack w="full" gap="1" alignItems="stretch">
                <CustomInput
                  name="description"
                  label="Details *"
                  textarea
                  rows={5}
                  placeholder="Describe what happened..."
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
                  text="Submit Bug"
                  isLoading={isLoading}
                  width="140px"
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

export default ReportBug;
