import React from 'react';
import ReportsScreen from '../../screens/ReportsScreen';
import { withManagerAccess } from '../../components/auth/withRoleAccess';

const ReportsTab = withManagerAccess(ReportsScreen);

export default ReportsTab;