import { ClosedEyeIcon,OpenEyeIcon } from '@/svg';
import { URLS } from '@/constants/urls';
import httpService from '@/lib/httpService';
import { formatNumber } from '@/utils/numberFormat';
import { Box,Flex,Text } from '@chakra-ui/react';
import { useToast } from '@/lib/chakraCompat';
import React from 'react';
import { useQuery } from '@/lib/queryCompat';

interface Props {
    showEscrow: boolean
    currency?: string
}

function UserWalletAmount(props: Props) {
    const {
        showEscrow,
        currency
    } = props

    const [showText, setShowText] = React.useState(false)
    const [data, setData] = React.useState([] as any)
    const toast = useToast()

    // react query
    const { isLoading, isRefetching } = useQuery(['get-wallet-balance' + currency], () => httpService.get(URLS.GET_WALLET_BALANCE + "?currency=" + currency), {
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
        <Flex maxWidth={"full"} color={"#0C111C"} gap={"2"} alignItems={"center"} py={"4"} >
            {(!isLoading && !isRefetching) ? (
                <Text fontSize={"22px"} fontWeight={"600"} >{showEscrow ? formatNumber(showText ? data?.escrowBalances?.balance / 100 : "***", currency === "USD" ? "$" : "₦") : formatNumber(showText ? data?.walletBalances?.balance / 100 : "***", currency === "USD" ? "$" : "₦")}</Text>
            ): isRefetching ? (
                <Text fontSize={"22px"} fontWeight={"600"} >Refreshing...</Text>
            ): (
                <Text fontSize={"22px"} fontWeight={"600"} >Loading...</Text>
            )}
            <Box as={"button"} onClick={() => setShowText((prev) => !prev)} >
                {!showText ? <ClosedEyeIcon /> : <OpenEyeIcon />}
            </Box>
        </Flex>
    )
}

export default UserWalletAmount 
