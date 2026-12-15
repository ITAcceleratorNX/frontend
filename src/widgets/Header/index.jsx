import React, { useEffect, useState, memo, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/context/AuthContext';
import { User, ArrowRight, Menu, X } from 'lucide-react';
import { clsx } from 'clsx';
import { useUnreadNotificationsCount } from '../../shared/lib/hooks/use-notifications';
import { useChatStore } from '../../entities/chat/model';
import logo from '../../assets/novaloga.png';
import {
  WHATSAPP_LINK,
  TELEGRAM_LINK,
  DISPLAY_PHONE,
  TEL_LINK,
} from '../../shared/components/CallbackRequestModal.jsx';
import { useLocale } from '../../shared/context/LocaleContext.jsx';

const SCROLL_SHOW_PX = 48;

const NAV_LINKS = [
  { to: '/individual-storage', labelKey: 'nav.boxes' },
  { to: '/cloud-storage', labelKey: 'nav.cloud' },
  { to: '/storage-room', labelKey: 'nav.room' },
  { to: '/about-warehouse-rental', labelKey: 'nav.warehouse' },
  { to: '/blog', labelKey: 'nav.blog' },
];

export const Header = memo(() => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isKk, setLocale, t } = useLocale();
  const unreadCount = useUnreadNotificationsCount();
  const { unreadMessages } = useChatStore();

  const totalUnreadChatCount = Object.values(unreadMessages).reduce((sum, count) => sum + count, 0);

  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > SCROLL_SHOW_PX : false,
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_SHOW_PX);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const headerVisible = true;

  const handleStartAuth = useCallback(() => {
    setIsMobileMenuOpen(false);
    navigate('/login');
  }, [navigate]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleCabinetClick = useCallback(() => {
    navigate('/personal-account');
  }, [navigate]);

  const handleLogoClick = useCallback(() => navigate('/'), [navigate]);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const authButtons = useMemo(() => {
    if (isAuthenticated) {
      return (
        <button
          onClick={handleCabinetClick}
          className="relative flex items-center gap-2 rounded-xl border border-[#31876D] bg-white px-4 py-2 text-sm font-medium text-[#31876D] transition-colors hover:bg-[#31876D]/8"
        >
          <User size={16} />
          <span className="hidden sm:inline">{t('auth.cabinet')}</span>
          <ArrowRight size={16} />
          {(unreadCount > 0 || totalUnreadChatCount > 0) && (
            <div className="absolute -right-1 -top-1 h-4 w-4 animate-pulse rounded-full bg-red-500" />
          )}
        </button>
      );
    }

    return (
      <button
        onClick={handleStartAuth}
        className="flex items-center gap-1.5 rounded-xl border border-[#31876D] bg-white px-4 py-2 text-sm font-medium text-[#31876D] transition-colors hover:bg-[#31876D]/8"
      >
        <span>{t('auth.login')}</span>
        <ArrowRight size={16} />
      </button>
    );
  }, [isAuthenticated, handleCabinetClick, handleStartAuth, unreadCount, totalUnreadChatCount, t]);

  const messengerIcons = useMemo(
    () => (
      <>
        <a
          href={WHATSAPP_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#374151] text-[#374151] transition-all duration-300 hover:bg-[#374151] hover:text-white"
          aria-label="WhatsApp"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </a>
        <a
          href={TELEGRAM_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#374151] text-[#374151] transition-all duration-300 hover:bg-[#374151] hover:text-white"
          aria-label="Telegram"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 1.332-.39 1.9-.559 1.9-.56z" />
          </svg>
        </a>
      </>
    ),
    []
  );

  const navLinks = useMemo(
    () =>
      NAV_LINKS.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={closeMobileMenu}
          className="whitespace-nowrap text-sm font-medium text-[#374151] transition-colors hover:text-[#31876D]"
        >
          {t(item.labelKey)}
        </Link>
      )),
    [closeMobileMenu, t]
  );

  const langSwitcher = (mobile = false) => (
    <div
      className={clsx(
        'items-center gap-0.5 rounded-full border border-[#E5E9ED] bg-[#F7FAF9] p-0.5 text-xs font-semibold',
        mobile ? 'inline-flex' : 'hidden lg:inline-flex',
      )}
      aria-label="Язык"
    >
      <button
        type="button"
        onClick={() => {
          setLocale('ru');
          if (mobile) closeMobileMenu();
        }}
        className={clsx(
          'rounded-full px-2.5 py-1 transition-colors',
          !isKk ? 'bg-[#31876D] text-white' : 'text-[#5C625F] hover:text-[#31876D]',
        )}
      >
        RU
      </button>
      <button
        type="button"
        onClick={() => {
          setLocale('kk');
          if (mobile) closeMobileMenu();
        }}
        className={clsx(
          'rounded-full px-2.5 py-1 transition-colors',
          isKk ? 'bg-[#31876D] text-white' : 'text-[#5C625F] hover:text-[#31876D]',
        )}
      >
        Қаз
      </button>
    </div>
  );

  return (
    <>
      <header
        className={clsx(
          'fixed top-0 left-0 right-0 z-50 w-full border-b border-gray-100 bg-white transition-[transform,opacity,box-shadow] duration-300 ease-out',
          headerVisible
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-full opacity-0',
          isScrolled && headerVisible && 'shadow-md',
        )}
        aria-hidden={!headerVisible}
      >
        <div className="mx-auto w-full max-w-[100%] px-4 sm:px-6 lg:px-8">
          <div className="relative hidden h-16 items-center justify-between gap-4 md:flex">
            <button
              type="button"
              onClick={handleLogoClick}
              tabIndex={headerVisible ? 0 : -1}
              className="relative z-10 flex shrink-0 items-center transition-transform duration-300 hover:scale-105 active:scale-95"
              aria-label={t('nav.home')}
            >
              <img src={logo} alt="Extra Space" className="h-8 w-auto object-contain" />
            </button>

            <nav
              className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-5 xl:flex"
              aria-label="Основная навигация"
            >
              {navLinks}
            </nav>

            <div className="relative z-10 flex items-center gap-3 sm:gap-4">
              {langSwitcher(false)}
              <a
                href={TEL_LINK}
                tabIndex={headerVisible ? 0 : -1}
                className="whitespace-nowrap text-sm font-medium text-[#374151] transition-colors hover:text-[#31876D]"
                title={DISPLAY_PHONE}
              >
                {DISPLAY_PHONE}
              </a>
              <div className="hidden md:block">{authButtons}</div>
              <button
                onClick={toggleMobileMenu}
                tabIndex={headerVisible ? 0 : -1}
                className="p-2 text-[#374151] xl:hidden"
                aria-label={t('nav.menu')}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          <div className="relative flex h-14 items-center justify-between md:hidden">
            <a
              href={TEL_LINK}
              tabIndex={headerVisible ? 0 : -1}
              className="z-10 max-w-[42%] truncate text-[13px] font-medium text-[#374151]"
              title={DISPLAY_PHONE}
            >
              {DISPLAY_PHONE}
            </a>

            <button
              type="button"
              onClick={handleLogoClick}
              tabIndex={headerVisible ? 0 : -1}
              className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
              aria-label={t('nav.home')}
            >
              <img src={logo} alt="Extra Space" className="h-7 w-auto object-contain" />
            </button>

            <button
              onClick={toggleMobileMenu}
              tabIndex={headerVisible ? 0 : -1}
              className="z-10 -mr-1 p-3 text-[#374151] touch-manipulation active:opacity-70"
              aria-label={t('nav.menu')}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="border-t border-gray-100 bg-white px-6 py-5 space-y-5 xl:hidden">
            <nav className="flex flex-col gap-3" aria-label="Мобильная навигация">
              {navLinks}
            </nav>
            {langSwitcher(true)}
            <div className="flex flex-wrap items-center gap-4">
              {messengerIcons}
              <a href={TEL_LINK} className="text-sm font-medium text-[#374151]">
                {DISPLAY_PHONE}
              </a>
            </div>
            <div>{authButtons}</div>
          </div>
        )}
      </header>

      <div className="pt-14 md:pt-16" />
    </>
  );
});

Header.displayName = 'Header';

export default Header;
