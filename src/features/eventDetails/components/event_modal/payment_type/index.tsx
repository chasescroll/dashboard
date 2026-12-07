import { Box,Flex,Text } from '@chakra-ui/react'
import { BsChevronLeft } from 'react-icons/bs'
import PayStackBtn from '@/features/eventDetails/components/event_modal/paystack_btn'
import StripeBtn from '@/features/eventDetails/components/event_modal/stripe_btn'
import useStripeStore from '@/store/useStripeState'

interface Props { 
    click: any
    currency: string,
    data: any, 
    close?: any,
    selectedCategory: any,
    ticketCount: any, 
}

function PaymentType(props: Props) {
    const { 
        click,
        currency, 
        selectedCategory,
        ticketCount,
        data
    } = props

    const { modalTab, setModalTab } = useStripeStore((state: any) => state);

    return (
        <Box width={"full"} bg={"white"} px={"8"} py={"10"} >
            <Flex gap={"4"} alignItems={"center"} >
                <Box onClick={()=> setModalTab(1)} as='button' >
                    <BsChevronLeft color={"black"} size={"25px"} />
                </Box>
                <Text fontSize={"20px"} fontWeight={"bold"} textAlign={"center"} >Payment Options</Text>
            </Flex> 
            {currency !== "NGN" && (
                <StripeBtn selectedCategory={selectedCategory} datainfo={data} ticketCount={ticketCount}  />
            )}
            {currency === "NGN" && (
                <PayStackBtn selectedCategory={selectedCategory} datainfo={data} ticketCount={ticketCount}  />
            )}
        </Box>
    )
}

export default PaymentType
