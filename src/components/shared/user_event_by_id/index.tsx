"use client"
import InfiniteScrollerComponent from '@/hooks/useInfiniteScroller';
import { URLS } from '@/constants/urls';
import { Grid,GridItem,Skeleton } from '@chakra-ui/react';
import LoadingAnimation from '@/components/shared/loadingAnimation';
import EventCardNew from '@/components/shared/event_card/eventCard';

interface Props {
    user_index: any,
    myevent?: boolean,
    profile?: boolean,
}

function GetEventById(props: Props) {
    const {
        user_index
    } = props

    const { results, isLoading, ref, isRefetching } = InfiniteScrollerComponent({ url: URLS.JOINED_EVENT + user_index, limit: 10, filter: "id" })

    return (
        <LoadingAnimation loading={isLoading} customLoader={
            <Grid width={["full", "full", "full", "full", "full"]} templateColumns={['repeat(2, 1fr)', 'repeat(2, 1fr)', 'repeat(2, 1fr)', 'repeat(3, 1fr)', 'repeat(4, 1fr)']} gap={5}>
                <GridItem maxWidth={["full", "full", "full", "full", "full"]}  >
                    <Skeleton w={"full"} roundedBottom={["32px", "32px", "32px", "32px", "32px"]} roundedTopLeft={"32px"} height={"400px"} />
                </GridItem>
                <GridItem maxWidth={["full", "full", "full", "full", "full"]}  >
                    <Skeleton w={"full"} roundedBottom={["32px", "32px", "32px", "32px", "32px"]} roundedTopLeft={"32px"} height={"400px"} />
                </GridItem>
                <GridItem maxWidth={["full", "full", "full", "full", "full"]}  >
                    <Skeleton w={"full"} roundedBottom={["32px", "32px", "32px", "32px", "32px"]} roundedTopLeft={"32px"} height={"400px"} />
                </GridItem>
                <GridItem maxWidth={["full", "full", "full", "full", "full"]}  >
                    <Skeleton w={"full"} roundedBottom={["32px", "32px", "32px", "32px", "32px"]} roundedTopLeft={"32px"} height={"400px"} />
                </GridItem>
                <GridItem maxWidth={["full", "full", "full", "full", "full"]}  >
                    <Skeleton w={"full"} roundedBottom={["32px", "32px", "32px", "32px", "32px"]} roundedTopLeft={"32px"} height={"400px"} />
                </GridItem>
            </Grid>
        } refeching={isRefetching} length={results?.length} >
            <>
                <Grid width={["full", "full", "full", "full", "full"]} templateColumns={['repeat(2, 1fr)', 'repeat(2, 1fr)', 'repeat(2, 1fr)', 'repeat(3, 1fr)', 'repeat(4, 1fr)']} gap={[2, 2, 4]}>
                    {results?.map((event: any, i: number) => {
                        if (results.length === i + 1) {
                            if ((i + 1) >= 30) {
                                return (
                                    <GridItem key={i + "last"} w={["full", "full", "full", "full", "full"]}  >
                                        <EventCardNew event={event} />
                                    </GridItem>
                                )
                            } else {
                                return (
                                    <GridItem ref={ref} key={i + "last"} w={["full", "full", "full", "full", "full"]}  >
                                        <EventCardNew event={event} />
                                    </GridItem>
                                )
                            }
                        } else {
                            return (
                                <GridItem key={i + "last"} w={["full", "full", "full", "full", "full"]}  >
                                    <EventCardNew event={event} />
                                </GridItem>
                            )
                        }
                    })}
                </Grid>
            </>
        </LoadingAnimation>
    )
}

export default GetEventById
