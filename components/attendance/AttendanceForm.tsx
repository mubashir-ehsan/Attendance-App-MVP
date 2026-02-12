import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Modal, TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../auth/AuthProvider';
import { AttendanceRecord, Employee } from '../../types/attendanceTypes';
import { submitAttendanceRecord } from '../../services/attendanceService';

interface AttendanceFormProps {
  onSubmitSuccess?: () => void;
  employees?: Employee[];
}

const AttendanceForm: React.FC<AttendanceFormProps> = ({ onSubmitSuccess, employees = [] }) => {
  const { user } = useAuth();
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [attendanceStatus, setAttendanceStatus] = useState<'present' | 'absent' | 'clockIn' | 'clockOut' | null>(null);
  const [time, setTime] = useState<Date>(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Load employees if not provided
  useEffect(() => {
    if (!employees || employees.length === 0) {
      loadEmployees();
    } else {
      setFilteredEmployees([...employees]); // Create a new array to avoid reference issues
    }
  }, [!!employees, employees?.length]);

  const loadEmployees = async () => {
    // In a real app, this would fetch from your backend or Google Sheets
    // For now, we'll use a placeholder
    try {
      // Placeholder implementation
      const loadedEmployees: Employee[] = [
        { id: '1', name: 'John Doe', department: 'Engineering' },
        { id: '2', name: 'Jane Smith', department: 'Marketing' },
        { id: '3', name: 'Bob Johnson', department: 'Sales' },
        { id: '4', name: 'Alice Williams', department: 'HR' },
      ];
      setFilteredEmployees(loadedEmployees);
    } catch (error) {
      console.error('Error loading employees:', error);
      Alert.alert('Error', 'Failed to load employees');
    }
  };

  const handleEmployeeSearch = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredEmployees(employees || []);
      return;
    }

    const employeesToFilter = employees || filteredEmployees;
    
    if (!employeesToFilter || employeesToFilter.length === 0) {
      setFilteredEmployees([]);
      return;
    }
    
    const filtered = employeesToFilter.filter(emp =>
      emp.name.toLowerCase().includes(query.toLowerCase()) ||
      emp.department.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredEmployees(filtered);
  };

  const handleSelectEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowEmployeeModal(false);
    setSearchQuery('');
  };

  const handleSubmit = async () => {
    if (!selectedEmployee) {
      Alert.alert('Error', 'Please select an employee');
      return;
    }

    if (!attendanceStatus) {
      Alert.alert('Error', 'Please select attendance status');
      return;
    }

    try {
      const record: Omit<AttendanceRecord, 'id'> = {
        employeeId: selectedEmployee.id,
        employeeName: selectedEmployee.name,
        date: time.toISOString().split('T')[0],
        status: attendanceStatus,
        timestamp: time.toISOString(),
        recordedBy: user?.id || '',
        recordedByName: user?.name || '',
      };

      await submitAttendanceRecord(record);
      
      Alert.alert('Success', 'Attendance record submitted successfully!');
      resetForm();
      
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      console.error('Error submitting attendance:', error);
      Alert.alert('Error', 'Failed to submit attendance record');
    }
  };

  const resetForm = () => {
    setSelectedEmployee(null);
    setAttendanceStatus(null);
    setTime(new Date());
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      setTime(selectedTime);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return styles.presentButton;
      case 'absent':
        return styles.absentButton;
      case 'clockIn':
        return styles.clockInButton;
      case 'clockOut':
        return styles.clockOutButton;
      default:
        return styles.defaultButton;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'present':
        return 'Present';
      case 'absent':
        return 'Absent';
      case 'clockIn':
        return 'Clock In';
      case 'clockOut':
        return 'Clock Out';
      default:
        return 'Select Status';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Mark Attendance</Text>

      {/* Employee Selection */}
      <View style={styles.section}>
        <Text style={styles.label}>Select Employee</Text>
        <TouchableOpacity 
          style={selectedEmployee ? styles.input : {...styles.input, ...styles.placeholderInput}}
          onPress={() => setShowEmployeeModal(true)}
        >
          <Text style={selectedEmployee ? styles.selectedText : styles.placeholderText}>
            {selectedEmployee ? selectedEmployee.name : 'Choose employee...'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Status Selection */}
      <View style={styles.section}>
        <Text style={styles.label}>Attendance Status</Text>
        <View style={styles.statusContainer}>
          {(['present', 'absent', 'clockIn', 'clockOut'] as const).map(status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusButton,
                getStatusColor(status),
                attendanceStatus === status && styles.selectedStatusButton
              ]}
              onPress={() => setAttendanceStatus(status)}
            >
              <Text style={[
                styles.statusButtonText,
                attendanceStatus === status && styles.selectedStatusButtonText
              ]}>
                {getStatusText(status)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Time Selection */}
      <View style={styles.section}>
        <Text style={styles.label}>Date & Time</Text>
        <TouchableOpacity 
          style={styles.input}
          onPress={() => setShowTimePicker(true)}
        >
          <Text style={styles.selectedText}>{time.toLocaleString()}</Text>
        </TouchableOpacity>
        
        {showTimePicker && (
          <DateTimePicker
            value={time}
            mode="datetime"
            display="default"
            onChange={onTimeChange}
          />
        )}
      </View>

      {/* Submit Button */}
      <TouchableOpacity 
        style={styles.submitButton}
        onPress={handleSubmit}
        disabled={!selectedEmployee || !attendanceStatus}
      >
        <Text style={styles.submitButtonText}>Submit Attendance</Text>
      </TouchableOpacity>

      {/* Employee Selection Modal */}
      <Modal
        visible={showEmployeeModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Employee</Text>
            <TouchableOpacity onPress={() => setShowEmployeeModal(false)}>
              <Text style={styles.closeButton}>Close</Text>
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.searchInput}
            placeholder="Search employees..."
            value={searchQuery}
            onChangeText={handleEmployeeSearch}
          />
          
          <ScrollView>
            {filteredEmployees.map(employee => (
              <TouchableOpacity
                key={employee.id}
                style={styles.employeeItem}
                onPress={() => handleSelectEmployee(employee)}
              >
                <Text style={styles.employeeName}>{employee.name}</Text>
                <Text style={styles.employeeDepartment}>{employee.department}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: 'white',
  },
  placeholderInput: {
    color: '#999',
  },
  placeholderText: {
    color: '#999',
  },
  selectedText: {
    color: '#333',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statusButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  presentButton: {
    backgroundColor: '#4CAF50',
  },
  absentButton: {
    backgroundColor: '#F44336',
  },
  clockInButton: {
    backgroundColor: '#2196F3',
  },
  clockOutButton: {
    backgroundColor: '#FF9800',
  },
  defaultButton: {
    backgroundColor: '#E0E0E0',
  },
  statusButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  selectedStatusButton: {
    borderWidth: 2,
    borderColor: '#333',
  },
  selectedStatusButtonText: {
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    color: '#2196F3',
    fontSize: 16,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  employeeItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
  },
  employeeDepartment: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});

export default AttendanceForm;