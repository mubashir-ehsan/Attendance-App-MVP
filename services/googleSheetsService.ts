import { AttendanceRecord } from '../types/attendanceTypes';

// Google Sheets API service implementation
export const googleSheetsService = {
  /**
   * Saves an attendance record to Google Sheets
   */
  saveAttendanceRecord: async (record: AttendanceRecord): Promise<void> => {
    try {
      // Get Google access token from auth service
      // In a real implementation, you would get this from your auth context
      const accessToken = process.env.EXPO_PUBLIC_GOOGLE_ACCESS_TOKEN; // This would come from auth
      
      if (!accessToken) {
        throw new Error('No access token available for Google Sheets API');
      }
      
      // Prepare the row data to match your Google Sheet structure
      const rowData = [
        record.id,
        record.employeeId,
        record.employeeName,
        record.date,
        record.status,
        record.timestamp,
        record.recordedBy,
        record.recordedByName,
        record.notes || ''
      ];
      
      // Call Google Sheets API to append the row
      const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${process.env.EXPO_PUBLIC_GOOGLE_SHEET_ID}/values:append`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            values: [rowData],
            range: 'Attendance!A:I', // Adjust to your sheet name and range
          }),
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to save record: ${errorData.error.message}`);
      }
      
      console.log('Attendance record saved successfully:', record.id);
    } catch (error) {
      console.error('Error saving attendance record to Google Sheets:', error);
      throw error;
    }
  },

  /**
   * Gets attendance records from Google Sheets
   */
  getAttendanceRecords: async (filters?: {
    employeeId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AttendanceRecord[]> => {
    try {
      // Get Google access token from auth service
      const accessToken = process.env.EXPO_PUBLIC_GOOGLE_ACCESS_TOKEN;
      
      if (!accessToken) {
        throw new Error('No access token available for Google Sheets API');
      }
      
      // Call Google Sheets API to get values
      const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${process.env.EXPO_PUBLIC_GOOGLE_SHEET_ID}/values/Attendance!A:I`, // Adjust range as needed
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to fetch records: ${errorData.error.message}`);
      }
      
      const data = await response.json();
      
      // Convert Google Sheets data to AttendanceRecord objects
      if (!data.values || data.values.length === 0) {
        return [];
      }
      
      // Skip header row if exists
      const rows = data.values.slice(1); 
      
      const records: AttendanceRecord[] = rows
        .filter((row: string[]) => row.length >= 8) // Ensure row has enough columns
        .map((row: string[]) => ({

          id: row[0] || '',
          employeeId: row[1] || '',
          employeeName: row[2] || '',
          date: row[3] || '',
          status: row[4] as 'present' | 'absent' | 'clockIn' | 'clockOut' || 'present',
          timestamp: row[5] || '',
          recordedBy: row[6] || '',
          recordedByName: row[7] || '',
          notes: row[8] || undefined,
        }));
      
      // Apply client-side filtering if needed
      return records.filter(record => {
        if (filters?.employeeId && record.employeeId !== filters.employeeId) {
          return false;
        }
        if (filters?.startDate && record.date < filters.startDate) {
          return false;
        }
        if (filters?.endDate && record.date > filters.endDate) {
          return false;
        }
        return true;
      });
      
    } catch (error) {
      console.error('Error fetching attendance records from Google Sheets:', error);
      throw error;
    }
  },

  /**
   * Gets employees from Google Sheets
   */
  getEmployees: async (): Promise<{ id: string; name: string; department: string }[]> => {
    try {
      // Get Google access token from auth service
      const accessToken = process.env.EXPO_PUBLIC_GOOGLE_ACCESS_TOKEN;
      
      if (!accessToken) {
        throw new Error('No access token available for Google Sheets API');
      }
      
      // Call Google Sheets API to get employee data
      const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${process.env.EXPO_PUBLIC_GOOGLE_SHEET_ID}/values/Employees!A:C`, // Adjust to your employee sheet
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to fetch employees: ${errorData.error.message}`);
      }
      
      const data = await response.json();
      
      if (!data.values || data.values.length === 0) {
        return [];
      }
      
      // Skip header row if exists
      const rows = data.values.slice(1);
      
      return rows
        .filter((row: string[]) => row.length >= 3) // Ensure row has enough columns
        .map((row: string[]) => ({

          id: row[0] || '',
          name: row[1] || '',
          department: row[2] || '',
        }));
    } catch (error) {
      console.error('Error fetching employees from Google Sheets:', error);
      throw error;
    }
  },

  /**
   * Initializes the Google Sheets connection
   */
  initialize: async (spreadsheetId: string): Promise<boolean> => {
    try {
      // Verify that we can access the spreadsheet
      const accessToken = process.env.EXPO_PUBLIC_GOOGLE_ACCESS_TOKEN;
      
      if (!accessToken) {
        throw new Error('No access token available for Google Sheets API');
      }
      
      const response = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Failed to initialize: ${errorData.error.message}`);
      }
      
      console.log('Google Sheets connection initialized successfully');
      return true;
    } catch (error) {
      console.error('Error initializing Google Sheets connection:', error);
      throw error;
    }
  },
  
  /**
   * Creates the required sheets and columns in Google Sheets
   */
  setupSheetsStructure: async (): Promise<void> => {
    try {
      const accessToken = process.env.EXPO_PUBLIC_GOOGLE_ACCESS_TOKEN;
      
      if (!accessToken) {
        throw new Error('No access token available for Google Sheets API');
      }
      
      // Define the batch update request to create sheets and headers
      const requestBody = {
        requests: [
          // Create Attendance sheet with headers
          {
            addSheet: {
              properties: {
                title: 'Attendance',
                gridProperties: {
                  rowCount: 1000,
                  columnCount: 9
                }
              }
            }
          },
          // Create Employees sheet with headers
          {
            addSheet: {
              properties: {
                title: 'Employees',
                gridProperties: {
                  rowCount: 1000,
                  columnCount: 5
                }
              }
            }
          },
          // Add headers to Attendance sheet
          {
            updateCells: {
              range: {
                sheetId: 0, // This will be dynamic in real implementation
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: 9
              },
              rows: [{
                values: [
                  { "userEnteredValue": { "stringValue": "ID" } },
                  { "userEnteredValue": { "stringValue": "Employee ID" } },
                  { "userEnteredValue": { "stringValue": "Employee Name" } },
                  { "userEnteredValue": { "stringValue": "Date" } },
                  { "userEnteredValue": { "stringValue": "Status" } },
                  { "userEnteredValue": { "stringValue": "Timestamp" } },
                  { "userEnteredValue": { "stringValue": "Recorded By ID" } },
                  { "userEnteredValue": { "stringValue": "Recorded By Name" } },
                  { "userEnteredValue": { "stringValue": "Notes" } }
                ]
              }],
              fields: "userEnteredValue"
            }
          },
          // Add headers to Employees sheet
          {
            updateCells: {
              range: {
                sheetId: 1, // This will be dynamic in real implementation
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: 3
              },
              rows: [{
                values: [
                  { "userEnteredValue": { "stringValue": "ID" } },
                  { "userEnteredValue": { "stringValue": "Name" } },
                  { "userEnteredValue": { "stringValue": "Department" } }
                ]
              }],
              fields: "userEnteredValue"
            }
          }
        ]
      };
      
      // This is a simplified implementation - in practice, you'd need to:
      // 1. Get the spreadsheet metadata first to get actual sheet IDs
      // 2. Then perform the batch update
      
      console.log('Sheets structure would be created with Google Sheets API');
    } catch (error) {
      console.error('Error setting up Google Sheets structure:', error);
      throw error;
    }
  }
};

export default googleSheetsService;