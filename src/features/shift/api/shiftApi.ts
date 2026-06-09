import axiosAuth from "../../../shared/api/axiosAuth";
import type { ShiftResponse, CreateShiftRequest } from "../types/shift.types";

export interface StaffOption {
  id: string;
  fullName: string;
  role: string;
}

export const shiftApi = {
  create: (data: CreateShiftRequest): Promise<ShiftResponse> => {
    return axiosAuth.post<ShiftResponse>("/shifts", data).then((r) => r.data);
  },

  getByVenue: (venueId: string): Promise<ShiftResponse[]> => {
    return axiosAuth.get<ShiftResponse[]>(`/shifts/venues/${venueId}`).then((r) => r.data);
  },

  getMyShifts: (userId: string): Promise<ShiftResponse[]> => {
    return axiosAuth.get<ShiftResponse[]>(`/shifts/my-shifts/${userId}`).then((r) => r.data);
  },

  getById: (shiftId: string): Promise<ShiftResponse> => {
    return axiosAuth.get<ShiftResponse>(`/shifts/${shiftId}`).then((r) => r.data);
  },

  update: (shiftId: string, data: Partial<CreateShiftRequest>): Promise<ShiftResponse> => {
    return axiosAuth.put<ShiftResponse>(`/shifts/${shiftId}`, data).then((r) => r.data);
  },

  delete: (shiftId: string): Promise<void> => {
    return axiosAuth.delete(`/shifts/${shiftId}`);
  },

  checkIn: (shiftId: string): Promise<ShiftResponse> => {
    return axiosAuth.patch<ShiftResponse>(`/shifts/${shiftId}/check-in`).then((r) => r.data);
  },

  getStaffs: (): Promise<StaffOption[]> => {
    return axiosAuth.get<any[]>("/users", { params: { role: "Staff" } }).then((r) =>
      r.data.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        role: u.role,
      }))
    );
  },
};
