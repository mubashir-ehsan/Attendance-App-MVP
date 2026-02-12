import React from 'react';
import DashboardScreen from '../../screens/DashboardScreen';
import { withManagerAccess } from '../../components/auth/withRoleAccess';

const DashboardTab = withManagerAccess(DashboardScreen);

export default DashboardTab;
