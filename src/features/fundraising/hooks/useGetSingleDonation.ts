import { IDonationList } from "@/types/donation";
import httpService from "@/lib/httpService";
import React from "react";
import { useQuery } from "@/lib/queryCompat";

const useGetSingleDonationList = (id?: string) => {

 
    const [singleData, setSingleData] = React.useState<IDonationList>({} as IDonationList);

    const { isLoading, isRefetching, refetch } = useQuery(
        ["getDonationsingleList", id],
        () => httpService.get(`/fund-raiser/single/${id}`),
        { 
            onSuccess: (data) => {   
                    setSingleData(data?.data) 
            },
        },
    );

    return { 
        isLoading,
        singleData,
        refetch
    };
}

export default useGetSingleDonationList