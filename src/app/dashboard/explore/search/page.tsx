"use client"
import ExploreCommunity from '@/features/search/components/explore_communities'
import ExploreEvent from '@/features/search/components/explore_events'
import ExploreUser from '@/features/search/components/explore_users'
import TabController from '@/features/search/components/tab_controller'
import { Box,Flex } from '@chakra-ui/react'
import { useState } from 'react'

interface Props {}

function Search(props: Props) {
    const {} = props

    const [tab, setTab] = useState(0)

    return (
        <Flex width={"full"} overflowY={"auto"} justifyContent={"center"}   > 
            <Box width={["full", "full", "600px"]} px={"6"} position={"relative"} >
                <TabController tab={tab} setTab={setTab} />
                <Box width={"full"} py={"6"} > 
                    {tab === 0 && (
                        <ExploreUser />
                    )}
                    {tab === 1 && (
                        <ExploreEvent />
                    )}
                    {tab === 2 && (
                        <ExploreCommunity />
                    )}
                </Box>
            </Box>
        </Flex> 
    )
}

export default Search
