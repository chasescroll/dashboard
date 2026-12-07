import useCustomTheme from '@/hooks/useTheme';
import { Text } from '@chakra-ui/react';
import { DrawerFooter,DrawerHeader,DrawerOverlay,DrawerCloseButton,DrawerContent,Drawer,DrawerBody } from '@/lib/chakraCompat';
import { useState } from 'react';
import CommentInput from '@/features/home/components/commentInput';
import CommentList from '@/features/home/components/commentList';
import { IMediaContent } from '@/types/mediaPost';
import { useDetails } from '@/store/useUserDetails';

export default function BottomSheetComment({ open, setOpen, content, liked, loadingLikes, count, likesHandle, numberComments }: {
    open: boolean, 
    setOpen: any,
    content: IMediaContent,
    loadingLikes?: any,
    likesHandle?: any,
    liked?: any,
    numberComments?: string
    count?: any,
}) {


    const {
        mainBackgroundColor,
        borderColor,
    } = useCustomTheme();
 
    const { user } = useDetails((state) => state);
    const [show, setShow] = useState(true)
    const [replyData, setReplyData] = useState({} as any)

    return ( 
        <Drawer
            isOpen={open}
            placement="bottom"
            size={"full"}
            onClose={setOpen}
        >
            <DrawerOverlay />
            <DrawerContent paddingX={"0px"} >
                <DrawerCloseButton />
                <DrawerHeader><Text fontWeight={"500"} fontSize={"16px"} >Comments</Text></DrawerHeader>

                <DrawerBody>
                    <CommentList user={user} mobile={true} replyData={replyData} setReply={setReplyData} data={content} showInput={setShow} />
                </DrawerBody>

                <DrawerFooter>

                    <CommentInput
                        open={open}
                        setShow={setShow}
                        replyData={replyData}
                        data={content}
                        user={user}
                        setReplyData={setReplyData}
                    />
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}
