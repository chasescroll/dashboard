"use client";

import React,{ useEffect,useState } from "react";
import Cookies from "js-cookie";
import { useDetails } from "@/store/useUserDetails";
import {
Box,
Button,
Flex,
Image,
Input,
Spinner,
Text,
Textarea,
} from "@chakra-ui/react";
import { Progress,useToast } from "@/lib/chakraCompat";
import { useColorMode } from "@/components/ui/color-mode";
import UserImage from "@/components/shared/userimage";
import getUser from "@/hooks/useGetUser";
import ModalLayout from "@/components/shared/modalLayout";
import { IoAdd,IoClose } from "react-icons/io5";
import { Building2,Calendar,Image as ImageIcon } from "lucide-react";
import useHome from "@/features/home/hooks/useHome";
import UploadImage from "@/features/home/components/uploadImage";
import { useRouter } from "next/navigation";
import useCustomTheme from "@/hooks/useTheme";
import { EXTERNAL_LINKS,ROUTES } from "@/constants/urls";

export default function Createpost() {
  const { user } = getUser();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [fileIndex, setFileIndex] = useState(0);
  const toast = useToast();
  const router = useRouter();
  const { colorMode } = useColorMode();
  const isDark = colorMode === "dark";

  const {
    bodyTextColor,
    inputColor,
    mainBackgroundColor,
    borderColor,
    headerTextColor,
    inputtextColor,
    primaryColor,
  } = useCustomTheme();

  const cardBg = isDark ? "#181A20" : "#FFFFFF";
  const cardBorder = isDark
    ? "rgba(255,255,255,0.08)"
    : "rgba(15,23,42,0.08)";
  const composerBoxBg = isDark ? "#22252D" : "#F5F6FA";

  const {
    createPost,
    loadingCompress,
    isLoading,
    post,
    setPost,
    handleImagePicked,
    files,
    removeFile,
    emptyFiles,
    createPostWithFiles,
    uploadingfile,
    open,
    setOpen,
    setFiles,
    uploadProgress,
  } = useHome();

  const handlePick = React.useCallback(
    (data: FileList) => {
      handleImagePicked(data);
    },
    [handleImagePicked]
  );

  const clickHandler = () => {
    if (post?.trim()) {
      createPost({
        isGroup: false,
        text: post,
        type: "NO_IMAGE_POST",
        sourceId: user?.userId ?? "",
      });
    } else {
      toast({
        title: "Empty post",
        description: "Share your thoughts with the community first.",
        status: "warning",
        position: "top-right",
      });
    }
  };

  const closeHandler = () => {
    setOpen(false);
    setPost("");
    emptyFiles();
  };

  useEffect(() => {
    setPost("");
    emptyFiles();
    setFiles([]);
  }, [open]);

  const { user: userdata } = useDetails((state) => state);
  const hasText = Boolean(post?.trim());

  return (
    <Box w="full">
      <Flex
        w="full"
        p={["4", "5"]}
        gap="4"
        rounded="18px"
        flexDir="column"
        bg={cardBg}
        borderWidth="1px"
        borderColor={cardBorder}
        boxShadow={
          isDark
            ? "0 4px 20px rgba(0, 0, 0, 0.25)"
            : "0 2px 12px rgba(15, 23, 42, 0.04)"
        }
      >
        {/* Top Row: Avatar + Soft Gray Composer Box */}
        <Flex w="full" gap="3" alignItems="flex-start">
          <Box
            as="button"
            onClick={() => router.push(ROUTES.PROFILE(user?.userId ?? ""))}
            flexShrink={0}
          >
            <UserImage
              size="44px"
              fontWeight="600"
              font="14px"
              border="1.5px"
              allrounded={true}
              image={
                userdata?.data?.imgMain?.value
                  ? userdata?.data?.imgMain?.value
                  : user?.data?.imgMain?.value
              }
              data={userdata ?? user}
            />
          </Box>

          <Box
            flex="1"
            bg={composerBoxBg}
            rounded="14px"
            px="3.5"
            py="2.5"
            borderWidth="1px"
            borderColor="transparent"
            _focusWithin={{ borderColor: primaryColor }}
            transition="border-color 0.2s ease"
          >
            <Textarea
              value={post}
              onChange={(e) => setPost(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  clickHandler();
                }
              }}
              rows={2}
              resize="none"
              bg="transparent"
              color={headerTextColor}
              w="full"
              borderWidth="0px"
              outline="none"
              p="0"
              fontSize="14.5px"
              lineHeight="1.5"
              placeholder="Share your thoughts with the community..."
              _placeholder={{ color: bodyTextColor, opacity: 0.75 }}
            />
          </Box>
        </Flex>

        {/* Bottom Action Bar */}
        <Flex
          w="full"
          pt="3"
          borderTopWidth="1px"
          borderColor={cardBorder}
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap="3"
        >
          <Flex alignItems="center" gap={["3", "5"]} flexWrap="wrap">
            <Flex
              as="button"
              onClick={() => setOpen(true)}
              gap="1.5"
              alignItems="center"
              color={bodyTextColor}
              cursor="pointer"
              _hover={{ color: primaryColor }}
              transition="color 0.15s ease"
            >
              <ImageIcon size={16} />
              <Text fontSize="13px" fontWeight="500">
                Photo/Video
              </Text>
            </Flex>

            <Flex
              as="button"
              onClick={() => router.push(ROUTES.COMMUNITY)}
              gap="1.5"
              alignItems="center"
              color={bodyTextColor}
              cursor="pointer"
              _hover={{ color: primaryColor }}
              transition="color 0.15s ease"
            >
              <Building2 size={16} />
              <Text fontSize="13px" fontWeight="500">
                Business
              </Text>
            </Flex>

            <Flex
              as="button"
              onClick={() => {
                const token = Cookies.get("chase_token");
                window.location.href = EXTERNAL_LINKS.EVENT_PAGE_LIST({
                  theme: colorMode,
                  token,
                });
              }}
              gap="1.5"
              alignItems="center"
              color={bodyTextColor}
              cursor="pointer"
              _hover={{ color: primaryColor }}
              transition="color 0.15s ease"
            >
              <Calendar size={16} />
              <Text fontSize="13px" fontWeight="500">
                Event
              </Text>
            </Flex>
          </Flex>

          <Button
            onClick={clickHandler}
            disabled={isLoading}
            h="36px"
            px="5"
            rounded="full"
            bg="#5D70F9"
            color="white"
            fontSize="13px"
            fontWeight="600"
            opacity={hasText ? 1 : 0.85}
            _hover={{ opacity: 0.92 }}
            transition="all 0.15s ease"
          >
            {isLoading ? <Spinner size="xs" color="white" /> : "Create Post"}
          </Button>
        </Flex>
      </Flex>

      <ModalLayout open={open} rounded="24px" size="lg" close={closeHandler}>
        <Flex
          position="relative"
          bg={mainBackgroundColor}
          p="5"
          flexDir="column"
          gap="4"
        >
          {uploadingfile && (
            <Flex
              position="absolute"
              justifyContent="center"
              px="4"
              gap="2"
              alignItems="center"
              zIndex={30}
              inset="0px"
              bg="#000000c3"
            >
              <Progress
                w="full"
                hasStripe
                value={uploadProgress}
                h="35px"
                rounded="2xl"
              />
              {loadingCompress ? (
                <Text position="absolute" inset="auto" zIndex={20} color="black">
                  Compressing...
                </Text>
              ) : (
                <Text color="white">{uploadProgress}%</Text>
              )}
            </Flex>
          )}

          <Flex alignItems="center" justifyContent="space-between">
            <Text fontSize="16px" fontWeight="700" color={headerTextColor}>
              Create Post
            </Text>
            <Box as="button" onClick={closeHandler} cursor="pointer">
              <IoClose size="22px" />
            </Box>
          </Flex>

          <Flex
            pos="relative"
            w="full"
            bg={inputColor}
            color={inputtextColor}
            gap="2"
            alignItems="center"
            p="2.5"
            rounded="14px"
          >
            <Box w="fit-content" flexShrink={0}>
              <UserImage
                size="36px"
                fontWeight="500"
                font="14px"
                border="1.5px"
                allrounded={true}
                image={user?.data?.imgMain?.value}
                data={user}
              />
            </Box>
            <Input
              value={post}
              onChange={(e) => setPost(e.target.value)}
              h="40px"
              w="full"
              bg="transparent"
              borderWidth="0px"
              outline="none"
              placeholder="Share your thoughts with the community..."
            />
          </Flex>

          <Flex w="full" h="300px" rounded="14px" overflow="hidden">
            <UploadImage
              handleImagePicked={handleImagePicked}
              files={files}
              fileIndex={fileIndex}
              setFileIndex={setFileIndex}
            />
          </Flex>

          <Flex w="full" alignItems="center" gap="3">
            {files && files.length > 0 && (
              <Flex flex="1" overflowX="auto">
                <Flex w="fit-content" py="1" gap="3">
                  {files.map((item: File, index: number) => (
                    <Flex
                      key={index}
                      w="12"
                      h="12"
                      rounded="lg"
                      borderWidth={fileIndex === index ? "2px" : "1px"}
                      borderColor={fileIndex === index ? primaryColor : borderColor}
                      pos="relative"
                      justifyContent="center"
                      alignItems="center"
                    >
                      <Flex
                        as="button"
                        onClick={() => removeFile(index)}
                        w="4"
                        h="4"
                        color="white"
                        bg="black"
                        rounded="full"
                        justifyContent="center"
                        alignItems="center"
                        pos="absolute"
                        top="-1"
                        right="-1"
                        zIndex={10}
                      >
                        <IoClose size="14px" />
                      </Flex>
                      {files[index].type.startsWith("video") ? (
                        <video controls width="100%" height="100%">
                          <source src={URL.createObjectURL(item)} type="video/*" />
                        </video>
                      ) : (
                        <Image
                          src={URL.createObjectURL(item)}
                          alt="image"
                          width="100%"
                          height="100%"
                          rounded="lg"
                          objectFit="cover"
                        />
                      )}
                    </Flex>
                  ))}
                  <Flex
                    justifyContent="center"
                    alignItems="center"
                    as="button"
                    onClick={() => inputRef.current?.click()}
                    w="12"
                    h="12"
                    rounded="lg"
                    borderWidth="1px"
                    borderColor={borderColor}
                    pos="relative"
                  >
                    <input
                      hidden
                      type="file"
                      accept="image/*, video/*"
                      ref={inputRef}
                      onChange={(e) => handlePick(e.target.files as FileList)}
                    />
                    <IoAdd size="22px" />
                  </Flex>
                </Flex>
              </Flex>
            )}

            <Button
              onClick={createPostWithFiles}
              px="6"
              h="40px"
              rounded="full"
              bg="#5D70F9"
              color="white"
              ml="auto"
              fontWeight="600"
              fontSize="14px"
              _hover={{ opacity: 0.92 }}
            >
              {isLoading || uploadingfile ? (
                <Spinner size="sm" color="white" />
              ) : (
                "Create Post"
              )}
            </Button>
          </Flex>
        </Flex>
      </ModalLayout>
    </Box>
  );
}
