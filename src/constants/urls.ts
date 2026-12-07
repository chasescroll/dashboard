const stripTrailingSlash = (value?: string): string =>
  (value ?? "").trim().replace(/\/+$/, "");

const resolveEnvUrl = (value: string | undefined, fallback = ""): string =>
  stripTrailingSlash(value) || fallback;

export const BASE_URLS = {
  API: resolveEnvUrl(process.env.NEXT_PUBLIC_BASE_URL),
  RESOURCE: resolveEnvUrl(process.env.NEXT_PUBLIC_RESOURCE_URL),
  AWS_RESOURCE: resolveEnvUrl(process.env.NEXT_PUBLIC_AWS_BASE_URL),
  WEBSITE: resolveEnvUrl(process.env.NEXT_PUBLIC_WEBSITE_DOMAIN),
  LANDING_PAGE: resolveEnvUrl(process.env.NEXT_PUBLIC_LANDINGPAGE_URL),
  DASHBOARD_PAGE: resolveEnvUrl(process.env.NEXT_PUBLIC_DASHBOARDPAGE_URL),
  SHARE_PAGE: resolveEnvUrl(process.env.NEXT_PUBLIC_SHAREPAGE_URL),
  EVENT_PAGE: resolveEnvUrl(process.env.NEXT_PUBLIC_EVENTPAGE_URL),
  FIREBASE_DATABASE: resolveEnvUrl(
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    "https://chasescroll-619d4-default-rtdb.firebaseio.com"
  ),
} as const;

export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  EXPLORE: "/dashboard/explore",
  CHATS: "/dashboard/chats",
  COMMUNITY: "/dashboard/community",
  NOTIFICATION: "/dashboard/notification",
  PRODUCT: "/dashboard/product",
  FUNDRAISING: "/dashboard/product/fundraising",
  EVENT_CREATE: "/dashboard/event/create_event",
  EVENT_DRAFT: (id: string) => `/dashboard/event/edit_draft/${id}`,
  DONATION_CREATE: "/dashboard/donation/create",
  BOOKING: "/dashboard/booking",
  NEW_BOOKING: "/dashboard/newbooking",
  MY_BOOKING: "/dashboard/newbooking/mybooking",
  WALLET: "/dashboard/settings/payment/details",
  SETTINGS: "/dashboard/settings",
  PROFILE: (userId: string) => `/dashboard/profile/${userId}`,
  EVENT_DETAILS: (id: string) => `/dashboard/event/details/${id}`,
  DONATION_DETAILS: (id: string) => `/dashboard/donation/${id}`,
} as const;

export const EXTERNAL_LINKS = {
  LOGOUT: `${BASE_URLS.LANDING_PAGE}/logout`,
  AUTH: `${BASE_URLS.LANDING_PAGE}/auth`,
  EVENTS_HUB: `${BASE_URLS.EVENT_PAGE}/product/events`,
  FUNDRAISING_HUB: `${BASE_URLS.EVENT_PAGE}/product/fundraising`,
  SHARE_EVENT: (id: string) => `${BASE_URLS.SHARE_PAGE}/event/${id}`,
  EVENT_PAGE_LIST: (query?: Record<string, string | number | boolean | null | undefined>) =>
    buildUrl(BASE_URLS.EVENT_PAGE, "/product/events", query),
  EVENT_PAGE_CREATE: (query?: Record<string, string | number | boolean | null | undefined>) =>
    buildUrl(BASE_URLS.EVENT_PAGE, "/product/create/events", query),
  EVENT_PAGE_DETAIL: (
    id?: string,
    query?: Record<string, string | number | boolean | null | undefined>
  ) =>
    buildUrl(
      BASE_URLS.EVENT_PAGE,
      `/product/details/events/${encodeURIComponent(id ?? "")}`,
      query
    ),
  EVENT_PAGE_DRAFT: (
    id?: string,
    query?: Record<string, string | number | boolean | null | undefined>
  ) =>
    buildUrl(BASE_URLS.EVENT_PAGE, "/product/create/events/draft", {
      id: id ?? "",
      ...query,
    }),
  EVENT_PAGE_EDIT: (
    id?: string,
    query?: Record<string, string | number | boolean | null | undefined>
  ) =>
    buildUrl(BASE_URLS.EVENT_PAGE, "/product/create/events/edit", {
      id: id ?? "",
      ...query,
    }),
  FUNDRAISING_PAGE_DETAIL: (
    id?: string,
    query?: Record<string, string | number | boolean | null | undefined>
  ) =>
    buildUrl(
      BASE_URLS.EVENT_PAGE,
      `/product/details/fundraising/${encodeURIComponent(id ?? "")}`,
      query
    ),
  KIOSK_PAGE_DETAIL: (
    id?: string,
    query?: Record<string, string | number | boolean | null | undefined>
  ) =>
    buildUrl(
      BASE_URLS.EVENT_PAGE,
      `/product/details/kiosk/${encodeURIComponent(id ?? "")}`,
      query
    ),
  RENTAL_PAGE_DETAIL: (
    id?: string,
    query?: Record<string, string | number | boolean | null | undefined>
  ) =>
    buildUrl(
      BASE_URLS.EVENT_PAGE,
      `/product/details/rental/${encodeURIComponent(id ?? "")}`,
      query
    ),
  SERVICE_PAGE_DETAIL: (
    id?: string,
    query?: Record<string, string | number | boolean | null | undefined>
  ) =>
    buildUrl(
      BASE_URLS.EVENT_PAGE,
      `/product/details/service/${encodeURIComponent(id ?? "")}`,
      query
    ),
  DASHBOARD_PROFILE: (
    userId: string,
    opts?: { token?: string; theme?: string }
  ) => {
    const params = new URLSearchParams();
    if (opts?.token) params.set("token", opts.token);
    if (opts?.theme) params.set("theme", opts.theme);
    const qs = params.toString();
    const base = `${BASE_URLS.DASHBOARD_PAGE}/dashboard/profile/${userId}`;
    return qs ? `${base}?${qs}` : base;
  },
} as const;

export const API_ENDPOINTS = {
  LOGIN: "/auth/signin",
  SIGNUP: "/auth/signup",
  auth: "/auth",
  tickets: "/events/get-event-tickets",
  eventAnalysis: "/payments/analytics/tickets",
  business: "/business",
  GROUP: "/group/group",
  SEND_VERIFICATION_EMAIL: "/auth/verification/send-email",
  VERIFY_TOKEN: "/auth/verification/verify-token",
  RESET_PASSWORD: "/auth/verification/change-password",
  GET_POSTS: "/feed/get-user-and-friends-posts",
  GET_USER_DETAILS: "/user/publicprofile",
  GET_PUBLIC_POST: "/feed/get-public-posts",
  GET_USER_PRIVATE_PROFILE: "/user/privateprofile",
  GET_POST_BY_ID: "/feed/get-post",
  LIKE_POST: "/feed/like-post",
  CREATE_POST: "/feed/create-post",
  UPLOAD_VIDEO: "/resource-api/upload-video",
  UPLOAD_IMAGE: "/resource-api/upload-image",
  UPLOAD_IMAGE_ARRAY: "/resource-api/upload",
  GET_ALL_COMMENTS: "/feed/get-all-comments/",
  ADD_COMMENT: "/feed/add-comment",
  LIKE_COMMENT: "/feed/like-comment",
  DELETE_COMMENT: "/feed/remove-comment/",
  GET_ALL_SUBCOMMENTS: "/feed/get-all-sub-comments",
  CREATE_SUB_COMMENT: "/feed/add-sub-comment",
  LIKE_SUB_COMMENT: "/feed/like-sub-comment",
  DELETE_SUB_COMMENT: "/feed/remove-sub-comment",
  CREATE_REPORT: "/report/report",
  REMOVE_FRIEND: "/user/remove-friend/",
  ADD_FRIEND: "/user/send-friend-request",
  BLOCK_USER: "/user/block",
  GET_SUGGESTED_FRIENDS: "/user/suggest-connections",
  JOIN_GROUP: "/group/join-group",
  LEAVE_GROUP: "/group/leave-group",
  EVENT_TYPE: "/events/get-event-types",
  JOINED_EVENT: "/events/joined-events/",
  All_EVENT: "/events/events",
  CREATE_TICKET: "/events/create-ticket",
  GET_EVENTS_TYPES: "/events/get-event-types",
  CREATE_DRAFT: "/events/create-draft",
  UPDATE_DRAFT: "/events/update-draft",
  CREATE_EVENT_FROM_DRAFT: "/events/create-event-from-draft",
  GET_DRAFT: "/events/drafts",
  PAST_EVENT: "/events/get-past-events",
  SAVED_EVENT: "/events/get-saved-events?typeID=",
  PAY_STRIPE: "/payments/payWithStripe",
  GET_TICKET: "/events/get-users-tickets?userID=",
  CREATE_COMMUNITY: "/group/create-group",
  FIND_GROUPS: "/group/group",
  JOINED_GROUPS: "/group/joined-groups",
  GET_GROUP_REQUESTS: "/group/get-requests",
  GET_GROUP_MESSAGES: "/feed/get-all-group-posts",
  GET_USER_CONNECTION_LIST: "/user/get-users-connections/",
  GET_JOINED_GROUPS: "/group/joined-groups",
  ACCEPT_USER: "/user/accept-friend-request",
  REJECT_USER: "/user/reject-friend-request",
  FRIEND_REQUEST: "/user/friend-requests",
  SEND_FRIEND_REQUEST: "/user/send-friend-request",
  GET_SAVED_EVENTS: "/events/get-saved-events",
  GET_GROUP_BY_ID: "/group/group",
  GET_GROUP_MEMBERS: "/group/get-group-members",
  GET_CHATS: "/chat/chat",
  GET_MEDIA_POST: "/feed/get-users-media-posts?userID=",
  GET_NOTIFICATIONS: "/notifications/notification",
  CHAT_MESSGAE: "/chat/message",
  CHAT_NEW_MESSAGE_COUNT: "chat/new_message_count",
  LEAVE_CHAT: "/chat/leave-chat",
  GET_POST_LIKES: "/feed/post-likes",
  CHECK_UER_ONLINE_STATUS: "/auth/check-online",
  GET_USER_FRIENDS: "/user/get-users-connections",
  SIGN_IN_WTIH_CREDENTIALS: "/auth/signinWithCredentials",
  GET_EVENTS: "/events/events",
  GET_WALLET_BALANCE: "/payments/api/wallet/balance",
  FUND_WALLET: "/payments/api/wallet/fundWalletWeb",
  GET_TRANSACTIONS: "/payments/transactions",
  UPDATE_EVENT: "events/update-event",
  ONLINE_USERS: "/auth/check-connections-onlines",
  CHANGE_PASSWORD: "/auth/verification/reset-password",
  UPDATE_PROFILE: "/user/update-profile",
  GET_SINGLE_POST: "/feed/get-post",
  DELETE_POST: "/feed/remove-post",
  GET_MESSAGE_COUNT: "/chat/new_message_count",
  GET_PUBLIC_PROIFLE: "/user/publicprofile",
  DELETE_ACCOUNT: "/auth/user",
  DELETE_GROUP: "/group/group",
  CREATE_CHAT: "/chat/chat",
  MARK_NOTIFICATIONS_AS_READ: "/notifications/read-notification",
  SAVE_EVENT: "/events/save-event",
  GET_USER_FEED_DATA: "/feed/get-user-feed-data",
  UPDATE_GROUP: "/group/update-group",
  GET_SUB_COMMENT_COUNT: "/feed/get-sub-comment-count",
  REMOVE_EVENT: "/events/remove-saved-event",
  DELETE_MESSAGE: "/chat/message",
  GET_BLOCKED_LIST: "/user/blocklist",
  UNBLOCK_USER: "/user/delete-block",
  GET_VENDORS: "/vendor/search",
  CREATE_VENDOR: "/vendor/create",
  CREATE_BOOKING: "/booking/create",
  GET_BOOKING: "/booking/search",
  GET_SERVICES: "/service/search",
  CREATE_SERVICE: "/service/create",
  GET_BUSINESS_SERVICES: "/business-service/search",
  GET_BUSINESS_CATEGORIES: "/business-service/categories",
  PRODUCTS_SEARCH: "/products/search",
  RENTALS_SEARCH: "/rental/search",
  FUNDRAISER_SEARCH: "/fund-raiser/search",
  VALIDATE_TICKET: (id: string, ticket: string) =>
    `/events/validate-ticket?eventID=${id}&ticketID=${ticket}`,
} as const;

export function buildUrl(
  base: string,
  path: string,
  params?: Record<string, string | number | boolean | null | undefined>
): string {
  const normalizedBase = stripTrailingSlash(base);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = normalizedBase ? `${normalizedBase}${normalizedPath}` : normalizedPath;

  if (!params) return url;

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "") {
      searchParams.set(key, String(val));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${url}?${queryString}` : url;
}

export function assetUrl(path?: string | null): string {
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  const base = BASE_URLS.RESOURCE || BASE_URLS.AWS_RESOURCE;
  if (!base) return path;
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${base}/${cleanPath}`;
}

// Legacy named exports for backward compatibility
export const URLS = API_ENDPOINTS;
export const IMAGE_URL = BASE_URLS.RESOURCE ? `${BASE_URLS.RESOURCE}/` : "";
export const RESOURCE_BASE_URL = BASE_URLS.AWS_RESOURCE;
export const SHARE_URL = BASE_URLS.SHARE_PAGE;
export const WEBSITE_URL = BASE_URLS.WEBSITE;
export const LANDINGPAGE_URL = BASE_URLS.LANDING_PAGE;
export const EVENTPAGE_URL = BASE_URLS.EVENT_PAGE;
export const DASHBOARDPAGE_URL = BASE_URLS.DASHBOARD_PAGE;
