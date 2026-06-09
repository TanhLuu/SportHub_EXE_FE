export interface ShiftResponse {
  id: string;
  venueId: string;
  staffUserId: string;
  staffUserName?: string;
  name: string;
  shiftDate: string;
  startTime: string;
  endTime: string;
  isCheckedIn: boolean;
  checkedInAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShiftRequest {
  name: string;
  shiftDate: string;
  startTime: string;
  endTime: string;
  staffUserId?: string;
}

export interface CheckInRequest {
  shiftId: string;
}
