"use client"
import CreateEventHeader from '@/features/createEvent/components/create_event_header'
import EventInformation from '@/features/createEvent/components/event_information'
import EventTheme from '@/features/createEvent/components/event_theme'
import EventTicket from '@/features/createEvent/components/event_ticket'
import useEventStore from '@/store/useCreateEventState'
import { Box,Flex } from '@chakra-ui/react'
import { useColorMode } from '@/lib/chakraCompat'
import React from 'react'
import useCustomTheme from "@/hooks/useTheme"

interface Props { }

function CreateEvent(props: Props) {
    const { } = props

    const { 
        secondaryBackgroundColor,
        mainBackgroundColor, 
    } = useCustomTheme();
    const { colorMode, toggleColorMode } = useColorMode();

    const { tab, changeTab } = useEventStore((state) => state);

    React.useEffect(() => {
        changeTab(0)
    }, [])

    return (
        <> 
            <Flex width={"full"} h={["auto", "auto", "auto", "100vh"]} pt={"76px"} display={["none", "none", "none",  "none", "flex"]} flexDir={["column", "column", "column", "row"]}  >
                <CreateEventHeader name="Create Events" />
                <Flex bgColor={colorMode === 'light' ? "gray.300": secondaryBackgroundColor} w={"full"} p={["0px", "0px", "0px", "3"]} h={"full"}  >
                    <Flex bgColor={colorMode === 'light' ? "white": mainBackgroundColor} rounded={["0px", "0px", "0px", "2xl"]} w={"full"} h={"auto"} overflowY={"auto"} >
                        <Box bgColor={colorMode === 'light' ? "white": mainBackgroundColor} rounded={["0px", "0px", "0px", "2xl"]} w={"full"} px={"3"}  h={"fit-content"} >
                            {tab === 0 && (
                                <EventTheme />
                            )}
                            {tab === 1 && (
                                <EventInformation />
                            )}
                            {tab === 2 && (
                                <EventTicket />
                            )}
                        </Box>
                    </Flex>
                </Flex>
            </Flex> 
            <Box width={"full"} display={["block", "block", "block",  "block", "none"]}  >
                <CreateEventHeader name="Create Events" />
                {tab === 0 && (
                    <EventTheme />
                )}
                {tab === 1 && (
                    <EventInformation />
                )}
                {tab === 2 && (
                    <EventTicket />
                )}
            </Box>
        </>
    )
}

export default CreateEvent
