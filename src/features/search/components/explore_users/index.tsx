import LoadingAnimation from '@/components/shared/loadingAnimation'
import InfiniteScrollerComponent from '@/hooks/useInfiniteScroller'
import { Box,Flex } from '@chakra-ui/react'
import PeopleCard from '@/features/search/components/other_components/people_card'
import useSearchStore from '@/store/useSearchData'

interface Props { }

function ExploreUser(props: Props) {
    const { } = props

    const searchValue = useSearchStore((state) => state.search);
    const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({ url: `/user/search-users?searchText=${searchValue}`, limit: 10, filter: "userId" })
  
    return (
        <Flex width={"full"} flexDirection={"column"} justifyContent={"center"} alignItems={"center"} >
            <LoadingAnimation length={results?.length} loading={isLoading} refeching={isRefetching} >
                {results?.map((person: any, i: number) => {
                    if (results.length === i + 1) {
                        return (
                            <Box key={person?.userId} width={"full"} ref={ref} >
                                <PeopleCard search={true} person={person}/> 
                            </Box>
                        )
                    } else {
                        return (
                            <Box key={person?.userId} width={"full"}>
                                <PeopleCard search={true} person={person}/> 
                            </Box>
                        )
                    }
                })}
            </LoadingAnimation>
        </Flex>
    )
}

export default ExploreUser
