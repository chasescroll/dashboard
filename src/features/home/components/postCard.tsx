import { IMediaContent } from "@/types/mediaPost";
import {
Box,
Button,
Flex,
Image,
Link,Text
} from "@chakra-ui/react";
import { useState } from "react";
import UserImage from "@/components/shared/userimage";
import { textLimit } from "@/utils/textlimit";
import { capitalizeFLetter } from "@/utils/capitalLetter";
import { URLS } from "@/constants/urls";
import VideoPlayer from "@/components/shared/general/VideoPlayer";
import ImageSlider from "@/features/modals/components/mediapostPages/ImageSlider";
import useCustomTheme from "@/hooks/useTheme";
import useHome from "@/features/home/hooks/useHome";
import ShareBtn from "@/components/shared/new_share_btn";
import ModalLayout from "@/components/shared/modalLayout";
import CustomText from "@/components/shared/general/Text";
import ReportUserModal from "@/features/modals/components/Home/ReportModal";
import CommentSection from "@/features/home/components/commentSection";
import { usePathname,useRouter,useSearchParams } from "next/navigation";
import moment from "moment";
import httpService from "@/lib/httpService";
import { useQuery } from "@/lib/queryCompat";
import { Heart,MessageCircle } from "lucide-react";
import { useColorMode } from "@/components/ui/color-mode";
import { IoArrowBack,IoCloseCircleOutline } from "react-icons/io5";
import { useDetails } from "@/store/useUserDetails";
import { IoIosMore } from "react-icons/io";
import BottomSheetComment from "@/features/home/components/bottomSheetComment";

export default function PostCard(props: IMediaContent) {
    const {
        user,
        comments,
        text,
        type,
        mediaRef,
        multipleMediaRef,
        likeStatus,
        likeCount,
        commentCount,
        id,
        timeInMilliseconds,
    } = props;

    const {
        bodyTextColor,
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
        headerTextColor,
    } = useCustomTheme();
    const { colorMode } = useColorMode();
    const cardBg = colorMode === "dark" ? "#181A20" : "#FFFFFF";
    const cardBorder =
        colorMode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)";
    const hoverBg =
        colorMode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.05)";

    const {
        likesHandle,
        loadingLikes,
        liked,
        setLiked,
        setLikeCount,
        likeCount: count,
        deletePost,
        deletingPost,
        deleteModal,
        setDeleteModal,
    } = useHome();

    const Id = localStorage.getItem("user_id");
    const [showReportModal, setShowReportModal] = useState(false);
    const [open, setOpen] = useState(false);
    const [openMobile, setOpenMobile] = useState(false);
    const [openImage, setOpenImage] = useState(false);
    const [numberComments, setNumberComments] = useState("");
    const [openComments, setOpenComments] = useState(false);
    const [textSize, setTextSize] = useState(100);

    let token = localStorage.getItem("token") + "";

    const query = useSearchParams();
    const typeName = query?.get("type");
    const typeID = query?.get("typeID");

    const { user: data } = useDetails((state) => state);

    const {} = useQuery(
        [`getPostById-${id}`, id],
        () => httpService.get(`${URLS.GET_POST_BY_ID}/${id}`),
        {
            onSuccess: (data: any) => {
                setLikeCount(data?.data?.likeCount);
                setLiked(data?.data?.likeStatus);
                setNumberComments(data?.data?.comments?.numberOfElements);
            },
        },
    );

    const pathname = usePathname();

    const router = useRouter();

    const deleteHandler = () => {
        setOpen(false);
        setDeleteModal(true);
    };

    const reportHandler = () => {
        setOpen(false);
        setShowReportModal(true);
    };

    const clickHandleLike = (id: string) => {
        if (token === null || data === null) {
            router?.push(`/share/auth/login?type=${typeName}&typeID=${typeID}`);
        } else {
            likesHandle(id);
        }
    };

    const clickHandleComment = () => {
        if (token === null || data === null) {
            router?.push(`/share/auth/login?type=${typeName}&typeID=${typeID}`);
        } else {
            setOpenComments(true);
        }
    };

    const clickHandleCommentMobile = () => {
        if (token === null || data === null) {
            router?.push(`/share/auth/login?type=${typeName}&typeID=${typeID}`);
        } else {
            setOpenMobile(true);
        }
    };

    return (
        <Flex
            w="full"
            bg={cardBg}
            borderRadius="20px"
            borderWidth="1px"
            borderColor={cardBorder}
            boxShadow={
                colorMode === "dark"
                    ? "0 4px 20px rgba(0, 0, 0, 0.2)"
                    : "0 2px 12px rgba(15, 23, 42, 0.04)"
            }
            _hover={{
                boxShadow:
                    colorMode === "dark"
                        ? "0 6px 24px rgba(0, 0, 0, 0.3)"
                        : "0 6px 24px rgba(15, 23, 42, 0.07)",
            }}
            transition="box-shadow 0.2s ease"
            p={["4", "5"]}
        >
            <Flex w="full" gap="3.5" flexDir="column">
                {/* Author Header */}
                <Flex
                    alignItems="center"
                    justifyContent="space-between"
                    gap="3"
                    h="fit-content"
                    w="full"
                >
                    <Flex alignItems="center" gap="2">
                        {pathname?.includes("share") && data?.email && (
                            <Box
                                as="button"
                                onClick={() => router.push("/dashboard")}
                            >
                                <IoArrowBack role="button" size="22px" />
                            </Box>
                        )}
                        <Flex
                            as="button"
                            onClick={() =>
                                router?.push(
                                    `/dashboard/profile/${user?.userId}`,
                                )
                            }
                            gap="3"
                            alignItems="center"
                            cursor="pointer"
                        >
                            <UserImage
                                size="42px"
                                data={user}
                                font="16px"
                                border="1.5px"
                                allrounded={true}
                                image={user?.data?.imgMain?.value}
                            />
                            <Flex
                                flexDir="column"
                                textAlign="left"
                                gap="0.5"
                            >
                                <Text
                                    fontSize="15px"
                                    fontWeight="700"
                                    color={headerTextColor}
                                    lineHeight="1.25"
                                >
                                    {textLimit(
                                        `${capitalizeFLetter(user?.firstName)} ${capitalizeFLetter(user?.lastName)}`.trim(),
                                        28,
                                    )}
                                </Text>
                                <Text fontSize="12px" color={bodyTextColor} lineHeight="1.25">
                                    {user?.username ? `@${textLimit(user.username, 18)} · ` : ""}
                                    {moment(timeInMilliseconds).fromNow()}
                                </Text>
                            </Flex>
                        </Flex>
                    </Flex>
                    {data?.email && (
                        <Flex
                            onClick={() => setOpen(true)}
                            as="button"
                            ml="auto"
                            w="34px"
                            h="34px"
                            rounded="full"
                            alignItems="center"
                            justifyContent="center"
                            cursor="pointer"
                            color={bodyTextColor}
                            _hover={{ bg: hoverBg, color: headerTextColor }}
                            transition="all 0.15s ease"
                        >
                            <IoIosMore size="20px" />
                        </Flex>
                    )}
                </Flex>

                {/* Post Caption (above media for clean editorial reading flow) */}
                {text && (
                    <Box px="0.5">
                        {text?.includes("https://") ||
                        text?.includes("http://") ||
                        text?.includes("www.") ? (
                            <Link
                                wordBreak="break-word"
                                href={text}
                                target="_blank"
                                textDecor="underline"
                                color={primaryColor}
                                fontSize="15px"
                                lineHeight="1.6"
                            >
                                {textLimit(text, 70)}
                            </Link>
                        ) : (
                            <Text
                                wordBreak="break-word"
                                fontSize="15px"
                                lineHeight="1.6"
                                color={headerTextColor}
                            >
                                {capitalizeFLetter(textLimit(text, textSize))}{" "}
                                {text?.length > 100 && (
                                    <span
                                        style={{
                                            color: primaryColor,
                                            fontWeight: "600",
                                            fontSize: "14px",
                                            cursor: "pointer",
                                        }}
                                        onClick={() =>
                                            setTextSize((prev) =>
                                                prev === 100
                                                    ? 10 * 100000000000
                                                    : 100,
                                            )
                                        }
                                        role="button"
                                    >
                                        {textSize === 100 ? "See more" : "Show less"}
                                    </span>
                                )}
                            </Text>
                        )}
                    </Box>
                )}

                {/* Media */}
                {mediaRef && (
                    <>
                        {(type === "WITH_IMAGE" ||
                            type === "WITH_VIDEO_POST") && (
                            <Flex
                                w="full"
                                h={["260px", "320px", "380px", "420px"]}
                                rounded="16px"
                                overflow="hidden"
                                bg={
                                    colorMode === "dark"
                                        ? "rgba(255,255,255,0.04)"
                                        : "rgba(15,23,42,0.03)"
                                }
                                borderWidth="1px"
                                borderColor={cardBorder}
                            >
                                {type === "WITH_VIDEO_POST" && (
                                    <VideoPlayer
                                        src={`${mediaRef ? mediaRef : multipleMediaRef[0]}`}
                                        measureType="px"
                                    />
                                )}
                                {type === "WITH_IMAGE" && (
                                    <Flex
                                        w="full"
                                        h="full"
                                        as="button"
                                        onClick={() =>
                                            setOpenImage(
                                                pathname?.includes("profile")
                                                    ? false
                                                    : true,
                                            )
                                        }
                                    >
                                        <ImageSlider
                                            links={multipleMediaRef}
                                            type="feed"
                                        />
                                    </Flex>
                                )}
                            </Flex>
                        )}
                    </>
                )}

                {/* Action Bar */}
                <Flex
                    w="full"
                    pt="3"
                    borderTopWidth="1px"
                    borderColor={cardBorder}
                    alignItems="center"
                    justifyContent="space-between"
                >
                    <Flex alignItems="center" gap="2">
                        <Flex
                            as="button"
                            aria-disabled={loadingLikes}
                            onClick={() => clickHandleLike(id)}
                            alignItems="center"
                            gap="2"
                            px="3"
                            h="34px"
                            rounded="full"
                            cursor="pointer"
                            bg={
                                liked === "LIKED"
                                    ? colorMode === "dark"
                                        ? "rgba(239, 68, 68, 0.16)"
                                        : "rgba(239, 68, 68, 0.08)"
                                    : "transparent"
                            }
                            color={liked === "LIKED" ? "#EF4444" : bodyTextColor}
                            _hover={{
                                bg:
                                    liked === "LIKED"
                                        ? "rgba(239, 68, 68, 0.16)"
                                        : hoverBg,
                            }}
                            transition="all 0.15s ease"
                        >
                            <Heart
                                size={18}
                                fill={liked === "LIKED" ? "#EF4444" : "none"}
                            />
                            <Text fontSize="13px" fontWeight="600">
                                {count || 0}
                            </Text>
                        </Flex>

                        <Flex
                            as="button"
                            display={["none", "none", "flex"]}
                            onClick={() => clickHandleComment()}
                            alignItems="center"
                            gap="2"
                            px="3"
                            h="34px"
                            rounded="full"
                            cursor="pointer"
                            color={bodyTextColor}
                            _hover={{ bg: hoverBg, color: primaryColor }}
                            transition="all 0.15s ease"
                        >
                            <MessageCircle size={18} />
                            <Text fontSize="13px" fontWeight="600">
                                {numberComments || 0}
                            </Text>
                        </Flex>

                        <Flex
                            as="button"
                            display={["flex", "flex", "none"]}
                            onClick={() => clickHandleCommentMobile()}
                            alignItems="center"
                            gap="2"
                            px="3"
                            h="34px"
                            rounded="full"
                            cursor="pointer"
                            color={bodyTextColor}
                            _hover={{ bg: hoverBg, color: primaryColor }}
                            transition="all 0.15s ease"
                        >
                            <MessageCircle size={18} />
                            <Text fontSize="13px" fontWeight="600">
                                {numberComments || 0}
                            </Text>
                        </Flex>
                    </Flex>
                </Flex>
            </Flex>
            <ModalLayout open={open} close={setOpen} size={"xs"}>
                <Flex w={"full"} flexDir={"column"} bg={mainBackgroundColor}>
                    <Flex
                        as={"button"}
                        w={"full"}
                        h={"60px"}
                        borderColor={borderColor}
                        borderBottomWidth={"1px"}
                        justifyContent={"center"}
                        alignItems={"center"}
                    >
                        <ShareBtn type="POST" id={id} istext={true} />
                    </Flex>
                    {user?.userId === Id && (
                        <Flex
                            onClick={() => deleteHandler()}
                            as={"button"}
                            w={"full"}
                            color={"#E90303"}
                            h={"60px"}
                            borderColor={borderColor}
                            borderBottomWidth={"1px"}
                            justifyContent={"center"}
                            alignItems={"center"}
                        >
                            Delete Content
                        </Flex>
                    )}
                    <Flex
                        onClick={() => reportHandler()}
                        as={"button"}
                        w={"full"}
                        h={"60px"}
                        borderColor={borderColor}
                        borderBottomWidth={"1px"}
                        justifyContent={"center"}
                        alignItems={"center"}
                    >
                        Report User
                    </Flex>
                    <Flex
                        onClick={() => setOpen(false)}
                        as={"button"}
                        w={"full"}
                        color={"#E90303"}
                        h={"60px"}
                        justifyContent={"center"}
                        alignItems={"center"}
                    >
                        Cancel
                    </Flex>
                </Flex>
            </ModalLayout>

            <ModalLayout open={deleteModal} close={setDeleteModal} size={"xs"}>
                <Flex
                    width="100%"
                    bg={mainBackgroundColor}
                    justifyContent={"center"}
                    height="100%"
                    alignItems={"center"}
                    gap={"3"}
                    p={"5"}
                    flexDir={"column"}
                >
                    <Image
                        alt="delete"
                        src="/assets/images/deleteaccount.svg"
                    />
                    <CustomText textAlign={"center"} fontSize={"20px"}>
                        Delete Post
                    </CustomText>
                    <CustomText textAlign={"center"} fontSize={"16px"}>
                        Are you sure you want to delete this Post? this action
                        cannot be undone.
                    </CustomText>

                    <Button
                        disabled={deletingPost}
                        loading={deletingPost}
                        onClick={() => deletePost(id)}
                        width="100%"
                        height="42px"
                        bg="red"
                        color="white"
                        variant="solid"
                    >
                        Delete
                    </Button>
                    <Button
                        onClick={() => setDeleteModal(false)}
                        width="100%"
                        height="42px"
                        borderWidth={"0px"}
                        variant="outline"
                        outlineColor={borderColor}
                    >
                        Cancel
                    </Button>
                </Flex>
            </ModalLayout>
            <ReportUserModal
                typeID={id}
                REPORT_TYPE="REPORT_USER"
                isOpen={showReportModal}
                onClose={() => setShowReportModal(false)}
            />
            <ModalLayout
                size={["full", "full", "6xl"]}
                open={openComments}
                close={setOpenComments}
            >
                <CommentSection
                    close={setOpenComments}
                    count={count}
                    liked={liked}
                    likesHandle={clickHandleLike}
                    loadingLikes={loadingLikes}
                    content={props}
                    numberComments={numberComments + ""}
                />
            </ModalLayout>
            <ModalLayout size={"2xl"} open={openImage} close={setOpenImage}>
                <Flex
                    bg={"black"}
                    flexDir={"column"}
                    w={"full"}
                    position={"relative"}
                >
                    <Box
                        zIndex={"10"}
                        onClick={() => setOpenImage(false)}
                        position={"absolute"}
                        top={"4"}
                        right={"4"}
                    >
                        <IoCloseCircleOutline size={"30px"} color="white" />
                    </Box>
                    <ImageSlider
                        objectFit={true}
                        limited={true}
                        links={multipleMediaRef}
                        type="feed"
                    />
                    {/* <Flex w={"full"} justifyContent={"end"} py={"4"} >
                        <CustomButton onClick={() => setOpenImage(false)} text={"Close"} width={"fit-content"} px={"7"} />
                    </Flex> */}
                </Flex>
            </ModalLayout>
            <BottomSheetComment
                open={openMobile}
                setOpen={setOpenMobile}
                count={count}
                liked={liked}
                likesHandle={clickHandleLike}
                loadingLikes={loadingLikes}
                content={props}
                numberComments={numberComments + ""}
            />
        </Flex>
    );
}
