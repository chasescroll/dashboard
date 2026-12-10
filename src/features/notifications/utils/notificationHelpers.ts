import Cookies from "js-cookie";
import { BASE_URLS, buildUrl, EXTERNAL_LINKS } from "@/constants/urls";
import { INotification } from "@/types/notifications";

export type NotificationFilterKey = "ALL" | "BOOKINGS" | "EVENTS" | "MESSAGES";

export const BOOKING_NOTIFICATION_TYPES = new Set([
  "BOOKING_CREATED",
  "BOOKING_ACCEPTED",
  "BOOKING_REJECTED",
  "BOOKING_PAID",
  "BOOKING_COMPLETED_VENDOR",
  "BOOKING_COMPLETED_USER",
  "BOOKING_COMPLETED_WITH_ISSUES",
  "SERVICE_REQUEST",
  "RENTAL_REQUEST",
  "RECIEPT_CREATED",
  "RECIEPT_ACCEPTED",
  "RECIEPT_REJECTED",
  "RECIEPT_PAID",
  "RECIEPT_COMPLETED",
  "RECIEPT_COMPLETED_WITH_ISSUES",
  "RECEIPT_PRICE_CHANGE",
]);

export const EVENT_NOTIFICATION_TYPES = new Set([
  "EVENT",
  "EVENT_ROLE_UPDATE",
  "COLLABORATOR_MEMBER_JOIN_REQUEST",
  "COLLABORATOR_MEMBER_INVITE_REQUEST",
  "ADMIN_MEMBER_JOIN_REQUEST",
  "ADMIN_MEMBER_INVITE_REQUEST",
  "COLLABORATOR_MEMBER_INVITE_ACCEPTED",
  "ADMIN_MEMBER_INVITE_ACCEPTED",
  "COLLABORATOR_MEMBER_INVITE_DECLINE",
  "ADMIN_MEMBER_INVITE_DECLINE",
  "EVENT_PR_REQUEST",
  "EVENT_PR_ACCEPTED",
  "EVENT_PR_DECLINE",
  "EVENT_APPLICATION",
  "DONATION_CREATED",
  "DONATION_COLLABORATOR_REQUEST",
  "DONATION_COLLABORATOR_REQUEST_ACCEPTED",
  "DONATION_COLLABORATOR_REQUEST_REJECTED",
]);

export const MESSAGE_NOTIFICATION_TYPES = new Set([
  "CHAT",
  "GROUP",
  "GROUP_REQUEST",
  "GROUP_REQUEST_ACCEPTED",
  "FRIEND_REQUEST",
  "FRIEND_REQUEST_ACCEPTED",
  "FEED",
  "FEED_COMMENT",
  "FEED_COMMENT_LIKE",
  "FEED_LIKE",
]);

export const ACTIONABLE_REQUEST_TYPES = new Set([
  "DONATION_COLLABORATOR_REQUEST",
  "ADMIN_MEMBER_INVITE_REQUEST",
  "COLLABORATOR_MEMBER_INVITE_REQUEST",
  "EVENT_PR_REQUEST",
  "BOOKING_CREATED",
]);

export function isActionableRequestNotification(type?: string): boolean {
  return Boolean(type && ACTIONABLE_REQUEST_TYPES.has(type));
}

export function matchesNotificationFilter(
  notification: INotification,
  filter: NotificationFilterKey
): boolean {
  if (filter === "ALL") return true;
  if (filter === "BOOKINGS") return BOOKING_NOTIFICATION_TYPES.has(notification.type);
  if (filter === "EVENTS") return EVENT_NOTIFICATION_TYPES.has(notification.type);
  if (filter === "MESSAGES") return MESSAGE_NOTIFICATION_TYPES.has(notification.type);
  return true;
}

export function isTodayTimestamp(timestamp?: number): boolean {
  if (!timestamp) return false;
  const date = new Date(timestamp);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function formatNotificationTitle(notification: INotification): string {
  const senderName = `${notification?.createdBy?.firstName ?? ""} ${notification?.createdBy?.lastName ?? ""
    }`.trim();

  let title = notification?.title || "Notification";
  if (title === "New message" && senderName) {
    title = `New message From ${senderName}`;
  }

  return title
    .replaceAll("Collaborator", "Volunteer")
    .replaceAll("collaborator", "Volunteer")
    .replaceAll("_", " ");
}

export function formatNotificationMessage(notification: INotification): string {
  const senderName = `${notification?.createdBy?.firstName ?? ""} ${notification?.createdBy?.lastName ?? ""
    }`.trim();
  const msg = notification?.message || "";

  if (
    notification?.type === "ADMIN_MEMBER_INVITE_REQUEST" ||
    notification?.type === "COLLABORATOR_MEMBER_INVITE_REQUEST"
  ) {
    return msg
      .replaceAll("Collaborator", "volunteer")
      .replaceAll("collaborator", "volunteer");
  }

  return msg
    .replaceAll(`New message on chat ${senderName}`, "")
    .replaceAll("a pr for", "a PR for")
    .trim();
}

export interface NotificationTarget {
  url: string;
  isExternal: boolean;
  label: string;
}

function withToken(url: string): string {
  const token = Cookies.get("chase_token") || "";
  if (!token) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}token=${encodeURIComponent(token)}`;
}

export interface NotificationTargetOptions {
  isServiceOwner?: boolean;
  isRentalOwner?: boolean;
}

/**
 * Routes any Event, Service/Booking, Rental/Receipt, or Fundraising notification
 * to chasescrolleventpage (NEXT_PUBLIC_EVENTPAGE_URL), and social/chat/community
 * notifications to their in-app dashboard routes.
 */
export function resolveNotificationTarget(
  notification: INotification,
  currentUserId?: string,
  options?: NotificationTargetOptions
): NotificationTarget | null {
  const type = notification?.type;
  const typeID = notification?.typeID;

  // 1. Events -> NEXT_PUBLIC_EVENTPAGE_URL/product/details/events/{id}
  if (
    type === "EVENT" ||
    type === "EVENT_ROLE_UPDATE" ||
    type === "EVENT_APPLICATION" ||
    type.startsWith("ADMIN_MEMBER_") ||
    type.startsWith("COLLABORATOR_MEMBER_") ||
    type.startsWith("EVENT_PR_")
  ) {
    const base = typeID
      ? EXTERNAL_LINKS.EVENT_PAGE_DETAIL(typeID)
      : EXTERNAL_LINKS.EVENT_PAGE_LIST();
    return {
      url: withToken(base),
      isExternal: true,
      label: "View Event",
    };
  }

  // 2. Fundraising -> NEXT_PUBLIC_EVENTPAGE_URL/product/details/fundraising/{id}
  if (type.startsWith("DONATION_")) {
    const base = typeID
      ? EXTERNAL_LINKS.FUNDRAISING_PAGE_DETAIL(typeID)
      : EXTERNAL_LINKS.FUNDRAISING_HUB;
    return {
      url: withToken(base),
      isExternal: true,
      label: "View Fundraising",
    };
  }

  // 3. Services & Bookings -> if service is created by user: ?type=myrequest, else: ?type=mybooking
  if (type === "SERVICE_REQUEST" || type.startsWith("BOOKING_")) {
    const isOwner = Boolean(options?.isServiceOwner);
    const base = isOwner
      ? buildUrl(BASE_URLS.EVENT_PAGE, "/product/kiosk", { type: "myrequest", typeId: typeID })
      : buildUrl(BASE_URLS.EVENT_PAGE, "/product/kiosk", { type: "mybooking", typeId: typeID });
    return {
      url: withToken(base),
      isExternal: true,
      label: isOwner ? "View My Requests" : "View My Bookings",
    };
  }

  // 4. Rentals & Receipts -> if rental is created by user: ?type=vendorreciept, else: ?type=myreciept
  if (
    type === "RENTAL_REQUEST" ||
    type.startsWith("RECIEPT_") ||
    type.startsWith("RECEIPT_")
  ) {
    const isOwner = Boolean(options?.isRentalOwner);
    const base = isOwner
      ? buildUrl(BASE_URLS.EVENT_PAGE, "/product/kiosk", { type: "vendorreciept", typeId: typeID })
      : buildUrl(BASE_URLS.EVENT_PAGE, "/product/kiosk", { type: "myreciept", typeId: typeID });
    return {
      url: withToken(base),
      isExternal: true,
      label: isOwner ? "View Vendor Receipts" : "View My Receipts",
    };
  }

  // 6. In-app Dashboard routes (Chat, Community, Network, Feed)
  if (type === "CHAT") {
    return {
      url: `/dashboard/chats?activeID=${typeID}`,
      isExternal: false,
      label: "Open Chat",
    };
  }

  if (type === "GROUP" || type === "GROUP_REQUEST_ACCEPTED") {
    return {
      url: `/dashboard/community?activeID=${typeID}`,
      isExternal: false,
      label: "Open Community",
    };
  }

  if (type === "GROUP_REQUEST") {
    return {
      url: "/dashboard/community?tab=request",
      isExternal: false,
      label: "View Requests",
    };
  }

  if (type === "FRIEND_REQUEST") {
    return {
      url: `/dashboard/profile/${currentUserId}/network?tab=request`,
      isExternal: false,
      label: "View Request",
    };
  }

  if (type === "FRIEND_REQUEST_ACCEPTED") {
    return {
      url: `/dashboard/profile/${notification?.createdBy?.userId || currentUserId}`,
      isExternal: false,
      label: "View Profile",
    };
  }

  if (type.startsWith("FEED")) {
    return {
      url: "/dashboard",
      isExternal: false,
      label: "View Feed",
    };
  }

  return null;
}
