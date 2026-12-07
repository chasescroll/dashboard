import React from 'react';
import HeaderLayout from '@/features/profile/components/profile_header/header_layout';
import { NetworkIcon } from '@/svg';
import httpService from '@/lib/httpService';
import { useToast } from '@/lib/chakraCompat';
import { useQuery } from '@/lib/queryCompat';
import { URLS } from '@/constants/urls';

interface Props {
    user_index: string
}

function NetworkHeader(props: Props) {
    const {
        user_index
    } = props

    const toast = useToast()
    const [data, setData] = React.useState([] as any) 
    
    // react query
    const { } = useQuery(['get-joined-network'], () => httpService.get(URLS.GET_USER_CONNECTION_LIST+""+user_index), {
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
        <HeaderLayout name='Network' count={data?.totalElements} icon={<NetworkIcon />} link={`/dashboard/profile/${user_index}/network`} />
    )
}

export default NetworkHeader
