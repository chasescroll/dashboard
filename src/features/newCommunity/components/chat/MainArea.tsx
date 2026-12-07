import { Box,Button,Spinner,VStack,Flex,Text } from '@chakra-ui/react';
import { Pin, Users } from 'lucide-react';
import { useColorMode } from '@/components/ui/color-mode';
import React,{ useRef } from 'react';
import CommunityChatHeader from '@/features/newCommunity/components/chat/Header';
import httpService from '@/lib/httpService';
import { useQuery } from '@/lib/queryCompat';
import { URLS } from '@/constants/urls';
import { IMediaContent } from '@/types/mediaPost';
import { PaginatedResponse } from '@/types/paginatedResponse';
import { uniqBy } from 'lodash';
import { useDetails } from '@/store/useUserDetails';
import MessageCard from '@/features/newCommunity/components/chat/MessageCard';
import { useCommunityPageState } from '@/features/community/components/chat/state';
import EventCard from '@/features/newCommunity/components/chat/EventCard';
import AddEventsModal from '@/features/modals/components/community/AddEventsModal';
import useCustomTheme from "@/hooks/useTheme";
import CommunityTextArea from '@/features/newCommunity/components/chat/TextArea';
import LoadingAnimation from '@/components/shared/loadingAnimation';
import { BsArrowLeftCircle,BsArrowRightCircle } from 'react-icons/bs';
import useCommunityEvent from '@/features/newCommunity/hooks/communityEvent';

interface IProps {
    setShow: any,
}

function MainArea({ setShow }: IProps) {
    const { activeCommunity, setAll, messages, pageNumber, hasNext, showEvents, events } = useCommunityPageState((state) => state);

    const [posts, setPosts] = React.useState<IMediaContent[]>([]);
    const [showEventModal, setShowEventModal] = React.useState(false);
    const [len, setLen] = React.useState(messages?.length);

    const ref: any = useRef(null);

    const scroll = (scrolloffset: number) => {
        ref.current.scrollLeft += scrolloffset
    };

    const { communityEvent } = useCommunityEvent()

    const {
        bodyTextColor,
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
    } = useCustomTheme();
    const { colorMode, toggleColorMode } = useColorMode();

    const intObserver = React.useRef<IntersectionObserver>(null);


    const { userId: myId } = useDetails((state) => state)

    // queries
    const { isLoading, isRefetching, refetch } = useQuery([`getMessage-${activeCommunity?.id}`, activeCommunity?.id, pageNumber], () => httpService.get(`${URLS.GET_GROUP_MESSAGES}`, {
        params: {
            groupID: activeCommunity?.id,
            page: pageNumber
        }
    }), {
        enabled: activeCommunity !== null,
        refetchOnMount: true,
        onSuccess: (data) => {
            const item: PaginatedResponse<IMediaContent> = data.data;
            if (item?.content?.length > 0) {
                if (item.content[0].sourceId !== activeCommunity?.id) {
                    setAll({ messages: item.content });
                } else {
                    if (messages.length > 0) {
                        const arr = [...messages];
                        arr?.unshift(...item?.content)
                        setAll({ messages: uniqBy(arr, 'id'), hasNext: item.last ? false : true });

                    } else {
                        setAll({ messages: uniqBy(item?.content, 'id'), hasNext: item.last ? false : true });
                    }
                }
            }

        },
        onError: (error: any) => { }
    });

    const lastChildRef = React.useCallback((post: any) => {
        if (isLoading) return;
        if (intObserver.current) intObserver.current.disconnect();
        intObserver.current = new IntersectionObserver((posts) => {
            if (posts[0].isIntersecting && hasNext) {
                setAll({ pageNumber: pageNumber + 1 });
                //setPageNumber(prev => prev + 1);
            }
        });
        if (post) intObserver.current.observe(post);
    }, [isLoading, setAll, pageNumber, hasNext]);

    if (activeCommunity === null) {
        return (
            <Flex
                w="full"
                h="full"
                bg={colorMode === "dark" ? "#14161B" : "#FAFBFD"}
                justifyContent="center"
                alignItems="center"
                flexDir="column"
                px="6"
                textAlign="center"
                gap="3"
            >
                <Flex
                    w="64px"
                    h="64px"
                    rounded="full"
                    bg={colorMode === "dark" ? "rgba(93,112,249,0.18)" : "#EEF0FF"}
                    color={primaryColor}
                    alignItems="center"
                    justifyContent="center"
                >
                    <Users size={28} />
                </Flex>
                <Text fontSize="18px" fontWeight="700" color={colorMode === "dark" ? "white" : "#111827"}>
                    Your Communities
                </Text>
                <Text fontSize="13.5px" color={bodyTextColor} maxW="320px">
                    Select a community from the list to view posts and start conversations with members.
                </Text>
            </Flex>
        )
    }
    return (
        <Flex w={"full"} h={"100%"} pos={"relative"}  overflowY={"hidden"} flexDirection={"column"} >
            <Flex w={"full"} bgColor={mainBackgroundColor} pos={"relative"} zIndex={"10"} h={"fit-content"} >
                <CommunityChatHeader />
                <AddEventsModal isOpen={showEventModal} onClose={() => setShowEventModal(false)} />
            </Flex>
            {/* In-flow Pinned Events Bar when viewing pinned events */}
            {showEvents && communityEvent.length > 0 && (
                <Flex
                    w="full"
                    flexDir="column"
                    flexShrink={0}
                    bg={colorMode === "dark" ? "#181A20" : "#FFFFFF"}
                    borderBottomWidth="1px"
                    borderBottomColor={borderColor}
                    px={{ base: "3", md: "5" }}
                    pt="3"
                    pb="3"
                    gap="2"
                >
                    <Flex w="full" alignItems="center" justifyContent="space-between" gap="2">
                        <Flex alignItems="center" gap="1.5" color={primaryColor}>
                            <Pin size={14} />
                            <Text fontSize="12.5px" fontWeight="700" color={colorMode === "dark" ? "#F3F4F6" : "#111827"}>
                                Pinned Events ({communityEvent.length})
                            </Text>
                        </Flex>
                        {activeCommunity.creator.userId === myId && (
                            <Button
                                size="xs"
                                h="28px"
                                px="3"
                                rounded="full"
                                bg={colorMode === "dark" ? "rgba(93, 112, 249, 0.18)" : "#EEF0FF"}
                                color={primaryColor}
                                _hover={{ bg: primaryColor, color: "white" }}
                                fontSize="11.5px"
                                fontWeight="700"
                                gap="1"
                                onClick={() => setShowEventModal(true)}
                            >
                                <Pin size={12} />
                                Pin Event
                            </Button>
                        )}
                    </Flex>

                    <Flex w="full" alignItems="center" gap="2">
                        <Flex
                            as="button"
                            display={[communityEvent.length > 3 ? "flex" : "none", communityEvent.length > 4 ? "flex" : "none", communityEvent.length > 5 ? "flex" : "none"]}
                            color={bodyTextColor}
                            _hover={{ color: primaryColor }}
                            onClick={() => scroll(-320)}
                            justifyContent="center"
                            alignItems="center"
                            flexShrink={0}
                            cursor="pointer"
                        >
                            <BsArrowLeftCircle size="22px" />
                        </Flex>
                        <Box
                            ref={ref}
                            w="full"
                            overflowX="auto"
                            pt="2.5"
                            pb="1"
                            scrollBehavior="smooth"
                            css={{
                                "::-webkit-scrollbar": { display: "none" },
                            }}
                        >
                            <Flex w="max-content" alignItems="stretch">
                                {communityEvent.map((item: any, i: number) => (
                                    <EventCard
                                        event={item}
                                        userId={activeCommunity?.creator?.userId}
                                        communityId={activeCommunity?.id}
                                        key={item?.id ?? i.toString()}
                                        index={i}
                                    />
                                ))}
                            </Flex>
                        </Box>
                        <Flex
                            as="button"
                            display={[communityEvent.length > 3 ? "flex" : "none", communityEvent.length > 4 ? "flex" : "none", communityEvent.length > 5 ? "flex" : "none"]}
                            color={bodyTextColor}
                            _hover={{ color: primaryColor }}
                            onClick={() => scroll(320)}
                            justifyContent="center"
                            alignItems="center"
                            flexShrink={0}
                            cursor="pointer"
                        >
                            <BsArrowRightCircle size="22px" />
                        </Flex>
                    </Flex>
                </Flex>
            )}

            {/* Floating Pin Event button only when Pinned Events strip is hidden */}
            {(!showEvents || communityEvent.length === 0) && activeCommunity.creator.userId === myId && (
                <Box width="fit-content" pos="absolute" top="84px" right="4" zIndex="15">
                    <Button
                        size="sm"
                        h="34px"
                        px="3"
                        rounded="full"
                        bg={colorMode === "dark" ? "#1C1F26" : "#FFFFFF"}
                        color={primaryColor}
                        borderWidth="1px"
                        borderColor={borderColor}
                        boxShadow="0 2px 10px rgba(15, 23, 42, 0.1)"
                        _hover={{ bg: primaryColor, color: "white", borderColor: primaryColor }}
                        fontSize="12px"
                        fontWeight="700"
                        gap="1.5"
                        onClick={() => setShowEventModal(true)}
                    >
                        <Pin size={13} />
                        Pin Event
                    </Button>
                </Box>
            )}
            <Box
                flex="1"
                w="full"
                overflowY="auto"
                overflowX="hidden"
                bg={colorMode === "dark" ? "#14161B" : "#F8F9FC"}
            >
                <Flex
                    w="full"
                    minH="100%"
                    flexDir="column"
                    justifyContent="flex-end"
                    px={{ base: "3", md: "5" }}
                    py="5"
                    pt={(!showEvents || communityEvent.length === 0) && activeCommunity.creator.userId === myId ? "52px" : "20px"}
                >
                    <LoadingAnimation
                        loading={isLoading}
                        length={messages?.length}
                        emptyIcon={<Users size={24} />}
                        emptyTitle="No messages yet"
                        emptyDescription="Start the conversation in this community."
                    >
                        <Flex w="full" flexDir="column-reverse" gap="4" alignItems="stretch">
                            {activeCommunity !== null && messages.length > 0 && messages.map((item, index) => {
                                const isLast = index === messages.length - 1;
                                return (
                                    <MessageCard
                                        key={item?.id ?? index.toString()}
                                        refetch={refetch}
                                        index={index}
                                        id={isLast ? "lastMsg" : undefined}
                                        ref={isLast ? lastChildRef : undefined}
                                        message={item}
                                    />
                                );
                            })}
                        </Flex>
                    </LoadingAnimation>
                </Flex>
            </Box>
            <Flex width="full" flexShrink={0}>
                <CommunityTextArea />
            </Flex>
        </Flex>
    )
}

export default MainArea
