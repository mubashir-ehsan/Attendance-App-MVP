import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AttendanceRecord, AttendanceFilter } from '../../types/attendanceTypes';
import { fetchAttendanceRecords, getUniqueEmployeesWithAttendance } from '../../services/attendanceService';
import { useAuth } from '../auth/AuthProvider';

interface AttendanceRecordsListProps {
  filters?: AttendanceFilter;
  onFilterChange?: (filters: AttendanceFilter) => void;
}

const AttendanceRecordsList: React.FC<AttendanceRecordsListProps> = ({ filters: propFilters, onFilterChange }) => {
  const { user } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<AttendanceFilter>({});
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [employees, setEmployees] = useState<{ id: string; name: string }[]>([]);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Initialize filters
  useEffect(() => {
    if (propFilters) {
      setCurrentFilters(propFilters);
    }
  }, [propFilters]);

  // Load records when filters change
  useEffect(() => {
    loadRecords();
  }, [JSON.stringify(currentFilters)]);

  // Load employees for filter dropdown
  useEffect(() => {
    loadEmployees();
  }, []);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const fetchedRecords = await fetchAttendanceRecords(currentFilters);
      setRecords(fetchedRecords);
      setError(null);
    } catch (err) {
      console.error('Error loading records:', err);
      setError('Failed to load attendance records');
      Alert.alert('Error', 'Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      const empList = await getUniqueEmployeesWithAttendance();
      setEmployees(empList);
    } catch (err) {
      console.error('Error loading employees:', err);
    }
  };

  const handleApplyFilters = () => {
    if (onFilterChange) {
      onFilterChange(currentFilters);
    }
    setShowFilterModal(false);
  };

  const handleResetFilters = () => {
    const resetFilters: AttendanceFilter = {};
    setCurrentFilters(resetFilters);
    if (onFilterChange) {
      onFilterChange(resetFilters);
    }
    setShowFilterModal(false);
  };

  const handleSelectEmployee = (employeeId: string) => {
    setCurrentFilters(prev => ({
      ...prev,
      employeeId: prev.employeeId === employeeId ? undefined : employeeId
    }));
  };

  const handleStartDateChange = (event: any, date?: Date) => {
    setShowStartDatePicker(false);
    if (date) {
      setCurrentFilters(prev => ({
        ...prev,
        startDate: date.toISOString().split('T')[0]
      }));
    }
  };

  const handleEndDateChange = (event: any, date?: Date) => {
    setShowEndDatePicker(false);
    if (date) {
      setCurrentFilters(prev => ({
        ...prev,
        endDate: date.toISOString().split('T')[0]
      }));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return styles.presentStatus;
      case 'absent':
        return styles.absentStatus;
      case 'clockIn':
        return styles.clockInStatus;
      case 'clockOut':
        return styles.clockOutStatus;
      default:
        return styles.defaultStatus;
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
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderRecordItem = ({ item }: { item: AttendanceRecord }) => (
    <View style={styles.recordItem}>
      <View style={styles.recordHeader}>
        <Text style={styles.employeeName}>{item.employeeName}</Text>
        <View style={[styles.statusBadge, getStatusColor(item.status)]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      <View style={styles.recordDetails}>
        <Text style={styles.detailText}>Date: {formatDate(item.date)}</Text>
        <Text style={styles.detailText}>Time: {formatTime(item.timestamp)}</Text>
        <Text style={styles.detailText}>Recorded by: {item.recordedByName}</Text>
      </View>
    </View>
  );

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Attendance Records</Text>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilterModal(true)}
        >
          <Text style={styles.filterButtonText}>Filters</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading records...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <>
          <Text style={styles.recordsCount}>
            Showing {records.length} record(s)
          </Text>
          <FlatList
            data={records}
            renderItem={renderRecordItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshing={loading}
            onRefresh={loadRecords}
          />
        </>
      )}

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter Records</Text>
            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
              <Text style={styles.closeButton}>Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.filterContainer}>
            {/* Employee Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Employee</Text>
              <TouchableOpacity 
                style={styles.filterInput}
                onPress={() => setShowEmployeeModal(true)}
              >
                <Text style={styles.filterInputText}>
                  {currentFilters.employeeId 
                    ? employees.find(e => e.id === currentFilters.employeeId)?.name || 'Select Employee' 
                    : 'All Employees'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Start Date Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Start Date</Text>
              <TouchableOpacity 
                style={styles.filterInput}
                onPress={() => setShowStartDatePicker(true)}
              >
                <Text style={styles.filterInputText}>
                  {currentFilters.startDate || 'Select Start Date'}
                </Text>
              </TouchableOpacity>
              {showStartDatePicker && (
                <DateTimePicker
                  value={currentFilters.startDate ? new Date(currentFilters.startDate) : new Date()}
                  mode="date"
                  display="default"
                  onChange={handleStartDateChange}
                />
              )}
            </View>

            {/* End Date Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>End Date</Text>
              <TouchableOpacity 
                style={styles.filterInput}
                onPress={() => setShowEndDatePicker(true)}
              >
                <Text style={styles.filterInputText}>
                  {currentFilters.endDate || 'Select End Date'}
                </Text>
              </TouchableOpacity>
              {showEndDatePicker && (
                <DateTimePicker
                  value={currentFilters.endDate ? new Date(currentFilters.endDate) : new Date()}
                  mode="date"
                  display="default"
                  onChange={handleEndDateChange}
                />
              )}
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.resetButton}
              onPress={handleResetFilters}
            >
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={handleApplyFilters}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
            onChangeText={setSearchQuery}
          />
          
          <ScrollView>
            {filteredEmployees.map(employee => (
              <TouchableOpacity
                key={employee.id}
                style={[
                  styles.employeeItem,
                  currentFilters.employeeId === employee.id && styles.selectedEmployeeItem
                ]}
                onPress={() => {
                  handleSelectEmployee(employee.id);
                  setShowEmployeeModal(false);
                  setSearchQuery('');
                }}
              >
                <Text style={styles.employeeName}>{employee.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  filterButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  recordsCount: {
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    fontSize: 14,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#F44336',
    fontSize: 16,
  },
  listContent: {
    padding: 15,
  },
  recordItem: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  presentStatus: {
    backgroundColor: '#E8F5E9',
  },
  absentStatus: {
    backgroundColor: '#FFEBEE',
  },
  clockInStatus: {
    backgroundColor: '#E3F2FD',
  },
  clockOutStatus: {
    backgroundColor: '#FFF3E0',
  },
  defaultStatus: {
    backgroundColor: '#F5F5F5',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recordDetails: {
    marginLeft: 0,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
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
  filterContainer: {
    flex: 1,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  filterInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: 'white',
  },
  filterInputText: {
    color: '#333',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  applyButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    marginLeft: 10,
    alignItems: 'center',
  },
  applyButtonText: {
    color: 'white',
    fontWeight: '600',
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
  selectedEmployeeItem: {
    backgroundColor: '#E3F2FD',
  },
});

export default AttendanceRecordsList;