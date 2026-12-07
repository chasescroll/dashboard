import { Flex } from '@chakra-ui/react';
import { useColorMode } from '@/lib/chakraCompat';
import NetworkHeader from '@/features/profile/components/profile_header/network_header';
import EventHeader from '@/features/profile/components/profile_header/event_header';
import CommunityHeader from '@/features/profile/components/profile_header/community_header';
import PostHeader from '@/features/profile/components/profile_header/post_header';
import useCustomTheme from '@/hooks/useTheme';
import FundrasierHeader from '@/features/profile/components/profile_header/fundraiser';

interface Props {
    user_index: string
}

function ProfileHeader(props: Props) {
    const {
        user_index
    } = props

    const {
        bodyTextColor,
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
    } = useCustomTheme();
    const { colorMode, toggleColorMode } = useColorMode();

    return (
        <Flex w={"full"} pb={"3"} >
            <Flex bgColor={mainBackgroundColor} justifyContent={"space-between"} borderBottomWidth={"2px"} borderBottomColor={borderColor} pt={"3"} px={["4", "4"]} w={"full"} overflowX={"auto"} >
                {/* <HeaderLayout name='Posts' count='230' icon={<PostGridIcon />} link='' />  */}
                <Flex w={"auto"} gap={"3"} alignItems={"center"} >
                    <PostHeader user_index={user_index} />
                    <NetworkHeader user_index={user_index} />
                    <EventHeader user_index={user_index} />
                    <CommunityHeader user_index={user_index} />
                    <FundrasierHeader user_index={user_index} />
                </Flex>
            </Flex>
        </Flex>
    )
}

export default ProfileHeader
