import React from 'react';
import ProfileScreen from '../../screens/ProfileScreen';
import { withManagerAccess } from '../../components/auth/withRoleAccess';

const ProfileTab = withManagerAccess(ProfileScreen);

export default ProfileTab;