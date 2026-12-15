import React, { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { PAYMENTS_QUERY_KEYS } from '../../shared/lib/hooks/use-payments';
import Sidebar from './ui/Sidebar';
import PersonalData from './ui/PersonalData';
import PersonalDataLegal from './ui/PersonalDataLegal';
import Contracts from './ui/Contracts';
import ChatSection from './ui/ChatSection';
import InfoWarehouses from './ui/InfoWarehouses';
import CourierRequest from './ui/CourierRequest';
import CourierRequestOrder from './ui/CourierRequestOrder';
import UserPayments from './ui/UserPayments';
import StaffClientsAndOrdersSection from './ui/StaffClientsAndOrdersSection';
import UserDelivery from './ui/UserDelivery';
import UserOrdersPage from './ui/UserOrdersPage';
import ItemSearch from './ui/ItemSearch';
import Statistics from './ui/Statistics';
import LpLeadsSection from './ui/LpLeadsSection';
import PromoCodeManagement from './ui/PromoCodeManagement';
import StaffCctvSection from './ui/StaffCctvSection';
import { useDeviceType } from '../../shared/lib/hooks/useWindowWidth';
import MobileSidebar from './ui/MobileSidebar';
import MobileOrdersLayout from './ui/MobileOrdersLayout';
import StaffThemeWrapper from './ui/StaffThemeWrapper';
import '@szhsin/react-menu/dist/index.css';

import { 
  UserNotificationsPage, 
  AdminNotifications, 
  ManagerNotifications,
  CourierNotifications,
} from './ui/notifications';
import { useAuth } from '../../shared/context/AuthContext';
import { resolveClientsAndOrdersLegacySection } from '../../shared/lib/utils/staffRoutes';
// ToastContainer уже подключен в главном приложении

// Мемоизированный компонент страницы личного кабинета
const VALID_SECTION_PARAMS = ['orders', 'payments', 'delivery', 'personal', 'notifications', 'clientsAndOrders', 'lpleads'];

const PersonalAccountPage = memo(() => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, isLoading, user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isMobile } = useDeviceType();
  
  // Устанавливаем начальное состояние в зависимости от роли пользователя
  const [activeNav, setActiveNav] = useState(() => {
    // Для обычных пользователей по умолчанию показываем заказы
    if (user?.role === 'USER') {
      return 'orders';
    }
    return 'personal';
  });

  // Последняя вкладка orders/payments/delivery для кнопки «Назад» на мобильных (Профиль / Уведомления)
  const [lastOrdersTab, setLastOrdersTab] = useState('orders');

  // Начальный фильтр в «Мои заказы» при редиректе после создания заказа (категория «Договор»)
  const [ordersInitialFilter, setOrdersInitialFilter] = useState(null);

  // Подсветка карточки в «Платежи» после «Оплатить» в заказе или ?section=payments&orderId=
  const [paymentsHighlightOrderId, setPaymentsHighlightOrderId] = useState(null);
  const clearPaymentsHighlight = useCallback(() => setPaymentsHighlightOrderId(null), []);
  const onBeforeNavigateToPayments = useCallback((orderId) => {
    if (orderId != null && orderId !== '') {
      const n = Number(orderId);
      if (Number.isFinite(n)) setPaymentsHighlightOrderId(n);
    }
  }, []);

  // Начальная вкладка в разделе «Клиенты и заказы» (clients | orders | payments | moving)
  const [clientsAndOrdersInitialMode, setClientsAndOrdersInitialMode] = useState('clients');

  // Сбрасываем раздел чата для ролей USER и MANAGER
  useEffect(() => {
    if ((user?.role === 'USER' || user?.role === 'MANAGER') && activeNav === 'chat') {
      setActiveNav('personal');
    }
  }, [user?.role, activeNav]);


  // Проверяем состояние навигации при загрузке компонента (state или query ?section=)
  useEffect(() => {
    if (location.state?.activeSection) {
      const section = location.state.activeSection;
      const legacy = resolveClientsAndOrdersLegacySection(section);
      if (legacy) {
        setActiveNav(legacy.section);
        setClientsAndOrdersInitialMode(legacy.mode);
      } else if (section === 'clientsAndOrders') {
        setActiveNav('clientsAndOrders');
        if (location.state.clientsAndOrdersTab) {
          setClientsAndOrdersInitialMode(location.state.clientsAndOrdersTab);
        }
      } else {
        setActiveNav(section);
      }
      if (section === 'orders' && location.state.ordersFilter) {
        setOrdersInitialFilter(location.state.ordersFilter);
      }
      // При переходе в «Платежи» (например после подписания) обновляем список платежей
      if (section === 'payments') {
        queryClient.invalidateQueries({ queryKey: [PAYMENTS_QUERY_KEYS.USER_PAYMENTS] });
        const oid = location.state.orderId;
        if (oid != null && oid !== '') {
          const n = Number(oid);
          if (Number.isFinite(n)) setPaymentsHighlightOrderId(n);
        }
      }
      // Очищаем state в URL после применения (откладываем, чтобы setState успел отрендериться)
      const path = location.pathname;
      const id = setTimeout(() => navigate(path, { replace: true }), 0);
      return () => clearTimeout(id);
    }

    // Ссылка из письма/SMS: ?section=payments или ?section=payments&orderId=123
    const sectionParam = searchParams.get('section');
    if (sectionParam) {
      const legacy = resolveClientsAndOrdersLegacySection(sectionParam);
      if (legacy) {
        setActiveNav(legacy.section);
        setClientsAndOrdersInitialMode(legacy.mode);
      } else if (VALID_SECTION_PARAMS.includes(sectionParam)) {
        setActiveNav(sectionParam);
        if (sectionParam === 'clientsAndOrders') {
          const tab = searchParams.get('tab');
          if (tab) setClientsAndOrdersInitialMode(tab);
        }
      } else {
        return undefined;
      }
      if (sectionParam === 'orders' && searchParams.get('ordersFilter')) {
        setOrdersInitialFilter(searchParams.get('ordersFilter'));
      }
      // При переходе в «Платежи» по ссылке обновляем список платежей
      if (sectionParam === 'payments') {
        queryClient.invalidateQueries({ queryKey: [PAYMENTS_QUERY_KEYS.USER_PAYMENTS] });
        const oid = searchParams.get('orderId');
        if (oid != null && oid !== '') {
          const n = Number(oid);
          if (Number.isFinite(n)) setPaymentsHighlightOrderId(n);
        }
      }
      const nextSearch = new URLSearchParams(searchParams);
      nextSearch.delete('section');
      nextSearch.delete('tab');
      nextSearch.delete('orderId');
      nextSearch.delete('ordersFilter');
      const replaceTo = nextSearch.toString() ? `${location.pathname}?${nextSearch}` : location.pathname;
      const id = setTimeout(() => navigate(replaceTo, { replace: true }), 0);
      return () => clearTimeout(id);
    }
  }, [location.state, location.pathname, searchParams, navigate, queryClient]);

  // Сбрасываем начальный фильтр заказов после первого отображения (чтобы при следующем открытии «Мои заказы» была вкладка «Все»)
  useEffect(() => {
    if (activeNav === 'orders' && ordersInitialFilter != null) {
      const id = requestAnimationFrame(() => setOrdersInitialFilter(null));
      return () => cancelAnimationFrame(id);
    }
  }, [activeNav, ordersInitialFilter]);

  // Проверяем URL для установки активного раздела
  useEffect(() => {
    const path = location.pathname;
    if (path === '/user/delivery') {
      setActiveNav('delivery');
    }
  }, [location.pathname]);

  // Обработка навигации браузера (назад/вперед)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/user/delivery') {
        setActiveNav('delivery');
      } else if (path === '/personal-account') {
        // Если возвращаемся на основную страницу личного кабинета, сбрасываем на personal
        if (activeNav === 'delivery') {
          setActiveNav('personal');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeNav]);

  // Отслеживаем изменение статуса аутентификации для перенаправления
  useEffect(() => {
    // После завершения загрузки, проверяем аутентификацию
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  // При переходе в Профиль/Уведомления с Брони/Платежи/Доставка — запоминаем вкладку для «Назад»
  const handleMobileNav = (newNav) => {
    if (['personal', 'notifications'].includes(newNav) && ['orders', 'payments', 'delivery'].includes(activeNav)) {
      setLastOrdersTab(activeNav);
    }
    setActiveNav(newNav);
  };

  // Выбор компонента уведомлений в зависимости от роли
  const getNotificationsComponent = () => {
    if (!user) return null;
    
    switch (user.role) {
      case 'ADMIN':
        return <AdminNotifications />;
      case 'MANAGER':
        return <ManagerNotifications />;
      case 'COURIER':
        return <CourierNotifications />;
      default:
        return <UserNotificationsPage />;
    }
  };

  // Мемоизируем контент страницы для предотвращения ререндеров
  const pageContent = useMemo(() => {
  // Пока идет проверка аутентификации, показываем загрузку
  if (isLoading) {
    return (
      <StaffThemeWrapper user={user} className="min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xl text-gray-600">Загрузка...</p>
        </div>
      </StaffThemeWrapper>
    );
  }

    // Мобильный layout для USER: Брони | Платежи | Доставка | Профиль | Уведомления (один хедер, для Профиля/Уведомлений — кнопка «Назад»)
  const useMobileOrdersLayout = isMobile && user?.role === 'USER' && ['orders', 'payments', 'delivery', 'personal', 'notifications'].includes(activeNav);

  if (useMobileOrdersLayout) {
    return (
      <StaffThemeWrapper className="min-h-screen flex flex-col">
        <MobileOrdersLayout
          activeNav={activeNav}
          setActiveNav={handleMobileNav}
          lastOrdersTab={lastOrdersTab}
          ordersInitialFilter={ordersInitialFilter}
          paymentsHighlightOrderId={paymentsHighlightOrderId}
          onPaymentsHighlightConsumed={clearPaymentsHighlight}
          onBeforeNavigateToPayments={onBeforeNavigateToPayments}
        />
      </StaffThemeWrapper>
    );
  }

    // Если не загрузка и пользователь аутентифицирован, показываем контент
  return (
    <StaffThemeWrapper user={user} className="min-h-screen flex flex-col">
      <div className="flex flex-1 min-w-0">
        {!isMobile && (
          <Sidebar activeNav={activeNav} setActiveNav={setActiveNav} />
        )}
        <main className="flex-1 min-w-0 overflow-x-hidden px-4 py-4 sm:px-5 sm:py-5 md:px-6 md:py-6 max-w-full mx-auto bg-gray-50">
          {isMobile && (
            user?.role === 'MANAGER' ? (
              <div className="manager-mobile-header">
                <span className="text-[#004743] font-bold">EXTRA SPACE</span>
                <MobileSidebar activeNav={activeNav} setActiveNav={setActiveNav} />
              </div>
            ) : <MobileSidebar activeNav={activeNav} setActiveNav={setActiveNav} />
          )}


          <div className={user?.role === 'MANAGER' ? 'manager-workspace' : undefined}>
          {activeNav === 'orders' && <UserOrdersPage initialFilter={ordersInitialFilter} />}
          {activeNav === 'personal' && (user?.user_type === 'LEGAL' ? <PersonalDataLegal /> : <PersonalData />)}
          {activeNav === 'contracts' && <Contracts />}
          {activeNav === 'chat' && <ChatSection />}
          {activeNav === 'notifications' && getNotificationsComponent()}
          {activeNav === 'couriernotifications' && <CourierNotifications />}
          {activeNav === 'warehouses' && <InfoWarehouses />}
          {activeNav === 'cctv' && (user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
            <StaffCctvSection />
          )}
          {activeNav === 'clientsAndOrders' && (user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
            <StaffClientsAndOrdersSection initialMode={clientsAndOrdersInitialMode} />
          )}
          {activeNav === 'courierrequests' && <CourierRequest />}
          {activeNav === 'courierrequestorder' && <CourierRequestOrder />}
          {activeNav === 'payments' && (
            <UserPayments
              highlightOrderId={paymentsHighlightOrderId}
              onHighlightConsumed={clearPaymentsHighlight}
            />
          )}
          {activeNav === 'delivery' && <UserDelivery />}
          {activeNav === 'itemsearch' && <ItemSearch />}
          {activeNav === 'statistics' && (user?.role === 'ADMIN' || user?.role === 'MANAGER') && <Statistics />}
          {activeNav === 'lpleads' && (user?.role === 'ADMIN' || user?.role === 'MANAGER') && <LpLeadsSection />}
          {activeNav === 'promocodes' && user?.role === 'ADMIN' && <PromoCodeManagement />}
          </div>
        </main>
      </div>
    </StaffThemeWrapper>
  );
  }, [activeNav, isLoading, isAuthenticated, user, isMobile, lastOrdersTab, ordersInitialFilter, clientsAndOrdersInitialMode, paymentsHighlightOrderId]);

  return pageContent;
});

PersonalAccountPage.displayName = 'PersonalAccountPage';

export default PersonalAccountPage;
