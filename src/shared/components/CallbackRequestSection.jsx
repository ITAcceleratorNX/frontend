import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, ChevronRight } from 'lucide-react';
import { showSuccessToast, showErrorToast } from '../lib/toast';
import api from '@/shared/api/axios.js';
import {
  validateKzPhone,
  normalizePhoneForSubmit,
  KZ_PHONE_INVALID_MESSAGE,
} from '@/shared/lib/phone.js';
import { PhoneInput } from '@/shared/ui/PhoneInput.jsx';
import { getPromoLeadNote, trackLeadSubmitted } from '@/shared/promo/promoLead.js';
import {
  DISPLAY_PHONE,
  TEL_LINK,
  WHATSAPP_LINK,
} from './CallbackRequestModal.jsx';
import { Input } from '@/components/ui';
import { Button } from '@/components/ui';
import { useLocale } from '../context/LocaleContext.jsx';

const buildLeadPayload = (formData) => {
  const base = { ...formData, name: formData.name.trim(), phone: normalizePhoneForSubmit(formData.phone) };
  if (typeof window === 'undefined') return base;
  return {
    ...base,
    storage_type: localStorage.getItem('prep_storage_type') || null,
    duration: localStorage.getItem('prep_duration') || null,
    area: localStorage.getItem('prep_area') || null,
    price: localStorage.getItem('calculated_price') || null,
    promo: getPromoLeadNote(),
  };
};

const CallbackRequestSection = ({ showRegisterPrompt = false, variant = 'default', subtitle }) => {
  const navigate = useNavigate();
  const { t } = useLocale();
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showErrorToast(t('callback.error.name'));
      return;
    }
    const phoneError = validateKzPhone(formData.phone, { required: true });
    if (phoneError) {
      showErrorToast(phoneError || KZ_PHONE_INVALID_MESSAGE);
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await api.post('/submit-lead', buildLeadPayload(formData));
      if (response?.data?.success) {
        trackLeadSubmitted({ landing_page: window.location.pathname, page_section: 'callback_section' });
        navigate("/thank-you");
        showSuccessToast(t('callback.success'));
        setFormData({ name: '', phone: '' });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('prep_storage_type');
          localStorage.removeItem('prep_duration');
          localStorage.removeItem('prep_area');
          localStorage.removeItem('calculated_price');
        }
      } else {
        throw new Error('Ошибка при отправке');
      }
    } catch (err) {
      console.error(err);
      showErrorToast(t('callback.error.send'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const blockTitle = t('callback.title.block');

  if (variant === 'dark') {
    // Figma «Обратный звонок»: тёмно-зелёная карточка, тот же обработчик /submit-lead.
    return (
      <section id="callback-request-section" className="w-full px-2 py-7 sm:px-4 lg:py-12">
        <div className="mx-auto grid max-w-[1408px] gap-8 rounded-[24px] bg-[#07574F] px-5 py-10 text-white sm:rounded-[32px] sm:px-10 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-14 lg:py-16">
          <div>
            <h2 className="font-soyuz-grotesk text-[32px] font-bold lowercase leading-[1.05] sm:text-[40px] lg:text-[48px]">
              {t('callback.title')}
            </h2>
            <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-white/80 sm:text-base">
              {subtitle ?? t('callback.desc')}
            </p>
            {showRegisterPrompt && (
              <button
                type="button"
                onClick={() => navigate('/login', { state: { from: '/' } })}
                className="mt-5 inline-flex items-center gap-1.5 bg-transparent p-0 text-sm font-semibold text-[#9ED5C4] hover:!transform-none hover:!shadow-none hover:text-white"
              >
                <span>{t('auth.login')}</span>
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                type="text"
                placeholder={t('callback.name')}
                aria-label={t('callback.name')}
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="h-[54px] w-full rounded-full border-0 bg-white px-6 text-[15px] text-[#202422] placeholder:text-[#8A918E]"
                autoComplete="name"
              />
              <PhoneInput
                value={formData.phone}
                onChange={(value) => handleInputChange('phone', value)}
                placeholder={t('callback.phone')}
                inputClassName="h-[54px] w-full rounded-full border-0 bg-white px-6 text-[15px] text-[#202422] placeholder:text-[#8A918E]"
              />
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-[54px] w-full rounded-full bg-[#31876D] text-[15px] font-semibold text-white transition-colors hover:bg-[#2a7260] disabled:opacity-70"
            >
              {isSubmitting ? t('callback.sending') : t('callback.submit')}
            </Button>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-sm text-white/75">
              <span>{t('callback.orCallColon')}</span>
              <a href={TEL_LINK} className="whitespace-nowrap font-semibold text-white hover:underline">
                {DISPLAY_PHONE}
              </a>
              <span aria-hidden>·</span>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white hover:underline"
              >
                WhatsApp
              </a>
            </p>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section id="callback-request-section" className="w-full bg-white py-12 sm:py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto rounded-3xl bg-[#F7FAF9] p-8 sm:p-10 lg:p-12 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
            {/* Левая колонка */}
            <div className="flex-1 w-full lg:max-w-[45%] space-y-4">
              <h2 className="font-soyuz-grotesk text-3xl sm:text-4xl lg:text-5xl font-bold text-[#202422] leading-tight whitespace-pre-line">
                {blockTitle}
              </h2>
              <p className="text-sm text-gray-600">
                {t('callback.registerHint')}
              </p>
              {showRegisterPrompt && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/login', { state: { from: '/' } })}
                    className="inline-flex items-center gap-2 text-[#31876D] font-medium hover:opacity-80 transition-opacity"
                  >
                    <span>{t('auth.login')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Правая колонка */}
            <div className="flex-1 w-full lg:max-w-[55%] space-y-4">
              <p className="text-sm text-gray-600">
                {t('callback.desc')}
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-x-3 gap-y-4">
                  <div className="relative min-w-0">
                    <Input
                      type="text"
                      placeholder={t('callback.name')}
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="h-12 w-full rounded-xl border border-gray-300 bg-white pl-3 pr-10 text-[#373737] placeholder:text-gray-400"
                      autoComplete="name"
                    />
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                  <div className="hidden sm:block" aria-hidden="true" />
                  <div className="relative min-w-0">
                    <PhoneInput
                      value={formData.phone}
                      onChange={(value) => handleInputChange('phone', value)}
                      placeholder={t('callback.phone')}
                      inputClassName="h-12 w-full rounded-xl border-gray-300 bg-white pl-3 pr-10 text-[#373737] placeholder:text-gray-400"
                    />
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  </div>
                  <div className="hidden sm:block h-12 px-8 shrink-0 opacity-0 pointer-events-none select-none" aria-hidden="true">
                    {t('callback.submit')}
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-12 px-8 rounded-xl bg-[#31876D] text-base font-semibold text-white hover:bg-[#2a7260] transition-colors disabled:opacity-70 shrink-0"
                  >
                    {isSubmitting ? t('callback.sending') : t('callback.submit')}
                  </Button>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
                    <span>{t('callback.orCallColon')}</span>
                    <span className="inline-flex items-center gap-4">
                      <a href={TEL_LINK} className="whitespace-nowrap text-[#31876D] underline hover:opacity-80">
                        {DISPLAY_PHONE}
                      </a>
                      <a
                        href={WHATSAPP_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0"
                        aria-label={t('callback.wa')}
                      >
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="#128C7E" xmlns="http://www.w3.org/2000/svg" className="hover:opacity-80 transition-opacity">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                        </svg>
                      </a>
                    </span>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CallbackRequestSection;