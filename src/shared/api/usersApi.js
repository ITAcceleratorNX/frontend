import api from './axios';
import { normalizePhoneForSubmit } from '../lib/phone';

export const usersApi = {
  // Получение всех пользователей (для ADMIN и MANAGER)
  getAllUsers: async (params = {}) => {
    try {
      const { archiveStatus = 'active', assignment = 'all', managerId } = params;
      const response = await api.get('/users', {
        params: {
          archiveStatus,
          assignment,
          ...(managerId ? { managerId } : {}),
        },
      });
      return response.data;
    } catch (error) {
      console.error('Ошибка при загрузке пользователей:', error.response?.data || error.message);
      throw error;
    }
  },
  getUserById: async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Ошибка при загрузке пользователя:', error.response?.data || error.message);
      throw error;
    }
  },

  getCountAllUsers: async () => {
    try {
      console.log('Отправка запроса на получение всех пользователей');
      const response = await api.get('/users/count');
      console.log('Пользователи загружены:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при загрузке пользователей:', error.response?.data || error.message);
      throw error;
    }
  },

  // Обновление роли пользователя (только для ADMIN)
  updateUserRole: async (userId, role) => {
    try {
      console.log('Отправка запроса на обновление роли пользователя:', { userId, role });
      const response = await api.patch(`/users/${userId}/role`, { role });
      console.log('Роль пользователя успешно обновлена:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при обновлении роли пользователя:', error.response?.data || error.message);
      throw error;
    }
  },

  // Удаление пользователя (только для ADMIN)
  deleteUser: async (userId) => {
    try {
      console.log('Отправка запроса на удаление пользователя:', userId);
      const response = await api.delete(`/users/${userId}`);
      console.log('Пользователь успешно удален:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при удалении пользователя:', error.response?.data || error.message);
      throw error;
    }
  },

  // Поиск пользователей по email, phone или name (для ADMIN и MANAGER)
  archiveUser: async (userId) => {
    try {
      const response = await api.patch(`/users/${userId}/archive`);
      return response.data;
    } catch (error) {
      console.error('Ошибка при архивации пользователя:', error.response?.data || error.message);
      throw error;
    }
  },

  unarchiveUser: async (userId) => {
    try {
      const response = await api.patch(`/users/${userId}/unarchive`);
      return response.data;
    } catch (error) {
      console.error('Ошибка при восстановлении пользователя:', error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Сколько совпадений максимум вернёт `/users/search`.
   * Дублирует SEARCH_RESULT_LIMIT из backend UserService — если меняете там, меняйте здесь.
   */
  SEARCH_RESULT_LIMIT: 25,

  searchUsers: async (query, params = {}) => {
    try {
      const { archiveStatus = 'active', assignment = 'all', managerId } = params;
      const response = await api.get('/users/search', {
        params: {
          query,
          archiveStatus,
          assignment,
          ...(managerId ? { managerId } : {}),
        },
      });
      return response.data;
    } catch (error) {
      console.error('Ошибка при поиске пользователей:', error.response?.data || error.message);
      throw error;
    }
  },

  // Создание пользователя без пароля (для ADMIN и MANAGER)
  createUserByManager: async (userData) => {
    try {
      console.log('Отправка запроса на создание пользователя:', userData);
      const response = await api.post('/users/create', userData);
      console.log('Пользователь успешно создан:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при создании пользователя:', error.response?.data || error.message);
      throw error;
    }
  },

  // Обновление разрешения на превышение лимита заказов (для ADMIN и MANAGER)
  updateOrderLimitPermission: async (userId, canExceed) => {
    try {
      console.log('Отправка запроса на обновление разрешения лимита заказов:', { userId, canExceed });
      const response = await api.patch(`/users/${userId}/order-limit-permission`, { 
        can_exceed_order_limit: canExceed 
      });
      console.log('Разрешение успешно обновлено:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при обновлении разрешения:', error.response?.data || error.message);
      throw error;
    }
  },

  // Отправка SMS кода для верификации телефона
  sendPhoneVerificationCode: async (phone) => {
    try {
      const normalizedPhone = normalizePhoneForSubmit(phone);
      console.log('Отправка запроса на отправку SMS кода:', normalizedPhone);
      const response = await api.post('/users/me/phone/send-verification-code', { phone: normalizedPhone });
      console.log('SMS код отправлен:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при отправке SMS кода:', error.response?.data || error.message);
      throw error;
    }
  },

  // Верификация телефона по коду
  verifyPhone: async (code, phone) => {
    try {
      const normalizedPhone = normalizePhoneForSubmit(phone);
      console.log('Отправка запроса на верификацию телефона');
      const response = await api.post('/users/me/phone/verify', { code, phone: normalizedPhone });
      console.log('Телефон успешно верифицирован:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при верификации телефона:', error.response?.data || error.message);
      throw error;
    }
  },

  // Получение списка менеджеров (для ADMIN и MANAGER)
  getManagers: async () => {
    try {
      const response = await api.get('/users/manager');
      return response.data;
    } catch (error) {
      console.error('Ошибка при загрузке менеджеров:', error.response?.data || error.message);
      throw error;
    }
  },

  // Получение списка курьеров (для ADMIN и MANAGER)
  getCouriers: async () => {
    try {
      console.log('Отправка запроса на получение курьеров');
      const response = await api.get('/users/courier');
      console.log('Курьеры загружены:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при загрузке курьеров:', error.response?.data || error.message);
      throw error;
    }
  },

  // Обновление настроек пользователя (включая auto_pay)
  updateUserSettings: async (settings) => {
    try {
      console.log('Отправка запроса на обновление настроек пользователя:', settings);
      const response = await api.put('/users/me', settings);
      console.log('Настройки пользователя успешно обновлены:', response.data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при обновлении настроек пользователя:', error.response?.data || error.message);
      throw error;
    }
  },

  assignResponsibleManager: async (userId, responsibleManagerId) => {
    try {
      const response = await api.patch(`/users/${userId}/responsible-manager`, {
        responsible_manager_id: responsibleManagerId,
      });
      return response.data;
    } catch (error) {
      console.error('Ошибка при назначении менеджера:', error.response?.data || error.message);
      throw error;
    }
  },

  // Обновление профиля клиента менеджером/администратором
  updateUserById: async (userId, data) => {
    try {
      const response = await api.put(`/users/${userId}`, data);
      return response.data;
    } catch (error) {
      console.error('Ошибка при обновлении профиля клиента:', error.response?.data || error.message);
      throw error;
    }
  },
}; 