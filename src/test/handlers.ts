import { http,HttpResponse } from "msw";

export const mockEventsFixture = [
  {
    id: "evt-1",
    eventName: "Chasescroll Music Fest",
    eventType: "Music",
    currentPicUrl: "events/fest.jpg",
    startDate: 1765000000000,
    isJoined: false,
  },
  {
    id: "evt-2",
    eventName: "Tech Founders Meetup",
    eventType: "Networking",
    currentPicUrl: "events/tech.jpg",
    startDate: 1766000000000,
    isJoined: true,
  },
];

export const handlers = [
  http.get("*/events/events", () => {
    return HttpResponse.json({
      content: mockEventsFixture,
      totalElements: mockEventsFixture.length,
      last: true,
    });
  }),
];
