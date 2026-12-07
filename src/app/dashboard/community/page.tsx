import { CommunityScreen } from '@/features/newCommunity/components'
import { Flex } from '@chakra-ui/react'

export default function Community() {
    return (
        <Flex w={"full"} h={"full"} overflow={"hidden"} >
            <CommunityScreen />
        </Flex>
    )
}
