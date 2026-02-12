import { AttendanceRecord } from '../types/attendanceTypes';
import { googleSheetsService } from './googleSheetsService';

/**
 * Submits an attendance record to the backend/Google Sheets
 */
export const submitAttendanceRecord = async (record: Omit<AttendanceRecord, 'id'>): Promise<AttendanceRecord> => {
  try {
    // In a real implementation, this would save to Google Sheets via API
    // For now, we'll simulate the operation
    
    // Generate a unique ID for the record
    const newRecord: AttendanceRecord = {
      ...record,
      id: `att_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    // Save to Google Sheets
    await googleSheetsService.saveAttendanceRecord(newRecord);

    return newRecord;
  } catch (error) {
    console.error('Error submitting attendance record:', error);
    throw error;
  }
};

/**
 * Fetches attendance records based on filters
 */
export const fetchAttendanceRecords = async (filters?: {
  employeeId?: string;
  startDate?: string;
  endDate?: string;
}): Promise<AttendanceRecord[]> => {
  try {
    // In a real implementation, this would fetch from Google Sheets
    // For now, we'll return mock data
    const records: AttendanceRecord[] = await googleSheetsService.getAttendanceRecords(filters);
    
    // Apply client-side filtering if needed
    let filteredRecords = records;
    
    if (filters?.employeeId) {
      filteredRecords = filteredRecords.filter(record => record.employeeId === filters.employeeId);
    }
    
    if (filters?.startDate) {
      filteredRecords = filteredRecords.filter(record => record.date >= filters.startDate!);
    }
    
    if (filters?.endDate) {
      filteredRecords = filteredRecords.filter(record => record.date <= filters.endDate!);
    }
    
    return filteredRecords;
  } catch (error) {
    console.error('Error fetching attendance records:', error);
    throw error;
  }
};

/**
 * Fetches attendance summary for a given date range
 */
export const fetchAttendanceSummary = async (startDate: string, endDate: string) => {
  try {
    const records = await fetchAttendanceRecords({ startDate, endDate });
    
    // Calculate summary statistics
    const summary = {
      totalRecords: records.length,
      totalPresent: records.filter(r => r.status === 'present').length,
      totalAbsent: records.filter(r => r.status === 'absent').length,
      totalClockIns: records.filter(r => r.status === 'clockIn').length,
      totalClockOuts: records.filter(r => r.status === 'clockOut').length,
      records,
    };
    
    return summary;
  } catch (error) {
    console.error('Error fetching attendance summary:', error);
    throw error;
  }
};

/**
 * Gets unique employees from attendance records
 */
export const getUniqueEmployeesWithAttendance = async (): Promise<{ id: string; name: string }[]> => {
  try {
    const records = await fetchAttendanceRecords();
    
    const uniqueEmployeesMap = new Map<string, { id: string; name: string }>();
    
    records.forEach(record => {
      if (!uniqueEmployeesMap.has(record.employeeId)) {
        uniqueEmployeesMap.set(record.employeeId, {
          id: record.employeeId,
          name: record.employeeName,
        });
      }
    });
    
    return Array.from(uniqueEmployeesMap.values());
  } catch (error) {
    console.error('Error getting unique employees:', error);
    throw error;
  }
};