import LoadingAnimation from '@/components/shared/loadingAnimation'
import InfiniteScrollerComponent from '@/hooks/useInfiniteScroller'
import { Box,Flex } from '@chakra-ui/react'
import CommunityCard from '@/features/search/components/other_components/community_card'
import useSearchStore from '@/store/useSearchData'

interface Props { 
    searchbar?: boolean, 
    community?: boolean,
    searchData?: string
}

function ExploreCommunity(props: Props) {
    const { 
        searchbar,
        community,
        searchData
    } = props

    // const { search, setSearchValue } = useSearchStore((state) => state);
    const searchValue = useSearchStore((state) => state.search);

    const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({ url: `/group/find-groups?searchText=${community ? searchData : searchValue}`, limit: 10, filter: "id" })

    return (
        <Flex borderWidth={"0px"} width={"full"} flexDirection={"column"} gap={"2"} p={"3"} >
            <LoadingAnimation loading={isLoading} refeching={isRefetching} length={results?.length} >
                {results?.map((community: any, i: number) => {
                    if (results?.length === i + 1) {
                        return (
                            <Box ref={ref} key={i} width={"full"}>
                                <CommunityCard searchbar={searchbar} data={community} />
                            </Box>
                        )
                    } else {
                        return (
                            <Box key={i} width={"full"}>
                                <CommunityCard searchbar={searchbar} data={community} />
                            </Box>
                        )
                    }
                })}
            </LoadingAnimation>
        </Flex>
    )
}

export default ExploreCommunity
