"use client";

import React, { useState } from "react";
import { Box, Flex, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useMutation } from "@/lib/queryCompat";
import { URLS } from "@/constants/urls";
import httpService from "@/lib/httpService";
import useCustomTheme from "@/hooks/useTheme";
import {
  CustomButton,
  CustomFormShell,
  CustomInput,
} from "@/components/custom";

interface ChangePasswordValues {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const validationSchema = Yup.object({
  oldPassword: Yup.string().required("Current password is required"),
  newPassword: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .notOneOf(
      [Yup.ref("oldPassword")],
      "New password cannot be the same as the current password"
    )
    .required("New password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords must match")
    .required("Please confirm your new password"),
});

export default function ChangePasswordPage() {
  const toast = useToast();
  const router = useRouter();
  const { primaryColor, bodyTextColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { isLoading, mutate } = useMutation({
    mutationFn: (data: { oldPassword: string; newPassword: string }) =>
      httpService.put(`${URLS.CHANGE_PASSWORD}`, data),
    onSuccess: (res: any) => {
      if (res?.data?.statusCode === 1) {
        toast({
          title: "Error",
          description: `${res?.data?.statusDescription || "Incorrect current password"}`,
          status: "error",
          position: "top-right",
          duration: 3000,
          isClosable: true,
        });
      } else {
        toast({
          title: "Password updated",
          description: "Your password has been changed successfully.",
          status: "success",
          position: "top-right",
          duration: 3000,
          isClosable: true,
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while changing your password.",
        status: "error",
        position: "top-right",
        duration: 3000,
        isClosable: true,
      });
    },
  });

  const renderToggleIcon = (shown: boolean, toggle: () => void) => (
    <Box
      role="button"
      tabIndex={0}
      cursor="pointer"
      color={bodyTextColor}
      onClick={toggle}
    >
      {shown ? <EyeOff size={17} /> : <Eye size={17} />}
    </Box>
  );

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <Formik<ChangePasswordValues>
        initialValues={{
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        }}
        validationSchema={validationSchema}
        onSubmit={(values, { resetForm }) => {
          mutate(
            {
              oldPassword: values.oldPassword,
              newPassword: values.newPassword,
            },
            {
              onSuccess: (res: any) => {
                if (res?.data?.statusCode !== 1) {
                  resetForm();
                }
              },
            }
          );
        }}
      >
        {({ handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <CustomFormShell
              title="Change Password"
              subtitle="Use a strong password to keep your account protected."
              onBack={() => router.back()}
              maxW="560px"
            >
              <VStack w="full" gap="5" alignItems="stretch">
                <Flex
                  w="48px"
                  h="48px"
                  rounded="14px"
                  bg={isDark ? "rgba(93,112,249,0.18)" : "#EEF0FF"}
                  color={primaryColor}
                  alignItems="center"
                  justifyContent="center"
                >
                  <KeyRound size={22} />
                </Flex>

                <CustomInput
                  name="oldPassword"
                  label="Current Password *"
                  type={showOld ? "text" : "password"}
                  placeholder="Enter current password"
                  hasBackIcon
                  iconback={renderToggleIcon(showOld, () => setShowOld((p) => !p))}
                />

                <CustomInput
                  name="newPassword"
                  label="New Password *"
                  type={showNew ? "text" : "password"}
                  placeholder="Enter new password"
                  hasBackIcon
                  iconback={renderToggleIcon(showNew, () => setShowNew((p) => !p))}
                />

                <CustomInput
                  name="confirmPassword"
                  label="Confirm New Password *"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Re-enter new password"
                  hasBackIcon
                  iconback={renderToggleIcon(showConfirm, () =>
                    setShowConfirm((p) => !p)
                  )}
                />

                <CustomButton
                  type="submit"
                  text="Update Password"
                  width="full"
                  height="46px"
                  isLoading={isLoading}
                />
              </VStack>
            </CustomFormShell>
          </Form>
        )}
      </Formik>
    </Box>
  );
}
