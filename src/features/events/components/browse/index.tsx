'use client'
import EventCarousel from '@/features/events/components/browse/carousel';
import EventListing from '@/features/events/components/browse/event_listing';
import useEventStore from '@/store/useCreateEventState';
import useSearchStore from '@/store/useSearchData';
import { Flex } from '@chakra-ui/react';
import { useEffect } from 'react';

function EventComponent() {

  const { updateEvent } = useEventStore((state) => state);

  const { event_category } = useSearchStore((state) => state);

  useEffect(() => {
    updateEvent({
      picUrls: [
        ""
      ],
      eventType: "",
      eventName: "",
      eventDescription: "",
      joinSetting: "public",
      locationType: "",
      currency: "NGN",
      currentPicUrl: "",
      eventFunnelGroupID: "",
      mediaType: "",
      currentVideoUrl: "",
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
      // expirationDate: "",
      location: {
        link: "",
        address: "",
        locationDetails: "",
        latlng: "",
        placeIds: "",
        toBeAnnounced: false
      },
      productTypeData: [
        // first is always standard
        {
          totalNumberOfTickets: "",
          ticketPrice: "",
          ticketType: "Regular",
          minTicketBuy: "",
          maxTicketBuy: "",
          startDate: 0,
          startTime: 0,
          endDate: 0,
          endTime: 0
        },
      ],
      collaborators: [],
      admins: [],
      acceptedAdmins: [],
      acceptedCollaborators: [],
      affiliates: [] as any
    });
  }, [])

  return (
    <Flex width={"full"} flexDir={"column"} >
      {!event_category && (
        <EventCarousel />
      )}
      <EventListing landing={true} eventdashboard={true} />
    </Flex>
  )
}


export default EventComponent