import { describe,expect,it } from "vitest";
import { fetchEvents } from "./eventsApi";
import { eventsQueryKeys } from "./queryKeys";
import { mockEventsFixture } from "@/test/handlers";

describe("eventsApi", () => {
  it("fetches events via MSW mocked API", async () => {
    const response = await fetchEvents({ page: 0, size: 10 });
    expect(response.content).toHaveLength(mockEventsFixture.length);
    expect(response.content[0].eventName).toBe("Chasescroll Music Fest");
    expect(response.last).toBe(true);
  });

  it("builds stable query keys", () => {
    expect(eventsQueryKeys.all).toEqual(["events"]);
    expect(eventsQueryKeys.detail("123")).toEqual(["events", "detail", "123"]);
    expect(eventsQueryKeys.list({ search: "fest" })).toEqual([
      "events",
      "list",
      { search: "fest" },
    ]);
  });
});
