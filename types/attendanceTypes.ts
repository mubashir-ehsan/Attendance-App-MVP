export interface Employee {
  id: string;
  name: string;
  department: string;
  email?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent' | 'clockIn' | 'clockOut';
  timestamp: string; // ISO string
  recordedBy: string; // user ID who recorded
  recordedByName: string; // user name who recorded
  notes?: string;
}

export interface AttendanceFilter {
  employeeId?: string;
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  status?: 'present' | 'absent' | 'clockIn' | 'clockOut';
}

export interface DailyAttendanceSummary {
  date: string;
  totalPresent: number;
  totalAbsent: number;
  totalClockIns: number;
  totalClockOuts: number;
  employees: AttendanceRecord[];
}