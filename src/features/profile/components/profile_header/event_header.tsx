import React from 'react';
import HeaderLayout from '@/features/profile/components/profile_header/header_layout';
import { EventsIcon } from '@/svg';
import httpService from '@/lib/httpService';
import { useToast } from '@/lib/chakraCompat';
import { useRouter } from 'next/navigation';
import { useQuery } from '@/lib/queryCompat';
import { URLS } from '@/constants/urls';

interface Props {
    user_index: string
}

function EventHeader(props: Props) {
    const {
        user_index
    } = props

    const toast = useToast()
    const [data, setData] = React.useState([] as any)
    const router = useRouter()

    // react query
    const {  } = useQuery(['get-joined-events'], () => httpService.get(URLS.JOINED_EVENT+user_index), {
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
        <HeaderLayout name='Event' count={data?.totalElements} icon={<EventsIcon />} link={`/dashboard/profile/${user_index}/event`} />
    )
}

export default EventHeader
