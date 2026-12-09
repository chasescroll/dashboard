import React from 'react';
import HeaderLayout from '@/features/profile/components/profile_header/header_layout';
import { PostGridIcon } from '@/svg';
import httpService from '@/lib/httpService';
import { useToast } from '@/lib/chakraCompat';
import { useQuery } from '@/lib/queryCompat';
import { URLS } from '@/constants/urls';

interface Props {
    user_index: string
}

function PostHeader(props: Props) {
    const {
        user_index
    } = props

    const toast = useToast()
    const [data, setData] = React.useState([] as any)
    // const router = useRouter()

    // react query
    const {  } = useQuery(['get-post'], () => httpService.get(URLS.GET_MEDIA_POST+user_index), {
        onError: (error: any) => {
            toast({
                status: "error",
                title: error.response?.data,
            });
        },
        onSuccess: (data) => {    
            setData(data.data); 
        }
    }) 

    return (
        <HeaderLayout name='Post' count={data?.totalElements} icon={<PostGridIcon />} link={`/dashboard/profile/${user_index}`} index={user_index} />
    )
}

export default PostHeader
