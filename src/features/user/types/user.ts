export interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
  venueId?: string;
  venueName?: string;
  isActive: boolean;
  createdAt: string;
}

export interface MyProfile {
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
}

export interface CreateUserRequest {
  email: string;
  fullName: string;
}

export interface UpdateProfileRequest {
  email?: string;
  fullName?: string;
}

export interface ToggleUserActiveRequest {
  userId: string;
  isActive: boolean;
}