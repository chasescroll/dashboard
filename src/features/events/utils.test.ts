import { describe,expect,it } from "vitest";
import { filterEventsByQuery,sortEventsByDate } from "./utils";
import { mockEventsFixture } from "@/test/handlers";

describe("events utils", () => {
  it("filters events by name or type", () => {
    expect(filterEventsByQuery(mockEventsFixture, "")).toHaveLength(2);
    expect(filterEventsByQuery(mockEventsFixture, "music")).toHaveLength(1);
    expect(filterEventsByQuery(mockEventsFixture, "networking")).toHaveLength(1);
    expect(filterEventsByQuery(mockEventsFixture, "unknown")).toHaveLength(0);
  });

  it("sorts events by startDate ascending or descending", () => {
    const newest = sortEventsByDate(mockEventsFixture, "newest");
    expect(newest[0].id).toBe("evt-2");

    const oldest = sortEventsByDate(mockEventsFixture, "oldest");
    expect(oldest[0].id).toBe("evt-1");
  });
});
