import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { useAuth } from '../components/auth/AuthProvider';
import { MaterialIcons } from '@expo/vector-icons';

const SettingsScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [autoSyncEnabled, setAutoSyncEnabled] = React.useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = React.useState(false);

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

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://your-company.com/privacy-policy');
  };

  const handleTermsOfService = () => {
    Linking.openURL('https://your-company.com/terms-of-service');
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@your-company.com');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      {/* Account Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="person" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>{user?.name || 'User'}</Text>
            <Text style={styles.settingSublabel}>{user?.email || 'Email not available'}</Text>
          </View>
          <Text style={styles.settingValue}>{user?.role || 'Role'}</Text>
        </View>

        <TouchableOpacity style={styles.settingItem} onPress={() => {}}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="edit" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Edit Profile</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={() => {}}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="lock" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Security</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="notifications" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Push Notifications</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={notificationsEnabled ? '#2196F3' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="schedule" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Daily Reminders</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={notificationsEnabled ? '#2196F3' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Sync Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sync Settings</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="sync" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Auto Sync Data</Text>
            <Text style={styles.settingSublabel}>Automatically sync with Google Sheets</Text>
          </View>
          <Switch
            value={autoSyncEnabled}
            onValueChange={setAutoSyncEnabled}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={autoSyncEnabled ? '#2196F3' : '#f4f3f4'}
          />
        </View>

        <TouchableOpacity style={styles.settingItem} onPress={() => {}}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="backup" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Backup Data</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Appearance */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="invert-colors" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Dark Mode</Text>
          </View>
          <Switch
            value={darkModeEnabled}
            onValueChange={setDarkModeEnabled}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={darkModeEnabled ? '#2196F3' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        <TouchableOpacity style={styles.settingItem} onPress={handleContactSupport}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="help" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Contact Support</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handlePrivacyPolicy}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="policy" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Privacy Policy</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={handleTermsOfService}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="gavel" size={24} color="#666" />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingLabel}>Terms of Service</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Sign Out */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <View style={styles.settingIcon}>
            <MaterialIcons name="logout" size={24} color="#F44336" />
          </View>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Version Info */}
      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>Attendance Tracker v1.0.0</Text>
      </View>
    </ScrollView>
  );
};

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
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 10,
    padding: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    padding: 15,
    paddingBottom: 10,
    textTransform: 'uppercase',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  settingSublabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  settingValue: {
    fontSize: 14,
    color: '#666',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#F44336',
    marginLeft: 15,
  },
  versionContainer: {
    alignItems: 'center',
    padding: 20,
  },
  versionText: {
    fontSize: 14,
    color: '#666',
  },
});

export default SettingsScreen;