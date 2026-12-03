import type {
  AttendanceApproval,
  AttendanceStatus,
  PunchType,
} from "@/features/employees/types";

export interface AttendanceGeo {
  lat: number;
  lng: number;
}

export interface AttendancePunch {
  type: PunchType;
  time: string;
  geo?: AttendanceGeo | null;
  location?: string | null;
  isVerified: boolean;
}

export interface AttendanceSession {
  loginTime: string;
  logoutTime: string | null;
}

export interface AttendanceRecord {
  id: string;
  user: string;
  date: string;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  totalHours: number | null;
  approval: AttendanceApproval;
  sessions: AttendanceSession[];
  punches: AttendancePunch[];
}

export interface TodayAttendanceResponse {
  success: boolean;
  attendance: AttendanceRecord | null;
}

export interface PunchAttendanceInput {
  type: PunchType;
  image: string;
  geo: AttendanceGeo;
}

export interface PunchAttendanceResponse {
  success: boolean;
  attendance: AttendanceRecord;
  distanceMetres: number;
}
