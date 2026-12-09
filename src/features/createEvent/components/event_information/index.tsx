import { Flex } from '@chakra-ui/react'
import useEventStore from '@/store/useCreateEventState'
import SelectLocation from '@/features/createEvent/components/event_information/select_location'
import CustomButton from '@/components/custom/customButton'
import SubmitEvent from '@/features/createEvent/components/submit_event'
import RequestServices from '@/features/createEvent/components/event_information/request_Services'

function EventInformation() {

    const { eventdata, changeTab } = useEventStore((state) => state);

    const getValidationInfo = () => {
        if (!eventdata?.startDate) {
            return true
        } else if (!eventdata?.endDate) {
            return true
        } else if (!eventdata?.location?.toBeAnnounced) {
            if (!eventdata?.location?.locationDetails && !eventdata?.location?.link) {
                return true
            }
        } else {
            return false
        }
    }

    return (
        <Flex width={"full"} display={"flex"} h={"full"} flexDirection={"column"} alignItems={"center"} pt={"10"} px={"6"} >
            <Flex width={"full"} maxWidth={["full", "full", "full"]} flexDirection={"column"} justifyContent={"space-between"} gap={"4"} py={"6"} >
                <Flex w={"full"} gap={"4"} flexDir={["column-reverse", "column-reverse", "row"]} >
                    <SelectLocation />
                    <RequestServices />
                </Flex>
                <Flex w={"full"} gap={"4"} my={"4"} >
                    <CustomButton onClick={() => changeTab(0)} text={"Back"} width={"full"} borderRadius={"999px"} backgroundColor={"#EFF1FE80"} color={"#5465E0"} />
                    <SubmitEvent type={""} />
                </Flex>
            </Flex>
        </Flex>
    )
}

export default EventInformation
