import React, { memo } from "react";
import { MapPin, Phone, Clock, ExternalLink, Navigation } from "lucide-react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

const TWO_GIS_URL = "https://2gis.kz/almaty/firm/70000001109783334";
const ROUTE_URL =
  "https://2gis.kz/almaty/directions/points/%7C76.900575%2C43.201302%3B?m=76.900575%2C43.201302%2F18";

/**
 * Блок склада без Raster JS API (ТЗ этап 4 §5.5).
 */
function BranchesSection() {
  const { t } = useLocale();
  const primaryPhone = "+7 778 391 1425";
  const waPhone = primaryPhone.replace(/\D/g, "");

  return (
    <section className="w-full bg-[#F7FAF9] pt-16 sm:pt-20 lg:pt-24 pb-20 sm:pb-24 lg:pb-28">
      <div className="w-full px-4 sm:px-6 lg:px-8 mb-10 sm:mb-12 text-center">
        <h2 className="font-soyuz-grotesk text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-[#202422] mb-6 sm:mb-8">
          {t("branches.title")}
        </h2>
        <p className="text-sm sm:text-base text-[#555A65]">
          {t("address.short")}. {t("branches.24")}.
        </p>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-3xl rounded-3xl border border-[#DCE7E3] bg-white p-6 shadow-sm sm:p-8">
          <header className="mb-6 flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#31876D]/10 text-[#31876D]">
              <MapPin size={20} aria-hidden />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#273655]">Extra Space · ЖК «Комфорт Сити»</h3>
              <p className="text-sm text-[#6b7280]">
                {t("address.short")}
              </p>
            </div>
          </header>

          <dl className="mb-6 grid gap-3 text-sm text-[#374151] sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-[#31876D]" aria-hidden />
              <dt className="sr-only">Телефон</dt>
              <dd>
                <a href={`tel:${primaryPhone}`} className="font-semibold hover:text-[#31876D]">
                  {primaryPhone}
                </a>
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-[#31876D]" aria-hidden />
              <dt className="sr-only">График</dt>
              <dd className="font-semibold">{t("branches.24")}</dd>
            </div>
          </dl>

          <div className="grid gap-2 sm:grid-cols-3">
            <a
              href={TWO_GIS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#31876D] px-4 text-sm font-semibold text-white transition hover:bg-[#2a7260]"
            >
              <ExternalLink size={15} aria-hidden /> {t("branches.2gis")}
            </a>
            <a
              href={ROUTE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#d5d8e1] bg-white px-4 text-sm font-semibold text-[#273655] transition hover:bg-[#f7faf9]"
            >
              <Navigation size={15} aria-hidden /> {t("branches.route")}
            </a>
            <a
              href={`https://wa.me/${waPhone}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#d5d8e1] bg-white px-4 text-sm font-semibold text-[#273655] transition hover:bg-[#f7faf9]"
            >
              WhatsApp
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}

export default memo(BranchesSection);
