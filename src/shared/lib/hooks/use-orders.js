import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../../api/ordersApi';
import { showOrderStatusUpdate, showOrderDeleteSuccess, showGenericError, showGenericSuccess } from '../utils/notifications';

// Ключи для React Query
export const ORDERS_QUERY_KEYS = {
  ALL: ['orders'],
  ALL_ORDERS: ['orders', 'all'],
  USER_ORDERS: ['orders', 'user'],
  ORDER_BY_ID: (id) => ['orders', 'detail', id]
};

// Не повторять запрос при ошибках авторизации
const shouldRetryOrders = (failureCount, error) => {
  const status = error?.response?.status;
  if (status === 401 || status === 403) return false;
  return failureCount < 2;
};

/**
 * Хук для получения всех заказов (для MANAGER и ADMIN)
 */
export const useAllOrders = (page = 1, archiveStatus = 'active', options = {}) => {
  return useQuery({
    queryKey: [...ORDERS_QUERY_KEYS.ALL_ORDERS, page, archiveStatus],
    queryFn: () => ordersApi.getAllOrders(page, archiveStatus),
    staleTime: 5 * 60 * 1000, // 5 минут
    cacheTime: 10 * 60 * 1000, // 10 минут
    retry: shouldRetryOrders,
    retryDelay: 1000,
    refetchOnWindowFocus: false,
    ...options
  });
};
/**
 * Загружает все страницы заказов (для клиентской фильтрации и пагинации)
 */
export const useAllOrdersFlat = (archiveStatus = 'active', options = {}) => {
  return useQuery({
    queryKey: [...ORDERS_QUERY_KEYS.ALL_ORDERS, 'flat', archiveStatus],
    queryFn: async () => {
      const first = await ordersApi.getAllOrders(1, archiveStatus);
      const allData = [...(first.data || [])];
      const totalPages = first.meta?.totalPages ?? 1;

      if (totalPages > 1) {
        const pageRequests = [];
        for (let page = 2; page <= totalPages; page += 1) {
          pageRequests.push(ordersApi.getAllOrders(page, archiveStatus));
        }
        const rest = await Promise.all(pageRequests);
        rest.forEach((res) => {
          if (Array.isArray(res?.data)) allData.push(...res.data);
        });
      }

      return allData;
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
    retry: shouldRetryOrders,
    retryDelay: 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
};

export const useSearchOrders = (query, archiveStatus = 'active') => {
  return useQuery({
    queryKey: ['orders', 'search', query, archiveStatus],
        queryFn: () => ordersApi.searchOrders(query, archiveStatus),
    enabled: false,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });
};
/**
 * Хук для получения заказов текущего пользователя
 */
export const useUserOrders = (options = {}) => {
  return useQuery({
    queryKey: ORDERS_QUERY_KEYS.USER_ORDERS,
    queryFn: ordersApi.getUserOrders,
    staleTime: 2 * 60 * 1000, // 2 минуты
    cacheTime: 10 * 60 * 1000, // 10 минут
    retry: shouldRetryOrders,
    retryDelay: 1000,
    refetchOnWindowFocus: true, // Обновление при возврате (после подписания в TrustMe)
    ...options
  });
};

/**
 * Хук для обновления статуса заказа
 */
export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, status }) => ordersApi.updateOrderStatus(orderId, status),
    onSuccess: (data, variables) => {
      // Инвалидируем кеш заказов (все страницы) и статистики
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
      
      // Показываем уведомление через централизованную функцию
      showOrderStatusUpdate(variables.status);
    },
    onError: (error, variables) => {
      console.error('Ошибка при обновлении статуса заказа:', error);
      showGenericError(`Не удалось обновить статус заказа #${variables.orderId}`);
    }
  });
};

/**
 * Хук для удаления заказа
 */
export const useDeleteOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId) => ordersApi.deleteOrder(orderId),
    onSuccess: (data, orderId) => {
      // Инвалидируем кеш заказов (все страницы) и статистики
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
      
      // Показываем уведомление через централизованную функцию
      showOrderDeleteSuccess();
    },
    onError: (error, orderId) => {
      console.error('Ошибка при удалении заказа:', error);
      showGenericError(`Не удалось удалить заказ #${orderId}`);
    }
  });
};

/**
 * Хук для подтверждения заказа пользователем (PATCH /orders/:id/approve)
 */
export const useApproveOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId) => ordersApi.approveOrder(orderId),
    onSuccess: (data, orderId) => {
      // Инвалидируем кеш заказов (все страницы) и статистики
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
      
      showGenericSuccess(`Заказ #${orderId} успешно подтвержден!`);
    },
    onError: (error, orderId) => {
      console.error('Ошибка при подтверждении заказа:', error);
      showGenericError(`Не удалось подтвердить заказ #${orderId}`);
    }
  });
};

/**
 * Хук для массового обновления заказов
 */
export const useBulkUpdateOrders = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orders) => {
      const promises = orders.map(({ orderId, status }) => 
        ordersApi.updateOrderStatus(orderId, status)
      );
      return Promise.all(promises);
    },
    onSuccess: (data, orders) => {
      // Инвалидируем кеш заказов (все страницы) и статистики
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
      
      showGenericSuccess(`Успешно обновлено ${orders.length} заказов`);
    },
    onError: (error, orders) => {
      console.error('Ошибка при массовом обновлении заказов:', error);
      showGenericError(`Не удалось обновить заказы`);
    }
  });
};

/**
 * Хук для получения статистики заказов
 */
export const useOrdersStats = (options = {}) => {
  const { data: statsData, isLoading, error } = useQuery({
    queryKey: ['orders', 'stats'],
    queryFn: ordersApi.getOrdersStats,
    staleTime: 5 * 60 * 1000, // 5 минут
    cacheTime: 10 * 60 * 1000, // 10 минут
    retry: shouldRetryOrders,
    retryDelay: 1000,
    refetchOnWindowFocus: false,
    ...options
  });

  const stats = React.useMemo(() => {
    if (!statsData) {
      return {
        total: 0,
        inactive: 0,
        approved: 0,
        processing: 0,
        active: 0,
        paid: 0,
        unpaid: 0
      };
    }

    return {
      total: statsData.total || 0,
      inactive: statsData.inactive || 0,
      approved: statsData.approved || 0,
      processing: statsData.processing || 0,
      active: statsData.active || 0,
      paid: statsData.paid || 0,
      unpaid: statsData.unpaid || 0
    };
  }, [statsData]);

  return {
    stats,
    isLoading,
    error
  };
}; 

/**
 * Хук для расширенного обновления заказа с услугами и moving_orders
 */
export const useUpdateOrderWithServices = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, orderData }) => ordersApi.updateOrderWithServices(orderId, orderData),
    onSuccess: (data, variables) => {
      // Инвалидируем кеш заказов (все страницы) и статистики
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
      
      showGenericSuccess(`Заказ #${variables.orderId} успешно подтвержден с дополнительными услугами!`);
    },
    onError: (error, variables) => {
      console.error('Ошибка при расширенном обновлении заказа:', error);
      showGenericError(`Не удалось обновить заказ #${variables.orderId} с услугами`);
    }
  });
}; 

/**
 * Хук для получения договоров пользователя
 */
export const useContracts = (options = {}) => {
  return useQuery({
    queryKey: ['contracts', 'user'],
    queryFn: ordersApi.getContracts,
    staleTime: 2 * 60 * 1000, // 2 минуты
    refetchOnWindowFocus: true, // Обновление при возврате (после подписания в TrustMe)
    ...options
  });
}; 

/**
 * Хук для отмены договора
 */
export const useCancelContract = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, documentId, cancelReason, cancelComment, selfPickupDate }) =>
      ordersApi.cancelContract({ orderId, documentId, cancelReason, cancelComment, selfPickupDate }),
    onSuccess: () => {
      showGenericSuccess('Успешный запрос на отмену договора');
      queryClient.invalidateQueries({ queryKey: ['contracts', 'user'] });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
    },
    onError: (error) => {
      console.error('Ошибка при отмене договора:', error);
      showGenericError(error.response?.data?.message || 'Не удалось отменить договор');
    }
  });
};

/**
 * Хук для расторжения заказа (для USER)
 */
export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, cancelReason, cancelComment, selfPickupDate }) =>
      ordersApi.cancelOrder({ orderId, cancelReason, cancelComment, selfPickupDate }),
    onSuccess: () => {
      showGenericSuccess('Запрос на расторжение контракта отправлен');
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['contracts', 'user'] });
    },
    onError: (error) => {
      console.error('Ошибка при расторжении заказа:', error);
      showGenericError(error.response?.data?.message || 'Не удалось расторгнуть контракт');
    }
  });
};

/**
 * Хук для подтверждения возврата (для ADMIN/MANAGER)
 */
export const useApproveCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId) => ordersApi.approveCancelOrder(orderId),
    onSuccess: () => {
      showGenericSuccess('Возврат успешно подтвержден');
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['contracts', 'user'] });
    },
    onError: (error) => {
      console.error('Ошибка при подтверждении возврата:', error);
      showGenericError(error.response?.data?.message || 'Не удалось подтвердить возврат');
    }
  });
};

/**
 * Хук для расторжения заказа менеджером/админом по своей инициативе
 */
export const useStaffCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, cancelReason, cancelComment, releaseStorage }) =>
      ordersApi.cancelOrderByStaff({ orderId, cancelReason, cancelComment, releaseStorage }),
    onSuccess: (_data, variables) => {
      showGenericSuccess(
        variables?.releaseStorage
          ? 'Заказ расторгнут, бокс освобождён'
          : 'Заказ расторгнут. Освободите бокс кнопкой «Разблокировать бокс»'
      );
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['contracts', 'user'] });
    },
    onError: (error) => {
      console.error('Ошибка при расторжении заказа:', error);
      showGenericError(error.response?.data?.message || 'Не удалось расторгнуть заказ');
    },
  });
};

/**
 * Хук для разблокировки бокса (для ADMIN/MANAGER)
 */
export const useUnlockStorage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId) => ordersApi.unlockStorage(orderId),
    onSuccess: () => {
      showGenericSuccess('Бокс успешно разблокирован');
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.ALL_ORDERS });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.USER_ORDERS });
      queryClient.invalidateQueries({ queryKey: ['orders', 'stats'] });
    },
    onError: (error) => {
      console.error('Ошибка при разблокировке бокса:', error);
      showGenericError(error.response?.data?.message || 'Не удалось разблокировать бокс');
    }
  });
};

/**
 * Хук для скачивания файла договора
 */
export const useDownloadContract = () => {
  return useMutation({
    mutationFn: async (documentId) => {
      const blob = await ordersApi.downloadContractFile(documentId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contract-${documentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      showGenericSuccess('Файл договора успешно скачан');
    },
    onError: (error) => {
      console.error('Ошибка при скачивании файла договора:', error);
      showGenericError('Не удалось скачать файл договора');
    },
  });
}; 

/**
 * Хук для скачивания файла предмета заказа
 */
export const useDownloadItemFile = () => {
  return useMutation({
    mutationFn: async (itemId) => {
      const { blob, contentType, contentDisposition } = await ordersApi.downloadItemFile(itemId);
      
      // Извлекаем имя файла из Content-Disposition заголовка, если он есть
      let fileName = `order_item_${itemId}.docx`;
      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (fileNameMatch && fileNameMatch[1]) {
          fileName = fileNameMatch[1].replace(/['"]/g, '');
        }
      }
      
      // Создаем blob с правильным MIME-типом
      const typedBlob = new Blob([blob], { 
        type: contentType || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
      });
      
      const url = window.URL.createObjectURL(typedBlob);
      
      // Создаем ссылку для скачивания и автоматически кликаем по ней
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      
      // Удаляем ссылку и освобождаем URL
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      showGenericSuccess('Файл предмета успешно скачан');
    },
    onError: (error) => {
      console.error('Ошибка при скачивании файла предмета:', error);
      showGenericError('Не удалось скачать файл предмета');
    },
  });
}; 

export const useExtendOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (extendData) => ordersApi.extendOrder(extendData),
    onSuccess: () => {
      // Инвалидируем кеш заказов пользователя, чтобы они загрузились заново
      queryClient.invalidateQueries({ queryKey: ['userOrders'] });
    },
  });
}; 

/**
 * Хук для отправки SMS-напоминания об оплате (ADMIN/MANAGER ручная отправка).
 */
export const useSendPaymentSms = () => {
  return useMutation({
    mutationFn: (orderId) => ordersApi.sendPaymentSms(orderId),
    onSuccess: () => {
      showGenericSuccess('SMS-напоминание об оплате отправлено клиенту');
    },
    onError: (error) => {
      console.error('Ошибка при отправке SMS на оплату:', error);
      const status = error?.response?.status;
      const details = error?.response?.data;
      if (status === 400) {
        showGenericError(details?.message || 'Не удалось отправить SMS: у клиента не указан телефон');
        return;
      }
      if (status === 409) {
        showGenericError('У заказа нет неоплаченных периодов — SMS не требуется');
        return;
      }
      if (status === 404) {
        showGenericError('Заказ не найден');
        return;
      }
      showGenericError('Не удалось отправить SMS-напоминание клиенту');
    }
  });
};

/**
 * Хук для получения деталей договора по order_id
 */
export const useContractDetails = (orderId, options = {}) => {
  return useQuery({
    queryKey: ['contracts', 'details', orderId],
    queryFn: () => ordersApi.getContractDetails(orderId),
    enabled: !!orderId,
    staleTime: 5 * 60 * 1000, // 5 минут
    ...options
  });
}; 