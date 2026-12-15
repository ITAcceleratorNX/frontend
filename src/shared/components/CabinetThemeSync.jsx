import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const CABINET_PATH_RE = /^\/(personal-account|user\/delivery|admin\/users\/|admin\/moving\/|manager\/moving\/)/;

/**
 * Синхронизирует data-theme на <html> для маршрутов личного кабинета.
 * Нужно, чтобы порталы Radix (Dialog, Select, Popover) наследовали тёмную тему.
 */
const CabinetThemeSync = () => {
  const { isDark } = useTheme();
  const { pathname } = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const root = document.documentElement;
    const inCabinet = CABINET_PATH_RE.test(pathname);
    if (inCabinet && user?.role === 'MANAGER') root.setAttribute('data-cabinet', 'manager');
    else root.removeAttribute('data-cabinet');

    if (inCabinet && isDark) {
      root.setAttribute('data-theme', 'staff-dark');
      root.classList.add('staff-cabinet');
      root.style.colorScheme = 'dark';
    } else {
      root.removeAttribute('data-theme');
      root.classList.remove('staff-cabinet');
      root.style.colorScheme = '';
    }
    return () => { root.removeAttribute('data-cabinet'); };
  }, [isDark, pathname, user?.role]);

  return null;
};

export default CabinetThemeSync;
