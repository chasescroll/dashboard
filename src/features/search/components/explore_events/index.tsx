import LoadingAnimation from '@/components/shared/loadingAnimation'
import InfiniteScrollerComponent from '@/hooks/useInfiniteScroller'
import { Box,Flex } from '@chakra-ui/react'
import ExploreEventCard from '@/components/shared/event_card'
import useSearchStore from '@/store/useSearchData'

interface Props { 
    searchbar?: boolean
    landing?: boolean
}

function ExploreEvent(props: Props) {
    const { 
        searchbar, 
        landing
    } = props
 
    const searchValue = useSearchStore((state) => state.search);

    const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({ url: `/events/events?eventName=${searchValue}`, limit: 10, filter: "id" })
 
    return (
        <Box width={"full"}  >
            <LoadingAnimation loading={isLoading} refeching={isRefetching} length={results?.length} >
                <Flex gap={"4"}  flexDirection={"column"} > 
                    {results?.map((event: any, i: number) => {
                        if (results.length === i + 1) {
                            return ( 
                                <Box key={event?.userId} width={"full"} borderBottomColor={landing? "gray" : ""} borderBottomWidth={searchbar ? "1px" : "0px"} ref={ref} >
                                    <ExploreEventCard landingcolor={landing} searchbar={searchbar} event={event} />
                                </Box>
                            )
                        } else {
                            return (
                                <Box key={event?.userId} width={"full"} borderBottomColor={landing? "gray" : ""}  borderBottomWidth={searchbar ? "1px" : "0px"}  >
                                    <ExploreEventCard landingcolor={landing} searchbar={searchbar} event={event} />
                                </Box>
                            )
                        }
                    })}
                </Flex>
            </LoadingAnimation>
        </Box>
    )
}

export default ExploreEvent
