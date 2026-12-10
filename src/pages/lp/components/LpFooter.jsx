import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { openCookieSettings } from '@/shared/lib/cookieConsent.js';
import logo from '@/assets/novaloga.png';
import { ADS_DISPLAY_PHONE, ADS_TEL_HREF } from '../constants/adsTracking.js';

function LpFooter({ hidePhone = false }) {
  const year = new Date().getFullYear();
  const linkClass = 'text-sm text-[#393939] transition-opacity hover:opacity-80';

  return (
    <footer className="w-full bg-[#F7FAF9] pb-6 pt-10 font-sans text-[#393939]">
      <div className="mx-auto max-w-[1240px] px-4">
        <div className="mb-8">
          <img
            src={logo}
            alt="ExtraSpace Logo"
            className="mb-4 h-8 w-auto object-contain"
          />
          <p className="max-w-sm text-sm leading-relaxed">
            Extra Space — индивидуальное и облачное хранение в Алматы. Боксы 3, 6 и 7 м²,
            охрана и доступ 24/7. Склад в ЖК «Комфорт Сити», проспект Серкебаева, 146.
          </p>
        </div>

        <hr className="mb-6 border-[#393939] opacity-30" />

        <div className="flex flex-col items-start justify-between gap-4 text-sm md:flex-row md:items-center">
          <p>
            Все права защищены. © {year} ТОО «Valar Group», БИН 230240017395
          </p>
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
            {!hidePhone ? (
              <a href={ADS_TEL_HREF} className={linkClass}>
                Контакты: {ADS_DISPLAY_PHONE}
              </a>
            ) : null}
            <Link to="/public-offer" target="_blank" className={linkClass}>
              Публичная оферта
            </Link>
            <Link to="/privacy-policy" target="_blank" className={linkClass}>
              Политика конфиденциальности
            </Link>
            <button
              type="button"
              onClick={() => openCookieSettings()}
              className={`text-left ${linkClass}`}
            >
              Настройки cookie
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default memo(LpFooter);
