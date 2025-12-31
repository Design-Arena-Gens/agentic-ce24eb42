export type AttendanceStatus = "Present" | "Absent" | "Late" | "Excused";

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade: string;
  email: string;
  guardianName: string;
  guardianPhone: string;
  enrollmentDate: string;
  isActive: boolean;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  note?: string;
  recordedAt: string;
}

export interface AttendanceSummaryItem {
  studentId: string;
  studentName: string;
  present: number;
  absent: number;
  late: number;
  excused: number;
  total: number;
  attendanceRate: number;
}
