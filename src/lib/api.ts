import httpService,{ unsecureHttpService } from "./httpService";

export type ApiResponse<T> = {
  data: T;
  success: boolean;
};

export const fetchUnsecureData = async <T>(endpoint: string): Promise<T> => {
  const response: any = await unsecureHttpService.get<ApiResponse<T>>(endpoint);
  return response.data?.data;
};

export const fetchSecureData = async <T>(
  endpoint: string,
  params?: any
): Promise<T> => {
  const response: any = await httpService.get<ApiResponse<T>>(endpoint, {
    params,
  });
  return response?.data;
};
