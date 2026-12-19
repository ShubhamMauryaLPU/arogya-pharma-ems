import type { CompanyOfficeHours } from "@/features/company/types";
import type {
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
  sessions: AttendanceSession[];
  punches: AttendancePunch[];
}

export interface TodayAttendanceResponse {
  success: boolean;
  attendance: AttendanceRecord | null;
  officeHours?: CompanyOfficeHours | null;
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

export interface AttendanceSummary {
  total: number;
  checkedIn: number;
  late: number;
  onLeave: number;
}

export interface AttendanceSummaryResponse {
  success: boolean;
  summary: AttendanceSummary;
}

export interface StaffAttendanceEntry {
  employeeId: string;
  username: string | null;
  name: string;
  email: string;
  department: string | null;
  designation: string | null;
  workLocation: string | null;
  role: { name: string; label: string } | null;
  attendanceId: string | null;
  status: AttendanceStatus;
  isCheckedIn: boolean;
  isLate: boolean;
  checkIn: string | null;
  checkOut: string | null;
  totalHours: number | null;
  sessions: AttendanceSession[];
  lastPunch: AttendancePunch | null;
  punchCount: number;
}

export interface StaffAttendanceResponse {
  success: boolean;
  date: string;
  officeHours: CompanyOfficeHours | null;
  staff: StaffAttendanceEntry[];
}
