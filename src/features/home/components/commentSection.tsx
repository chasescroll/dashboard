import { IMediaContent } from '@/types/mediaPost'
import { Flex } from '@chakra-ui/react'
import { useState } from 'react'
import VideoPlayer from '@/components/shared/general/VideoPlayer'
import { IMAGE_URL } from '@/constants/urls'
import ImageSlider from '@/features/modals/components/mediapostPages/ImageSlider'
import useCustomTheme from '@/hooks/useTheme'
import useGetUser from '@/hooks/useGetUser'
import CommentInput from '@/features/home/components/commentInput'
import CommentList from '@/features/home/components/commentList'
import { useRouter } from 'next/navigation'
import 'react-spring-bottom-sheet/dist/style.css'

interface IProps {
    content: IMediaContent,
    loadingLikes?: any,
    likesHandle?: any,
    liked?: any,
    count?: any,
    numberComments?: string,
    close: any
}

export default function CommentSection(props: IProps) {

    const {
        content,
        loadingLikes,
        likesHandle,
        liked,
        count,
        numberComments,
        close
    } = props

    const { user } = useGetUser()

    const {
        bodyTextColor,
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
        headerTextColor
    } = useCustomTheme();

    const [show, setShow] = useState(true)
    const [replyData, setReplyData] = useState({} as any)
    const router = useRouter()

    return (
        <Flex w={"full"} h={["100vh", "100vh", "70vh"]} gap={"4"} bg={mainBackgroundColor} position={"relative"} overflowY={"hidden"} flex={"1"} justifyContent={"space-between"} alignItems={"center"} px={"4"} pt={"4"} >
            <Flex w={"full"} h={"full"} alignItems={"center"} flexDirection={"column"} pb={"4"} gap={"4"}  >
                <Flex w={"full"} borderWidth={"0.5px"} rounded={"36px"} p={"4"} roundedTopRight={"0px"} borderColor={"#EEEEEE"} h={"full"} flexDir={"column"} >
                    {/* <Text >{content?.text}</Text> */}
                    {(content?.type === "WITH_IMAGE" || content?.type === "WITH_VIDEO_POST") &&
                        <Flex w={"full"} h={["236px", "236px", "236px", "full", "full"]} rounded={"16px"} roundedTopRight={"0px"}>
                            {content?.type === "WITH_VIDEO_POST" && (
                                <VideoPlayer
                                    src={`${IMAGE_URL}${content?.mediaRef}`}
                                    measureType="px"
                                />
                            )}
                            {content?.type === "WITH_IMAGE" && (
                                <ImageSlider links={content?.multipleMediaRef} type="feed" />
                            )}
                        </Flex>
                    }
                </Flex>
            </Flex>
            <Flex w={"full"} flexDir={"column"} h={"full"} position={"relative"} >
                <CommentList replyData={replyData} setReply={setReplyData} data={content} showInput={setShow} user={user} />

                <Flex w={"full"} h={"fit-content"} zIndex={"60"} mt={"auto"} bg={mainBackgroundColor} position={"sticky"} borderTopColor={borderColor} borderTopWidth={"1px"} bottom={"0px"} pt={"2"} pb={"3"} flexDir={"column"} gap={"0px"} alignItems={"start"} >

                    <CommentInput setShow={setShow} replyData={replyData} setReplyData={setReplyData} data={content} user={user} open={false} />

                </Flex>
            </Flex>
        </Flex>
    )
} 
