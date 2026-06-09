import axiosClient from "../../../shared/api/axiosClient";
import axiosAuth from "../../../shared/api/axiosAuth";
import type { VenueResponse, RegisterVenueRequest, UpdateVenueRequest } from "../types/venue.types";

export const venueApi = {
  register: (data: RegisterVenueRequest): Promise<void> => {
    return axiosClient.post("/venues/register", data).then(() => undefined);
  },

  getAll: (): Promise<VenueResponse[]> => {
    return axiosAuth.get<VenueResponse[]>("/venues").then((r) => r.data);
  },

  getDetail: (venueId: string): Promise<VenueResponse> => {
    return axiosAuth.get<VenueResponse>(`/venues/${venueId}`).then((r) => r.data);
  },

  update: (venueId: string, data: UpdateVenueRequest): Promise<VenueResponse> => {
    return axiosAuth.put<VenueResponse>(`/venues/${venueId}`, data).then((r) => r.data);
  },

  toggleActive: (venueId: string, isActive: boolean): Promise<void> => {
    return axiosAuth.patch(`/venues/${venueId}/active?isActive=${isActive}`).then(() => undefined);
  },

  approve: (venueId: string): Promise<void> => {
    return axiosAuth.patch(`/venues/${venueId}/approve`).then(() => undefined);
  },

  reject: (venueId: string): Promise<void> => {
    return axiosAuth.patch(`/venues/${venueId}/reject`).then(() => undefined);
  },
};
