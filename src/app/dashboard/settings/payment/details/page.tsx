"use client"
import DetailCard from '@/features/settings/components/payment_component/detail_card';
import useCustomTheme from '@/hooks/useTheme';
import { Box } from '@chakra-ui/react';

interface Props { }

function PaymentDetails(props: Props) {
    const { } = props

    const { 
        mainBackgroundColor, 
    } = useCustomTheme(); 

    return ( 
        <Box width={"full"} pb={'6px'} borderRadius={'10px'} >
            <DetailCard />
        </Box>
    )
}

export default PaymentDetails
