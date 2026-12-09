import { describe,expect,it } from "vitest";
import { API_ENDPOINTS,ROUTES,assetUrl,buildUrl } from "./urls";

describe("constants/urls", () => {
  it("builds URLs cleanly without duplicate slashes and strips empty params", () => {
    const result = buildUrl("https://api.example.com/", "/events/events", {
      page: 1,
      search: "music",
      empty: "",
      missing: undefined,
      nil: null,
    });
    expect(result).toBe("https://api.example.com/events/events?page=1&search=music");
  });

  it("handles relative paths when base is empty", () => {
    expect(buildUrl("", "events/events")).toBe("/events/events");
    expect(buildUrl("", "/events/events", { size: 20 })).toBe(
      "/events/events?size=20"
    );
  });

  it("resolves assetUrl for absolute, data, blob, empty, and relative values", () => {
    expect(assetUrl("")).toBe("");
    expect(assetUrl(null)).toBe("");
    expect(assetUrl("https://cdn.example.com/a.png")).toBe(
      "https://cdn.example.com/a.png"
    );
    expect(assetUrl("data:image/png;base64,abc")).toBe(
      "data:image/png;base64,abc"
    );
    expect(assetUrl("blob:http://localhost/123")).toBe(
      "blob:http://localhost/123"
    );
    expect(assetUrl("/images/logo.png")).toContain("images/logo.png");
  });

  it("exposes dynamic route and endpoint builders", () => {
    expect(ROUTES.PROFILE("user-42")).toBe("/dashboard/profile/user-42");
    expect(ROUTES.EVENT_DETAILS("evt-9")).toBe("/dashboard/event/details/evt-9");
    expect(ROUTES.DONATION_DETAILS("don-3")).toBe("/dashboard/donation/don-3");
    expect(API_ENDPOINTS.VALIDATE_TICKET("evt-1", "tkt-2")).toBe(
      "/events/validate-ticket?eventID=evt-1&ticketID=tkt-2"
    );
  });
});
