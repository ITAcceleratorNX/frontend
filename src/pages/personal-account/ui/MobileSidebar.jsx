import React from 'react';
import { Menu as ReactMenu, MenuButton, MenuItem } from '@szhsin/react-menu';
import { Menu, X, ClipboardList, Video } from 'lucide-react';
import { useAuth } from '../../../shared/context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { showLoading, updateToast } from '../../../shared/lib/utils/notifications';
import { showErrorToast } from '../../../shared/lib/toast';
import { useQueryClient } from '@tanstack/react-query';
import { USER_QUERY_KEY } from '../../../shared/lib/hooks/use-user-query';
import { useUnreadNotificationsCount, useAwaitableDeliveriesCount, usePendingExtensionOrdersCount, NOTIFICATION_QUERY_KEYS } from '../../../shared/lib/hooks/use-notifications';
import { useChatStore } from '../../../entities/chat/model';
import { useEffect } from 'react';
import clsx from 'clsx';
import { useTheme } from '../../../shared/context/ThemeContext';
import ThemeToggle from './ThemeToggle';
import './mobile-menu.css';

// Import icons
import icon1 from '../../../assets/1.svg';
import icon2 from '../../../assets/2.svg';
import icon3 from '../../../assets/3.svg';
import icon4 from '../../../assets/4.svg';
import icon5 from '../../../assets/5.svg';
import icon6 from '../../../assets/6.svg';
import icon8 from '../../../assets/8.svg';
import icon9 from '../../../assets/9.svg';
import icon10 from '../../../assets/10.svg';
import icon11 from '../../../assets/11.svg';
import icon12 from '../../../assets/12.svg';
import icon13 from '../../../assets/13.svg';

// Navigation items for different roles
const userNavItems = [
  { label: 'Личные данные', icon: icon1, key: 'personal' },
  { label: 'Договоры', icon: icon2, key: 'contracts' },
  // { label: 'Чат', icon: icon3, key: 'chat' },
  { label: 'Уведомления', icon: icon10, key: 'notifications' },
  { label: 'Платежи', icon: icon4, key: 'payments' },
  { label: 'Доставка', icon: icon12, key: 'delivery' },
  { divider: true },
  { label: 'Выйти', icon: icon6, key: 'logout' },
];

const managerNavItems = [
  { label: 'Личные данные', icon: icon1, key: 'personal' },
  { label: 'Клиенты и заказы', icon: icon11, key: 'clientsAndOrders' },
  { label: 'Склады', icon: icon9, key: 'warehouses' },
  { label: 'Видеонаблюдение', icon: Video, key: 'cctv' },
  { label: 'Статистика', icon: icon5, key: 'statistics' },
  { label: 'Поиск вещи', icon: icon13, key: 'itemsearch' },
  { label: 'CRM', icon: ClipboardList, key: 'lpleads' },
  // { label: 'Чат', icon: icon3, key: 'chat' },
  { label: 'Уведомления', icon: icon10, key: 'notifications' },
  { divider: true },
  { label: 'Выйти', icon: icon6, key: 'logout' },
];

const adminNavItems = [
  { label: 'Личные данные', icon: icon1, key: 'personal' },
  { label: 'Клиенты и заказы', icon: icon11, key: 'clientsAndOrders' },
  { label: 'Склады', icon: icon9, key: 'warehouses' },
  { label: 'Видеонаблюдение', icon: Video, key: 'cctv' },
  { label: 'Статистика', icon: icon5, key: 'statistics' },
  { label: 'Поиск вещи', icon: icon13, key: 'itemsearch' },
  { label: 'CRM', icon: ClipboardList, key: 'lpleads' },
  { label: 'Уведомления', icon: icon10, key: 'notifications' },
  { divider: true },
  { label: 'Выйти', icon: icon6, key: 'logout' },
];

const courierNavItems = [
  { label: 'Личные данные', icon: icon1, key: 'personal' },
  { label: 'Запросы', icon: icon8, key: 'courierrequests' },
  { label: 'Уведомления', icon: icon10, key: 'couriernotifications' },
  { divider: true },
  { label: 'Выйти', icon: icon6, key: 'logout' },
];

const MobileSidebar = ({ activeNav, setActiveNav }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const unreadCount = useUnreadNotificationsCount();
  const awaitableDeliveriesCount = useAwaitableDeliveriesCount();
  const pendingExtensionCount = usePendingExtensionOrdersCount();
  const { unreadMessages } = useChatStore();
  
  // Подсчитываем общее количество непрочитанных сообщений в чате
  const totalUnreadChatCount = Object.values(unreadMessages).reduce((sum, count) => sum + count, 0);

  // Принудительно загружаем данные при входе в личный кабинет
  useEffect(() => {
    if (user && (user.role === 'COURIER')) {
      // Принудительно обновляем данные при монтировании компонента
      queryClient.invalidateQueries({ queryKey: ['userDeliveries'] });
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.user(user.id) });
      queryClient.invalidateQueries({ queryKey: ['userOrders'] });
    }
  }, [user, queryClient]);

  const getNavItemsByRole = (role) => {
    switch (role?.toUpperCase()) {
      case 'ADMIN':
        return adminNavItems;
      case 'MANAGER':
        return managerNavItems;
      case 'COURIER':
        return courierNavItems;
      default:
        return userNavItems;
    }
  };

  const navItems = getNavItemsByRole(user?.role);
  const { isDark } = useTheme();

  const handleNavClick = async (key) => {
    if (key === 'delivery') {
      setActiveNav('delivery');
      window.history.pushState(null, '', '/user/delivery');
      return;
    }

    if (key === 'logout') {
      try {
        const logoutToast = showLoading("Выполняется выход из системы...");
        
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "connect.sid=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "jwt=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        
        queryClient.setQueryData([USER_QUERY_KEY], null);
        queryClient.invalidateQueries({queryKey: [USER_QUERY_KEY]});
        
        const isProd = !import.meta.env.DEV;
        
        if (isProd) {
          const logoutUrl = 'https://api.extraspace.kz/auth/logout?redirect=https://frontend-6j9m.onrender.com/';
          
          updateToast(logoutToast, "Выход выполнен успешно!", "success");
          
          setTimeout(() => {
            window.location.href = logoutUrl;
          }, 300);
        } else {
          try {
            await fetch('/api/auth/logout', {
              method: 'GET',
              credentials: 'include'
            });
          } catch (error) {
            // Локальные cookies уже очищены, завершаем выход при недоступном API.
          }
          
          updateToast(logoutToast, "Выход выполнен успешно!", "success");
          
          setTimeout(() => {
            navigate('/');
          }, 300);
        }
      } catch (error) {
        console.error('Ошибка при выходе из системы:', error);
        
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "connect.sid=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "jwt=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        
        queryClient.setQueryData([USER_QUERY_KEY], null);
        queryClient.invalidateQueries({queryKey: [USER_QUERY_KEY]});
        
        showErrorToast("Произошла ошибка при выходе, но вы были успешно разлогинены");
        
        setTimeout(() => {
          navigate('/');
        }, 300);
      }
    } else {
      setActiveNav(key);
      
      const currentPath = window.location.pathname;
      const isOnWarehouseDataPage = currentPath.includes('/warehouses/') && !currentPath.endsWith('/warehouses');
      const isOnDetailPage = currentPath.includes('/users/') || currentPath.includes('/moving/order/');
      
      if (isOnWarehouseDataPage || isOnDetailPage) {
        navigate('/personal-account', { state: { activeSection: key } });
      } else {
        // Если мы были на странице доставки, обновляем URL обратно на личный кабинет
        if (window.location.pathname === '/user/delivery') {
          window.history.pushState(null, '', '/personal-account');
        }
      }
    }
  };

  return (
    <ReactMenu
      menuButton={
        <MenuButton className={clsx(
          'mobile-menu-button fixed top-20 left-4 z-50 p-3 rounded-full shadow-lg hover:shadow-xl border',
          isDark
            ? 'staff-mobile-menu-btn bg-[#3a4040] border-[#484e4e] text-[#b0e4dd]'
            : 'bg-white border-gray-200'
        )} aria-label="Открыть меню личного кабинета">
          <Menu className={clsx('w-6 h-6', !isDark && 'text-[#273655]')} />
        </MenuButton>
      }
      direction="top"
      align="start"
      position="auto"
      viewScroll="auto"
      arrow={true}
      gap={10}
      shift={2}
      menuClassName={clsx(
        '!border !shadow-2xl !rounded-2xl !p-2 !min-w-[280px] !max-w-[320px]',
        isDark
          ? 'staff-mobile-menu !bg-[#454b4b] !border-[#525858]'
          : '!bg-white !border-gray-200'
      )}
      arrowClassName={isDark ? '!fill-[#454b4b] !stroke-[#525858]' : '!fill-white !stroke-gray-200'}
      transition={{
        open: true,
        close: true,
        item: true
      }}
    >
      <div className="py-2">
        <div className={clsx(
          'px-4 py-3 border-b mb-2',
          isDark ? 'border-[#484e4e]' : 'border-gray-100'
        )}>
          <h3 className={clsx(
            'text-lg font-semibold',
            isDark ? 'text-[#b0e4dd]' : 'text-[#273655]'
          )}>Меню</h3>
          <p className={clsx(
            'text-sm',
            isDark ? 'text-[#999999]' : 'text-gray-500'
          )}>
            {user?.role === 'USER' ? 'Пользователь' : 
             user?.role === 'ADMIN' ? 'Администратор' :
             user?.role === 'MANAGER' ? 'Менеджер' :
             user?.role === 'COURIER' ? 'Курьер' : 'Пользователь'}
          </p>
          <div className="mt-3 pt-3 border-t border-[var(--staff-border-light,#e5e7eb)]">
            <ThemeToggle compact />
          </div>
        </div>
        
        {navItems.map((item, idx) => {
          if (item.divider) {
            return <div key={idx} className={clsx(
              'my-2 border-t',
              isDark ? 'border-[#484e4e]' : 'border-gray-100'
            )} />;
          }
          
          return (
            <MenuItem
              key={item.key}
              onClick={() => handleNavClick(item.key)}
              className={clsx(
                'staff-mobile-menu-item !flex !items-center !gap-3 !px-4 !py-3 !rounded-xl !text-base !font-medium !transition-all !duration-200 !mx-1 !my-1',
                activeNav === item.key
                  ? isDark
                    ? 'staff-mobile-menu-item--active !bg-[#00A991] !text-white !shadow-md'
                    : '!bg-[#273655] !text-white !shadow-md'
                  : isDark
                    ? '!text-[#c4caca] hover:!bg-[#4f5656] hover:!text-[#b0e4dd]'
                    : '!text-gray-700 hover:!bg-gray-50 hover:!text-[#273655]',
                item.key === 'logout' && '!text-red-600 hover:!bg-red-50 hover:!text-red-700'
              )}
            >
              <div className="relative">
                {typeof item.icon === 'string' ? (
                <img 
                  src={item.icon} 
                  alt="icon" 
                  className={clsx(
                    'w-5 h-5 flex-shrink-0 transition-all duration-200',
                    activeNav === item.key ? 'filter invert' : 
                    item.key === 'logout' ? 'filter brightness-0 saturate-100 hue-rotate-0' : 'filter brightness-0'
                  )} 
                />
                ) : item.icon ? (
                  <item.icon
                    className={clsx(
                      'w-5 h-5 flex-shrink-0',
                      activeNav === item.key ? 'text-white' : 'text-gray-700',
                    )}
                    aria-hidden
                  />
                ) : null}
                {/* Красная точка для непрочитанных уведомлений */}
                {item.key === 'notifications' && unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                )}
                {/* Красная точка для непрочитанных сообщений в чате */}
                {item.key === 'chat' && totalUnreadChatCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                )}
                {/* Красная точка для доставок со статусом AWAITABLE */}
                {item.key === 'delivery' && awaitableDeliveriesCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                )}
                {/* Красная точка для платежей с pending статусом */}
                {(item.key === 'payments' || item.key === 'clientsAndOrders') && pendingExtensionCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                )}
              </div>
              <span className="flex-1">{item.label}</span>
              {activeNav === item.key && (
                <div className="w-2 h-2 bg-white rounded-full"></div>
              )}
            </MenuItem>
          );
        })}
      </div>
    </ReactMenu>
  );
};

export default MobileSidebar;
