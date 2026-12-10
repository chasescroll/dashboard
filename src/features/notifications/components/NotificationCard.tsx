import { EXTERNAL_LINKS } from "@/constants/urls";
import { isActionableRequestNotification } from "@/features/notifications/utils/notificationHelpers";
import CustomText from "@/components/shared/general/Text";
import { INotification } from "@/types/notifications";
import { Flex, Button, Text } from "@chakra-ui/react";
import { useColorMode } from "@/lib/chakraCompat";
import { useEffect, useState } from "react";
import moment from "moment";
import { useRouter } from "next/navigation";
import { useDetails } from "@/store/useUserDetails";
import useCustomTheme from "@/hooks/useTheme";
import useModalStore from "@/store/useModalSwitch";
import UserImage from "@/components/shared/userimage";
import useNotificationHook from "@/hooks/useNotificationHook";
import { textLimit } from "@/utils/textlimit";
import useApplication from "@/features/notifications/hooks/useApplication";

function NotificationCard({ notification }: { notification: INotification }) {

  const router = useRouter();
  const { userId } = useDetails((state) => state);

  const {
    primaryColor,
    secondaryBackgroundColor,
    mainBackgroundColor,
    borderColor,
    headerTextColor,
  } = useCustomTheme();

  const { colorMode } = useColorMode();
  const { setNotifyModal } = useModalStore((state) => state)
  const [open, setOpen] = useState(false)
  const [show, setShow] = useState(false)
  const [selectService, setSelectService] = useState<Array<string>>([])
  const [selectRental, setSelectRental] = useState<Array<string>>([])
  const [showIsLoading, setShowLoading] = useState("")
  const { joinEvent, rejectEvent, markAsRead, setIndex, setStatus, status, joinFundraising, rejectFundraising } = useNotificationHook()

  useEffect(() => {
    setIndex(notification?.id)
    setStatus(notification?.status)
  }, [])


  const { applyForService } = useApplication()
  const handleClick = () => {
    switch (notification.type) {
      case "BOOKING_CREATED":
        router.push(`/dashboard/newbooking/mybooking`);
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      case "CHAT": {
        router.push(`/dashboard/chats?activeID=${notification.typeID}`);
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      }
      case "GROUP_REQUEST_ACCEPTED": {
        router.push(`/dashboard/community?activeID=${notification.typeID}`);
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      }
      case "EVENT": {
        window.location.href = EXTERNAL_LINKS.EVENT_PAGE_DETAIL(notification.typeID);
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      }
      case "FRIEND_REQUEST": {
        router.push(`/dashboard/profile/${userId}/network?tab=request`);
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      }
      case "GROUP_REQUEST": {
        router.push(`/dashboard/community?tab=request`);
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      }
      case "COLLABORATOR_MEMBER_INVITE_ACCEPTED": {
        window.location.href = EXTERNAL_LINKS.EVENT_PAGE_DETAIL(notification.typeID)
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      }
      case "ADMIN_MEMBER_INVITE_ACCEPTED": {
        window.location.href = EXTERNAL_LINKS.EVENT_PAGE_DETAIL(notification.typeID)
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      }
      case "GROUP": {
        router.push(`/dashboard/community?activeID=${notification.typeID}`);
        markAsRead.mutate([notification.id]);
        setNotifyModal(false)
        break;
      }
      case "SERVICE_REQUEST": {
        // router.push(`/dashboard/community?activeID=${notification.typeID}`);
        markAsRead.mutate([notification.id]);
        // setNotifyModal(false)
        setOpen(true)
        break;
      }
      case "RENTAL_REQUEST": {
        // router.push(`/dashboard/community?activeID=${notification.typeID}`);
        markAsRead.mutate([notification.id]);
        // setNotifyModal(false)
        setShow(true)
        break;
      }
      default: {
        if (!isActionableRequestNotification(notification.type)) {
          markAsRead.mutate([notification.id]);
        }
        break;
      }
    }
  };

  console.log(selectService);

  useEffect(() => {
    if (applyForService?.isSuccess) {
      setOpen(false)
      setShow(false)
    }
  }, [applyForService?.isSuccess])


  return (
    <Flex bg={
      status === "UNREAD"
        ? mainBackgroundColor
        : secondaryBackgroundColor
    } w={"full"} py={"3"} borderBottomWidth={"1px"} borderBottomColor={borderColor} gap={"3"}
      as={"button"}
      onClick={handleClick}
    >
      <Flex w={"fit-content"} >
        <UserImage size={"40px"} font={"20px"} border={"2px"} image={notification?.createdBy?.data?.imgMain.value} data={notification?.createdBy} />
      </Flex>
      <Flex alignItems={"start"} textAlign={"left"} flexDir={"column"} >
        <Text textAlign={"left"} fontSize={"14px"} fontWeight={status === "UNREAD" ? "semibold" : "normal"} color={colorMode === "light" ? "brand.chasescrollButtonBlue" : headerTextColor}>
          {(notification.title === "New message" ? status === "UNREAD" ? notification.title + " From " + notification?.createdBy?.firstName + " " + notification.createdBy?.lastName : notification?.createdBy?.firstName + " " + notification.createdBy?.lastName : notification.title)?.replaceAll("Collaborator", "Volunteer")?.replaceAll("collaborator", "Volunteer")?.replaceAll("_", " ")}
        </Text>
        {(notification?.type === "ADMIN_MEMBER_INVITE_REQUEST" || notification?.type === "COLLABORATOR_MEMBER_INVITE_REQUEST") ? (
          <Text textAlign={"left"} fontSize={"12px"} lineHeight={"17px"} whiteSpace="break-spaces">
            {notification.message?.replaceAll("Collaborator", "volunteer")?.replaceAll("collaborator", "volunteer")}
          </Text>
        ) : notification?.type === "EVENT_ROLE_UPDATE" ? (
          <Text textAlign={"left"} fontSize={"12px"} lineHeight={"17px"} whiteSpace="break-spaces">
            {notification.message}
          </Text>
        ) : (
          <Text textAlign={"left"} fontSize={"12px"} lineHeight={"17px"} whiteSpace="break-spaces">
            {textLimit((notification.message)?.replaceAll("New message on chat " + notification?.createdBy?.firstName + " " + notification.createdBy?.lastName, "")?.replaceAll("a pr for", "a PR for"), 70)}
          </Text>
        )}
        <Flex gap={["2", "4", "8"]} mt={"1"} flexDirection={["column", "row", "row"]} alignItems={["start", "start", "center"]} >
          {((notification?.type === "ADMIN_MEMBER_INVITE_REQUEST" || notification?.type === "COLLABORATOR_MEMBER_INVITE_REQUEST" || notification?.type === "EVENT_PR_REQUEST")) && (
            <Flex gap={"3"} >
              <Button loading={joinEvent?.isLoading && showIsLoading === "1"} disabled={joinEvent?.isLoading || showIsLoading} onClick={(e) => {
                e.stopPropagation(); setShowLoading("1"); joinEvent.mutate({
                  id: notification.typeID,
                  "resolve": true
                });
              }} h={"30px"} rounded={"64px"} fontSize={"12px"} w={"fit-content"} outline={"none"} _hover={{ backgroundColor: primaryColor }} color={"white"} bgColor={primaryColor} borderWidth={"1px"} borderColor={primaryColor} px={"6"} >Accept</Button>
              <Button loading={rejectEvent?.isLoading && showIsLoading === "2"} disabled={rejectEvent?.isLoading || showIsLoading} onClick={(e) => {
                e.stopPropagation(); setShowLoading("2"); rejectEvent.mutate({
                  id: notification?.typeID,
                  "resolve": false
                });
              }} h={"30px"} rounded={"64px"} fontSize={"12px"} w={"fit-content"} outline={"none"} _hover={{ backgroundColor: mainBackgroundColor }} color={primaryColor} bgColor={mainBackgroundColor} borderWidth={"1px"} borderColor={borderColor} px={"6"} >Decline</Button>
            </Flex>
          )}
          {(notification?.type === "DONATION_COLLABORATOR_REQUEST" && status === "UNREAD") && (
            <Flex gap={"3"} >
              <Button loading={joinFundraising?.isLoading && showIsLoading === "3"} disabled={joinFundraising?.isLoading || showIsLoading} onClick={(e) => {
                e.stopPropagation(); setShowLoading("3"); joinFundraising.mutate({
                  id: notification.typeID,
                  accepted: true
                });
              }} h={"30px"} rounded={"64px"} fontSize={"12px"} w={"fit-content"} outline={"none"} _hover={{ backgroundColor: primaryColor }} color={"white"} bgColor={primaryColor} borderWidth={"1px"} borderColor={primaryColor} px={"6"} >Accept</Button>
              <Button loading={rejectFundraising?.isLoading && showIsLoading === "4"} disabled={rejectFundraising?.isLoading || showIsLoading} onClick={(e) => {
                e.stopPropagation(); setShowLoading("4"); rejectFundraising.mutate({
                  id: notification?.typeID,
                  accepted: false
                });
              }} h={"30px"} rounded={"64px"} fontSize={"12px"} w={"fit-content"} outline={"none"} _hover={{ backgroundColor: mainBackgroundColor }} color={primaryColor} bgColor={mainBackgroundColor} borderWidth={"1px"} borderColor={borderColor} px={"6"} >Decline</Button>
            </Flex>
          )}
          {(notification?.type === "SERVICE_REQUEST") && (
            <Flex gap={"3"} >
              <Button onClick={() => setOpen(true)} h={"30px"} rounded={"64px"} fontSize={"12px"} w={"fit-content"} outline={"none"} _hover={{ backgroundColor: primaryColor }} color={"white"} bgColor={primaryColor} borderWidth={"1px"} borderColor={primaryColor} px={"6"} >Provide Service</Button>
            </Flex>
          )}
          {(notification?.type === "RENTAL_REQUEST") && (
            <Flex gap={"3"} >
              <Button onClick={() => setShow(true)} h={"30px"} rounded={"64px"} fontSize={"12px"} w={"fit-content"} outline={"none"} _hover={{ backgroundColor: primaryColor }} color={"white"} bgColor={primaryColor} borderWidth={"1px"} borderColor={primaryColor} px={"6"} >Provide Service</Button>
            </Flex>
          )}
          <CustomText fontSize={"10px"} >
            {moment(notification.createdDate).fromNow(false)}
          </CustomText>
        </Flex>
      </Flex>
    </Flex>
  );
}

export default NotificationCard;
