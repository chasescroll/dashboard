"use client";

import React from "react";
import { Box, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useDetails } from "@/store/useUserDetails";
import { useMutation, useQuery } from "@/lib/queryCompat";
import httpService from "@/lib/httpService";
import { URLS } from "@/constants/urls";
import useCustomTheme from "@/hooks/useTheme";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import {
  CustomButton,
  CustomFormShell,
  CustomInput,
  CustomSelect,
  CustomSwitch,
} from "@/components/custom";

interface PersonalInfoValues {
  email: string;
  showEmail: boolean;
  mobilePhone: string;
  gender: string;
  dob: string;
}

const validationSchema = Yup.object({
  mobilePhone: Yup.string().nullable(),
  gender: Yup.string().nullable(),
  dob: Yup.string().nullable(),
});

const GENDER_OPTIONS = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
];

export default function PersonalInfoPage() {
  const { userId } = useDetails((state) => state);
  const toast = useToast();
  const router = useRouter();
  const { headerTextColor, mainBackgroundColor } = useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const [initialValues, setInitialValues] = React.useState<PersonalInfoValues>({
    email: "",
    showEmail: false,
    mobilePhone: "",
    gender: "",
    dob: "",
  });

  const { isLoading } = useQuery(
    ["getUserPersonalDetails", userId],
    () => httpService.get(`${URLS.GET_USER_PRIVATE_PROFILE}`),
    {
      onSuccess: (res: any) => {
        const u = res?.data;
        setInitialValues({
          email: u?.email ?? "",
          showEmail: Boolean(u?.showEmail),
          mobilePhone: u?.data?.mobilePhone?.value ?? "",
          gender: u?.data?.gender?.value ?? "",
          dob: u?.dob ?? "",
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not load your personal details.",
          status: "error",
          position: "top-right",
          isClosable: true,
          duration: 3000,
        });
      },
    }
  );

  const editProfile = useMutation({
    mutationFn: (data: any) => httpService.put(`${URLS.UPDATE_PROFILE}`, data),
    onSuccess: () => {
      toast({
        title: "Saved",
        description: "Your personal information has been updated.",
        status: "success",
        position: "top-right",
        isClosable: true,
        duration: 3000,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while updating your personal information.",
        status: "error",
        position: "top-right",
        isClosable: true,
        duration: 3000,
      });
    },
  });

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <LoadingAnimation loading={isLoading}>
        <Formik<PersonalInfoValues>
          enableReinitialize
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={(values) => {
            editProfile.mutate({
              dob: values.dob,
              showEmail: values.showEmail,
              data: {
                gender: { objectPublic: true, value: values.gender },
                mobilePhone: { objectPublic: true, value: values.mobilePhone },
              },
            });
          }}
        >
          {({ values, setFieldValue, handleSubmit }) => (
            <Form onSubmit={handleSubmit}>
              <CustomFormShell
                title="Personal Information"
                subtitle="Update your contact info, gender, and date of birth."
                onBack={() => router.back()}
                maxW="620px"
              >
                <VStack w="full" gap="5" alignItems="stretch">
                  <CustomInput
                    name="email"
                    label="Email Address"
                    placeholder="you@example.com"
                    disabled
                  />

                  <CustomSwitch
                    card
                    checked={values.showEmail}
                    onChange={(checked) => setFieldValue("showEmail", checked)}
                    label="Show Email on Profile"
                    description="Allow other users to view your email address"
                  />

                  <Box w="full">
                    <Text
                      fontSize="13px"
                      fontWeight="600"
                      color={headerTextColor}
                      mb="1.5"
                    >
                      Phone Number
                    </Text>
                    <PhoneInput
                      country="us"
                      enableSearch
                      containerStyle={{ width: "100%", height: "46px" }}
                      inputStyle={{
                        width: "100%",
                        height: "46px",
                        borderWidth: "1px",
                        borderColor: isDark ? "rgba(255,255,255,0.12)" : "#E2E8F0",
                        background: mainBackgroundColor,
                        color: headerTextColor,
                        borderRadius: "14px",
                        fontSize: "14px",
                      }}
                      buttonStyle={{
                        background: mainBackgroundColor,
                        borderColor: isDark ? "rgba(255,255,255,0.12)" : "#E2E8F0",
                        borderTopLeftRadius: "14px",
                        borderBottomLeftRadius: "14px",
                      }}
                      dropdownStyle={{
                        backgroundColor: mainBackgroundColor,
                        color: headerTextColor,
                      }}
                      value={values.mobilePhone}
                      onChange={(phone: string) => setFieldValue("mobilePhone", phone)}
                    />
                  </Box>

                  <CustomSelect
                    name="gender"
                    label="Gender"
                    placeholder="Select Gender"
                    options={GENDER_OPTIONS}
                  />

                  <CustomInput
                    name="dob"
                    label="Date of Birth"
                    type="date"
                  />

                  <CustomButton
                    type="submit"
                    text="Save Changes"
                    width="full"
                    height="46px"
                    isLoading={editProfile.isLoading}
                  />
                </VStack>
              </CustomFormShell>
            </Form>
          )}
        </Formik>
      </LoadingAnimation>
    </Box>
  );
}
