import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { getTodayLocalDateString } from "@/shared/lib/utils/date";
import {
  showErrorToast,
  showInfoToast,
  toastOrderRequestSent,
} from "@/shared/lib/toast";
import { useAuth } from "@/shared/context/AuthContext";
import { validateUserProfile } from "@/shared/lib/validation/profileValidation";
import {
  calculateCameraBulkPrice,
  createCameraStorageOrder,
} from "@/shared/api/cameraStorageApi";
import RightLockerForm from "./RightLockerForm";
import {
  computeLockerEndDateISO,
  isStartDateInPast,
} from "./useLockerPricing";

/** Бриф Extra Space: 4 000 ₸ в сутки за 1 м² */
const CAMERA_PRICE_PER_M2_PER_DAY = 4000;

/**
 * @param {{
 *   isActive?: boolean;
 *   warehouses?: Array<{ id: number; name: string }>;
 *   onCallbackClick?: () => void;
 *   selectedClientUser?: { id: number; name?: string; email?: string; phone?: string } | null;
 *   isAdminOrManager?: boolean;
 *   isUserRole?: boolean;
 *   onOpenClientSelector?: () => void;
 *   onBookingStateChange?: (state: {
 *     warehouseId: number | null;
 *     volumeM3: number;
 *     startDate: string;
 *     days: number;
 *     serverTotalPrice: number | null;
 *   }) => void;
 * }} props
 */
export default function StorageLockersSection({
  isActive = true,
  warehouses = [],
  onCallbackClick,
  selectedClientUser = null,
  isAdminOrManager = false,
  isUserRole = true,
  onOpenClientSelector,
  onBookingStateChange,
  initialVolumeM3,
  initialDays,
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();

  const [warehouseId, setWarehouseId] = useState(null);
  const [volumeM3, setVolumeM3] = useState(() => {
    const n = Number(initialVolumeM3);
    return Number.isFinite(n) && n > 0 ? n : 1;
  });
  const [startDate, setStartDate] = useState(() => getTodayLocalDateString());
  const [days, setDays] = useState(() => {
    const n = Number(initialDays);
    return Number.isFinite(n) && n >= 1 && n <= 14 ? Math.round(n) : 1;
  });

  const [serverTotalPrice, setServerTotalPrice] = useState(null);
  const [isPriceLoading, setIsPriceLoading] = useState(false);
  const [priceError, setPriceError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const priceAbortRef = useRef(null);

  const todayISO = useMemo(() => getTodayLocalDateString(), []);

  useEffect(() => {
    if (!Array.isArray(warehouses) || warehouses.length === 0) {
      setWarehouseId(null);
      return;
    }
    setWarehouseId((prev) => {
      if (prev != null && warehouses.some((w) => w.id === prev)) {
        return prev;
      }
      return warehouses[0].id;
    });
  }, [warehouses]);

  const endDateISO = useMemo(
    () => computeLockerEndDateISO(startDate, days),
    [startDate, days]
  );

  const startDateError = useMemo(() => {
    if (isStartDateInPast(startDate, todayISO)) {
      return "Дата начала не может быть в прошлом";
    }
    return "";
  }, [startDate, todayISO]);

  const daysError = useMemo(() => {
    if (days < 1) return "Минимум 1 день";
    if (days > 14) return "Максимум 14 дней";
    return "";
  }, [days]);

  const localFallbackPrice = useMemo(() => {
    const area = Number(volumeM3);
    const d = Number(days);
    if (!Number.isFinite(area) || area <= 0 || !Number.isFinite(d) || d <= 0) return null;
    return Math.round(area * d * CAMERA_PRICE_PER_M2_PER_DAY);
  }, [volumeM3, days]);

  /** Цена с API или локальный расчёт по брифу: м² × сутки × 4 000 */
  const totalPriceForSummary = useMemo(() => {
    if (isPriceLoading) return null;
    if (serverTotalPrice != null && Number.isFinite(Number(serverTotalPrice))) {
      return serverTotalPrice;
    }
    return localFallbackPrice;
  }, [isPriceLoading, serverTotalPrice, localFallbackPrice]);

  const priceLine = useMemo(() => {
    return `${volumeM3} м² × ${days} сут. × 4 000 ₸/м²/сут`;
  }, [volumeM3, days]);

  const canSubmitBase =
    !startDateError &&
    !daysError &&
    days >= 1 &&
    days <= 14 &&
    warehouseId != null &&
    !isPriceLoading;

  const canSubmit =
    canSubmitBase &&
    totalPriceForSummary != null &&
    Number(totalPriceForSummary) > 0;

  useEffect(() => {
    if (!isActive || typeof window === "undefined") return;
    localStorage.setItem("prep_duration", String(days));
    localStorage.setItem("prep_area", String(volumeM3));
    if (!isPriceLoading && serverTotalPrice != null) {
      localStorage.setItem("calculated_price", String(serverTotalPrice));
    }
  }, [isActive, days, volumeM3, isPriceLoading, serverTotalPrice]);

  useEffect(() => {
    if (!isActive) return;
    onBookingStateChange?.({
      warehouseId,
      volumeM3,
      startDate,
      days,
      serverTotalPrice,
    });
  }, [
    isActive,
    warehouseId,
    volumeM3,
    startDate,
    days,
    serverTotalPrice,
    onBookingStateChange,
  ]);

  useEffect(() => {
    if (!isActive || !warehouseId) {
      setServerTotalPrice(null);
      setPriceError("");
      return;
    }
    if (startDateError || daysError || days < 1 || days > 14) {
      setServerTotalPrice(null);
      setPriceError("");
      setIsPriceLoading(false);
      return;
    }

    if (priceAbortRef.current) {
      priceAbortRef.current.abort();
    }
    const controller = new AbortController();
    priceAbortRef.current = controller;

    setServerTotalPrice(null);
    setIsPriceLoading(true);
    setPriceError("");

    const t = setTimeout(async () => {
      try {
        const data = await calculateCameraBulkPrice({
          warehouseId,
          volumeM3,
          days,
          services: [],
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        const raw = data?.totalPrice ?? data?.storage?.price;
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0) {
          setServerTotalPrice(null);
          setPriceError("Не удалось получить цену. Попробуйте позже.");
          return;
        }
        setServerTotalPrice(n);
      } catch (e) {
        if (controller.signal.aborted) return;
        const err = e;
        if (err?.code === "ERR_CANCELED" || err?.name === "CanceledError") return;
        const msg =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.message ||
          "";
        setServerTotalPrice(null);
        setPriceError(
          msg || "Не удалось рассчитать стоимость. Проверьте настройки камер в админке."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsPriceLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [
    isActive,
    warehouseId,
    volumeM3,
    days,
    startDateError,
    daysError,
    startDate,
  ]);

  const translateCameraError = useCallback((error, errorData) => {
    const message =
      errorData?.message || errorData?.error || error?.message || "";
    const status = error?.response?.status;
    const code = errorData?.code;

    if (
      status === 400 &&
      (message.includes("Phone number must be verified") ||
        code === "PHONE_NOT_VERIFIED")
    ) {
      return {
        userMessage:
          "Телефон не верифицирован. Пожалуйста, верифицируйте номер телефона в профиле.",
        shouldRedirect: true,
        redirectPath: "/personal-account",
        redirectState: { activeSection: "personal" },
      };
    }
    if (status === 401) {
      return {
        userMessage: "Сессия истекла. Пожалуйста, войдите снова.",
        shouldRedirect: true,
        redirectPath: "/login",
        redirectState: { from: "/" },
      };
    }
    if (status === 403 && code === "MAX_ORDERS_LIMIT_REACHED") {
      return {
        userMessage:
          "Достигнут лимит активных заказов. Свяжитесь с нами для увеличения лимита.",
        shouldRedirect: false,
      };
    }
    return {
      userMessage:
        message ||
        "Не удалось создать заказ. Пожалуйста, проверьте данные и попробуйте снова.",
      shouldRedirect: false,
    };
  }, []);

  const handleBook = useCallback(async () => {
    if (!canSubmit || isSubmitting) return;

    if (!isAuthenticated) {
      showInfoToast("Авторизуйтесь, чтобы оформить заказ.");
      navigate("/login", { state: { from: "/" } });
      return;
    }

    if (!isUserRole && !(isAdminOrManager && selectedClientUser)) {
      showErrorToast(
        "Создание заказа доступно только клиентам с ролью USER или менеджерам с выбранным клиентом."
      );
      return;
    }

    if (isUserRole && user) {
      const profileValidation = validateUserProfile(user);
      if (!profileValidation.isValid) {
        let errorMessage = profileValidation.message;
        if (
          profileValidation.phoneNotVerified &&
          profileValidation.missingFields.length === 0 &&
          profileValidation.invalidFields.length === 0
        ) {
          errorMessage =
            "Пожалуйста, верифицируйте номер телефона в профиле перед созданием заказа.";
        }
        showErrorToast(errorMessage);
        setTimeout(() => {
          navigate("/personal-account", { state: { activeSection: "personal" } });
        }, 2000);
        return;
      }
    }

    // Менеджер: проверяем профиль выбранного клиента
    if (isAdminOrManager && selectedClientUser) {
      const clientValidation = validateUserProfile(selectedClientUser);
      if (!clientValidation.isValid) {
        const clientName = selectedClientUser.name || selectedClientUser.company_name || 'Клиент';
        showErrorToast(
          `Профиль клиента «${clientName}» не заполнен. ${clientValidation.message}`
        );
        return;
      }
    }

    if (!warehouseId) return;

    const startIso = startDate
      ? new Date(`${startDate}T12:00:00`).toISOString()
      : new Date().toISOString();

    try {
      setIsSubmitting(true);
      const payload = {
        warehouse_id: warehouseId,
        volume_m3: volumeM3,
        start_date: startIso,
        storage_days: days,
      };
      if (isAdminOrManager && selectedClientUser) {
        payload.user_id = selectedClientUser.id;
      }
      if (
        isAdminOrManager &&
        serverTotalPrice != null &&
        Number.isFinite(Number(serverTotalPrice)) &&
        Number(serverTotalPrice) >= 0
      ) {
        payload.total_price = Math.round(Number(serverTotalPrice));
      }

      await createCameraStorageOrder(payload);

      toastOrderRequestSent();

      const redirectSection = isAdminOrManager ? "request" : "orders";
      const redirectState = { activeSection: redirectSection };
      if (redirectSection === "orders") redirectState.ordersFilter = "contract";

      setTimeout(async () => {
        await queryClient.refetchQueries({ queryKey: ["orders", "user"] });
        navigate("/personal-account", { state: redirectState });
      }, 1500);
    } catch (error) {
      console.error("Ошибка при создании заказа камеры хранения:", error);
      const errorData = error.response?.data;
      const translated = translateCameraError(error, errorData);
      showErrorToast(translated.userMessage);
      if (translated.shouldRedirect && translated.redirectPath) {
        setTimeout(() => {
          navigate(translated.redirectPath, {
            state: translated.redirectState || {},
          });
        }, 2000);
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [
    canSubmit,
    isSubmitting,
    isAuthenticated,
    isUserRole,
    isAdminOrManager,
    selectedClientUser,
    user,
    warehouseId,
    startDate,
    volumeM3,
    days,
    navigate,
    queryClient,
    translateCameraError,
    serverTotalPrice,
  ]);

  const handleCallback = useCallback(() => {
    onCallbackClick?.();
  }, [onCallbackClick]);

  return (
    <div className="mx-auto w-full max-w-xl">
      <RightLockerForm
        locations={warehouses.map((w) => ({
          id: w.id,
          label: w.name || `Склад #${w.id}`,
        }))}
        warehouseId={warehouseId}
        onWarehouseChange={setWarehouseId}
        volumeM3={volumeM3}
        onVolumeChange={setVolumeM3}
        startDate={startDate}
        onStartDateChange={setStartDate}
        startDateError={startDateError}
        minDateISO={todayISO}
        days={days}
        onDaysChange={setDays}
        daysError={daysError}
        endDateISO={endDateISO}
        totalPrice={totalPriceForSummary}
        priceLine={priceLine}
        onBook={handleBook}
        onCallback={handleCallback}
        canSubmit={
          canSubmit && !(isAdminOrManager && !selectedClientUser)
        }
        isSubmitting={isSubmitting}
        isPriceLoading={isPriceLoading}
        priceError={priceError}
        isAdminOrManager={isAdminOrManager}
        selectedClientUser={selectedClientUser}
        onOpenClientSelector={onOpenClientSelector}
      />
    </div>
  );
}
