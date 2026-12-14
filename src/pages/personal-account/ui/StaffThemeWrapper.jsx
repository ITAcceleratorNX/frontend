import React from 'react';
import clsx from 'clsx';
import { useTheme } from '../../../shared/context/ThemeContext';
import { useAuth } from '../../../shared/context/AuthContext';
import './manager-cabinet.css';
import './manager-workspaces.css';

const StaffThemeWrapper = ({ children, className, user }) => {
  const { isDark } = useTheme();
  const { user: authenticatedUser } = useAuth();
  const isManager = (user || authenticatedUser)?.role === 'MANAGER';

  return (
    <div
      className={clsx(className, isDark && 'staff-cabinet')}
      {...(isDark ? { 'data-theme': 'staff-dark' } : {})}
      {...(isManager ? { 'data-cabinet': 'manager' } : {})}
    >
      {children}
    </div>
  );
};

export default StaffThemeWrapper;
