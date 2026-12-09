import { EXTERNAL_LINKS } from "@/constants/urls";
import useEventStore from '@/store/useCreateEventState';
import { useDetails } from '@/store/useUserDetails';
import { Box,Flex } from '@chakra-ui/react';
import { useColorMode } from '@/lib/chakraCompat';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import useCustomTheme from "@/hooks/useTheme";
import CustomButton from '@/components/custom/customButton';

interface Props {
    btn?: boolean,
    mobile?: boolean
}

function CreateEventBtn(props: Props) {
    const {
        btn,
        mobile
    } = props

    const {
        bodyTextColor,
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
        headerTextColor
    } = useCustomTheme();
    const { colorMode, toggleColorMode } = useColorMode();

    const router = useRouter();
    const [open, setOpen] = useState(false)

    const { userId, email } = useDetails((state) => state);

    const { updateEvent } = useEventStore((state) => state);

    let token = localStorage.getItem("token")

    const clickHander = () => {
        if (token) {
            setOpen(true)
            updateEvent({
                picUrls: [
                    ""
                ],
                collaborators: [
                ],
                admins: [
                ],
                eventType: "",
                eventName: "",
                eventDescription: "",
                joinSetting: "public",
                locationType: "",
                currency: "NGN",
                currentPicUrl: "",
                eventFunnelGroupID: "",
                isPublic: true,
                isExclusive: false,
                mask: false,
                attendeesVisibility: true,
                minPrice: "",
                maxPrice: "",
                startTime: "",
                endTime: "",
                startDate: "",
                endDate: "",
                // expirationDate:null,
                location: {
                    toBeAnnounced: false,
                    locationDetails: "",
                    link: "",
                    address: "",
                    latlng: ""
                },
                productTypeData: [
                    // first is always standard
                    {
                        totalNumberOfTickets: "",
                        ticketPrice: "",
                        ticketType: "Regular",
                        minTicketBuy: "",
                        maxTicketBuy: "",
                        rerouteURL: ""
                    },
                ],
                acceptedAdmins: [],
                acceptedCollaborators: [],
                affiliates: [] as any
            })
            // window.location.href = EXTERNAL_LINKS.EVENT_PAGE_CREATE()
        } else {
            router.push("/auth")
        }
    }

    const openHandler = () =>{ 
        window.location.href = EXTERNAL_LINKS.EVENT_PAGE_CREATE()
        setOpen(false)
    }

    return (
    <Box w={"fit-content"} h={"fit-content"} >
            {!btn && !mobile && ( 
                <Flex onClick={() => openHandler()} as={"button"} w={["full", "full", "152px"]} ml={["0px", "0px", "auto"]} fontWeight={"medium"} border={"1px solid #3C41F0"} justifyContent={"center"} color={"brand.chasescrollBlue"} fontSize={"14px"} lineHeight={"20px"} height={"44px"} rounded={"8px"} alignItems={"center"} gap={"2"} >
                    Create Event
                </Flex>
            )}
            {btn && !mobile && (  
                <CustomButton onClick={() => openHandler()} pos={"relative"} zIndex={"20"} width={[" 110px ", "180px", "180px"]} 
                height={["40px", "50px", "50px"]} fontSize={"14px"} text={"Create Event"} borderRadius={"full"} />
            )}
            {!btn && mobile && (   
                <CustomButton onClick={() => clickHander()} fontSize={"xs"} pos={"relative"} height={"35px"} zIndex={"20"} width={"fit-content"} px={"3"} text={"Create Event"} borderRadius={"full"} />)
            }
            {/* {open && (
                <Flex zIndex={"110"} position={"absolute"} top={(btn || mobile) ? "70px": "0px"} flexDir={"column"} right={btn ? "6": mobile ? "3" :"0px"} maxW={"374px"} w={"full"} py={"4"} px={"6"} bg={mainBackgroundColor} rounded={'8px'} >
                    <Flex w={"full"} alignItems={"center"} justifyContent={"space-between"} >
                        <Flex role="button" onClick={() => router.push("/dashboard/home")} justifyContent={'center'} gap={"2"} >
                            <Image src='/assets/images/chasescroll-logo.png' width={"24px"} height={"24px"} alt='logo' />
                            <CustomText fontFamily={"DM-Medium"} fontSize='sm' color={bodyTextColor}>Chasecroll Event</CustomText>
                        </Flex>
                        <Box role='button' onClick={() => setOpen(false)} >
                            <IoClose size="20px" color={bodyTextColor} />
                        </Box>
                    </Flex>
                    <Flex as={"button"} onClick={() => openHandler()} w={"full"} py={"4"} mt={"8"} px={"2"} flexDir={"column"} rounded={"8px"} _hover={{ borderColor: "#5D70F9" }} border={"1px"} borderColor={"transparent"} >
                        <Flex gap={"1"} >
                            <Text color={colorMode === 'light' ? "#5465E0" : headerTextColor} fontWeight={"bold"} fontSize={"sm"} >Are you the owner of this event? </Text>
                            <IoArrowForward size={"18px"} color={bodyTextColor} />
                        </Flex>
                        <Text textAlign={"left"} color={bodyTextColor} mt={"2"} fontSize={"12px"} >As the event owner, you play a crucial role in decision making and receiving payments from attendees who buy tickets for this event.</Text>
                    </Flex> 
                </Flex>
            )}
            {open && (
                <Box position={"fixed"} onClick={() => setOpen(false)} inset={'0px'} zIndex={"1000"} bg={"black"} opacity={"90%"} />
            )} */}
        </Box>
    );
}

export default CreateEventBtn
