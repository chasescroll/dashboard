import React from 'react';
import HeaderLayout from '@/features/profile/components/profile_header/header_layout';
import { CommunitiesIcon } from '@/svg';
import httpService from '@/lib/httpService';
import { useToast } from '@/lib/chakraCompat';
import { useRouter } from 'next/navigation';
import { useQuery } from '@/lib/queryCompat';
import { URLS } from '@/constants/urls';

interface Props {
    user_index: string
}

function CommunityHeader(props: Props) {
    const {
        user_index
    } = props

    const toast = useToast()
    const [data, setData] = React.useState("" as any)
    const router = useRouter()

    // react query
    const {  } = useQuery(['get-joined-community'], () => httpService.get(URLS.GET_JOINED_GROUPS+ "?userID=" +user_index), {
        onError: (error: any) => { 
        },
        onSuccess: (data) => {  
            console.log(data);
            
            if(data){ 
                setData(data.data); 
            }
        }
    }) 

    return (
        <HeaderLayout name='Community' count={data?.totalElements} icon={<CommunitiesIcon />} link={`/dashboard/profile/${user_index}/community`} />
    )
}

export default CommunityHeader
