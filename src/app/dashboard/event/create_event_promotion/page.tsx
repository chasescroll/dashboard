"use client"
import CreateEventHeader from '@/features/createEvent/components/create_event_header'
import EventInformation from '@/features/createEvent/components/event_information'
import EventTheme from '@/features/createEvent/components/event_theme'
import EventTicket from '@/features/createEvent/components/event_ticket'
import useEventStore from '@/store/useCreateEventState'
import { Box,Flex } from '@chakra-ui/react'
import React from 'react'

interface Props { }

function CreateEvent(props: Props) {
    const { } = props

    const { tab, changeTab } = useEventStore((state) => state);
    const { eventdata, updateEvent } = useEventStore((state) => state);

    React.useEffect(() => {
        changeTab(0)

        let clone: any = { ...eventdata }
        clone.productTypeData[0].rerouteURL = "https://"
        clone.productTypeData[0].ticketType = ""

        updateEvent(clone)
    }, [])


    return (
        <>


            <Flex width={"full"} h={["auto", "auto", "auto", "100vh"]} pt={"74px"} display={["none", "none", "none", "flex"]} flexDir={["column", "column", "column", "row"]} >
                <CreateEventHeader name="Create Events" />
                <Flex bgColor={"gray.300"} w={"full"} p={["0px", "0px", "0px", "3"]}   >
                    <Flex bgColor={"white"} rounded={["0px", "0px", "0px", "2xl"]} w={"full"} h={["auto"]} overflowY={["auto"]}>
                        <Box bgColor={"white"} w={"full"} px={"3"} h={["auto"]} >
                            {tab === 0 && (
                                <EventTheme />
                            )}
                            {tab === 1 && (
                                <EventInformation />
                            )}
                            {tab === 2 && (
                                <EventTicket promotion={true} />
                            )}
                        </Box>
                    </Flex>
                </Flex>
            </Flex>

            {/* <Flex width={"full"} h={["auto", "auto", "auto", "100vh"]} pt={"74px"} display={["none", "none", "none", "flex"]} flexDir={["column", "column", "column", "row"]} >
                <CreateEventHeader name="Create Events" />
                <Flex bgColor={"gray.300"} w={"full"} p={["0px", "0px", "0px", "3"]} overflowY={["auto"]}  >
                    <Flex bgColor={"white"} w={"full"} px={"3"} h={["fit-content"]} rounded={["0px", "0px", "0px", "2xl"]} >
                        {tab === 0 && (
                            <EventTheme />
                        )}
                        {tab === 1 && (
                            <EventInformation />
                        )}
                        {tab === 2 && (
                            <EventTicket promotion={true} />
                        )}
                    </Flex>
                </Flex>
            </Flex> */}
            <Box width={"full"} display={["block", "block", "block", "none"]}  >
                <CreateEventHeader name="Create Events" />
                {tab === 0 && (
                    <EventTheme />
                )}
                {tab === 1 && (
                    <EventInformation />
                )}
                {tab === 2 && (
                    <EventTicket promotion={true} />
                )}
            </Box>
        </>
    )
}

export default CreateEvent
