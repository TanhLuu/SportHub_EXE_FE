import axiosAuth from "../../../shared/api/axiosAuth";
import type { User, UpdateProfileRequest, MyProfile } from "../types/user";

export interface CreateStaffRequest {
  email: string;
  fullName: string;
  venueId?: string;
}

export interface CreateManagerWithVenueRequest {
  email: string;
  fullName: string;
  venueName: string;
  address?: string;
  phone?: string;
  ownerName?: string;
}

export const userApi = {
  getMyProfile: async (): Promise<MyProfile> => {
    const res = await axiosAuth.get<MyProfile>("/users/me");
    return res.data;
  },

  getAllUsers: async (): Promise<User[]> => {
    const res = await axiosAuth.get<User[]>("/users");
    return res.data;
  },

  createStaff: async (data: CreateStaffRequest): Promise<void> => {
    await axiosAuth.post("/users/create-staff", data);
  },

  createManager: async (data: { email: string; fullName: string }): Promise<void> => {
    await axiosAuth.post("/users/create-manager", data);
  },

  createManagerWithVenue: async (data: CreateManagerWithVenueRequest): Promise<void> => {
    await axiosAuth.post("/users/create-manager-with-venue", data);
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<void> => {
    await axiosAuth.put("/users/profile", data);
  },

  toggleActive: async (userId: string, isActive: boolean): Promise<void> => {
    await axiosAuth.patch(`/users/${userId}/active?isActive=${isActive}`);
  },
};
