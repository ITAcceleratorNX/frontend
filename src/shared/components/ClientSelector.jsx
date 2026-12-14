import React, { useState, useEffect, useCallback } from 'react';
import { Search, UserPlus, X, User, Mail, Phone, MapPin, ArrowLeft, History } from 'lucide-react';
import { usersApi } from '../api/usersApi';
import { warehouseApi } from '../api/warehouseApi';
import { showSuccessToast, showErrorToast } from '../lib/toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { FormSelect } from '@/shared/ui/FormSelect.jsx';
import { DateField } from '@/shared/ui/DateField.jsx';
import { getTodayLocalDateString, formatCalendarDate } from '../lib/utils/date';
import { normalizePhoneForSubmit, validateKzPhone } from '../lib/phone';
import { PhoneInput } from '@/shared/ui/PhoneInput.jsx';
import OrderTermsBlock from './OrderTermsBlock.jsx';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  buildScheduleRows,
  parseAmountInput,
  rebaseSchedulePeriods,
  sumRows,
  toApiScheduleRows,
  validateOrderTerms,
} from '../lib/orderTerms';

/** Первый месяц графика: для YYYY-MM-DD — календарная дата в локальной зоне (без сдвига из‑за UTC). */
function parseScheduleAnchorDate(str) {
  if (!str) return null;
  const s = String(str).trim();
  const ymd = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) {
    const d = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** YYYY-MM-DD в локальной полуночи → ISO для start_date заказа (без сдвига дня из‑за UTC). */
function localYmdToOrderStartIso(ymd) {
  const s = String(ymd ?? '').trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(d)) return null;
  const dt = new Date(y, mo - 1, d, 12, 0, 0, 0);
  return Number.isNaN(dt.getTime()) ? null : dt.toISOString();
}

/** Для input type="date`: первый день месяца оплаты по полям строки (месяц 1–12, год). */
function firstDayOfPaymentMonthYmd(monthStr, yearStr) {
  const m = Number(String(monthStr ?? '').trim());
  const y = Number(String(yearStr ?? '').trim());
  if (!Number.isFinite(m) || m < 1 || m > 12 || !Number.isFinite(y) || y < 1900 || y > 2100) {
    return '';
  }
  const mm = String(m).padStart(2, '0');
  return `${y}-${mm}-01`;
}

/**
 * Равномерно делит сумму по месяцам от якорной даты (первый платёж — календарный месяц этой даты).
 * Последняя строка — остаток из‑за округления.
 * После генерации: периоды до текущего календарного месяца включительно помечаются оплаченными с датой оплаты «сегодня».
 * @returns {Array<ReturnType<typeof defaultOrderPaymentRow>>|null}
 */
function generateMonthlyPaymentRows(totalAmountInput, monthsCount, startDateStr) {
  const total = Number(String(totalAmountInput).replace(',', '.'));
  if (!Number.isFinite(total) || total <= 0 || !monthsCount || monthsCount < 1) return null;
  const start = parseScheduleAnchorDate(startDateStr);
  if (!start) return null;
  const n = Math.min(Math.floor(monthsCount), 120);
  const per = Math.floor((total * 100) / n) / 100;
  const rows = [];
  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    const d = new Date(start);
    d.setMonth(d.getMonth() + i);
    const isLast = i === n - 1;
    const amt = isLast ? Math.round((total - sum) * 100) / 100 : per;
    sum += amt;
    rows.push({
      amount: String(amt),
      month: String(d.getMonth() + 1),
      year: String(d.getFullYear()),
      status: 'UNPAID',
      paid_at: '',
      note: '',
    });
  }
  return applyPaidStatusThroughCurrentMonth(rows);
}

/**
 * Месяцы до текущего календарного месяца включительно — «Оплачено», дата оплаты — сегодня (локальная дата).
 * Будущие месяцы в графике остаются «К оплате» без даты.
 */
function applyPaidStatusThroughCurrentMonth(rows) {
  if (!rows?.length) return rows;
  const todayYmd = getTodayLocalDateString();
  const now = new Date();
  const cy = now.getFullYear();
  const cm = now.getMonth() + 1;
  return rows.map((row) => {
    const y = parseInt(String(row.year), 10);
    const m = parseInt(String(row.month), 10);
    if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) {
      return row;
    }
    const isPaid = y < cy || (y === cy && m <= cm);
    if (isPaid) {
      return { ...row, status: 'PAID', paid_at: todayYmd };
    }
    return { ...row, status: 'UNPAID', paid_at: '' };
  });
}

const MODE = {
  SEARCH: 'search',
  CREATE: 'create',
  LEGACY: 'legacy',
  /** Оформление заказа существующему клиенту с ручными условиями */
  TERMS: 'terms',
};

/**
 * Начальные условия заказа из авторасчёта на странице бронирования:
 * срок и стоимость — как посчитала система, первый месяц и день оплаты — из даты начала аренды.
 */
const initOrderTerms = (summary, isCamera) => {
  if (!summary) return null;
  const start = parseScheduleAnchorDate(summary.startDate) || new Date();
  const firstMonth = start.getMonth() + 1;
  const firstYear = start.getFullYear();
  const term = isCamera ? summary.days : summary.months;
  const previewTotal = Number(summary.previewTotalPrice);
  const total = Number.isFinite(previewTotal) && previewTotal > 0 ? Math.round(previewTotal) : 0;

  const rows = isCamera
    ? [{ month: firstMonth, year: firstYear, amount: String(total) }]
    : buildScheduleRows({ months: term, total, firstMonth, firstYear });

  return {
    term: String(term ?? ''),
    totalInput: String(total),
    totalTouched: false,
    firstMonth,
    firstYear,
    paymentDay: start.getDate(),
    rows,
  };
};

/** Перестраивает график равными долями под текущий срок, первый месяц и общую стоимость. */
const resplitOrderTerms = (terms, isCamera) => {
  const count = Math.trunc(Number(terms.term));
  const total = parseAmountInput(terms.totalInput);
  const safeTotal = Number.isFinite(total) ? total : 0;
  if (!Number.isFinite(count) || count < 1) return terms;

  if (isCamera) {
    return {
      ...terms,
      rows: [{ month: terms.firstMonth, year: terms.firstYear, amount: String(safeTotal) }],
    };
  }

  return {
    ...terms,
    rows: buildScheduleRows({
      months: count,
      total: safeTotal,
      firstMonth: terms.firstMonth,
      firstYear: terms.firstYear,
    }),
  };
};

const emptyClientForm = () => ({
  name: '',
  email: '',
  phone: '',
  iin: '',
  address: '',
  bday: '',
});

/** Полный график: оплаченные и будущие строки (как на бэкенде — без генератора) */
const defaultOrderPaymentRow = () => ({
  amount: '',
  month: '',
  year: '',
  status: 'UNPAID',
  paid_at: '',
  note: '',
});

/**
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {object|null} props.selectedUser
 * @param {(user: object) => void} props.onUserSelect
 * @param {() => object|null} [props.legacyImportBuildOrderPayload] — данные брони со страницы (склад, срок, позиции)
 * @param {() => object|null} [props.legacyImportBookingSummary] — склад, бокс, адрес, месяцы, дата начала для подсказки в модалке
 * @param {'INDIVIDUAL'|'CLOUD'|'CAMERA'} [props.legacyImportStorageType] — тип хранения для офлайн-импорта
 * @param {(order: object) => void} [props.onLegacyImportSuccess]
 * @param {(term: number) => Promise<number|null>} [props.onRequestAutoPrice] — авторасчёт стоимости для нового срока
 * @param {(order: object) => void} [props.onManualTermsSuccess] — заказ с ручными условиями создан
 */
const ClientSelector = ({
  isOpen,
  onClose,
  selectedUser,
  onUserSelect,
  legacyImportBuildOrderPayload,
  legacyImportBookingSummary,
  legacyImportStorageType = 'INDIVIDUAL',
  onLegacyImportSuccess,
  onRequestAutoPrice,
  onManualTermsSuccess,
}) => {
  const { user: bookingUser } = useAuth();
  const { isDark: bookingDark } = useTheme();
  const [mode, setMode] = useState(MODE.SEARCH);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [formData, setFormData] = useState(emptyClientForm());
  const [formErrors, setFormErrors] = useState({});

  /** Ручные условия заказа: срок, общая стоимость, график, первый месяц и день оплаты */
  const [orderTerms, setOrderTerms] = useState(null);
  const [isAutoPriceLoading, setIsAutoPriceLoading] = useState(false);
  const [isSubmittingTerms, setIsSubmittingTerms] = useState(false);
  /** Клиент, выбранный на вкладке «Существующий» для оформления заказа */
  const [termsClient, setTermsClient] = useState(null);

  const [legacyPaymentType, setLegacyPaymentType] = useState('MONTHLY');
  const [legacyOrderPayments, setLegacyOrderPayments] = useState([defaultOrderPaymentRow()]);
  const [legacyGeneratorTotal, setLegacyGeneratorTotal] = useState('');
  /** Дата начала брони для генерации графика (можно отличаться от даты на странице) */
  const [legacyBookingStartDate, setLegacyBookingStartDate] = useState('');

  const handleSearch = useCallback(async (query) => {
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await usersApi.searchUsers(query);
      setSearchResults(results);
    } catch (error) {
      console.error('Ошибка при поиске пользователей:', error);
      showErrorToast('Не удалось выполнить поиск пользователей');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        handleSearch(searchQuery);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, handleSearch]);

  const initLegacyPaymentState = useCallback((summary) => {
    const isCamera = legacyImportStorageType === 'CAMERA' || summary?.storageType === 'CAMERA';
    const rawStart = summary?.startDate;
    const startYmd = rawStart
      ? (() => {
          const s = String(rawStart).trim();
          return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
        })()
      : '';
    setLegacyBookingStartDate(startYmd);

    if (isCamera) {
      setLegacyPaymentType('FULL');
      const d = startYmd ? parseScheduleAnchorDate(startYmd) : null;
      const previewAmount =
        summary?.previewTotalPrice != null && Number.isFinite(Number(summary.previewTotalPrice))
          ? String(summary.previewTotalPrice)
          : '';
      setLegacyOrderPayments([
        {
          amount: previewAmount,
          month: d ? String(d.getMonth() + 1) : '',
          year: d ? String(d.getFullYear()) : '',
          status: 'PAID',
          paid_at: startYmd || getTodayLocalDateString(),
          note: '',
        },
      ]);
      setLegacyGeneratorTotal('');
      return;
    }

    setLegacyPaymentType('MONTHLY');
    setLegacyOrderPayments([defaultOrderPaymentRow()]);
    setLegacyGeneratorTotal('');
  }, [legacyImportStorageType]);

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSearchResults([]);
      setMode(MODE.SEARCH);
      setFormData(emptyClientForm());
      setFormErrors({});
      setTermsClient(null);
      initLegacyPaymentState(legacyImportBookingSummary?.());
      const summary = legacyImportBookingSummary?.();
      const camera =
        legacyImportStorageType === 'CAMERA' || summary?.storageType === 'CAMERA';
      setOrderTerms(initOrderTerms(summary, camera));
    }
  }, [isOpen, initLegacyPaymentState, legacyImportBookingSummary, legacyImportStorageType]);

  const bookingSummary = legacyImportBookingSummary?.() ?? null;
  const isCameraLegacy =
    legacyImportStorageType === 'CAMERA' || bookingSummary?.storageType === 'CAMERA';
  const isCloudLegacy =
    legacyImportStorageType === 'CLOUD' || bookingSummary?.storageType === 'CLOUD';
  const isMonthlyLegacy = !isCameraLegacy && legacyPaymentType === 'MONTHLY';
  const legacyImportReady = Boolean(legacyImportBuildOrderPayload?.());
  /** Бокс на странице выбран — можно оформить заказ вместе с клиентом */
  const canCreateOrderWithTerms = Boolean(bookingSummary && legacyImportReady && orderTerms);

  /** Краткая сводка выбранной брони для блока условий */
  const termsBookingInfo = bookingSummary
    ? {
        warehouseName: bookingSummary.warehouseName,
        warehouseAddress: bookingSummary.warehouseAddress,
        storageLabel: bookingSummary.storageLabel,
        volume: bookingSummary.volume,
        startDateLabel: formatCalendarDate(bookingSummary.startDate),
      }
    : null;

  /**
   * Срок изменён без ручной правки стоимости — тянем актуальную автоцену со страницы
   * (авторасчёт бокса не меняется, просто пересчитывается на новый срок).
   */
  useEffect(() => {
    if (!isOpen || !canCreateOrderWithTerms || !onRequestAutoPrice) return;
    if (orderTerms?.totalTouched) return;
    const term = Math.trunc(Number(orderTerms?.term));
    if (!Number.isFinite(term) || term < 1) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsAutoPriceLoading(true);
      try {
        const price = await onRequestAutoPrice(term);
        if (cancelled || price == null || !Number.isFinite(Number(price))) return;
        setOrderTerms((prev) => {
          if (!prev || prev.totalTouched) return prev;
          return resplitOrderTerms(
            { ...prev, totalInput: String(Math.round(Number(price))) },
            isCameraLegacy
          );
        });
      } catch (error) {
        console.error('Не удалось пересчитать стоимость для нового срока:', error);
      } finally {
        if (!cancelled) setIsAutoPriceLoading(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    isOpen,
    canCreateOrderWithTerms,
    onRequestAutoPrice,
    orderTerms?.term,
    orderTerms?.totalTouched,
    isCameraLegacy,
  ]);

  /** Точечные изменения полей блока условий с пересчётом графика по правилам ТЗ. */
  const handleTermsChange = (patch) => {
    setOrderTerms((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };

      if (patch.firstMonth !== undefined || patch.firstYear !== undefined) {
        return {
          ...next,
          rows: rebaseSchedulePeriods(next.rows, next.firstMonth, next.firstYear),
        };
      }

      // Смена срока или общей стоимости — график пересчитывается равными долями
      if (patch.term !== undefined || patch.totalInput !== undefined) {
        return resplitOrderTerms(next, isCameraLegacy);
      }

      return next;
    });
  };

  /** Ручная сумма конкретного месяца: общая стоимость становится суммой графика. */
  const handleTermsRowAmountChange = (index, amount) => {
    setOrderTerms((prev) => {
      if (!prev) return prev;
      const rows = prev.rows.map((row, i) => (i === index ? { ...row, amount } : row));
      return { ...prev, rows, totalInput: String(sumRows(rows)), totalTouched: true };
    });
  };

  /** Тело запроса для POST /orders/manual-terms */
  const buildManualTermsPayload = (client) => {
    const base = legacyImportBuildOrderPayload?.();
    if (!base || !orderTerms) return null;

    const term = Math.trunc(Number(orderTerms.term));
    const rows = toApiScheduleRows(orderTerms.rows);
    const payload = {
      ...client,
      start_date: base.start_date,
      order_items: base.order_items,
      order_payments: rows,
      total_price: sumRows(orderTerms.rows),
    };

    if (isCameraLegacy) {
      payload.warehouse_id = base.warehouse_id;
      payload.storage_days = term;
    } else {
      payload.storage_id = base.storage_id;
      payload.months = term;
      payload.payment_day = orderTerms.paymentDay;
      if (base.tariff_type) payload.tariff_type = base.tariff_type;
    }

    return payload;
  };

  /** Создание заказа с ручными условиями (новый клиент или существующий). */
  const submitManualTermsOrder = async (client) => {
    const termsError = validateOrderTerms({
      rows: orderTerms?.rows ?? [],
      term: orderTerms?.term,
      isCamera: isCameraLegacy,
    });
    if (termsError) {
      showErrorToast(termsError);
      return null;
    }

    const payload = buildManualTermsPayload(client);
    if (!payload) {
      showErrorToast('Выберите склад, бокс и срок на странице бронирования.');
      return null;
    }

    setIsSubmittingTerms(true);
    try {
      const res = await warehouseApi.createManualTermsOrder(payload);
      return res?.order ?? null;
    } catch (error) {
      console.error('Ошибка при оформлении заказа с ручными условиями:', error);
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.details?.[0]?.message ||
        'Не удалось оформить заказ';
      showErrorToast(typeof msg === 'string' ? msg : 'Не удалось оформить заказ');
      return null;
    } finally {
      setIsSubmittingTerms(false);
    }
  };

  const handleCreateOrderForExistingClient = async () => {
    if (!termsClient) return;
    const order = await submitManualTermsOrder({ user_id: termsClient.id });
    if (!order) return;
    onUserSelect(order.user || termsClient);
    showSuccessToast(`Заказ №${order.id} оформлен для клиента.`);
    onManualTermsSuccess?.(order);
    onClose();
  };

  /** Якорь для генерации графика: дата из модалки или из сводки брони на странице */
  const getLegacyScheduleAnchorYmd = () => {
    const fromModal = legacyBookingStartDate?.trim();
    if (fromModal) return fromModal;
    const fromSummary = bookingSummary?.startDate;
    if (!fromSummary) return '';
    const s = String(fromSummary).trim();
    return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
  };

  const handleLegacyPaymentTypeChange = (value) => {
    if (isCameraLegacy) return;
    setLegacyPaymentType(value);
    const summary = legacyImportBookingSummary?.();
    if (value === 'FULL') {
      const anchorStr = legacyBookingStartDate?.trim() || summary?.startDate;
      const d = anchorStr ? parseScheduleAnchorDate(anchorStr) : null;
      if (d) {
        setLegacyOrderPayments([
          {
            amount: '',
            month: String(d.getMonth() + 1),
            year: String(d.getFullYear()),
            status: 'UNPAID',
            paid_at: '',
            note: '',
          },
        ]);
      } else {
        setLegacyOrderPayments([defaultOrderPaymentRow()]);
      }
      setLegacyGeneratorTotal('');
    }
  };

  const handleGenerateMonthlyPayments = () => {
    if (!bookingSummary) {
      showErrorToast('Сначала выберите склад, бокс и срок на странице бронирования.');
      return;
    }
    const anchor = getLegacyScheduleAnchorYmd();
    if (!anchor) {
      showErrorToast('Укажите дату начала брони для графика платежей.');
      return;
    }
    const rows = generateMonthlyPaymentRows(legacyGeneratorTotal, bookingSummary.months, anchor);
    if (!rows) {
      showErrorToast('Введите положительную общую сумму за весь срок аренды.');
      return;
    }
    setLegacyOrderPayments(rows);
    showSuccessToast(`Создано ${rows.length} строк графика`);
  };

  const validateForm = () => {
    const errors = {};
    const isLegacy = mode === MODE.LEGACY;

    if (!formData.name.trim()) {
      errors.name = 'Имя обязательно';
    }

    if (formData.email.trim()) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        errors.email = 'Некорректный email';
      }
    }

    const phoneError = validateKzPhone(formData.phone, { required: true });
    if (phoneError) {
      errors.phone = phoneError;
    }

    // MODE.CREATE: ИИН/адрес/дата рождения обязательны (нужны для договоров)
    // MODE.LEGACY (оффлайн-импорт): допускаем старых клиентов без этих данных
    if (!isLegacy) {
      if (!formData.iin.trim()) {
        errors.iin = 'ИИН обязателен';
      } else if (formData.iin.length !== 12) {
        errors.iin = 'ИИН должен содержать 12 цифр';
      }

      if (!formData.address.trim()) {
        errors.address = 'Адрес обязателен';
      }

      if (!formData.bday.trim()) {
        errors.bday = 'Дата рождения обязательна';
      } else {
        const selectedDate = new Date(formData.bday);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate > today) {
          errors.bday = 'Дата рождения не может быть в будущем';
        }
      }
    } else {
      // В LEGACY проверяем только если значение введено
      if (formData.iin.trim() && formData.iin.length !== 12) {
        errors.iin = 'ИИН должен содержать 12 цифр';
      }

      if (formData.bday.trim()) {
        const selectedDate = new Date(formData.bday);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate > today) {
          errors.bday = 'Дата рождения не может быть в будущем';
        }
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateUser = async () => {
    if (!validateForm()) {
      return;
    }

    const clientPayload = {
      name: formData.name.trim(),
      email: formData.email.trim() || undefined,
      phone: normalizePhoneForSubmit(formData.phone),
      iin: formData.iin.trim(),
      address: formData.address.trim(),
      bday: formData.bday.trim(),
    };

    // Бокс уже выбран на странице: создаём клиента и сразу оформляем на него заказ
    // с условиями из блока «Условия заказа / оплаты» (без ЭДО, оплата — по графику в ЛК).
    if (canCreateOrderWithTerms) {
      const order = await submitManualTermsOrder({ client: clientPayload });
      if (!order) return;
      onUserSelect(order.user);
      showSuccessToast(`Клиент создан, заказ №${order.id} оформлен на выбранный бокс.`);
      onManualTermsSuccess?.(order);
      onClose();
      return;
    }

    setIsCreating(true);
    try {
      const payload = clientPayload;
      const newUser = await usersApi.createUserByManager(payload);

      showSuccessToast('Пользователь успешно создан. Клиент сможет войти через Google OAuth.');
      onUserSelect(newUser);
      onClose();
    } catch (error) {
      console.error('Ошибка при создании пользователя:', error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.details?.[0]?.message ||
        'Не удалось создать пользователя';
      showErrorToast(errorMessage);
    } finally {
      setIsCreating(false);
    }
  };

  const parseOrderPayments = () => {
    const rows = [];
    const seen = new Set();
    for (const row of legacyOrderPayments) {
      const amount = Number(String(row.amount).replace(',', '.'));
      const month = parseInt(row.month, 10);
      const year = parseInt(row.year, 10);
      const status = row.status === 'PAID' ? 'PAID' : 'UNPAID';

      if (!row.amount || !month || !year) {
        return { error: 'Заполните сумму, месяц и год в каждой строке графика' };
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        return { error: 'Некорректная сумма в графике платежей' };
      }

      const periodKey = `${year}-${month}`;
      if (seen.has(periodKey)) {
        return { error: `Период ${periodKey} указан дважды` };
      }
      seen.add(periodKey);

      const base = {
        amount,
        month,
        year,
        status,
        import_note: row.note?.trim() || null,
      };

      if (status === 'PAID') {
        if (!row.paid_at) {
          return { error: `Для оплаченного периода ${periodKey} укажите дату оплаты` };
        }
        rows.push({
          ...base,
          paid_at: new Date(row.paid_at).toISOString(),
          payment_source: 'OFFLINE_IMPORT',
        });
      } else {
        rows.push({
          ...base,
          paid_at: null,
          payment_source: 'ONLINE',
        });
      }
    }
    if (rows.length === 0) {
      return { error: 'Добавьте хотя бы одну строку графика платежей' };
    }
    return { rows };
  };

  const handleLegacyImport = async () => {
    if (!validateForm()) {
      return;
    }
    if (!legacyImportBuildOrderPayload) {
      showErrorToast('Сначала выберите склад, срок и параметры бронирования на странице.');
      return;
    }
    const base = legacyImportBuildOrderPayload();
    if (!base) {
      showErrorToast('Заполните бронирование (склад, сроки) на странице, затем повторите импорт.');
      return;
    }

    const parsed = parseOrderPayments();
    if (parsed.error) {
      showErrorToast(parsed.error);
      return;
    }

    const anchorYmd = getLegacyScheduleAnchorYmd();
    if (!anchorYmd) {
      showErrorToast('Укажите дату начала брони для импорта (поле в блоке офлайн-импорта или дату на странице бронирования).');
      return;
    }
    const startDateIso = localYmdToOrderStartIso(anchorYmd);
    if (!startDateIso) {
      showErrorToast('Некорректная дата начала брони.');
      return;
    }

    const totalFromPayments = parsed.rows.reduce((sum, p) => sum + Number(p.amount), 0);
    if (!Number.isFinite(totalFromPayments) || totalFromPayments <= 0) {
      showErrorToast('Сумма по графику платежей должна быть больше нуля.');
      return;
    }

    setIsImporting(true);
    try {
      const payload = {
        ...base,
        start_date: startDateIso,
        // Итог по заказу = сумма строк графика (после ручных правок), не превью цены со страницы
        total_price: Math.round(totalFromPayments * 100) / 100,
        pricing_breakdown: null,
        pricing_rule_id: null,
        client: {
          name: formData.name.trim(),
          email: formData.email.trim() || undefined,
          phone: normalizePhoneForSubmit(formData.phone),
          iin: formData.iin.trim() || undefined,
          address: formData.address.trim() || undefined,
          bday: formData.bday.trim() || undefined,
        },
        payment_type: isCameraLegacy ? 'FULL' : legacyPaymentType,
        order_payments: parsed.rows,
      };

      const res = await warehouseApi.importOfflineOrder(payload);
      const order = res?.order;
      if (order?.user) {
        onUserSelect(order.user);
      }
      showSuccessToast(`Офлайн-заказ импортирован (№${order?.id ?? ''}).`);
      onLegacyImportSuccess?.(order);
      onClose();
    } catch (error) {
      console.error('Ошибка импорта офлайн-заказа:', error);
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.details?.[0]?.message ||
        'Не удалось создать импорт';
      showErrorToast(typeof msg === 'string' ? msg : 'Не удалось создать импорт');
    } finally {
      setIsImporting(false);
    }
  };

  const handleSelectUser = (user) => {
    onUserSelect(user);
    onClose();
  };

  const title =
    mode === MODE.SEARCH
      ? 'Выбор клиента'
      : mode === MODE.CREATE
        ? 'Создание нового клиента'
        : mode === MODE.TERMS
          ? 'Оформление заказа'
          : 'Офлайн-клиент (импорт)';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        data-cabinet={bookingUser?.role === 'MANAGER' ? 'manager' : undefined}
        data-theme={bookingUser?.role === 'MANAGER' && bookingDark ? 'staff-dark' : undefined}
        className={`${bookingUser?.role === 'MANAGER' ? 'manager-workspace manager-booking' : ''} w-[96vw] rounded-3xl border-none p-0 bg-white shadow-xl overflow-hidden flex flex-col ${
          mode === MODE.LEGACY
            ? 'max-w-[min(1280px,96vw)] xl:max-w-[1400px] max-h-[min(940px,96vh)]'
            : mode === MODE.TERMS
              ? 'max-w-[min(900px,96vw)] max-h-[min(900px,92vh)]'
              : 'max-w-[420px] sm:max-w-3xl max-h-[90vh]'
        }`}
      >
        <DialogHeader className="px-6 pt-6 pb-4 flex-shrink-0">
          <DialogTitle className="text-xl font-bold text-[#202422]">{title}</DialogTitle>
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              type="button"
              onClick={() => setMode(MODE.SEARCH)}
              className={`px-4 py-2 rounded-2xl text-sm font-medium transition-colors ${
                mode === MODE.SEARCH
                  ? 'bg-[#31876D] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Search className="inline h-4 w-4 mr-1 align-text-bottom" />
              Существующий
            </button>
            <button
              type="button"
              onClick={() => setMode(MODE.CREATE)}
              className={`px-4 py-2 rounded-2xl text-sm font-medium transition-colors ${
                mode === MODE.CREATE
                  ? 'bg-[#31876D] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <UserPlus className="inline h-4 w-4 mr-1 align-text-bottom" />
              Новый
            </button>
            {legacyImportReady && (
              <button
                type="button"
                onClick={() => {
                  setMode(MODE.LEGACY);
                  initLegacyPaymentState(legacyImportBookingSummary?.());
                }}
                className={`px-4 py-2 rounded-2xl text-sm font-medium transition-colors ${
                  mode === MODE.LEGACY
                    ? 'bg-[#31876D] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <History className="inline h-4 w-4 mr-1 align-text-bottom" />
                Офлайн-импорт
              </button>
            )}
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          {mode === MODE.SEARCH && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#6B6B6B] h-5 w-5" />
                <Input
                  type="text"
                  placeholder="Имя, телефон, email, ИИН или № клиента..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 rounded-2xl border-gray-200 text-[#202422] placeholder:text-gray-400 focus:ring-2 focus:ring-[#31876D]/30 focus:border-[#31876D]/50"
                />
              </div>

              {isSearching && (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-t-transparent border-[#31876D] rounded-full animate-spin" />
                </div>
              )}

              {!isSearching && searchQuery && searchResults.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-[#31876D]/10 rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-[#31876D]" />
                  </div>
                  <p className="text-base font-medium text-[#202422] mb-1">Пользователи не найдены</p>
                  <p className="text-sm text-gray-500">Попробуйте другой запрос или создайте нового пользователя</p>
                  <p className="mt-2 text-xs text-gray-400">
                    Телефон можно вводить в любом формате, ИИН и № клиента — целиком
                  </p>
                </div>
              )}

              {!isSearching && searchResults.length >= usersApi.SEARCH_RESULT_LIMIT && (
                <p className="text-xs text-gray-500">
                  Показаны первые {usersApi.SEARCH_RESULT_LIMIT} совпадений — уточните запрос,
                  если нужного клиента нет в списке
                </p>
              )}

              {!isSearching && searchResults.length > 0 && (
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {searchResults.map((user) => (
                    <div
                      key={user.id}
                      className={`rounded-2xl border transition-all ${
                        selectedUser?.id === user.id
                          ? 'border-[#31876D] bg-[#31876D]/10 shadow-sm'
                          : 'border-gray-200 hover:border-[#31876D]/40 hover:bg-gray-50'
                      }`}
                    >
                    <button
                      type="button"
                      onClick={() => handleSelectUser(user)}
                      className="w-full text-left p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                selectedUser?.id === user.id ? 'bg-[#31876D]' : 'bg-gray-100'
                              }`}
                            >
                              <User
                                className={`h-5 w-5 ${
                                  selectedUser?.id === user.id ? 'text-white' : 'text-gray-400'
                                }`}
                              />
                            </div>
                            <span className="font-semibold text-[#202422] text-base">
                              {user.name || user.company_name || 'Без имени'}
                            </span>
                            {user.public_id && (
                              <span className="text-xs text-gray-500 whitespace-nowrap">
                                № {user.public_id}
                              </span>
                            )}
                          </div>
                          <div className="space-y-1.5 text-sm text-gray-600 ml-12">
                            {user.email && (
                              <div className="flex items-center gap-2">
                                <Mail className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                                <span className="truncate">{user.email}</span>
                              </div>
                            )}
                            {user.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                                <span>{user.phone}</span>
                              </div>
                            )}
                            {user.address && (
                              <div className="flex items-center gap-2">
                                <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                                <span className="truncate">{user.address}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        {selectedUser?.id === user.id && (
                          <div className="flex-shrink-0">
                            <div className="w-6 h-6 rounded-full bg-[#31876D] flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          </div>
                        )}
                      </div>
                    </button>
                    {canCreateOrderWithTerms && (
                      <div className="px-4 pb-4">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full h-10 rounded-2xl border-[#31876D] text-[#31876D] hover:bg-[#31876D] hover:text-white"
                          onClick={() => {
                            setTermsClient(user);
                            setMode(MODE.TERMS);
                          }}
                        >
                          Оформить заказ на выбранный бокс
                        </Button>
                      </div>
                    )}
                    </div>
                  ))}
                </div>
              )}

              {!searchQuery && (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm">
                    Начните вводить имя, телефон, email, ИИН или номер клиента
                  </p>
                </div>
              )}
            </div>
          )}

          {mode === MODE.TERMS && orderTerms && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMode(MODE.SEARCH);
                    setTermsClient(null);
                  }}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <ArrowLeft className="h-5 w-5 text-gray-600" />
                </button>
                <div>
                  <p className="text-sm text-gray-500">Клиент</p>
                  <p className="font-semibold text-[#202422]">
                    {termsClient?.name || 'Без имени'}
                    {termsClient?.phone ? ` · ${termsClient.phone}` : ''}
                  </p>
                </div>
              </div>

              <OrderTermsBlock
                value={orderTerms}
                onChange={handleTermsChange}
                onRowAmountChange={handleTermsRowAmountChange}
                isCamera={isCameraLegacy}
                isPriceLoading={isAutoPriceLoading}
                booking={termsBookingInfo}
              />
            </div>
          )}

          {(mode === MODE.CREATE || mode === MODE.LEGACY) && (
            <div className="space-y-5">
              {mode === MODE.CREATE && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMode(MODE.SEARCH)}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <ArrowLeft className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium text-gray-700 mb-2 block">
                    Имя *
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`h-12 rounded-2xl border transition-colors ${
                      formErrors.name
                        ? 'border-red-300 bg-red-50 focus:ring-red-300'
                        : 'border-gray-200 focus:ring-[#31876D]/30 focus:border-[#31876D]/50'
                    }`}
                    placeholder="Введите имя"
                  />
                  {formErrors.name && (
                    <p className="mt-1.5 text-sm text-red-600">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700 mb-2 block">
                    Email (необязательно)
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`h-12 rounded-2xl border transition-colors ${
                      formErrors.email
                        ? 'border-red-300 bg-red-50 focus:ring-red-300'
                        : 'border-gray-200 focus:ring-[#31876D]/30 focus:border-[#31876D]/50'
                    }`}
                    placeholder="example@mail.com"
                  />
                  {formErrors.email && (
                    <p className="mt-1.5 text-sm text-red-600">{formErrors.email}</p>
                  )}
                </div>

                <PhoneInput
                  id="phone"
                  label="Телефон"
                  required
                  labelClassName="text-sm font-medium text-gray-700 mb-2 block"
                  value={formData.phone}
                  onChange={(value) => setFormData({ ...formData, phone: value })}
                  error={formErrors.phone}
                  inputClassName={`h-12 rounded-2xl border transition-colors ${
                    formErrors.phone
                      ? 'border-red-300 bg-red-50 focus:ring-red-300'
                      : 'border-gray-200 focus:ring-[#31876D]/30 focus:border-[#31876D]/50'
                  }`}
                />

                <div>
                  <Label htmlFor="iin" className="text-sm font-medium text-gray-700 mb-2 block">
                    ИИН (12 цифр) {mode === MODE.LEGACY ? '' : '*'}
                  </Label>
                  <Input
                    id="iin"
                    type="text"
                    maxLength={12}
                    value={formData.iin}
                    onChange={(e) => setFormData({ ...formData, iin: e.target.value.replace(/\D/g, '') })}
                    className={`h-12 rounded-2xl border transition-colors ${
                      formErrors.iin
                        ? 'border-red-300 bg-red-50 focus:ring-red-300'
                        : 'border-gray-200 focus:ring-[#31876D]/30 focus:border-[#31876D]/50'
                    }`}
                    placeholder="123456789012"
                  />
                  {formErrors.iin && (
                    <p className="mt-1.5 text-sm text-red-600">{formErrors.iin}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="address" className="text-sm font-medium text-gray-700 mb-2 block">
                    Адрес {mode === MODE.LEGACY ? '' : '*'}
                  </Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className={`h-12 rounded-2xl border transition-colors ${
                      formErrors.address
                        ? 'border-red-300 bg-red-50 focus:ring-red-300'
                        : 'border-gray-200 focus:ring-[#31876D]/30 focus:border-[#31876D]/50'
                    }`}
                    placeholder="г. Алматы, ул. Абая, д. 25"
                  />
                  {formErrors.address && (
                    <p className="mt-1.5 text-sm text-red-600">{formErrors.address}</p>
                  )}
                </div>

                <DateField
                  label={`Дата рождения${mode === MODE.LEGACY ? '' : ' *'}`}
                  value={formData.bday || ''}
                  onChange={(value) => setFormData({ ...formData, bday: value || '' })}
                  error={formErrors.bday}
                  captionLayout="dropdown"
                  allowFutureDates={false}
                  variant="account"
                  required={mode !== MODE.LEGACY}
                />
              </div>

              {mode === MODE.CREATE && canCreateOrderWithTerms && (
                <OrderTermsBlock
                  value={orderTerms}
                  onChange={handleTermsChange}
                  onRowAmountChange={handleTermsRowAmountChange}
                  isCamera={isCameraLegacy}
                  isPriceLoading={isAutoPriceLoading}
                  booking={termsBookingInfo}
                />
              )}

              {mode === MODE.CREATE && (
                <div className="bg-[#31876D]/10 border border-[#31876D]/20 rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <svg className="w-5 h-5 text-[#31876D]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#202422] mb-1">Вход через Google OAuth</p>
                      <p className="text-xs text-gray-600">
                        Клиент сможет войти в систему через Google аккаунт. Пароль не требуется.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {mode === MODE.LEGACY && (
                <div className="space-y-4 border-t border-gray-100 pt-4">
                  <p className="text-sm text-gray-600">
                    {isCameraLegacy
                      ? 'Сначала на странице бронирования выберите склад камеры, объём, дату начала и срок в днях. Укажите один платёж за весь период. Если клиент уже есть в базе по телефону, email или ИИН, все поля анкеты должны совпадать с карточкой — иначе выберите клиента в поиске сверху.'
                      : isCloudLegacy
                        ? 'Сначала на странице бронирования выберите тариф или «Свои габариты», срок и дату. Задайте график платежей: при помесячной оплате можно сгенерировать строки по сумме и дате начала брони (поле ниже) или добавить вручную; при полной оплате — один платёж за весь период. Если клиент уже есть в базе по телефону, email или ИИН, все поля анкеты должны совпадать с карточкой — иначе выберите клиента в поиске сверху.'
                        : 'Сначала на странице бронирования выберите склад, бокс и срок. Задайте график платежей: при помесячной оплате можно сгенерировать строки по сумме и дате начала брони (поле ниже) или добавить вручную; при полной оплате — один платёж за весь период. Если клиент уже есть в базе по телефону, email или ИИН, все поля анкеты должны совпадать с карточкой — иначе выберите клиента в поиске сверху.'}
                  </p>

                  {bookingSummary ? (
                    <div className="rounded-2xl border border-[#31876D]/25 bg-[#31876D]/5 p-4 text-sm space-y-2">
                      <p className="font-semibold text-[#202422]">Выбранное бронирование</p>
                      <div className="grid gap-2 sm:grid-cols-2 text-[#273655]">
                        <div>
                          <span className="text-gray-500">Склад: </span>
                          {bookingSummary.warehouseName}
                        </div>
                        {isCameraLegacy ? (
                          <>
                            <div>
                              <span className="text-gray-500">Объём: </span>
                              {bookingSummary.volume} м³
                            </div>
                            <div>
                              <span className="text-gray-500">Срок: </span>
                              {bookingSummary.days} сут.
                            </div>
                          </>
                        ) : isCloudLegacy ? (
                          <>
                            <div>
                              <span className="text-gray-500">Тариф: </span>
                              {bookingSummary.storageLabel}
                            </div>
                            <div>
                              <span className="text-gray-500">Объём: </span>
                              {bookingSummary.volume} м³
                            </div>
                            <div>
                              <span className="text-gray-500">Срок: </span>
                              {bookingSummary.months} мес.
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <span className="text-gray-500">Срок: </span>
                              {bookingSummary.months} мес.
                            </div>
                            <div className="sm:col-span-2">
                              <span className="text-gray-500">Бокс: </span>
                              {bookingSummary.storageLabel}
                            </div>
                          </>
                        )}
                        {bookingSummary.warehouseAddress ? (
                          <div className="sm:col-span-2 flex gap-2 items-start">
                            <MapPin className="h-4 w-4 shrink-0 text-gray-400 mt-0.5" />
                            <span>{bookingSummary.warehouseAddress}</span>
                          </div>
                        ) : null}
                        <div className="sm:col-span-2">
                          <span className="text-gray-500">Дата начала аренды: </span>
                          {formatCalendarDate(bookingSummary.startDate)}
                        </div>
                        {isCameraLegacy && bookingSummary.endDate ? (
                          <div className="sm:col-span-2">
                            <span className="text-gray-500">Дата окончания: </span>
                            {formatCalendarDate(bookingSummary.endDate)}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                      {isCameraLegacy
                        ? 'Выберите на странице склад, объём, дату и срок хранения — без этого импорт недоступен.'
                        : isCloudLegacy
                          ? 'Выберите на странице тариф, объём и срок аренды — без этого импорт недоступен.'
                          : 'Выберите на странице склад, бокс и срок аренды — без этого импорт недоступен.'}
                    </div>
                  )}

                  {bookingSummary && (
                    <div className="rounded-2xl border border-gray-200 bg-white p-4 space-y-2">
                      <DateField
                        label="Дата начала брони (для графика платежей)"
                        value={legacyBookingStartDate || ''}
                        onChange={(value) => setLegacyBookingStartDate(value || '')}
                        allowFutureDates
                        variant="account"
                        className="max-w-xs"
                      />
                      <p className="text-xs text-gray-500">
                        По умолчанию подставляется дата из бронирования выше; при необходимости измените — генерация
                        помесячных платежей и режим «Полностью» используют эту дату как первый месяц графика.
                      </p>
                    </div>
                  )}

                  {!isCameraLegacy && (
                    <div className="max-w-md">
                      <Label className="text-sm font-medium text-gray-700 mb-2 block">Тип оплаты</Label>
                      <FormSelect
                        value={legacyPaymentType}
                        onChange={handleLegacyPaymentTypeChange}
                        options={[
                          { value: 'MONTHLY', label: 'Помесячно' },
                          { value: 'FULL', label: 'Полностью' },
                        ]}
                        triggerClassName="h-12 w-full rounded-2xl border border-gray-200 bg-white px-4 text-[#202422] text-base shadow-sm focus:ring-2 focus:ring-[#31876D]/30 focus:ring-offset-0 focus:border-[#31876D]/50"
                        contentClassName="rounded-2xl border border-gray-200"
                        itemClassName="rounded-xl"
                      />
                    </div>
                  )}

                  {isMonthlyLegacy && bookingSummary && (
                    <div className="rounded-2xl border border-gray-200 bg-gray-50/80 p-4 space-y-3">
                      <p className="text-sm font-medium text-[#202422]">Быстрое заполнение помесячного графика</p>
                      <p className="text-xs text-gray-600">
                        Укажите общую сумму за все {bookingSummary.months} мес. — строки создадутся помесячно от даты
                        начала брони (поле «Дата начала брони» выше; равные доли, последний месяц с корректировкой
                        округления). Месяцы до текущего включительно будут отмечены как оплаченные, дата оплаты —
                        сегодняшняя; остальные — к оплате.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                        <div className="flex-1">
                          <Label className="text-xs text-gray-600 mb-1 block">Общая сумма за период (₸)</Label>
                          <Input
                            value={legacyGeneratorTotal}
                            onChange={(e) => setLegacyGeneratorTotal(e.target.value)}
                            className="h-11 rounded-2xl"
                            placeholder="Напр. 600000"
                            inputMode="decimal"
                          />
                        </div>
                        <Button
                          type="button"
                          className="rounded-2xl bg-[#31876D] hover:bg-[#276b57] text-white"
                          onClick={handleGenerateMonthlyPayments}
                        >
                          Сгенерировать платежи
                        </Button>
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <Label className="text-sm font-medium text-gray-700">
                        {isMonthlyLegacy ? 'График платежей (по месяцам)' : 'Платёж (полностью за период)'}
                      </Label>
                      {isMonthlyLegacy && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="rounded-2xl"
                          onClick={() => setLegacyOrderPayments([...legacyOrderPayments, defaultOrderPaymentRow()])}
                        >
                          + Строка
                        </Button>
                      )}
                    </div>
                    <div className="space-y-2 max-h-[min(520px,52vh)] overflow-y-auto">
                      {legacyOrderPayments.map((row, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-2 gap-2 md:grid-cols-12 md:gap-2 items-end p-3 rounded-2xl bg-gray-50 border border-gray-100"
                        >
                          <div className="col-span-1 md:col-span-2">
                            <span className="text-xs text-gray-500">Сумма</span>
                            <Input
                              value={row.amount}
                              onChange={(e) => {
                                const next = [...legacyOrderPayments];
                                next[idx] = { ...next[idx], amount: e.target.value };
                                setLegacyOrderPayments(next);
                              }}
                              className="h-10 rounded-xl text-sm"
                              placeholder="0"
                            />
                          </div>
                          <div className="col-span-1 md:col-span-2">
                            <span className="text-xs text-gray-500">Статус</span>
                            <FormSelect
                              value={row.status || 'UNPAID'}
                              onChange={(newStatus) => {
                                const next = [...legacyOrderPayments];
                                let paidAt = '';
                                if (newStatus === 'UNPAID') {
                                  paidAt = '';
                                } else if (newStatus === 'PAID') {
                                  paidAt =
                                    firstDayOfPaymentMonthYmd(next[idx].month, next[idx].year) ||
                                    next[idx].paid_at ||
                                    '';
                                }
                                next[idx] = {
                                  ...next[idx],
                                  status: newStatus,
                                  paid_at: paidAt,
                                };
                                setLegacyOrderPayments(next);
                              }}
                              options={[
                                { value: 'PAID', label: 'Оплачено' },
                                { value: 'UNPAID', label: 'К оплате' },
                              ]}
                              triggerClassName="w-full h-10 rounded-xl border border-gray-200 px-2 text-sm text-[#202422]"
                            />
                          </div>
                          <div className="col-span-2 md:col-span-2">
                            <DateField
                              label={`Дата оплаты ${row.status === 'PAID' ? '*' : '(только если оплачено)'}`}
                              value={row.paid_at || ''}
                              disabled={row.status !== 'PAID'}
                              onChange={(value) => {
                                const next = [...legacyOrderPayments];
                                next[idx] = { ...next[idx], paid_at: value || '' };
                                setLegacyOrderPayments(next);
                              }}
                              allowFutureDates
                              variant="account"
                            />
                          </div>
                          <div className="col-span-1 md:col-span-1">
                            <span className="text-xs text-gray-500">Месяц</span>
                            <Input
                              type="number"
                              min={1}
                              max={12}
                              value={row.month}
                              onChange={(e) => {
                                const next = [...legacyOrderPayments];
                                next[idx] = { ...next[idx], month: e.target.value };
                                setLegacyOrderPayments(next);
                              }}
                              className="h-10 rounded-xl text-sm"
                              placeholder="1-12"
                            />
                          </div>
                          <div className="col-span-1 md:col-span-1">
                            <span className="text-xs text-gray-500">Год</span>
                            <Input
                              type="number"
                              min={2000}
                              max={2100}
                              value={row.year}
                              onChange={(e) => {
                                const next = [...legacyOrderPayments];
                                next[idx] = { ...next[idx], year: e.target.value };
                                setLegacyOrderPayments(next);
                              }}
                              className="h-10 rounded-xl text-sm"
                              placeholder="2025"
                            />
                          </div>
                          <div className="col-span-2 md:col-span-3">
                            <span className="text-xs text-gray-500">Комментарий</span>
                            <Input
                              value={row.note}
                              onChange={(e) => {
                                const next = [...legacyOrderPayments];
                                next[idx] = { ...next[idx], note: e.target.value };
                                setLegacyOrderPayments(next);
                              }}
                              className="h-10 rounded-xl text-sm"
                            />
                          </div>
                          <div className="col-span-2 md:col-span-1 flex justify-end">
                            {isMonthlyLegacy && legacyOrderPayments.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-red-600"
                                onClick={() => {
                                  setLegacyOrderPayments(legacyOrderPayments.filter((_, i) => i !== idx));
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex-shrink-0 border-t border-gray-100 px-6 py-4 bg-white">
          {mode === MODE.SEARCH && (
            <Button
              type="button"
              onClick={() => setMode(MODE.CREATE)}
              className="w-full h-12 rounded-3xl bg-[#31876D] hover:bg-[#276b57] text-white font-semibold transition-colors"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              Создать нового клиента
            </Button>
          )}

          {mode === MODE.CREATE && (
            <div className="space-y-2">
              {canCreateOrderWithTerms && (
                <p className="text-xs text-gray-500 text-center">
                  Клиент будет создан вместе с заказом на выбранный бокс по указанным условиям оплаты.
                </p>
              )}
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setMode(MODE.SEARCH)}
                  className="flex-1 h-12 rounded-3xl border-gray-200 text-[#202422] hover:bg-gray-100"
                >
                  Отмена
                </Button>
                <Button
                  type="button"
                  onClick={handleCreateUser}
                  disabled={isCreating || isSubmittingTerms}
                  className="flex-1 h-12 rounded-3xl bg-[#31876D] hover:bg-[#276b57] text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating || isSubmittingTerms ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                      <span>Создание...</span>
                    </div>
                  ) : (
                    'Создать клиента'
                  )}
                </Button>
              </div>
            </div>
          )}

          {mode === MODE.TERMS && (
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setMode(MODE.SEARCH);
                  setTermsClient(null);
                }}
                className="flex-1 h-12 rounded-3xl border-gray-200 text-[#202422] hover:bg-gray-100"
              >
                Назад
              </Button>
              <Button
                type="button"
                onClick={handleCreateOrderForExistingClient}
                disabled={isSubmittingTerms}
                className="flex-1 h-12 rounded-3xl bg-[#31876D] hover:bg-[#276b57] text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmittingTerms ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                    <span>Оформление...</span>
                  </div>
                ) : (
                  'Создать заказ'
                )}
              </Button>
            </div>
          )}

          {mode === MODE.LEGACY && (
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setMode(MODE.SEARCH)}
                className="flex-1 h-12 rounded-3xl border-gray-200 text-[#202422] hover:bg-gray-100"
              >
                Отмена
              </Button>
              <Button
                type="button"
                onClick={handleLegacyImport}
                disabled={isImporting || !legacyImportReady}
                className="flex-1 h-12 rounded-3xl bg-[#31876D] hover:bg-[#276b57] text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isImporting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                    <span>Импорт...</span>
                  </div>
                ) : (
                  'Импортировать заказ'
                )}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClientSelector;
