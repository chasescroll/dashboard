"use client";

import React from "react";
import Link from "next/link";
import { Box, Flex, HStack, Spinner, Text, VStack } from "@chakra-ui/react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { Camera, ChevronRight, UserCog } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import { useDetails } from "@/store/useUserDetails";
import { useMutation, useQuery, useQueryClient } from "@/lib/queryCompat";
import httpService from "@/lib/httpService";
import { assetUrl, URLS } from "@/constants/urls";
import { IUser } from "@/types/user";
import AWSHook from "@/hooks/awsHook";
import useCustomTheme from "@/hooks/useTheme";
import UserImage from "@/components/shared/userimage";
import LoadingAnimation from "@/components/shared/loadingAnimation";
import {
  CustomButton,
  CustomFormShell,
  CustomInput,
} from "@/components/custom";

interface EditProfileValues {
  firstName: string;
  lastName: string;
  username: string;
  website: string;
  aboutme: string;
  image: string;
}

const validationSchema = Yup.object({
  firstName: Yup.string().trim().required("First name is required"),
  lastName: Yup.string().trim().required("Last name is required"),
  website: Yup.string().nullable(),
  aboutme: Yup.string().nullable(),
});

export default function EditProfilePage() {
  const [user, setUser] = React.useState<IUser | null>(null);
  const [pic, setPic] = React.useState("");
  const [showEmail, setShowEmail] = React.useState(false);

  const { userId, firstName, lastName } = useDetails((state) => state);
  const { uploadedFile, fileUploadHandler, loading } = AWSHook();
  const queryClient = useQueryClient();
  const fileRef = React.useRef<HTMLInputElement>(null);
  const router = useRouter();
  const toast = useToast();

  const { bodyTextColor, headerTextColor, primaryColor, borderColor } =
    useCustomTheme();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const [initialValues, setInitialValues] = React.useState<EditProfileValues>({
    firstName: firstName ?? "",
    lastName: lastName ?? "",
    username: "",
    website: "",
    aboutme: "",
    image: "",
  });

  const { isLoading, refetch } = useQuery(
    ["getUserDetails", userId],
    () => httpService.get(`${URLS.GET_USER_PRIVATE_PROFILE}`),
    {
      onSuccess: (res: any) => {
        const u = res?.data;
        setUser(u);
        setShowEmail(Boolean(u?.showEmail));
        setInitialValues({
          firstName: u?.firstName ?? "",
          lastName: u?.lastName ?? "",
          username: u?.username ?? "",
          image: u?.data?.imgMain?.value ?? "",
          website:
            u?.data?.webAddress?.value && u.data.webAddress.value !== " "
              ? u.data.webAddress.value
              : "",
          aboutme:
            u?.data?.about?.value && u.data.about.value !== " "
              ? u.data.about.value
              : "",
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not load your profile details.",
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
        title: "Profile updated",
        description: "Your profile changes have been saved.",
        status: "success",
        position: "top-right",
        isClosable: true,
        duration: 3000,
      });
      refetch();
      queryClient.invalidateQueries(["getUserDetails"]);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "An error occurred while updating your profile.",
        status: "error",
        position: "top-right",
        isClosable: true,
        duration: 3000,
      });
    },
  });

  React.useEffect(() => {
    if (!loading && uploadedFile.length > 0) {
      const first = uploadedFile[0];
      setPic(typeof first === "string" ? first : first?.url ?? "");
    }
  }, [uploadedFile, loading]);

  const subtleBg = isDark ? "#1C1F26" : "#F8F9FC";
  const cardBg = isDark ? "#181A20" : "#FFFFFF";

  return (
    <Box
      w="full"
      h="full"
      overflowY="auto"
      fontFamily="var(--font-raleway), Raleway, sans-serif"
    >
      <input
        ref={fileRef}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            fileUploadHandler(e.target.files);
          }
          e.target.value = "";
        }}
        hidden
        type="file"
        accept="image/*"
      />

      <LoadingAnimation loading={isLoading}>
        <Formik<EditProfileValues>
          enableReinitialize
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={(values) => {
            if (loading) return;
            editProfile.mutate({
              firstName: values.firstName.trim(),
              lastName: values.lastName.trim(),
              showEmail,
              publicProfile: true,
              data: {
                imgMain: {
                  objectPublic: true,
                  value: pic || values.image,
                },
                webAddress: {
                  objectPublic: true,
                  value: values.website.trim() || null,
                },
                about: {
                  objectPublic: true,
                  value: values.aboutme.trim() || null,
                },
              },
            });
          }}
        >
          {({ values, handleSubmit }) => {
            const previewImage = pic
              ? assetUrl(pic)
              : values.image
              ? assetUrl(values.image)
              : null;

            return (
              <Form onSubmit={handleSubmit}>
                <CustomFormShell
                  title="Edit Profile"
                  subtitle="Update your profile photo, display name, website, and bio."
                  onBack={() => router.back()}
                  maxW="620px"
                >
                  <VStack w="full" gap="5" alignItems="stretch">
                    {/* Avatar Upload */}
                    <VStack gap="2" pb="1">
                      <Box
                        role="button"
                        tabIndex={0}
                        pos="relative"
                        cursor={loading ? "not-allowed" : "pointer"}
                        onClick={() => !loading && fileRef.current?.click()}
                      >
                        <Box
                          rounded="full"
                          overflow="hidden"
                          borderWidth="2.5px"
                          borderColor={borderColor}
                        >
                          <UserImage
                            size="112px"
                            data={user}
                            rounded="full"
                            allrounded={true}
                            image={previewImage}
                          />
                        </Box>
                        <Flex
                          pos="absolute"
                          bottom="1"
                          right="1"
                          w="34px"
                          h="34px"
                          rounded="full"
                          bg="#5D70F9"
                          color="white"
                          alignItems="center"
                          justifyContent="center"
                          borderWidth="2px"
                          borderColor={cardBg}
                          boxShadow="0 2px 8px rgba(0,0,0,0.2)"
                        >
                          {loading ? (
                            <Spinner size="xs" color="white" />
                          ) : (
                            <Camera size={16} />
                          )}
                        </Flex>
                      </Box>
                      <Text fontSize="12px" color={bodyTextColor}>
                        Tap photo to upload a new profile picture
                      </Text>
                    </VStack>

                    <Flex flexDir={{ base: "column", sm: "row" }} gap="4">
                      <CustomInput
                        name="firstName"
                        label="First Name *"
                        placeholder="First name"
                      />
                      <CustomInput
                        name="lastName"
                        label="Last Name *"
                        placeholder="Last name"
                      />
                    </Flex>

                    <CustomInput
                      name="username"
                      label="Username"
                      placeholder="Username"
                      disabled
                    />

                    <CustomInput
                      name="website"
                      label="Website"
                      placeholder="https://www.example.com"
                    />

                    <CustomInput
                      name="aboutme"
                      label="About Me"
                      textarea
                      rows={3}
                      placeholder="A short bio about yourself"
                    />

                    {/* Quick Link to Personal Information */}
                    <Link
                      href="/dashboard/settings/info/personalinfo"
                      style={{ width: "100%" }}
                    >
                      <HStack
                        w="full"
                        px="4"
                        py="3"
                        rounded="14px"
                        bg={subtleBg}
                        borderWidth="1px"
                        borderColor={borderColor}
                        justifyContent="space-between"
                        _hover={{ borderColor: primaryColor }}
                        transition="border-color 0.15s ease"
                      >
                        <HStack gap="3">
                          <Flex
                            w="34px"
                            h="34px"
                            rounded="10px"
                            bg={isDark ? "rgba(93,112,249,0.18)" : "#EEF0FF"}
                            color={primaryColor}
                            alignItems="center"
                            justifyContent="center"
                          >
                            <UserCog size={16} />
                          </Flex>
                          <Box>
                            <Text
                              fontSize="13.5px"
                              fontWeight="700"
                              color={headerTextColor}
                            >
                              Personal Information
                            </Text>
                            <Text fontSize="12px" color={bodyTextColor}>
                              Email, phone number, gender, and birthday
                            </Text>
                          </Box>
                        </HStack>
                        <ChevronRight size={17} color={bodyTextColor} />
                      </HStack>
                    </Link>

                    <CustomButton
                      type="submit"
                      text="Save Changes"
                      width="full"
                      height="46px"
                      isLoading={editProfile.isLoading}
                      isDisabled={loading}
                    />
                  </VStack>
                </CustomFormShell>
              </Form>
            );
          }}
        </Formik>
      </LoadingAnimation>
    </Box>
  );
}
