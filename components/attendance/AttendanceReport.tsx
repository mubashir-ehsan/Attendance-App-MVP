import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Share,
  Platform,
} from 'react-native';
import RNFS from 'react-native-fs';
import { AttendanceRecord, DailyAttendanceSummary } from '../../types/attendanceTypes';
import { fetchAttendanceSummary } from '../../services/attendanceService';
import { useAuth } from '../auth/AuthProvider';

interface AttendanceReportProps {
  startDate: string;
  endDate: string;
  employeeId?: string;
}

const AttendanceReport: React.FC<AttendanceReportProps> = ({ startDate, endDate, employeeId }) => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DailyAttendanceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReport();
  }, [startDate, endDate, employeeId]);

  const loadReport = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real implementation, this would call the backend
      // For now, we'll simulate the data
      const reportData = await fetchAttendanceSummary(startDate, endDate);
      
      // Create a simplified summary for display
      const summaryData: DailyAttendanceSummary = {
        date: `${startDate} to ${endDate}`,
        totalPresent: reportData.totalPresent,
        totalAbsent: reportData.totalAbsent,
        totalClockIns: reportData.totalClockIns,
        totalClockOuts: reportData.totalClockOuts,
        employees: reportData.records,
      };
      
      setSummary(summaryData);
    } catch (err) {
      console.error('Error loading report:', err);
      setError('Failed to generate attendance report');
      Alert.alert('Error', 'Failed to generate attendance report');
    } finally {
      setLoading(false);
    }
  };

  const exportAsCSV = async () => {
    if (!summary) return;

    try {
      // Create CSV content
      let csvContent = 'Date,Employee Name,Status,Timestamp,Recorded By\n';
      
      summary.employees.forEach(record => {
        csvContent += `"${record.date}","${record.employeeName}","${record.status}","${record.timestamp}","${record.recordedByName}"\n`;
      });

      // Write to file
      const fileName = `attendance_report_${startDate}_to_${endDate}.csv`;
      const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

      await RNFS.writeFile(filePath, csvContent, 'utf8');

      // Share the file
      await Share.share({
        title: 'Attendance Report',
        url: Platform.OS === 'ios' ? `file://${filePath}` : filePath,
        message: 'Attendance report',
      });
    } catch (err) {
      console.error('Error exporting CSV:', err);
      Alert.alert('Error', 'Failed to export CSV file');
    }
  };

  const exportAsPDF = async () => {
    // In a real implementation, this would generate a PDF
    // For now, we'll just show an alert
    Alert.alert(
      'PDF Export',
      'PDF export functionality would be implemented here. This would generate a formatted PDF report.',
      [{ text: 'OK' }]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Generating report...</Text>
      </View>
    );
  }

  if (error || !summary) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error || 'No report data available'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Attendance Report</Text>
        <Text style={styles.subtitle}>{startDate} to {endDate}</Text>
      </View>

      <View style={styles.summaryContainer}>
        <Text style={styles.summaryTitle}>Summary</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{summary.totalPresent}</Text>
            <Text style={styles.summaryLabel}>Present</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{summary.totalAbsent}</Text>
            <Text style={styles.summaryLabel}>Absent</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{summary.totalClockIns}</Text>
            <Text style={styles.summaryLabel}>Clock Ins</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{summary.totalClockOuts}</Text>
            <Text style={styles.summaryLabel}>Clock Outs</Text>
          </View>
        </View>
      </View>

      <View style={styles.exportContainer}>
        <Text style={styles.exportTitle}>Export Options</Text>
        <View style={styles.exportButtons}>
          <TouchableOpacity style={styles.exportButton} onPress={exportAsCSV}>
            <Text style={styles.exportButtonText}>Export as CSV</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.exportButton} onPress={exportAsPDF}>
            <Text style={styles.exportButtonText}>Export as PDF</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.detailsContainer}>
        <Text style={styles.detailsTitle}>Detailed Records</Text>
        {summary.employees.slice(0, 10).map((record, index) => (
          <View key={`${record.id}-${index}`} style={styles.recordItem}>
            <Text style={styles.employeeName}>{record.employeeName}</Text>
            <View style={styles.recordInfo}>
              <Text style={styles.recordStatus}>{record.status.toUpperCase()}</Text>
              <Text style={styles.recordDate}>{new Date(record.timestamp).toLocaleString()}</Text>
            </View>
          </View>
        ))}
        {summary.employees.length > 10 && (
          <Text style={styles.moreRecordsText}>
            ... and {summary.employees.length - 10} more records
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 15,
  },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
    color: '#F44336',
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  summaryContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  exportContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  exportTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    textAlign: 'center',
  },
  exportButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  exportButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  exportButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  detailsContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  recordItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '500',
  },
  recordInfo: {
    alignItems: 'flex-end',
  },
  recordStatus: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  recordDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  moreRecordsText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
  },
});

export default AttendanceReport;