import httpService from "@/lib/httpService";
import { API_ENDPOINTS } from "@/constants/urls";

export interface EventSummary {
  id: string;
  eventName: string;
  eventType: string;
  currentPicUrl?: string;
  startDate?: number;
  isJoined?: boolean;
}

export interface EventListResponse {
  content: EventSummary[];
  totalElements: number;
  last: boolean;
}

export interface FetchEventsParams {
  search?: string;
  category?: string;
  page?: number;
  size?: number;
}

export async function fetchEvents(
  params: FetchEventsParams = {}
): Promise<EventListResponse> {
  const { data } = await httpService.get<EventListResponse>(
    API_ENDPOINTS.GET_EVENTS,
    { params }
  );
  return data;
}
