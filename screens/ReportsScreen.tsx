import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { fetchAttendanceSummary } from '../services/attendanceService';

const ReportsScreen: React.FC = () => {
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('daily');
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  const [reportData, setReportData] = useState<any>(null);

  // Mock data for charts
  const barChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [20, 45, 28, 80, 99, 43, 50],
      },
    ],
  };

  const pieChartData = [
    { name: 'Present', population: 78, color: '#4CAF50', legendFontColor: '#7F7F7F', legendFontSize: 15 },
    { name: 'Absent', population: 12, color: '#F44336', legendFontColor: '#7F7F7F', legendFontSize: 15 },
    { name: 'Late', population: 10, color: '#FF9800', legendFontColor: '#7F7F7F', legendFontSize: 15 },
  ];

  const handleGenerateReport = async () => {
    try {
      // This would call the actual service in a real implementation
      // const data = await fetchAttendanceSummary(startDate, endDate);
      // setReportData(data);
      
      // For now, we'll just show an alert
      Alert.alert('Report Generated', 'The report has been generated successfully!');
    } catch (error) {
      console.error('Error generating report:', error);
      Alert.alert('Error', 'Failed to generate report');
    }
  };

  const handleExport = (format: 'pdf' | 'csv') => {
    Alert.alert(
      'Export Report',
      `Exporting report as ${format.toUpperCase()}`,
      [
        { text: 'OK' }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Attendance Reports</Text>
        <Text style={styles.subtitle}>Analyze attendance patterns and trends</Text>
      </View>

      {/* Report Type Selector */}
      <View style={styles.reportTypeSelector}>
        <TouchableOpacity 
          style={[styles.typeButton, reportType === 'daily' && styles.activeTypeButton]}
          onPress={() => setReportType('daily')}
        >
          <Text style={[styles.typeButtonText, reportType === 'daily' && styles.activeTypeButtonText]}>Daily</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.typeButton, reportType === 'weekly' && styles.activeTypeButton]}
          onPress={() => setReportType('weekly')}
        >
          <Text style={[styles.typeButtonText, reportType === 'weekly' && styles.activeTypeButtonText]}>Weekly</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.typeButton, reportType === 'monthly' && styles.activeTypeButton]}
          onPress={() => setReportType('monthly')}
        >
          <Text style={[styles.typeButtonText, reportType === 'monthly' && styles.activeTypeButtonText]}>Monthly</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.typeButton, reportType === 'custom' && styles.activeTypeButton]}
          onPress={() => setShowCustomDateModal(true)}
        >
          <Text style={[styles.typeButtonText, reportType === 'custom' && styles.activeTypeButtonText]}>Custom</Text>
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <MaterialIcons name="check-circle" size={24} color="#4CAF50" />
          </View>
          <View>
            <Text style={styles.summaryNumber}>24</Text>
            <Text style={styles.summaryLabel}>Present</Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <MaterialIcons name="cancel" size={24} color="#F44336" />
          </View>
          <View>
            <Text style={styles.summaryNumber}>3</Text>
            <Text style={styles.summaryLabel}>Absent</Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <MaterialIcons name="timelapse" size={24} color="#FF9800" />
          </View>
          <View>
            <Text style={styles.summaryNumber}>2</Text>
            <Text style={styles.summaryLabel}>Late</Text>
          </View>
        </View>
      </View>

      {/* Charts */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Attendance Distribution</Text>
        <PieChart
          data={pieChartData}
          width={Dimensions.get('window').width - 40}
          height={220}
          chartConfig={{
            backgroundColor: '#ffffff',
            backgroundGradientFrom: '#ffffff',
            backgroundGradientTo: '#ffffff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: {
              borderRadius: 16,
            },
          }}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          center={[10, 10]}
          absolute
        />
      </View>

      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Weekly Trends</Text>
        <BarChart
          data={barChartData}
          width={Dimensions.get('window').width - 40}
          height={220}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            backgroundColor: '#ffffff',
            backgroundGradientFrom: '#ffffff',
            backgroundGradientTo: '#ffffff',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            style: {
              borderRadius: 16,
            },
            propsForDots: {
              r: '6',
              strokeWidth: '2',
              stroke: '#ffa726',
            },
          }}
          verticalLabelRotation={30}
        />
      </View>

      {/* Export Options */}
      <View style={styles.exportContainer}>
        <Text style={styles.exportTitle}>Export Report</Text>
        <View style={styles.exportButtons}>
          <TouchableOpacity style={styles.exportButton} onPress={() => handleExport('pdf')}>
            <MaterialIcons name="picture-as-pdf" size={24} color="#EA4335" />
            <Text style={styles.exportButtonText}>PDF</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.exportButton} onPress={() => handleExport('csv')}>
            <MaterialIcons name="table-chart" size={24} color="#34A853" />
            <Text style={styles.exportButtonText}>CSV</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.exportButton} onPress={() => Alert.alert('Coming Soon', 'Excel export coming soon!')}>
            <MaterialIcons name="grid-on" size={24} color="#4285F4" />
            <Text style={styles.exportButtonText}>Excel</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Generate Button */}
      <TouchableOpacity style={styles.generateButton} onPress={handleGenerateReport}>
        <MaterialIcons name="analytics" size={24} color="#fff" />
        <Text style={styles.generateButtonText}>Generate Report</Text>
      </TouchableOpacity>

      {/* Custom Date Range Modal */}
      <Modal
        visible={showCustomDateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCustomDateModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Date Range</Text>
            <TouchableOpacity onPress={() => setShowCustomDateModal(false)}>
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.dateSelection}>
            <TouchableOpacity style={styles.dateInput}>
              <Text style={styles.datePlaceholder}>Start Date</Text>
            </TouchableOpacity>
            
            <Text style={styles.dateSeparator}>to</Text>
            
            <TouchableOpacity style={styles.dateInput}>
              <Text style={styles.datePlaceholder}>End Date</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setShowCustomDateModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.confirmButton}
              onPress={() => {
                setReportType('custom');
                setShowCustomDateModal(false);
              }}
            >
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  reportTypeSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 10,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTypeButton: {
    backgroundColor: '#2196F3',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeTypeButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryCard: {
    alignItems: 'center',
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  chartContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    alignSelf: 'flex-start',
  },
  exportContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  exportTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  exportButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  exportButton: {
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    flex: 1,
    marginHorizontal: 5,
  },
  exportButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 8,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    marginHorizontal: 15,
    marginBottom: 20,
    padding: 15,
    borderRadius: 10,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  dateSelection: {
    marginBottom: 50,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    backgroundColor: '#F9F9F9',
  },
  datePlaceholder: {
    color: '#999',
  },
  dateSeparator: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginVertical: 10,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    marginLeft: 10,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default ReportsScreen;