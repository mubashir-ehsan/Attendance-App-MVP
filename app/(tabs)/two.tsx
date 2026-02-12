import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import AttendanceForm from '@/components/attendance/AttendanceForm';
import AttendanceRecordsList from '@/components/attendance/AttendanceRecordsList';
import { withManagerAccess } from '@/components/auth/withRoleAccess';
import { MaterialIcons } from '@expo/vector-icons';

const AttendanceTabContent = () => {
  const [activeTab, setActiveTab] = useState<'mark' | 'view'>('mark');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAttendanceSubmit = () => {
    // Refresh the records list after submitting attendance
    setRefreshKey(prev => prev + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Attendance</Text>
        <Text style={styles.subtitle}>Manage employee attendance records</Text>
      </View>
      
      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'mark' && styles.activeTabButton]}
          onPress={() => setActiveTab('mark')}
        >
          <MaterialIcons 
            name="edit" 
            size={20} 
            color={activeTab === 'mark' ? '#fff' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'mark' && styles.activeTabText]}>Mark Attendance</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'view' && styles.activeTabButton]}
          onPress={() => setActiveTab('view')}
        >
          <MaterialIcons 
            name="list-alt" 
            size={20} 
            color={activeTab === 'view' ? '#fff' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'view' && styles.activeTabText]}>View Records</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.contentContainer}>
        {activeTab === 'mark' ? (
          <View style={styles.formContainer}>
            <AttendanceForm onSubmitSuccess={handleAttendanceSubmit} />
          </View>
        ) : (
          <View style={styles.recordsContainer}>
            <AttendanceRecordsList key={refreshKey} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const AttendanceTab = withManagerAccess(AttendanceTabContent);

export default AttendanceTab;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  tabContainer: {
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
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  activeTabButton: {
    backgroundColor: '#2196F3',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginLeft: 8,
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  formContainer: {
    paddingBottom: 20,
  },
  recordsContainer: {
    flex: 1,
  },
});
