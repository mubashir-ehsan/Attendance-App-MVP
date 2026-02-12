# Attendance Application

A React Native attendance tracking application that integrates with Google Workspace and Google Sheets.

## Features

- Google authentication for secure login
- Role-based access control (Admin/Manager)
- Quick attendance entry form
- Employee selection and status tracking (Present/Absent/Clock In/Clock Out)
- Attendance records display with filtering
- Individual attendance reports with export options
- Google Sheets integration for data storage

## Prerequisites

- Node.js (v16 or higher)
- Expo CLI or Expo Go app on your mobile device
- Google Cloud Platform account for OAuth setup
- Google Sheet for data storage

## Setup Instructions

### 1. Install Dependencies

```bash
cd AttendanceApp
npm install
```

### 2. Google Authentication Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Sheets API and Google Drive API
4. Create credentials for OAuth 2.0 Client IDs
5. For web application, add `https://localhost:19006` and `exp://localhost:19000` to authorized redirect URIs
6. For Android/iOS, follow the respective platform instructions

### 3. Environment Variables

Create a `.env` file in the root directory with the following:

```env
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
EXPO_PUBLIC_GOOGLE_SHEET_ID=your_google_sheet_id
EXPO_PUBLIC_GOOGLE_ACCESS_TOKEN=your_access_token
```

### 4. Google Sheets Setup

The application expects two sheets in your Google Sheet:
- `Attendance` - for storing attendance records
- `Employees` - for storing employee information

The Attendance sheet should have these columns:
A: ID, B: Employee ID, C: Employee Name, D: Date, E: Status, F: Timestamp, G: Recorded By ID, H: Recorded By Name, I: Notes

The Employees sheet should have these columns:
A: ID, B: Name, C: Department

### 5. Run the Application

```bash
# For development
npx expo start

# For iOS simulator
npx expo start --ios

# For Android emulator
npx expo start --android
```

## Architecture

### Components Structure
- `components/auth/` - Authentication and authorization components
- `components/attendance/` - Attendance-specific UI components
- `services/` - Backend service integrations
- `types/` - TypeScript type definitions

### Key Files
- `services/authService.ts` - Handles Google authentication
- `services/attendanceService.ts` - Manages attendance data operations
- `services/googleSheetsService.ts` - Google Sheets API integration
- `components/attendance/AttendanceForm.tsx` - Main attendance entry form
- `components/attendance/AttendanceRecordsList.tsx` - Displays attendance records
- `components/attendance/AttendanceReport.tsx` - Generates attendance reports

## Role-Based Access Control

The application implements two roles:
- **Admin**: Full access including user management and data exports
- **Manager**: Can mark attendance and view reports

Role assignments are managed in the `getUserRole` function in `authService.ts`.

## Data Flow

1. User authenticates with Google
2. Application verifies user role
3. Attendance data is stored in Google Sheets via Google Sheets API
4. Reports are generated from the stored data

## Deployment

To deploy the application:

1. Create an optimized build:
```bash
npx expo export --platform all
```

2. For managed workflow deployment to Expo Go:
```bash
eas build --platform all
```

## Troubleshooting

### Common Issues

1. **Authentication fails**: Ensure your Google OAuth client ID is configured correctly with proper redirect URIs
2. **Google Sheets access fails**: Verify that your access token has the correct scopes and the sheet ID is correct
3. **Application crashes on startup**: Check that all dependencies are installed and environment variables are set

## Security Considerations

- Store sensitive information like access tokens securely
- Implement server-side validation for all data operations
- Regularly rotate OAuth credentials
- Limit sheet permissions to only necessary accounts

## Future Enhancements

- Push notifications for attendance reminders
- Offline capability with sync
- Advanced reporting and analytics
- Integration with calendar systems
- Photo capture for verification