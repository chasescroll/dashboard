import PeopleCard from '@/features/search/components/other_components/people_card';
import LoadingAnimation from '@/components/shared/loadingAnimation';
import InfiniteScrollerComponent from '@/hooks/useInfiniteScroller';
import { URLS } from '@/constants/urls';
import { Box,Flex } from '@chakra-ui/react';
import { useToast } from '@/lib/chakraCompat';
import React from 'react';

interface Props {
    user_index: string
}

function ConnectedUser(props: Props) {
    const {
        user_index
    } = props

    const toast = useToast()
    const [data, setData] = React.useState([] as any) 
    const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({ url: URLS.GET_USER_CONNECTION_LIST + user_index, limit: 10, filter: "userId" })
   

    return (
        <Flex width={["full", "450px"]} flexDirection={"column"} justifyContent={"center"} alignItems={"center"} >
            <LoadingAnimation withimg={true} length={results?.length} loading={isLoading} refeching={isRefetching} >
                {results?.map((person: any, i: number) => {
                    if (results.length === i + 1) {
                        return (
                            <Box key={person?.userId} width={"full"} ref={ref} >
                                <PeopleCard connects={true} userId={user_index} person={person} />
                            </Box>
                        )
                    } else {
                        return (
                            <Box key={person?.userId} width={"full"}>
                                <PeopleCard connects={true} userId={user_index} person={person} />
                            </Box>
                        )
                    }
                })} 
            </LoadingAnimation>
        </Flex>
    )
}

export default ConnectedUser
