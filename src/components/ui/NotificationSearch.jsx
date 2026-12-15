import React, { useState, useEffect } from 'react';
import { Input } from './input';
import { Button } from './button';
import { FormSelect } from '@/shared/ui/FormSelect.jsx';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { CalendarIcon, Search, X } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '../../shared/lib/utils';

export const NotificationSearch = ({ onSearch, onClear, isLoading = false, variant = 'default' }) => {
  const isManager = variant === 'manager';
  const [searchParams, setSearchParams] = useState({
    query: '',
    notification_type: 'all',
    date_from: '',
    date_to: '',
    is_read: 'all',
    user_role: 'all'
  });

  const [appliedParams, setAppliedParams] = useState({
    query: '',
    notification_type: 'all',
    date_from: '',
    date_to: '',
    is_read: 'all',
    user_role: 'all'
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleInputChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleApplySearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      setAppliedParams(searchParams);
      onSearch(searchParams);
      setIsSearching(false);
    }, 300);
  };

  const handleClearFilters = () => {
    const clearedParams = {
      query: '',
      notification_type: 'all',
      date_from: '',
      date_to: '',
      is_read: 'all',
      user_role: 'all'
    };
    setSearchParams(clearedParams);
    setAppliedParams(clearedParams);
    onClear();
  };

  // В кабинете менеджера поиск по тексту применяется сам, без кнопки «Поиск» (Figma 186:2233)
  useEffect(() => {
    if (!isManager || searchParams.query === appliedParams.query) return undefined;
    const timer = setTimeout(() => {
      const next = { ...appliedParams, query: searchParams.query };
      setAppliedParams(next);
      onSearch(next);
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isManager, searchParams.query]);

  const handleDateSelect = (field, date) => {
    if (date) {
      setSearchParams(prev => ({
        ...prev,
        [field]: format(date, 'yyyy-MM-dd')
      }));
    } else {
      setSearchParams(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return format(new Date(dateString), 'dd.MM.yyyy', { locale: ru });
    } catch {
      return dateString;
    }
  };

  const hasActiveFilters = Object.values(appliedParams).some(value => value !== '' && value !== 'all');
  const hasUnappliedChanges = JSON.stringify(searchParams) !== JSON.stringify(appliedParams);

  return (
    <div className={isManager ? 'manager-notification-search space-y-4' : 'space-y-4 p-4 bg-gray-50 rounded-lg border'}>
      {/* Основная строка поиска */}
      <div className="manager-toolbar flex gap-2 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Поиск по заголовку и сообщению..."
            value={searchParams.query}
            onChange={(e) => handleInputChange('query', e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && hasUnappliedChanges) handleApplySearch();
            }}
            aria-label="Поиск по заголовку и сообщению"
            className={isManager ? 'pl-10 manager-input' : 'pl-10'}
          />
        </div>
        
        <Button
          variant="outline"
          onClick={() => setShowAdvanced(!showAdvanced)}
          aria-expanded={showAdvanced}
          className={isManager ? 'manager-btn manager-btn-accent-outline whitespace-nowrap' : 'whitespace-nowrap'}
        >
          {showAdvanced ? 'Скрыть фильтры' : 'Расширенные фильтры'}
        </Button>

        {(!isManager || (showAdvanced && hasUnappliedChanges)) && (
          <Button
            onClick={handleApplySearch}
            disabled={!hasUnappliedChanges}
            className={isManager ? 'manager-btn manager-btn-primary' : 'bg-blue-600 hover:bg-blue-700 text-white'}
          >
            {isManager ? 'Применить' : <><Search className="h-4 w-4 mr-1" />Поиск</>}
          </Button>
        )}

        {hasActiveFilters && (
          <Button
            variant="outline"
            onClick={handleClearFilters}
            className={isManager ? 'manager-btn manager-btn-outline' : 'text-red-600 hover:text-red-700'}
          >
            <X className="h-4 w-4 mr-1" aria-hidden="true" />
            {isManager ? 'Сбросить' : 'Очистить'}
          </Button>
        )}
      </div>

      {/* Расширенные фильтры */}
      {showAdvanced && (
        <div className={isManager ? 'manager-panel manager-notification-filters grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'}>
          <FormSelect
            label="Тип уведомления"
            labelVariant="default"
            value={searchParams.notification_type}
            onChange={(value) => handleInputChange('notification_type', value)}
            options={[
              { value: 'all', label: 'Все типы' },
              { value: 'general', label: 'Общие' },
              { value: 'payment', label: 'Платежи' },
              { value: 'contract', label: 'Договоры' },
            ]}
            placeholder="Все типы"
          />

          <FormSelect
            label="Статус"
            labelVariant="default"
            value={searchParams.is_read}
            onChange={(value) => handleInputChange('is_read', value)}
            options={[
              { value: 'all', label: 'Все статусы' },
              { value: 'false', label: 'Непрочитанные' },
              { value: 'true', label: 'Прочитанные' },
            ]}
            placeholder="Все статусы"
          />

          <FormSelect
            label="Роль пользователя"
            labelVariant="default"
            value={searchParams.user_role}
            onChange={(value) => handleInputChange('user_role', value)}
            options={[
              { value: 'all', label: 'Все роли' },
              { value: 'USER', label: 'Пользователь' },
              { value: 'MANAGER', label: 'Менеджер' },
              { value: 'ADMIN', label: 'Администратор' },
              { value: 'COURIER', label: 'Курьер' },
            ]}
            placeholder="Все роли"
          />

          {/* Дата от */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Дата от</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !searchParams.date_from && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {searchParams.date_from ? formatDate(searchParams.date_from) : "Выберите дату"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={searchParams.date_from ? new Date(searchParams.date_from) : undefined}
                  onSelect={(date) => handleDateSelect('date_from', date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Дата до */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Дата до</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !searchParams.date_to && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {searchParams.date_to ? formatDate(searchParams.date_to) : "Выберите дату"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={searchParams.date_to ? new Date(searchParams.date_to) : undefined}
                  onSelect={(date) => handleDateSelect('date_to', date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      )}

      {/* Индикатор загрузки */}
      {!isManager && (isLoading || isSearching) && (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-sm text-gray-600">Поиск...</span>
        </div>
      )}
    </div>
  );
};
