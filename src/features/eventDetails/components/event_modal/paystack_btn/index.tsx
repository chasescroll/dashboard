import { URLS } from '@/constants/urls';
import httpService from '@/lib/httpService';
import { useToast } from '@/lib/chakraCompat';
import React from 'react';
import { useMutation } from '@/lib/queryCompat';
import usePaystackStore from '@/store/usePaystack';
import useModalStore from '@/store/useModalSwitch';
import CustomButton from '@/components/custom/customButton';
// import useModalStore from '@/store/useModalSwitch';
// import { useRouter } from 'next/navigation';

interface Props {
    selectedCategory: any,
    ticketCount: any,
    datainfo: any,
}

function PayStackBtn(props: Props) {
    const {
        selectedCategory,
        ticketCount,
        datainfo
    } = props

    const toast = useToast()
    const PAYSTACK_KEY: any = process.env.NEXT_PUBLIC_PAYSTACK_KEY;

    const { setShowModal } = useModalStore((state) => state);


    const { setPaystackConfig } = usePaystackStore((state) => state);

    const payForTicket = useMutation({
        mutationFn: (data: any) => httpService.post(URLS.CREATE_TICKET, data),
        onSuccess: (data: any) => {
            setPaystackConfig({
                publicKey: PAYSTACK_KEY,
                email: data?.data?.content?.email,
                amount: (Number(data?.data?.content?.orderTotal) * 100), //Amount is in the country's lowest currency. E.g Kobo, so 20000 kobo = N200
                reference: data?.data?.content?.orderCode
            });
            setShowModal(false)


        },
        onError: (error) => {
            // console.log(error);
            toast({
                title: 'Error',
                description: "Error Creating Ticket",
                status: 'error',
                isClosable: true,
                duration: 5000,
                position: 'top-right',
            });
        },
    });

    const clickHandler = React.useCallback(() => {
        payForTicket.mutate({
            eventID: datainfo?.id,
            ticketType: selectedCategory,
            numberOfTickets: ticketCount
        })
    }, [payForTicket]) 

    return (
        <>
            {/* <Button disabled={payForTicket?.isLoading} loading={payForTicket?.isLoading} onClick={clickHandler} as={"button"} mt={"4"} width={"full"} h={"full"} >
                <Flex h={"100px"} justifyContent={"center"} alignItems={"center"} >
                    <PayStackLogo />
                </Flex>
            </Button> */}

            <CustomButton disabled={payForTicket?.isLoading} loading={payForTicket?.isLoading} onClick={clickHandler} text='Pay now' width={["full", "full"]} />
        </>
    )
}

export default PayStackBtn
