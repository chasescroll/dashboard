import { CashoutIcon,CashoutIconActive,FundWalletIcon,FundWalletIconActive,MiniTicketIcon,MiniWithdrawIcon,MiniWithdrawIconActive } from '@/svg';
import useCustomTheme from '@/hooks/useTheme';
import { EVENTPAGE_URL } from '@/constants/urls';
import { Flex,Text } from '@chakra-ui/react';
import { useRouter,useSearchParams } from 'next/navigation';

interface Props {
    tab: number,
    setTab: any,
    type?: boolean
}

function TabController(props: Props) {
    const {
        tab,
        setTab,
        type
    } = props

    const tab_list = [
        {
            name: "Buy Ticket",
            icon: <MiniTicketIcon />
        },
        {
            name: "Cash Out",
            icon: tab === 1 ? <CashoutIconActive /> : <CashoutIcon />
        },
        {
            name: "Fund Wallet",
            icon: tab === 2 ? <FundWalletIconActive /> : <FundWalletIcon />
        },
        {
            name: "History",
            icon: tab === 3 ? <MiniWithdrawIconActive /> : <MiniWithdrawIcon />
        },
    ]

    const router = useRouter();

    const {
        bodyTextColor,
    } = useCustomTheme();
    const newtheme = localStorage.getItem("chakra-ui-color-mode") as string
    const query = useSearchParams();
    const frame = query?.get('frame');

    const clickHandler = (item: any) => {
        if (item === 0) {
            window.location.href = `${EVENTPAGE_URL}/product/events${frame ? `?frame=true&theme=${newtheme}` : `?theme=${newtheme}`}`;
        } else {
            setTab(item)
        }
    }

    return (
        <Flex width={"full"} roundedBottom={"6px"} padding={"6px"} justifyContent={"space-around"} >
            {tab_list?.map((item: {
                name: string,
                icon: any
            }, index: number) => {
                return (
                    <Flex as={"button"} key={index} cursor={(item?.name === "Cash Out" || item?.name === "Fund Wallet") && type ? "not-allowed" :
                        "pointer"} opacity={(item?.name === "Cash Out" || item?.name === "Fund Wallet") && type ? "40%" :
                            ""} aria-disabled={(item?.name === "Cash Out" || item?.name === "Fund Wallet") && type ? true :
                                false} onClick={() => clickHandler(index)} flexDirection={"column"} alignItems={"center"} fontSize={"12px"} justifyContent={"center"} py={"2"} rounded={"6px"} width={"full"} color={tab === index ? type ? "brand.chasescrollYellow" : "white" : "#12299C"} borderColor={tab === index ? type ? "brand.chasescrollYellow" : "white" : "#12299C"} >

                        <Flex width={"40px"} height={"40px"} justifyContent={"center"} alignItems={"center"} rounded={"full"} color={bodyTextColor} >
                            {item?.icon}
                        </Flex>
                        <Text fontWeight={"medium"} fontSize={"10px"} mt={"2px"} color={"#121212"} >{item?.name}</Text>
                    </Flex>
                )
            })}
        </Flex>
    )
}

export default TabController
