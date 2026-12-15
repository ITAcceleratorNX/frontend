import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import clsx from 'clsx';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Sector,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { statisticsApi } from '../../../shared/api/statisticsApi';
import { usersApi } from '../../../shared/api/usersApi';
import { useAuth } from '../../../shared/context/AuthContext';
import { FormSelect } from '@/shared/ui/FormSelect.jsx';
import { useTheme } from '../../../shared/context/ThemeContext';
import ManagerAdvancedFilters from './ManagerAdvancedFilters';

const CHART_THEME = {
  light: {
    axis: '#CBD5F5',
    grid: '#E2E8F0',
    tick: '#475569',
    pointFill: '#ffffff',
    activeMuted: '#64748B',
    activeText: '#0F172A',
    activeSub: '#94A3B8',
  },
  dark: {
    axis: '#525858',
    grid: '#484e4e',
    tick: '#c4caca',
    pointFill: '#3a4040',
    activeMuted: '#999999',
    activeText: '#f0f2f2',
    activeSub: '#999999',
  },
};

const INITIAL_FILTERS = {
  period: 'year',
  warehouse: 'all',
  storageType: 'all',
  applicationStatus: 'all',
  paymentStatus: 'all',
  contractStatus: 'all',
  leadSource: 'all',
  utmMedium: 'all',
  utmCampaign: 'all',
  managerId: 'all',
};

const PERIOD_OPTIONS = [
  { value: 'week', label: 'Последняя неделя' },
  { value: 'month', label: 'Последний месяц' },
  { value: 'quarter', label: 'Последний квартал' },
  { value: 'year', label: 'Последний год' },
  { value: 'all', label: 'За всё время' },
];

const WAREHOUSE_OPTIONS = [
  { value: 'all', label: 'Все склады' },
  { value: 'Mega', label: 'Mega Tower Almaty, жилой комплекс' },
  { value: 'Комфорт', label: 'Жилой комплекс «Комфорт Сити»' },
  { value: 'Есентай', label: 'Есентай, жилой комплекс' },
];

const STORAGE_TYPE_OPTIONS = [
  { value: 'all', label: 'Все типы' },
  { value: 'individual', label: 'Индивидуальное' },
  { value: 'cloud', label: 'Облачное' },
  { value: 'hybrid', label: 'Гибридное' },
];

const APPLICATION_STATUS_OPTIONS = [
  { value: 'all', label: 'Все статусы' },
  { value: 'INACTIVE', label: 'Неактивна' },
  { value: 'ACTIVE', label: 'Активна' },
  { value: 'ARCHIVE', label: 'Архив' },
  { value: 'APPROVED', label: 'Одобрена' },
  { value: 'PROCESSING', label: 'В обработке' },
  { value: 'CANCELED', label: 'Отменена' },
  { value: 'FINISHED', label: 'Завершена' },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: 'all', label: 'Все' },
  { value: 'PAID', label: 'Оплачено' },
  { value: 'UNPAID', label: 'Не оплачено' },
];

const CONTRACT_STATUS_OPTIONS = [
  { value: 'all', label: 'Все' },
  { value: 'SIGNED', label: 'Подписан' },
  { value: 'UNSIGNED', label: 'Не подписан' },
];

const LEAD_SOURCE_OPTIONS = [
  { value: 'all', label: 'Все источники' },
  { value: 'site', label: 'Сайт' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: '2gis', label: '2gis' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'ads', label: 'Реклама' },
];

const REQUEST_STATUS_OPTIONS = [
  { value: 'all', label: 'Все статусы' },
  { value: 'INACTIVE', label: 'Неактивна' },
  { value: 'ACTIVE', label: 'Активна' },
  { value: 'APPROVED', label: 'Одобрена' },
  { value: 'PROCESSING', label: 'В обработке' },
  { value: 'CANCELED', label: 'Отменена' },
  { value: 'FINISHED', label: 'Завершена' },
];

const REQUESTS_DATA = [
  { id: 251, client: 'Юлия', warehouse: 'Box 127', status: 'FINISHED', amount: 16000 },
  { id: 250, client: 'Максим', warehouse: 'ЖК Средний', status: 'INACTIVE', amount: 27000 },
  { id: 249, client: 'Анна', warehouse: 'Box 214', status: 'PROCESSING', amount: 10000 },
  { id: 248, client: 'Иван', warehouse: 'Центр', status: 'ACTIVE', amount: 42000 },
  { id: 247, client: 'Сергей', warehouse: 'Комфорт', status: 'FINISHED', amount: 35500 },
  { id: 246, client: 'Дарья', warehouse: 'Atlas', status: 'PROCESSING', amount: 18500 },
  { id: 245, client: 'Алексей', warehouse: 'Мега', status: 'CANCELED', amount: 0 },
  { id: 244, client: 'Лейла', warehouse: 'Есентай', status: 'ACTIVE', amount: 33200 },
];

const ACTION_TYPE_OPTIONS = [
  { value: 'all', label: 'Все действия' },
  { value: 'create', label: 'Создание' },
  { value: 'update', label: 'Изменение' },
  { value: 'approve', label: 'Подписание' },
  { value: 'cancel', label: 'Отмена / Возврат' },
];

const ACTION_LOGS_DATA = [
  {
    id: 812,
    user: 'Ирина С.',
    type: 'create',
    action: 'Создала заявку',
    target: 'Заявка #252 (Box 117)',
    datetime: '2025-01-22 09:34',
  },
  {
    id: 811,
    user: 'Олег П.',
    type: 'update',
    action: 'Изменил стоимость хранения',
    target: 'Заявка #251 (Box 127)',
    datetime: '2025-01-22 09:02',
  },
  {
    id: 810,
    user: 'Гульназ Т.',
    type: 'approve',
    action: 'Подписала договор',
    target: 'Контракт #149 (ЖК Средний)',
    datetime: '2025-01-21 18:25',
  },
  {
    id: 809,
    user: 'Ирина С.',
    type: 'cancel',
    action: 'Отменила бронь',
    target: 'Заявка #245 (Мега)',
    datetime: '2025-01-21 17:12',
  },
  {
    id: 808,
    user: 'Максим Р.',
    type: 'update',
    action: 'Добавил комментарий',
    target: 'Заявка #249 (Box 214)',
    datetime: '2025-01-21 15:46',
  },
  {
    id: 807,
    user: 'Олег П.',
    type: 'create',
    action: 'Создал лид',
    target: 'Лид WhatsApp (Наталья)',
    datetime: '2025-01-21 14:05',
  },
  {
    id: 806,
    user: 'Гульназ Т.',
    type: 'cancel',
    action: 'Оформила возврат',
    target: 'Заявка #240 (Atlas)',
    datetime: '2025-01-21 12:48',
  },
];

const STATUS_BADGE_STYLES = {
  INACTIVE: 'bg-emerald-100 text-emerald-600',
  ACTIVE: 'bg-sky-100 text-sky-600',
  APPROVED: 'bg-blue-100 text-blue-600',
  PROCESSING: 'bg-amber-100 text-amber-600',
  CANCELED: 'bg-rose-100 text-rose-600',
  FINISHED: 'bg-slate-100 text-slate-700',
};

const STATUS_LABELS = {
  INACTIVE: 'Неактивна',
  ACTIVE: 'Активна',
  APPROVED: 'Одобрена',
  PROCESSING: 'В обработке',
  CANCELED: 'Отменена',
  FINISHED: 'Завершена',
};

const BASE_SUMMARY = {
  week: {
    requests: 58,
    paidRequests: 41,
    salesTotal: 410000,
    leads: 22,
    occupancy: 63,
    returns: 2,
  },
  month: {
    requests: 235,
    paidRequests: 180,
    salesTotal: 1200000,
    leads: 65,
    occupancy: 68,
    returns: 12,
  },
  quarter: {
    requests: 612,
    paidRequests: 482,
    salesTotal: 3650000,
    leads: 182,
    occupancy: 70,
    returns: 28,
  },
  year: {
    requests: 2480,
    paidRequests: 1875,
    salesTotal: 14800000,
    leads: 820,
    occupancy: 74,
    returns: 97,
  },
  all: {
    requests: 6120,
    paidRequests: 4768,
    salesTotal: 41200000,
    leads: 2054,
    occupancy: 76,
    returns: 182,
  },
};

const BASE_SERIES = {
  week: {
    labels: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    requests: [48, 52, 55, 60, 62, 58, 50],
    sales: [34, 36, 38, 42, 44, 43, 39],
  },
  month: {
    labels: ['1 нед', '2 нед', '3 нед', '4 нед'],
    requests: [180, 210, 230, 215],
    sales: [120, 145, 160, 150],
  },
  quarter: {
    labels: ['Янв', 'Фев', 'Мар'],
    requests: [190, 205, 217],
    sales: [128, 137, 149],
  },
  year: {
    labels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
    requests: [180, 195, 210, 240, 260, 275, 290, 305, 298, 285, 275, 265],
    sales: [110, 122, 135, 150, 168, 178, 185, 195, 188, 180, 172, 168],
  },
  all: {
    labels: ['2019', '2020', '2021', '2022', '2023', '2024'],
    requests: [420, 640, 980, 1420, 1980, 2480],
    sales: [260, 380, 540, 820, 1110, 1480],
  },
};

const BASE_LEAD_SOURCES = {
  week: [
    { label: 'Сайт', value: 32, color: '#3B82F6', key: 'site' },
    { label: 'WhatsApp', value: 24, color: '#22C55E', key: 'whatsapp' },
    { label: '2gis', value: 18, color: '#0EA5E9', key: '2gis' },
    { label: 'Instagram', value: 16, color: '#F97316', key: 'instagram' },
    { label: 'Реклама', value: 10, color: '#6366F1', key: 'ads' },
  ],
  month: [
    { label: 'Сайт', value: 36, color: '#3B82F6', key: 'site' },
    { label: 'WhatsApp', value: 20, color: '#22C55E', key: 'whatsapp' },
    { label: '2gis', value: 18, color: '#0EA5E9', key: '2gis' },
    { label: 'Instagram', value: 16, color: '#F97316', key: 'instagram' },
    { label: 'Реклама', value: 10, color: '#6366F1', key: 'ads' },
  ],
  quarter: [
    { label: 'Сайт', value: 34, color: '#3B82F6', key: 'site' },
    { label: 'WhatsApp', value: 22, color: '#22C55E', key: 'whatsapp' },
    { label: '2gis', value: 20, color: '#0EA5E9', key: '2gis' },
    { label: 'Instagram', value: 14, color: '#F97316', key: 'instagram' },
    { label: 'Реклама', value: 10, color: '#6366F1', key: 'ads' },
  ],
  year: [
    { label: 'Сайт', value: 36, color: '#3B82F6', key: 'site' },
    { label: 'WhatsApp', value: 20, color: '#22C55E', key: 'whatsapp' },
    { label: '2gis', value: 22, color: '#0EA5E9', key: '2gis' },
    { label: 'Instagram', value: 12, color: '#F97316', key: 'instagram' },
    { label: 'Реклама', value: 10, color: '#6366F1', key: 'ads' },
    { label: 'Реферальная программа', value: 8, color: '#F59E0B', key: 'referral' },
  ],
  all: [
    { label: 'Сайт', value: 38, color: '#3B82F6', key: 'site' },
    { label: 'WhatsApp', value: 18, color: '#22C55E', key: 'whatsapp' },
    { label: '2gis', value: 18, color: '#0EA5E9', key: '2gis' },
    { label: 'Instagram', value: 12, color: '#F97316', key: 'instagram' },
    { label: 'Реклама', value: 8, color: '#6366F1', key: 'ads' },
    { label: 'Реферальная программа', value: 6, color: '#F59E0B', key: 'referral' },
  ],
};

const CARD_STYLES = {
  requests: 'from-[#1E3A8A] to-[#1D4ED8]',
  paidRequests: 'from-[#0F766E] to-[#14B8A6]',
  salesTotal: 'from-[#F97316] to-[#F59E0B]',
  leads: 'from-[#4338CA] to-[#6366F1]',
  occupancy: 'from-[#1E293B] to-[#334155]',
  returns: 'from-[#DC2626] to-[#EF4444]',
};

const SUMMARY_TITLES = {
  requests: 'Количество заявок',
  paidRequests: 'Количество оплаченных заявок',
  salesTotal: 'Общая сумма продаж',
  leads: 'Количество лидов',
  occupancy: 'Заполняемость складов',
  returns: 'Возвраты и расторжения',
};

const formatNumber = (value) => new Intl.NumberFormat('ru-RU').format(Math.round(value));

const formatCurrency = (value) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'KZT',
    maximumFractionDigits: 0,
  }).format(Math.round(value));

const formatDateShort = (value) => {
  if (!value) return '';
  return new Date(value).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

// Сокращенный формат для отображения на диаграмме
const formatCompactNumber = (value) => {
  const num = Math.round(value);
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1).replace('.0', '')}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace('.0', '')}K`;
  }
  return num.toString();
};

const computeHash = (value) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return hash;
};

const adjustValue = (baseValue, filters, seedSuffix, scale = 0.12) => {
  const modifiers = Object.entries(filters)
    .filter(([key]) => key !== 'period')
    .map(([, val]) => val)
    .filter((val) => val !== 'all');

  if (!modifiers.length) {
    return baseValue;
  }

  const hashSeed = `${filters.period}|${seedSuffix}|${modifiers.join('|')}`;
  const hash = computeHash(hashSeed);
  const normalized = (((hash % 2000) + 2000) % 2000) / 2000; // 0..1
  const factor = 1 + (normalized * 2 - 1) * scale;
  const adjusted = baseValue * factor;

  if (baseValue < 1) {
    return Math.min(0.98, Math.max(0.05, adjusted));
  }

  return Math.max(0, adjusted);
};

const useStatisticsData = (filters) => {
  // Запросы к API
  const { data: summaryData, isLoading: isSummaryLoading, error: summaryError } = useQuery({
    queryKey: ['statistics', 'summary', filters],
    queryFn: () => statisticsApi.getSummary(filters),
    staleTime: 5 * 60 * 1000, // 5 минут
    retry: 2,
  });

  const { data: lineChartData, isLoading: isChartLoading, error: chartError } = useQuery({
    queryKey: ['statistics', 'line-chart', filters],
    queryFn: () => statisticsApi.getLineChartData(filters),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  const { data: leadSourcesData, isLoading: isLeadSourcesLoading, error: leadSourcesError } = useQuery({
    queryKey: ['statistics', 'lead-sources', filters],
    queryFn: () => statisticsApi.getLeadSources(filters),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  const { data: utmStatsData, isLoading: isUtmStatsLoading, error: utmStatsError } = useQuery({
    queryKey: ['statistics', 'utm-stats', filters],
    queryFn: () => statisticsApi.getUtmStats(filters),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  const { data: utmFilterOptions } = useQuery({
    queryKey: ['statistics', 'utm-filter-options'],
    queryFn: () => statisticsApi.getUtmFilterOptions(),
    staleTime: 30 * 60 * 1000, // кеш на 30 минут
    retry: 2,
  });

  const { data: cancelReasonsData, isLoading: isCancelReasonsLoading, error: cancelReasonsError } = useQuery({
    queryKey: ['statistics', 'cancel-reasons', filters],
    queryFn: () => statisticsApi.getCancelReasons(filters),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  return useMemo(() => {
    const isLoading =
      isSummaryLoading || isChartLoading || isLeadSourcesLoading || isCancelReasonsLoading || isUtmStatsLoading;

    // Если данные загружаются, возвращаем пустые данные
    if (isLoading || summaryError || chartError || leadSourcesError || utmStatsError || cancelReasonsError || !summaryData || !lineChartData || !leadSourcesData || !cancelReasonsData || !utmStatsData) {
      return {
        summary: [],
        lineChartData: { labels: [], datasets: [] },
        leadSources: [],
        utmStats: { byMedium: [], byCampaign: [] },
        utmFilterOptions: { utmMedium: [], utmCampaign: [] },
        cancelReasons: [],
        cancelReasonComments: [],
        tableRows: [],
        isLoading,
        error: isLoading ? null : 'Не удалось загрузить статистику. Повторите попытку.',
      };
    }

    // Форматируем сводную статистику
    const summary = Object.entries(SUMMARY_TITLES).map(([key, title]) => {
      let value;
      let rawValue;

      if (key === 'salesTotal') {
        rawValue = summaryData.salesTotal || 0;
        value = formatCurrency(rawValue);
      } else if (key === 'occupancy') {
        rawValue = summaryData.occupancy || 0;
        value = `${rawValue}%`;
      } else {
        rawValue = summaryData[key] || 0;
        value = formatNumber(rawValue);
      }

      return {
        key,
        title,
        value,
        rawValue,
      };
    });

    // Нормализуем источники лидов (сохраняем и абсолютное количество, и проценты)
    const totalLeadValue = leadSourcesData.reduce((acc, item) => acc + (item.value || 0), 0);
    const normalizedLeadSources = totalLeadValue > 0
      ? leadSourcesData.map((item) => ({
          ...item,
          count: item.value || 0, // Сохраняем абсолютное количество
          value: Math.round(((item.value || 0) / totalLeadValue) * 100), // Процент для диаграммы
        }))
      : leadSourcesData.map((item) => ({ ...item, count: item.value || 0 }));

    // Корректируем округление, чтобы сумма равнялась 100
    const totalPercent = normalizedLeadSources.reduce((acc, item) => acc + item.value, 0);
    const diff = 100 - totalPercent;
    if (diff !== 0 && normalizedLeadSources.length > 0) {
      normalizedLeadSources[0].value += diff;
    }
    
    // Добавляем общее количество к данным
    normalizedLeadSources.totalCount = totalLeadValue;

    // Формируем данные для экспорта
    const period = filters.period || 'year';
    const cancelReasonsRaw = cancelReasonsData.reasons || [];
    const cancelReasonsTotal = cancelReasonsData.total || 0;
    const cancelReasons = cancelReasonsTotal > 0
      ? cancelReasonsRaw.map((item) => ({
          ...item,
          percent: Math.round((item.value / cancelReasonsTotal) * 100),
        }))
      : cancelReasonsRaw;

    const cancelReasonComments = cancelReasonsData.comments || [];

    const tableRows = [
      ['Показатель', 'Значение'],
      ...summary.map(({ title, value }) => [title, value]),
      [],
      ['Период', PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? period],
      [],
      ['Динамика', 'Заявки', 'Продажи'],
      ...(lineChartData.labels || []).map((label, idx) => [
        label,
        lineChartData.datasets?.[0]?.values?.[idx] || 0,
        formatCurrency(lineChartData.datasets?.[1]?.values?.[idx] || 0),
      ]),
      [],
      ['Источники трафика (первые визиты)', 'Количество', 'Доля'],
      ...normalizedLeadSources.map((item) => [item.label, formatNumber(item.count), `${item.value}%`]),
      [],
      ['Причины отмен', 'Количество', 'Доля'],
      ...cancelReasons.map((item) => [item.label, formatNumber(item.value), `${item.percent || 0}%`]),
    ];

    return {
      summary,
      lineChartData: lineChartData || { labels: [], datasets: [] },
      leadSources: normalizedLeadSources,
      utmStats: utmStatsData || { byMedium: [], byCampaign: [] },
      utmFilterOptions: utmFilterOptions || { utmMedium: [], utmCampaign: [] },
      cancelReasons,
      cancelReasonComments,
      tableRows,
      isLoading: false,
    };
  }, [
    summaryError, chartError, leadSourcesError, utmStatsError, cancelReasonsError,
    summaryData,
    lineChartData,
    leadSourcesData,
    utmStatsData,
    utmFilterOptions,
    cancelReasonsData,
    filters,
    isSummaryLoading,
    isChartLoading,
    isLeadSourcesLoading,
    isUtmStatsLoading,
    isCancelReasonsLoading,
  ]);
};

const SummaryCard = ({ title, value, styleKey }) => (
  <div
    className={clsx(
      'manager-metric rounded-2xl px-6 py-5 text-white shadow-lg transition-transform duration-200 hover:-translate-y-1',
      'bg-gradient-to-r',
      CARD_STYLES[styleKey] ?? 'from-slate-600 to-slate-700',
    )}
  >
    <p className="text-sm uppercase tracking-wide text-slate-200/80">{title}</p>
    <p className="mt-3 text-3xl font-semibold">{value}</p>
  </div>
);

const LineChart = ({ data, isDark = false }) => {
  const colors = isDark ? CHART_THEME.dark : CHART_THEME.light;
  const width = 640;
  const height = 260;
  const margin = { top: 20, right: 24, bottom: 40, left: 48 };
  const maxValue = Math.max(
    ...data.datasets.flatMap((dataset) => dataset.values),
    10,
  );
  const chartHeight = height - margin.top - margin.bottom;
  const chartWidth = width - margin.left - margin.right;
  const yTicks = 4;

  const getPoint = (value, index, total) => {
    if (total <= 1) {
      return {
        x: margin.left,
        y: margin.top + chartHeight - (value / maxValue) * chartHeight,
      };
    }

    return {
      x: margin.left + (index / (total - 1)) * chartWidth,
      y: margin.top + chartHeight - (value / maxValue) * chartHeight,
    };
  };

  const buildPath = (values) =>
    values
      .map((value, idx) => {
        const point = getPoint(value, idx, values.length);
        return `${idx === 0 ? 'M' : 'L'} ${point.x} ${point.y}`;
      })
      .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-72">
      {/* Axes */}
      <line
        x1={margin.left}
        y1={margin.top + chartHeight}
        x2={margin.left + chartWidth}
        y2={margin.top + chartHeight}
        stroke={colors.axis}
        strokeWidth="1"
      />
      <line
        x1={margin.left}
        y1={margin.top}
        x2={margin.left}
        y2={margin.top + chartHeight}
        stroke={colors.axis}
        strokeWidth="1"
      />

      {/* Grid lines */}
      {Array.from({ length: yTicks + 1 }).map((_, idx) => {
        const y = margin.top + (idx / yTicks) * chartHeight;
        const value = Math.round(maxValue - (idx / yTicks) * maxValue);
        // Форматируем ось Y, если есть датасет "Продажи" (обычно это второй датасет с большими значениями)
        const hasSalesDataset = data.datasets.some(d => d.name === 'Продажи');
        // Используем сокращенный формат для оси Y, чтобы значения помещались
        const displayValue = hasSalesDataset && maxValue > 1000 ? formatCompactNumber(value) : value;
        return (
          <g key={`grid-${idx}`}>
            <line
              x1={margin.left}
              y1={y}
              x2={margin.left + chartWidth}
              y2={y}
              stroke={colors.grid}
              strokeWidth={idx === yTicks ? 1.2 : 0.8}
              strokeDasharray={idx === yTicks ? '0' : '6 6'}
            />
            <text
              x={margin.left - 12}
              y={y + 4}
              textAnchor="end"
              fontSize="12"
              fill={colors.tick}
            >
              {displayValue}
            </text>
          </g>
        );
      })}

      {/* Paths and points */}
      {data.datasets.map((dataset, datasetIdx) => (
        <g key={dataset.name}>
          <path
            d={buildPath(dataset.values)}
            fill="none"
            stroke={dataset.color}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {dataset.values.map((value, idx) => {
            const point = getPoint(value, idx, dataset.values.length);
            // Для продаж (второй датасет) используем сокращенный формат для компактности
            // В экспорте будет полная сумма
            const displayValue = datasetIdx === 1 && value > 0 ? formatCompactNumber(value) : value;
            return (
              <g key={`${dataset.name}-${idx}`}>
                <circle cx={point.x} cy={point.y} r="4.5" fill={colors.pointFill} stroke={dataset.color} strokeWidth="2.5" />
                <text
                  x={point.x}
                  y={point.y - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill={dataset.color}
                >
                  {displayValue}
                </text>
              </g>
            );
          })}
        </g>
      ))}

      {/* X-axis labels */}
      {data.labels.map((label, idx) => {
        const point = getPoint(0, idx, data.labels.length);
        return (
          <text
            key={label}
            x={point.x}
            y={margin.top + chartHeight + 24}
            textAnchor="middle"
            fontSize="12"
            fill={colors.tick}
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
};

const PIE_DEFAULT_COLORS = ['#3B82F6', '#22C55E', '#0EA5E9', '#F97316', '#6366F1', '#F59E0B'];
const RADIAN = Math.PI / 180;

function createRenderActiveShape(themeColors) {
  return function renderActiveShape(props) {
  const {
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
    payload,
    percent,
    value,
  } = props;

  const isSmall = outerRadius < 100;
  const pad = isSmall ? 6 : 10;
  const padLine = isSmall ? 18 : 30;
  const padEnd = isSmall ? 14 : 22;
  const fontSizeLabel = isSmall ? 14 : 18;
  const fontSizeValue = isSmall ? 11 : 14;
  const fontSizeCallout = isSmall ? 12 : 15;
  const fontSizeSub = isSmall ? 10 : 12;

  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + pad) * cos;
  const sy = cy + (outerRadius + pad) * sin;
  const mx = cx + (outerRadius + padLine) * cos;
  const my = cy + (outerRadius + padLine) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * padEnd;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text
        x={cx}
        y={cy + (isSmall ? -4 : -8)}
        textAnchor="middle"
        fill={fill}
        style={{ fontSize: fontSizeLabel, fontWeight: 700 }}
      >
        {payload.label}
      </text>
      <text
        x={cx}
        y={cy + (isSmall ? 10 : 16)}
        textAnchor="middle"
        fill={themeColors.activeMuted}
        style={{ fontSize: fontSizeValue, fontWeight: 500 }}
      >
        {value}%
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + (isSmall ? 4 : 8)}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.15))' }}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + (isSmall ? 8 : 12)}
        outerRadius={outerRadius + (isSmall ? 12 : 16)}
        fill={fill}
        opacity={0.4}
      />
      <path
        d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`}
        stroke={fill}
        fill="none"
        strokeWidth={isSmall ? 1.5 : 2}
      />
      <circle cx={ex} cy={ey} r={isSmall ? 2.5 : 3} fill={fill} stroke="none" />
      <text
        x={ex + (cos >= 0 ? 1 : -1) * (isSmall ? 8 : 12)}
        y={ey}
        textAnchor={textAnchor}
        fill={themeColors.activeText}
        style={{ fontSize: fontSizeCallout, fontWeight: 700 }}
      >
        {value}%
      </text>
      <text
        x={ex + (cos >= 0 ? 1 : -1) * (isSmall ? 8 : 12)}
        y={ey + (isSmall ? 12 : 18)}
        textAnchor={textAnchor}
        fill={themeColors.activeSub}
        style={{ fontSize: fontSizeSub, fontWeight: 500 }}
      >
        {`(${(percent * 100).toFixed(1)}%)`}
      </text>
    </g>
  );
  };
}

function renderCustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent, value }) {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-RADIAN * midAngle);
  const y = cy + radius * Math.sin(-RADIAN * midAngle);

  if (percent < 0.05) return null;

  const isSmall = outerRadius < 100;
  const fontSize = isSmall ? (percent > 0.1 ? 12 : 10) : (percent > 0.1 ? 15 : 12);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      style={{
        fontSize,
        fontWeight: 700,
        textShadow: '0 1px 3px rgba(0,0,0,0.3)',
      }}
    >
      {value}%
    </text>
  );
}

function PieChartTooltip({ active, payload, isDark = false }) {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className={clsx(
        'rounded-xl border px-3 py-2 shadow-lg sm:px-4 sm:py-3',
        isDark
          ? 'border-[var(--staff-border)] bg-[var(--staff-surface-raised)]'
          : 'border-slate-200 bg-white',
      )}>
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full sm:h-3 sm:w-3"
            style={{ backgroundColor: data.payload.color ?? PIE_DEFAULT_COLORS[0] }}
          />
          <span className={clsx(
            'text-xs font-semibold sm:text-sm',
            isDark ? 'text-[var(--staff-text)]' : 'text-slate-900',
          )}>{data.payload.label}</span>
        </div>
        <p className={clsx(
          'mt-0.5 text-lg font-bold sm:mt-1 sm:text-2xl',
          isDark ? 'text-[var(--staff-brand)]' : 'text-slate-900',
        )}>{data.value}%</p>
      </div>
    );
  }
  return null;
}

const PieChart = ({ data, highlightedKey = 'all', totalCount, isDark = false }) => {
  const [activeIndex, setActiveIndex] = useState(undefined);
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const chartColors = isDark ? CHART_THEME.dark : CHART_THEME.light;
  const activeShapeRenderer = useMemo(() => createRenderActiveShape(chartColors), [isDark]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0]?.contentRect ?? {};
      setSize({ width: width || 0, height: height || 0 });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onPieEnter = useCallback((_, index) => {
    setActiveIndex(index);
  }, []);

  const onPieLeave = useCallback(() => {
    setActiveIndex(undefined);
  }, []);

  const chartData = Array.isArray(data) ? data : [];
  const displayTotal = totalCount ?? chartData.reduce((acc, item) => acc + (item.count || 0), 0);

  const minSide = Math.min(size.width, size.height) || 280;
  const outerRadius = Math.max(0, minSide / 2 - 16);
  const innerRadius = Math.max(0, outerRadius * 0.54);

  if (chartData.length === 0) return null;

  return (
    <div className="flex flex-col items-center gap-4 sm:gap-8">
      <div
        ref={containerRef}
        className="relative w-full max-w-[480px] touch-manipulation"
        style={{ height: 'min(80vw, 400px)', minHeight: 240, maxHeight: 400 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart>
            <Pie
              activeIndex={activeIndex}
              activeShape={activeShapeRenderer}
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              paddingAngle={2}
              dataKey="value"
              nameKey="label"
              label={activeIndex === undefined ? renderCustomLabel : false}
              labelLine={false}
              onMouseEnter={onPieEnter}
              onMouseLeave={onPieLeave}
              onTouchStart={onPieEnter}
              onTouchEnd={onPieLeave}
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${entry.key ?? entry.label}-${index}`}
                  fill={entry.color ?? PIE_DEFAULT_COLORS[index % PIE_DEFAULT_COLORS.length]}
                  opacity={
                    highlightedKey === 'all' || highlightedKey === (entry.key ?? entry.label)
                      ? 1
                      : 0.4
                  }
                  style={{
                    transition: 'opacity 0.3s ease, transform 0.3s ease',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </Pie>
            <Tooltip content={<PieChartTooltip isDark={isDark} />} />
          </RechartsPieChart>
        </ResponsiveContainer>

        {activeIndex === undefined && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className={clsx(
                'text-xl font-bold sm:text-3xl',
                isDark ? 'text-[var(--staff-text)]' : 'text-slate-900',
              )}>{formatNumber(displayTotal)}</p>
              <p className={clsx(
                'text-xs font-medium sm:text-sm',
                isDark ? 'text-[var(--staff-text-muted)]' : 'text-slate-500',
              )}>Всего визитов</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 sm:gap-x-6 sm:gap-y-3">
        {chartData.map((item, idx) => (
          <div key={item.key ?? item.label} className="flex items-center gap-1.5 sm:gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full shadow-sm sm:h-3 sm:w-3"
              style={{ backgroundColor: item.color ?? PIE_DEFAULT_COLORS[idx % PIE_DEFAULT_COLORS.length] }}
            />
            <span className={clsx(
              'text-xs font-medium sm:text-sm',
              isDark ? 'text-[var(--staff-text)]' : 'text-slate-900',
            )}>{item.label}</span>
            <span className={clsx(
              'text-xs font-bold sm:text-sm',
              isDark ? 'text-[var(--staff-text-muted)]' : 'text-slate-500',
            )}>{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* Кабинет менеджера: графики в фирменной зелёной палитре (Figma 187:2275) */
const MANAGER_BAR_COLORS = ['#a8e0d6', '#00a991'];
const MANAGER_DONUT_COLORS = ['#004743', '#00a991', '#4fc3b0', '#a8e0d6', '#9ca3af', '#d1d5db', '#6b7280', '#e5e7eb'];
const MANAGER_SUMMARY_TITLES = {
  requests: 'Заявки',
  paidRequests: 'Оплаченные заявки',
  salesTotal: 'Сумма продаж',
  leads: 'Лиды',
  occupancy: 'Заполняемость складов',
  returns: 'Возвраты и расторжения',
};

const ManagerBarChart = ({ data, isDark }) => {
  const rows = (data.labels || []).map((label, index) => {
    const row = { label };
    (data.datasets || []).forEach((dataset) => {
      row[dataset.name] = dataset.values?.[index] ?? 0;
    });
    return row;
  });
  const tick = isDark ? '#9ca3af' : '#6b7280';
  return (
    <div className="manager-bar-chart" role="img" aria-label="Заявки и оплаченные заявки по периодам">
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={rows} barGap={4} barCategoryGap="22%" margin={{ top: 8, right: 0, bottom: 0, left: -24 }}>
          <CartesianGrid vertical={false} stroke={isDark ? '#374151' : '#f1f5f9'} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: tick, fontSize: 12 }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: tick, fontSize: 12 }} />
          <Tooltip cursor={{ fill: isDark ? '#ffffff10' : '#00a99110' }} />
          {(data.datasets || []).map((dataset, index) => (
            <Bar key={dataset.name} dataKey={dataset.name} fill={MANAGER_BAR_COLORS[index] || dataset.color} radius={[3, 3, 0, 0]} maxBarSize={18} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const ManagerDonut = ({ data, total }) => {
  const items = [...data].sort((a, b) => (b.count ?? 0) - (a.count ?? 0));
  return (
    <div className="manager-donut">
      <div className="manager-donut-chart">
        <ResponsiveContainer width="100%" height={180}>
          <RechartsPieChart>
            <Pie data={items} dataKey="count" nameKey="label" innerRadius={56} outerRadius={84} startAngle={90} endAngle={-270} stroke="none" isAnimationActive={false}>
              {items.map((item, index) => (
                <Cell key={item.key ?? item.label} fill={MANAGER_DONUT_COLORS[index % MANAGER_DONUT_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value, name) => [formatNumber(value), name]} />
          </RechartsPieChart>
        </ResponsiveContainer>
        <div className="manager-donut-center" aria-hidden="true">
          <strong>{formatNumber(total || 0)}</strong>
          <span>визитов</span>
        </div>
      </div>
      <ul className="manager-donut-legend">
        {items.map((item, index) => (
          <li key={item.key ?? item.label}>
            <i style={{ background: MANAGER_DONUT_COLORS[index % MANAGER_DONUT_COLORS.length] }} />
            <span>{item.label}</span>
            <b>{item.value ?? 0}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
};

const FilterSelect = ({ label, value, onChange, options }) => (
  <FormSelect
    label={label}
    value={value}
    onChange={onChange}
    options={options}
    variant="slate"
    labelVariant="slate"
  />
);

const Statistics = () => {
  const queryClient = useQueryClient();
  const { isDark } = useTheme();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER';
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [activeTab, setActiveTab] = useState('requests');
  const [requestsSearch, setRequestsSearch] = useState('');
  const [logsSearch, setLogsSearch] = useState('');
  const [requestStatusFilter, setRequestStatusFilter] = useState('all');
  const [logTypeFilter, setLogTypeFilter] = useState('all');
  const [requestsPage, setRequestsPage] = useState(1);
  const [logsPage, setLogsPage] = useState(1);

  const { data: managers = [] } = useQuery({
    queryKey: ['managers'],
    queryFn: () => usersApi.getManagers(),
    enabled: isAdmin,
    staleTime: 5 * 60 * 1000,
  });

  const apiFilters = useMemo(() => {
    const { managerId, ...rest } = filters;
    return {
      ...rest,
      ...(managerId && managerId !== 'all' ? { managerId } : {}),
    };
  }, [filters]);

  // Сброс пагинации при изменении фильтров
  useEffect(() => {
    setRequestsPage(1);
  }, [filters, requestStatusFilter]);

  useEffect(() => {
    setLogsPage(1);
  }, [filters, logTypeFilter]);

  const {
    summary,
    lineChartData,
    leadSources,
    utmStats,
    utmFilterOptions,
    cancelReasons,
    cancelReasonComments,
    tableRows,
    isLoading: isStatisticsLoading,
    error: statisticsError,
  } = useStatisticsData(apiFilters);

  // Запрос заявок
  const { data: requestsData, isLoading: isRequestsLoading } = useQuery({
    queryKey: ['statistics', 'requests', apiFilters, requestsPage],
    queryFn: () => statisticsApi.getRequests(apiFilters, requestsPage, 50),
    staleTime: 2 * 60 * 1000,
    retry: 2,
  });

  // Запрос логов действий
  const { data: logsData, isLoading: isLogsLoading } = useQuery({
    queryKey: ['statistics', 'action-logs', filters, logsPage],
    queryFn: () => statisticsApi.getActionLogs(filters, logsPage, 50),
    staleTime: 2 * 60 * 1000,
    retry: 2,
  });
  // Для заявок фильтрация на клиенте (поиск и статус)
  const filteredRequests = useMemo(() => {
    const requests = requestsData?.data || [];
    const normalizedSearch = requestsSearch.trim().toLowerCase();
    return requests.filter((item) => {
      const matchesStatus =
        requestStatusFilter === 'all'
          ? true
          : requestStatusFilter === 'ARCHIVE'
            ? ['FINISHED', 'INACTIVE', 'CANCELED', 'PROCESSING', 'APPROVED'].includes(item.status)
            : item.status === requestStatusFilter;
      const statusLabel = STATUS_LABELS[item.status] ?? '';
      const matchesSearch =
        !normalizedSearch ||
        `${item.id}`.includes(normalizedSearch) ||
        item.client.toLowerCase().includes(normalizedSearch) ||
        item.warehouse.toLowerCase().includes(normalizedSearch) ||
        statusLabel.toLowerCase().includes(normalizedSearch) ||
        formatCurrency(item.amount).toLowerCase().includes(normalizedSearch);
      return matchesStatus && matchesSearch;
    });
  }, [requestsData, requestsSearch, requestStatusFilter]);

  // Для логов фильтрация на клиенте (поиск и тип)
  const filteredLogs = useMemo(() => {
    const logs = logsData?.data || [];
    const normalizedSearch = logsSearch.trim().toLowerCase();
    return logs.filter((item) => {
      const matchesType = logTypeFilter === 'all' ? true : item.type === logTypeFilter;
      const matchesSearch =
        !normalizedSearch ||
        `${item.id}`.includes(normalizedSearch) ||
        item.user?.toLowerCase().includes(normalizedSearch) ||
        item.action?.toLowerCase().includes(normalizedSearch) ||
        item.target?.toLowerCase().includes(normalizedSearch);
      return matchesType && matchesSearch;
    });
  }, [logsData, logsSearch, logTypeFilter]);

  // Метаданные пагинации
  const requestsMeta = requestsData?.meta || { total: 0, page: 1, pageSize: 50, totalPages: 0 };
  const logsMeta = logsData?.meta || { total: 0, page: 1, pageSize: 50, totalPages: 0 };

  const handleFilterChange = (field) => (value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const exportToExcel = () => {
    const csvRows = tableRows.map((row) => row.map((cell) => `"${cell ?? ''}"`).join(';'));
    const blob = new Blob([`\uFEFF${csvRows.join('\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `statistics_${filters.period}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const exportToPdf = () => {
    const printable = window.open('', '_blank');
    if (!printable) {
      return;
    }

    const summaryRows = summary
      .map(
        (item) =>
          `<tr><td style="padding:8px 12px;border:1px solid #e2e8f0;">${item.title}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;text-align:right;font-weight:600;">${item.value}</td></tr>`,
      )
      .join('');

    const dynamicsHeader = `<tr><th style="padding:8px 12px;border:1px solid #e2e8f0;background:#f1f5f9;">Период</th><th style="padding:8px 12px;border:1px solid #e2e8f0;background:#f1f5f9;">Заявки</th><th style="padding:8px 12px;border:1px solid #e2e8f0;background:#f1f5f9;">Продажи</th></tr>`;

    const dynamicsRows = lineChartData.labels
      .map(
        (label, idx) =>
          `<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;">${label}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:right;">${lineChartData.datasets[0].values[idx]}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:right;">${formatCurrency(lineChartData.datasets[1].values[idx] || 0)}</td></tr>`,
      )
      .join('');

    const leadRows = leadSources
      .map(
        (item) =>
          `<tr><td style="padding:6px 10px;border:1px solid #e2e8f0;">${item.label}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:right;">${formatNumber(item.count)}</td><td style="padding:6px 10px;border:1px solid #e2e8f0;text-align:right;">${item.value}%</td></tr>`,
      )
      .join('');
    
    const leadSourcesHeader = `<tr><th style="padding:8px 12px;border:1px solid #e2e8f0;background:#f1f5f9;">Источник</th><th style="padding:8px 12px;border:1px solid #e2e8f0;background:#f1f5f9;">Количество</th><th style="padding:8px 12px;border:1px solid #e2e8f0;background:#f1f5f9;">Доля</th></tr>`;
    const leadSourcesTotal = leadSources.totalCount || leadSources.reduce((acc, item) => acc + (item.count || 0), 0);

    printable.document.write(`
      <html>
        <head>
          <title>Отчёт по статистике</title>
          <meta charset="utf-8" />
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 32px; color: #0f172a; }
            h1 { font-size: 24px; margin-bottom: 8px; }
            h2 { font-size: 18px; margin-top: 24px; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; }
            .badge { display:inline-block; padding:6px 10px; background:#eef2ff; color:#3730a3; border-radius:999px; font-size:12px; margin-top:4px; }
          </style>
        </head>
        <body>
          <h1>Отчёт по статистике</h1>
          <div>Сформировано: ${new Date().toLocaleString('ru-RU')}</div>
          <div class="badge">Период: ${PERIOD_OPTIONS.find((option) => option.value === filters.period)?.label ?? filters.period}</div>
          <h2>Ключевые показатели</h2>
          <table>${summaryRows}</table>
          <h2>Динамика заявок и продаж</h2>
          <table>${dynamicsHeader}${dynamicsRows}</table>
          <h2>Источники трафика (первые визиты)</h2>
          <p style="margin-bottom:8px;"><strong>Всего визитов:</strong> ${formatNumber(leadSourcesTotal)}</p>
          <table>${leadSourcesHeader}${leadRows}</table>
        </body>
      </html>
    `);

    printable.document.close();
    printable.focus();
    printable.print();
  };

  const moreFiltersCount = ['paymentStatus', 'contractStatus', 'leadSource', 'utmMedium', 'utmCampaign'].filter(
    (key) => filters[key] !== 'all',
  ).length;

  return (
    <div className="manager-workspace manager-analytics space-y-8">
      {isManager ? (
        <>
          <header className="manager-crm-heading">
            <div>
              <h1>Статистика и аналитика</h1>
              <p>Заявки, продажи, лиды и заполняемость складов. Показаны только ваши закреплённые клиенты.</p>
            </div>
            <div className="manager-crm-actions">
              <button type="button" onClick={exportToExcel} disabled={isStatisticsLoading || !!statisticsError} className="manager-btn manager-btn-accent-outline">
                Экспорт в Excel
              </button>
              <button type="button" onClick={exportToPdf} disabled={isStatisticsLoading || !!statisticsError} className="manager-btn manager-btn-primary">
                Экспорт в PDF
              </button>
            </div>
          </header>
          <div className="manager-panel manager-stats-filters">
            <div className="manager-stats-filter-row">
              <FilterSelect label="Период" value={filters.period} onChange={handleFilterChange('period')} options={PERIOD_OPTIONS} />
              <FilterSelect label="Склад" value={filters.warehouse} onChange={handleFilterChange('warehouse')} options={WAREHOUSE_OPTIONS} />
              <FilterSelect label="Тип хранения" value={filters.storageType} onChange={handleFilterChange('storageType')} options={STORAGE_TYPE_OPTIONS} />
              <FilterSelect label="Статус заявки" value={filters.applicationStatus} onChange={handleFilterChange('applicationStatus')} options={APPLICATION_STATUS_OPTIONS} />
              <button
                type="button"
                className={`manager-btn manager-crm-more${showMoreFilters || moreFiltersCount ? ' is-active' : ''}`}
                aria-expanded={showMoreFilters}
                aria-controls="manager-stats-more-filters"
                onClick={() => setShowMoreFilters((value) => !value)}
              >
                Ещё фильтры{moreFiltersCount > 0 && ` · ${moreFiltersCount}`}
              </button>
            </div>
            {showMoreFilters && (
              <div id="manager-stats-more-filters" className="manager-crm-more-grid">
                <FilterSelect label="Оплата" value={filters.paymentStatus} onChange={handleFilterChange('paymentStatus')} options={PAYMENT_STATUS_OPTIONS} />
                <FilterSelect label="Контракт" value={filters.contractStatus} onChange={handleFilterChange('contractStatus')} options={CONTRACT_STATUS_OPTIONS} />
                <FilterSelect label="Источник трафика" value={filters.leadSource} onChange={handleFilterChange('leadSource')} options={LEAD_SOURCE_OPTIONS} />
                <FilterSelect
                  label="UTM Medium"
                  value={filters.utmMedium}
                  onChange={handleFilterChange('utmMedium')}
                  options={[{ value: 'all', label: 'Все medium' }, ...(utmFilterOptions?.utmMedium || []).map((m) => ({ value: m, label: m }))]}
                />
                <FilterSelect
                  label="UTM Campaign"
                  value={filters.utmCampaign}
                  onChange={handleFilterChange('utmCampaign')}
                  options={[{ value: 'all', label: 'Все campaign' }, ...(utmFilterOptions?.utmCampaign || []).map((c) => ({ value: c, label: c }))]}
                />
              </div>
            )}
            {Object.entries(filters).some(([key, value]) => key !== 'period' && value !== 'all') && (
              <button type="button" onClick={handleResetFilters} className="manager-link-button manager-stats-reset">
                Сбросить фильтры
              </button>
            )}
          </div>
        </>
      ) : (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Статистика и аналитика</h1>
              <p className="text-sm text-slate-500">
                Анализируйте заявки, продажи, лиды и заполняемость складов по выбранным фильтрам.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={exportToExcel}
                disabled={isStatisticsLoading || !!statisticsError}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-[#273655] hover:text-[#273655]"
              >
                Экспорт в Excel
              </button>
              <button
                type="button"
                onClick={exportToPdf}
                disabled={isStatisticsLoading || !!statisticsError}
                className="rounded-xl bg-[#273655] px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#1b2740]"
              >
                Экспорт в PDF
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7">
            <FilterSelect
              label="Период"
              value={filters.period}
              onChange={handleFilterChange('period')}
              options={PERIOD_OPTIONS}
            />
            <FilterSelect
              label="Склад"
              value={filters.warehouse}
              onChange={handleFilterChange('warehouse')}
              options={WAREHOUSE_OPTIONS}
            />
            <FilterSelect
              label="Тип хранения"
              value={filters.storageType}
              onChange={handleFilterChange('storageType')}
              options={STORAGE_TYPE_OPTIONS}
            />
            <FilterSelect
              label="Статус заявки"
              value={filters.applicationStatus}
              onChange={handleFilterChange('applicationStatus')}
              options={APPLICATION_STATUS_OPTIONS}
            />
            <ManagerAdvancedFilters count={['paymentStatus','contractStatus','leadSource','utmMedium','utmCampaign'].filter((key) => filters[key] !== 'all').length}>
            <FilterSelect
              label="Оплата"
              value={filters.paymentStatus}
              onChange={handleFilterChange('paymentStatus')}
              options={PAYMENT_STATUS_OPTIONS}
            />
            <FilterSelect
              label="Контракт"
              value={filters.contractStatus}
              onChange={handleFilterChange('contractStatus')}
              options={CONTRACT_STATUS_OPTIONS}
            />
            <FilterSelect
              label="Источник трафика"
              value={filters.leadSource}
              onChange={handleFilterChange('leadSource')}
              options={LEAD_SOURCE_OPTIONS}
            />
            <FilterSelect
              label="UTM Medium"
              value={filters.utmMedium}
              onChange={handleFilterChange('utmMedium')}
              options={[
                { value: 'all', label: 'Все medium' },
                ...(utmFilterOptions?.utmMedium || []).map((m) => ({ value: m, label: m })),
              ]}
            />
            <FilterSelect
              label="UTM Campaign"
              value={filters.utmCampaign}
              onChange={handleFilterChange('utmCampaign')}
              options={[
                { value: 'all', label: 'Все campaign' },
                ...(utmFilterOptions?.utmCampaign || []).map((c) => ({ value: c, label: c })),
              ]}
            />
            {isAdmin && (
              <FilterSelect
                label="Менеджер"
                value={filters.managerId}
                onChange={handleFilterChange('managerId')}
                options={[
                  { value: 'all', label: 'Все менеджеры' },
                  ...managers.map((m) => ({
                    value: String(m.id),
                    label: m.name || `Менеджер #${m.id}`,
                  })),
                ]}
              />
            )}
            </ManagerAdvancedFilters>
          </div>

          {isManager && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Показана статистика только по вашим закреплённым клиентам.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {Object.entries(filters)
              .filter(([key, value]) => key !== 'period' && value !== 'all')
              .map(([key, value]) => {
                const optionMap = {
                  warehouse: WAREHOUSE_OPTIONS,
                  storageType: STORAGE_TYPE_OPTIONS,
                  applicationStatus: APPLICATION_STATUS_OPTIONS,
                  paymentStatus: PAYMENT_STATUS_OPTIONS,
                  contractStatus: CONTRACT_STATUS_OPTIONS,
                  leadSource: LEAD_SOURCE_OPTIONS,
                  utmMedium: [{ value: 'all', label: 'Все medium' }, ...(utmFilterOptions?.utmMedium || []).map((m) => ({ value: m, label: m }))],
                  utmCampaign: [{ value: 'all', label: 'Все campaign' }, ...(utmFilterOptions?.utmCampaign || []).map((c) => ({ value: c, label: c }))],
                };

                const currentOption = optionMap[key]?.find((item) => item.value === value);

                if (!currentOption) {
                  return null;
                }

                return (
                  <span
                    key={`${key}-${value}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#eef2ff] px-3 py-1 text-xs font-medium text-[#4338ca]"
                  >
                    {currentOption.label}
                    <button
                      type="button"
                      className="text-[#4338ca]/70 hover:text-[#4338ca]"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          [key]: 'all',
                        }))
                      }
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-sm font-medium text-[#273655] hover:underline"
            >
              Сбросить фильтры
            </button>
          </div>
        </div>
      </div>

      )}

      {statisticsError && <div className="manager-panel p-5" role="alert"><p>{statisticsError}</p><button type="button" className="manager-btn manager-btn-outline mt-3" onClick={() => queryClient.invalidateQueries({ queryKey: ['statistics'] })}>Повторить загрузку статистики</button></div>}
      {isStatisticsLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-slate-500">Загрузка статистики...</div>
        </div>
      ) : (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {summary.map((card) =>
          isManager ? (
            <div key={card.key} className={`manager-panel manager-kpi manager-kpi-${card.key}`}>
              <p>{MANAGER_SUMMARY_TITLES[card.key] || card.title}</p>
              <strong>{card.key === 'salesTotal' ? `${formatNumber(card.rawValue || 0)} ₸` : card.value}</strong>
            </div>
          ) : (
            <SummaryCard key={card.key} title={card.title} value={card.value} styleKey={card.key} />
          ),
        )}
      </div>
      )}

      {isStatisticsLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-slate-500">Загрузка графиков...</div>
        </div>
      ) : (
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">Заявки и продажи</h2>
            <p className="text-sm text-slate-500">
              Динамика заявок и оплаченных продаж по выбранному периоду.
            </p>
          </div>
            {lineChartData.labels && lineChartData.labels.length > 0 ? (
              <>
          {isManager ? (
            <ManagerBarChart data={lineChartData} isDark={isDark} />
          ) : (
          <div className="rounded-2xl bg-slate-50 p-4">
            <LineChart data={lineChartData} isDark={isDark} />
          </div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-6">
                  {lineChartData.datasets?.map((dataset) => (
              <div key={dataset.name} className="flex items-center gap-2 text-sm text-slate-600">
                <span
                  className="inline-block h-3 w-3 rounded-full"
                  style={{ backgroundColor: isManager ? MANAGER_BAR_COLORS[lineChartData.datasets.indexOf(dataset)] || dataset.color : dataset.color }}
                />
                {dataset.name}
              </div>
            ))}
          </div>
              </>
            ) : (
              <div className="py-12 text-center text-slate-500">Нет данных для отображения</div>
            )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 pb-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Источники трафика (первые визиты)</h2>
              {!isManager && leadSources && leadSources.totalCount > 0 && (
                <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-700">
                  Всего: {formatNumber(leadSources.totalCount)}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">
              Распределение первых визитов по каналам привлечения за выбранный период.
            </p>
          </div>
            {leadSources && leadSources.length > 0 ? (
              <>
          {isManager ? (
            <ManagerDonut data={leadSources} total={leadSources.totalCount} />
          ) : (
            <PieChart data={leadSources} highlightedKey={filters.leadSource} totalCount={leadSources.totalCount} isDark={isDark} />
          )}
              </>
            ) : (
              <div className="py-12 text-center text-slate-500">Нет данных для отображения</div>
            )}
        </div>
      </div>
      )}

      {/* UTM Statistics Section */}
      {!isStatisticsLoading && (utmStats?.byMedium?.length > 0 || utmStats?.byCampaign?.length > 0) && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* UTM Medium */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-2 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">По UTM Medium</h2>
              <p className="text-sm text-slate-500">
                Распределение визитов по utm_medium (тип канала).
              </p>
            </div>
            {utmStats?.byMedium?.length > 0 ? (
              <div className="space-y-3">
                {utmStats.byMedium.map((item) => {
                  const total = utmStats.byMedium.reduce((acc, i) => acc + i.value, 0);
                  const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
                  return (
                    <div key={item.key}>
                      <div className="flex items-center justify-between text-sm font-medium text-slate-600">
                        <div className="flex items-center gap-2">
                          {!isManager && <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />}
                          <span className="text-slate-700">{item.label}</span>
                        </div>
                        <span className={isManager ? 'manager-secondary' : 'text-slate-900'}>
                          {isManager ? `${formatNumber(item.value)} · ${percent}%` : `${item.value} (${percent}%)`}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full transition-all" style={{ width: `${Math.max(percent, isManager ? 1 : 4)}%`, backgroundColor: isManager ? '#00a991' : item.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500">Нет данных по utm_medium</div>
            )}
          </div>

          {/* UTM Campaign */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-2 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">По UTM Campaign</h2>
              <p className="text-sm text-slate-500">
                Распределение визитов по utm_campaign (рекламная кампания).
              </p>
            </div>
            {utmStats?.byCampaign?.length > 0 ? (
              <div className="space-y-3">
                {utmStats.byCampaign.map((item) => {
                  const total = utmStats.byCampaign.reduce((acc, i) => acc + i.value, 0);
                  const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
                  return (
                    <div key={item.key}>
                      <div className="flex items-center justify-between text-sm font-medium text-slate-600">
                        <div className="flex items-center gap-2">
                          {!isManager && <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />}
                          <span className="text-slate-700">{item.label}</span>
                        </div>
                        <span className={isManager ? 'manager-secondary' : 'text-slate-900'}>
                          {isManager ? `${formatNumber(item.value)} · ${percent}%` : `${item.value} (${percent}%)`}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full transition-all" style={{ width: `${Math.max(percent, isManager ? 1 : 4)}%`, backgroundColor: isManager ? '#00a991' : item.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500">Нет данных по utm_campaign</div>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-col gap-2 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">Причины отмен (лиды оттока)</h2>
            <p className="text-sm text-slate-500">
              Фиксируем ответы пользователей при отмене договора, чтобы понимать основные причины ухода.
            </p>
          </div>
          {cancelReasons && cancelReasons.length > 0 ? (
            <>
              <div className="space-y-4">
                {cancelReasons.map((reason) => (
                  <div key={reason.key}>
                    <div className="flex items-center justify-between text-sm font-medium text-slate-600">
                      <span className="pr-4 text-slate-700">{reason.label}</span>
                      <span className="text-slate-900">
                        {formatNumber(reason.value)} · {reason.percent || 0}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-rose-500 transition-all"
                        style={{ width: `${Math.max(reason.percent || 0, 4)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {cancelReasonComments && cancelReasonComments.length > 0 && (
                <div className="mt-6 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900">Комментарии клиентов</h3>
                  {cancelReasonComments.map((comment) => (
                    <div key={`${comment.orderId}-${comment.date}`} className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-700">{comment.comment}</p>
                      <span className="mt-2 block text-xs text-slate-400">
                        Заказ #{comment.orderId} · {formatDateShort(comment.date)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="py-10 text-center text-slate-500">Нет данных об отменах для выбранных фильтров</div>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-2 rounded-xl bg-slate-100/70 p-1">
              {[
                { key: 'requests', label: 'Заявки' },
                { key: 'logs', label: 'Логи действий' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={clsx(
                    'rounded-lg px-4 py-2 text-sm font-medium transition-all',
                    activeTab === tab.key ? 'bg-white text-[#273655] shadow-sm' : 'text-slate-500',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'requests' ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <FormSelect
                  value={requestStatusFilter}
                  onChange={setRequestStatusFilter}
                  options={REQUEST_STATUS_OPTIONS}
                  variant="slate"
                />
                <div className="relative">
                  <input
                    type="search"
                    value={requestsSearch}
                    onChange={(event) => setRequestsSearch(event.target.value)}
                    placeholder="Поиск по заявкам..."
                    className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm text-slate-700 shadow-sm focus:border-[#273655] focus:outline-none focus:ring-2 focus:ring-[#273655]/20 sm:w-64"
                  />
                  <svg
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m15 15-3.5-3.5m1.5-2.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
                    />
                  </svg>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <FormSelect
                  value={logTypeFilter}
                  onChange={setLogTypeFilter}
                  options={ACTION_TYPE_OPTIONS}
                  variant="slate"
                />
                <div className="relative">
                  <input
                    type="search"
                    value={logsSearch}
                    onChange={(event) => setLogsSearch(event.target.value)}
                    placeholder="Поиск по действиям..."
                    className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm text-slate-700 shadow-sm focus:border-[#273655] focus:outline-none focus:ring-2 focus:ring-[#273655]/20 sm:w-64"
                  />
                  <svg
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m15 15-3.5-3.5m1.5-2.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
                    />
                  </svg>
                </div>
              </div>
            )}
          </div>

          {activeTab === 'requests' ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Клиент</th>
                    <th className="px-4 py-3 font-medium">Склад</th>
                    <th className="px-4 py-3 font-medium">Статус</th>
                    <th className="px-4 py-3 font-medium text-right">Сумма</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isRequestsLoading ? (
                    <tr>
                      <td className="px-4 py-6 text-center text-sm text-slate-400" colSpan={5}>
                        Загрузка заявок...
                      </td>
                    </tr>
                  ) : filteredRequests.length ? (
                    filteredRequests.map((item) => (
                      <tr key={item.id} className="text-slate-700">
                        <td className="px-4 py-3 font-medium text-slate-900">{item.id}</td>
                        <td className="px-4 py-3">{item.client}</td>
                        <td className="px-4 py-3">{item.warehouse}</td>
                        <td className="px-4 py-3">
                          <span
                            className={clsx(
                              'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
                              STATUS_BADGE_STYLES[item.status] ?? 'bg-slate-100 text-slate-600',
                            )}
                          >
                            {STATUS_LABELS[item.status] ?? item.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          {formatCurrency(item.amount)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-4 py-6 text-center text-sm text-slate-400" colSpan={5}>
                        Нет заявок, подходящих по текущим фильтрам
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              {/* Пагинация для заявок */}
              {requestsMeta.totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
                  <div className="text-sm text-slate-600">
                    Показано {((requestsPage - 1) * requestsMeta.pageSize) + 1} - {Math.min(requestsPage * requestsMeta.pageSize, requestsMeta.total)} из {requestsMeta.total}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setRequestsPage(prev => Math.max(1, prev - 1))}
                      disabled={requestsPage === 1}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Назад
                    </button>
                    <div className="flex gap-1">
                      {Array.from({ length: Math.min(5, requestsMeta.totalPages) }, (_, i) => {
                        let pageNum;
                        if (requestsMeta.totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (requestsPage <= 3) {
                          pageNum = i + 1;
                        } else if (requestsPage >= requestsMeta.totalPages - 2) {
                          pageNum = requestsMeta.totalPages - 4 + i;
                        } else {
                          pageNum = requestsPage - 2 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setRequestsPage(pageNum)}
                            className={clsx(
                              'rounded-lg px-3 py-2 text-sm font-medium transition',
                              requestsPage === pageNum
                                ? 'bg-[#273655] text-white'
                                : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                            )}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => setRequestsPage(prev => Math.min(requestsMeta.totalPages, prev + 1))}
                      disabled={requestsPage === requestsMeta.totalPages}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Вперед
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Сотрудник</th>
                    <th className="px-4 py-3 font-medium">Действие</th>
                    <th className="px-4 py-3 font-medium">Объект</th>
                    <th className="px-4 py-3 font-medium text-right">Дата и время</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLogsLoading ? (
                    <tr>
                      <td className="px-4 py-6 text-center text-sm text-slate-400" colSpan={5}>
                        Загрузка логов...
                      </td>
                    </tr>
                  ) : filteredLogs.length ? (
                    filteredLogs.map((item) => (
                      <tr key={item.id} className="text-slate-700">
                        <td className="px-4 py-3 font-medium text-slate-900">{item.id}</td>
                        <td className="px-4 py-3">{item.user}</td>
                        <td className="px-4 py-3">
                          <span className="font-medium text-slate-900">{item.action}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{item.target}</td>
                        <td className="px-4 py-3 text-right text-slate-500">{item.datetime}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-4 py-6 text-center text-sm text-slate-400" colSpan={5}>
                        Нет событий, подходящих по текущим фильтрам
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              {/* Пагинация для логов */}
              {logsMeta.totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
                  <div className="text-sm text-slate-600">
                    Показано {((logsPage - 1) * logsMeta.pageSize) + 1} - {Math.min(logsPage * logsMeta.pageSize, logsMeta.total)} из {logsMeta.total}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setLogsPage(prev => Math.max(1, prev - 1))}
                      disabled={logsPage === 1}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Назад
                    </button>
                    <div className="flex gap-1">
                      {Array.from({ length: Math.min(5, logsMeta.totalPages) }, (_, i) => {
                        let pageNum;
                        if (logsMeta.totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (logsPage <= 3) {
                          pageNum = i + 1;
                        } else if (logsPage >= logsMeta.totalPages - 2) {
                          pageNum = logsMeta.totalPages - 4 + i;
                        } else {
                          pageNum = logsPage - 2 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setLogsPage(pageNum)}
                            className={clsx(
                              'rounded-lg px-3 py-2 text-sm font-medium transition',
                              logsPage === pageNum
                                ? 'bg-[#273655] text-white'
                                : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                            )}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => setLogsPage(prev => Math.min(logsMeta.totalPages, prev + 1))}
                      disabled={logsPage === logsMeta.totalPages}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Вперед
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Statistics;

