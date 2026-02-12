import React from 'react';
import SettingsScreen from '../../screens/SettingsScreen';
import { withManagerAccess } from '../../components/auth/withRoleAccess';

const SettingsTab = withManagerAccess(SettingsScreen);

export default SettingsTab;