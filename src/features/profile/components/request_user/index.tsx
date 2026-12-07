import PeopleCard from '@/features/search/components/other_components/people_card'
import LoadingAnimation from '@/components/shared/loadingAnimation'
import InfiniteScrollerComponent from '@/hooks/useInfiniteScroller'
import { URLS } from '@/constants/urls'
import { Flex,Box } from '@chakra-ui/react'

interface Props {}

function RequestUser(props: Props) {
    const {} = props
    const { data, results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({ url: URLS.FRIEND_REQUEST, limit: 10, filter: "id" })
 
    return (
        <Flex width={["full", "450px"]} flexDirection={"column"} justifyContent={"center"} alignItems={"center"} >
            <LoadingAnimation withimg={true} length={results?.length} loading={isLoading} refeching={isRefetching} >
                {results?.map((person: any, i: number) => {
                    if (results.length === i + 1) {
                        return (
                            <Box key={person?.userId} width={"full"} ref={ref} >
                                <PeopleCard index={person?.id} request={true} person={person?.fromUserID}/> 
                            </Box>
                        )
                    } else {
                        return (
                            <Box key={person?.userId} width={"full"}>
                                <PeopleCard index={person?.id} request={true} person={person?.fromUserID}/> 
                            </Box>
                        )
                    }
                })}
            </LoadingAnimation>
        </Flex>
    )
}

export default RequestUser
