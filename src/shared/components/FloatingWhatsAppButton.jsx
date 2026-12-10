import React, { memo, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { WHATSAPP_LINK, DISPLAY_PHONE } from "@/shared/components/CallbackRequestModal.jsx";
import { useAuth } from "@/shared/context/AuthContext";
import {
  buildLpWhatsAppLink,
  getLpServiceTypeFromPath,
} from "@/pages/lp/constants/whatsappMessages.js";
import { isAdsTrackingLp } from "@/pages/lp/constants/adsTracking.js";
import WhatsAppLeadModal from "@/pages/lp/components/WhatsAppLeadModal.jsx";

const STAFF_ROLES = new Set(["MANAGER", "ADMIN"]);

const FloatingWhatsAppButton = memo(() => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [isVisible, setIsVisible] = useState(false);
  const [waLeadOpen, setWaLeadOpen] = useState(false);
  const isStaffUser = STAFF_ROLES.has(user?.role);
  const lpServiceType = getLpServiceTypeFromPath(pathname.replace(/\/$/, "") || "/");
  const useLeadForm = isAdsTrackingLp(pathname) && !!lpServiceType;
  const whatsAppHref = lpServiceType ? buildLpWhatsAppLink(lpServiceType) : WHATSAPP_LINK;

  useEffect(() => {
    if (isStaffUser) return undefined;

    const updateVisibility = () => {
      if (pathname !== "/") {
        setIsVisible(true);
        return;
      }

      const heroSection = document.getElementById("home-hero-section");
      const heroBottomThreshold = heroSection
        ? Math.max(120, heroSection.offsetHeight - 80)
        : Math.max(320, window.innerHeight - 80);

      setIsVisible(window.scrollY > heroBottomThreshold);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);
    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, [pathname, isStaffUser]);

  if (isStaffUser) return null;

  const chipClass = `fixed bottom-5 right-4 z-[300] flex max-w-[calc(100vw-1.5rem)] items-center justify-end transition-[filter,opacity,transform] duration-300 hover:brightness-[0.97] active:brightness-[0.94] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#31876D]/35 focus-visible:ring-offset-2 sm:bottom-4 sm:right-4 sm:max-w-[calc(100vw-2rem)] ${isVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`;

  const chipInner = (
    <span className="inline-flex max-w-full flex-row flex-wrap items-center gap-2 rounded-full border border-black/[0.08] bg-white/95 px-3 py-2.5 text-sm text-black shadow-[0_6px_28px_rgba(15,23,42,0.14)] backdrop-blur-md supports-[backdrop-filter]:bg-white/88 sm:gap-2.5 sm:px-4 sm:py-3 sm:text-base">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="#31876D"
        className="size-[22px] shrink-0 sm:size-6"
        aria-hidden
      >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
      </svg>
      <span className="font-semibold leading-tight">Напишите</span>
      {!useLeadForm ? (
        <span className="font-medium tabular-nums leading-tight">{DISPLAY_PHONE}</span>
      ) : null}
    </span>
  );

  return (
    <>
      {useLeadForm ? (
        <button
          type="button"
          onClick={() => setWaLeadOpen(true)}
          className={chipClass}
          aria-label="Написать в WhatsApp"
        >
          {chipInner}
        </button>
      ) : (
        <a
          href={whatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          className={chipClass}
          aria-label={`Написать в WhatsApp: ${DISPLAY_PHONE}`}
        >
          {chipInner}
        </a>
      )}
      {useLeadForm ? (
        <WhatsAppLeadModal
          open={waLeadOpen}
          onOpenChange={setWaLeadOpen}
          serviceType={lpServiceType}
          pageSection="whatsapp"
        />
      ) : null}
    </>
  );
});

FloatingWhatsAppButton.displayName = "FloatingWhatsAppButton";

export default FloatingWhatsAppButton;
