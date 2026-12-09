import { useColorMode } from "@/lib/chakraCompat";

import CreateCommunityComponent from '@/features/community/components/create_community';
import CommunityCard from '@/features/search/components/other_components/community_card';
import LoadingAnimation from '@/components/shared/loadingAnimation';
import ModalLayout from '@/components/shared/modalLayout';
import { AddIcon,OpenFolderIcon } from '@/svg';
import { useDetails } from '@/store/useUserDetails';
import InfiniteScrollerComponent from '@/hooks/useInfiniteScroller';
import { Box,Flex } from '@chakra-ui/react';
import { useState } from 'react';
import useCustomTheme from "@/hooks/useTheme";
import useDonationStore from '@/store/useDonationState';

interface Props { 
    index: number
}

function FunnelBtn(props: Props) {
    const { 
        index
    } = props

    const {
        bodyTextColor,
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
    } = useCustomTheme();
    const { colorMode, toggleColorMode } = useColorMode();

    const [open, setOpen] = useState(false)

    const [tab, setTab] = useState(0)
    const { userId: user_index } = useDetails((state) => state); 

    const { data, updateDontion } = useDonationStore((state) => state)

    const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({ url: `/group/group?creatorID=${user_index}`, limit: 10, filter: "id" })

    const clickHandler = (item: any) => {

        const clone = [...data]  

        clone[index] = {...clone[index], funnelID: item, funnelType: "COMMUNITY"} 

        updateDontion(clone)
        setOpen(false)
    } 

    return (
        <>
            <Flex as={"button"} onClick={() => setOpen(true)} fontWeight={"medium"} color={"green.500"} width={"fit-content"} gap={"1"} >
                <OpenFolderIcon />
                Select community funnel
            </Flex>
            <ModalLayout open={open} close={setOpen} size={"full"} title='Communities' bg={mainBackgroundColor} titlecolor={bodyTextColor}   >
                {tab === 0 && (
                    <Flex width={"full"} flexDir={"column"} px={"4"} >
                        <Flex as={"button"} color={bodyTextColor} onClick={()=> setTab(1)} width={"full"} py={"3"} justifyContent={"end"} alignItems={"center"} gap={"3"} pr={"12"} >
                            <AddIcon color={bodyTextColor} />
                            Add community
                        </Flex>
                        <Flex width={"full"} justifyContent={"center"} py={"6"}  >
                            <Flex width={["full", "600px"]} flexDirection={"column"} gap={"4"} >
                                <LoadingAnimation loading={isLoading} refeching={isRefetching} length={results?.length} >
                                    {results?.map((community: any, i: number) => {
                                        if (results?.length === i + 1) {
                                            return (
                                                <Box as='button' onClick={() => clickHandler(community?.id)} ref={ref} key={i} width={"full"} borderWidth={"1px"} px={"3"} _hover={{ backgroundColor: colorMode === 'light' ? "#f1f2ff":secondaryBackgroundColor }} roundedBottom={"2xl"} roundedTopLeft={"2xl"} >
                                                    <CommunityCard create={true} data={community} />
                                                </Box>
                                            )
                                        } else {
                                            return (
                                                <Box as='button' onClick={() => clickHandler(community?.id)} key={i} width={"full"} borderWidth={"1px"} px={"3"} _hover={{ backgroundColor:colorMode === 'light' ? "#f1f2ff":secondaryBackgroundColor }} roundedBottom={"2xl"} roundedTopLeft={"2xl"} >
                                                    <CommunityCard create={true} data={community} />
                                                </Box>
                                            )
                                        }
                                    })}
                                </LoadingAnimation>
                            </Flex>
                        </Flex>
                    </Flex>
                )}
                {tab === 1 && (
                    <CreateCommunityComponent create={true} setTab={setTab} />
                )}
            </ModalLayout>
        </>
    )
}

export default FunnelBtn
