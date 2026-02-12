import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  StatusBar,
  Alert,
} from 'react-native';
import { useAuth } from '../components/auth/AuthProvider';
import { fetchAttendanceSummary } from '../services/attendanceService';
import { MaterialIcons } from '@expo/vector-icons';

const DashboardScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  const [todayStats, setTodayStats] = useState({
    present: 0,
    absent: 0,
    clockedIn: 0,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // For today's stats, we'll use today's date
      const today = new Date().toISOString().split('T')[0];
      const summaryData = await fetchAttendanceSummary(today, today);
      
      setSummary(summaryData);
      setTodayStats({
        present: summaryData.totalPresent || 0,
        absent: summaryData.totalAbsent || 0,
        clockedIn: summaryData.totalClockIns || 0,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleSignOut = () => {
    Alert.alert(
      'Confirm Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', onPress: () => signOut() }
      ]
    );
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <MaterialIcons name="person" size={24} color="#2196F3" />
          </View>
          <View>
            <Text style={styles.greeting}>Hello,</Text>
            <Text style={styles.userName}>{user?.name || 'Manager'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <MaterialIcons name="logout" size={20} color="#F44336" />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <TouchableOpacity style={styles.statCard}>
          <View style={[styles.statIcon, styles.presentIcon]}>
            <MaterialIcons name="check-circle" size={24} color="#4CAF50" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{todayStats.present}</Text>
            <Text style={styles.statLabel}>Present Today</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statCard}>
          <View style={[styles.statIcon, styles.absentIcon]}>
            <MaterialIcons name="cancel" size={24} color="#F44336" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{todayStats.absent}</Text>
            <Text style={styles.statLabel}>Absent Today</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statCard}>
          <View style={[styles.statIcon, styles.clockedInIcon]}>
            <MaterialIcons name="access-time" size={24} color="#FF9800" />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statNumber}>{todayStats.clockedIn}</Text>
            <Text style={styles.statLabel}>Clocked In</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <View style={[styles.actionIcon, styles.markAttendanceIcon]}>
              <MaterialIcons name="edit" size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>Mark Attendance</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={[styles.actionIcon, styles.viewRecordsIcon]}>
              <MaterialIcons name="list-alt" size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>View Records</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={[styles.actionIcon, styles.generateReportIcon]}>
              <MaterialIcons name="assessment" size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>Generate Report</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={[styles.actionIcon, styles.settingsIcon]}>
              <MaterialIcons name="settings" size={24} color="#fff" />
            </View>
            <Text style={styles.actionLabel}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityContainer}>
          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <MaterialIcons name="check" size={20} color="#4CAF50" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>John Doe marked as Present</Text>
              <Text style={styles.activityTime}>2 hours ago</Text>
            </View>
          </View>

          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <MaterialIcons name="timelapse" size={20} color="#2196F3" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>Jane Smith clocked in</Text>
              <Text style={styles.activityTime}>3 hours ago</Text>
            </View>
          </View>

          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <MaterialIcons name="close" size={20} color="#F44336" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>Bob Johnson marked as Absent</Text>
              <Text style={styles.activityTime}>5 hours ago</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Admin Only Section */}
      {user?.role === 'admin' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Admin Panel</Text>
          <View style={styles.adminActionsContainer}>
            <TouchableOpacity style={styles.adminActionButton}>
              <MaterialIcons name="group-add" size={20} color="#fff" />
              <Text style={styles.adminActionLabel}>Add Manager</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.adminActionButton}>
              <MaterialIcons name="people" size={20} color="#fff" />
              <Text style={styles.adminActionLabel}>Manage Users</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.adminActionButton}>
              <MaterialIcons name="cloud-download" size={20} color="#fff" />
              <Text style={styles.adminActionLabel}>Export Data</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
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
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  greeting: {
    fontSize: 14,
    color: '#666',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  signOutButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#FCE8E6',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statCard: {
    alignItems: 'center',
    padding: 10,
    flex: 1,
    marginHorizontal: 5,
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  presentIcon: {
    backgroundColor: '#E8F5E9',
  },
  absentIcon: {
    backgroundColor: '#FFEBEE',
  },
  clockedInIcon: {
    backgroundColor: '#FFF3E0',
  },
  statContent: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: 20,
    width: '48%',
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  markAttendanceIcon: {
    backgroundColor: '#2196F3',
  },
  viewRecordsIcon: {
    backgroundColor: '#4CAF50',
  },
  generateReportIcon: {
    backgroundColor: '#FF9800',
  },
  settingsIcon: {
    backgroundColor: '#9E9E9E',
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    color: '#333',
  },
  activityContainer: {
    marginBottom: -10,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  activityIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
  adminActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  adminActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    justifyContent: 'center',
  },
  adminActionLabel: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
    fontSize: 12,
  },
});

export default DashboardScreen;