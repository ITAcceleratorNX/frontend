import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function StorageFormatsSection() {
  const { t } = useLocale();
  const [cardsVisible, setCardsVisible] = useState(false);
  const STORAGE_FORMATS = useMemo(
    () => [
      {
        title: t("formats.individual.title"),
        description: t("formats.individual.desc"),
        points: [t("formats.individual.p1"), t("formats.individual.p2"), t("formats.individual.p3")],
        to: "/individual-storage",
        imageWebp: "/images/formats/01.webp",
        imagePng: "/images/formats/01.jpg",
        imageAlt: t("formats.individual.title"),
        loading: "eager",
        badge: t("formats.individual.badge"),
        priceFrom: "18 000 ₸",
        priceUnit: t("formats.unit.month"),
      },
      {
        title: t("formats.cloud.title"),
        description: t("formats.cloud.desc"),
        points: [t("formats.cloud.p1"), t("formats.cloud.p2"), t("formats.cloud.p3")],
        to: "/cloud-storage",
        imagePng: "/images/formats/02.jpg",
        imageAlt: t("formats.cloud.title"),
        loading: "lazy",
        badge: t("formats.cloud.badge"),
        priceFrom: "10 000 ₸",
        priceUnit: t("formats.unit.m3"),
      },
      {
        title: t("formats.room.title"),
        description: t("formats.room.desc"),
        points: [t("formats.room.p1"), t("formats.room.p2"), t("formats.room.p3")],
        to: "/storage-room",
        imagePng: "/images/formats/03.jpg",
        imageAlt: t("formats.room.title"),
        loading: "lazy",
        badge: t("formats.room.badge"),
        priceFrom: "4 000 ₸",
        priceUnit: t("formats.unit.day"),
      },
    ],
    [t],
  );

  return (
    <section id="storage-formats-section" className="w-full bg-[#F5F6F8] py-12 sm:py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 sm:mb-10">
          <h2 className="font-soyuz-grotesk text-3xl font-bold lowercase leading-none text-[#202422] sm:text-4xl md:text-5xl">
            {t("formats.title")}
          </h2>
        </div>

        <motion.div
          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
          variants={containerVariants}
          initial="hidden"
          animate={cardsVisible ? "visible" : "hidden"}
          whileInView="visible"
          onViewportEnter={() => setCardsVisible(true)}
          viewport={{ once: true, amount: 0.2 }}
        >
          {STORAGE_FORMATS.map((item) => (
            <motion.article key={item.to} variants={cardVariants} className="h-full">
              <Link
                to={item.to}
                aria-label={`${item.title} — перейти на страницу услуги`}
                className="group block h-full overflow-hidden rounded-[28px] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-normal focus-visible:ring-offset-2"
              >
                <div className="relative overflow-hidden">
                  <picture>
                    {item.imageWebp && <source srcSet={item.imageWebp} type="image/webp" />}
                    <img
                      src={item.imagePng}
                      alt={item.imageAlt}
                      loading={item.loading}
                      decoding="async"
                      width="1200"
                      height="900"
                      className="aspect-[16/11] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </picture>

                  <span className="absolute right-3 top-3 rounded-full bg-[#111827]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                    {item.badge}
                  </span>
                </div>

                <div className="relative z-10 -mt-10 mx-3 mb-3 flex min-h-[300px] flex-col rounded-[24px] bg-white p-5 sm:min-h-[310px] sm:p-6">
                  <h3 className="mb-2 text-xl font-bold leading-tight text-[#202422]">{item.title}</h3>
                  <p className="mb-4 text-sm leading-relaxed text-[#5C625F]">{item.description}</p>
                  <ul className="mb-4 space-y-2.5">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-sm text-[#5C625F]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#31876D]" aria-hidden />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto border-t border-[#E8EAE9] pt-4">
                    <div className="flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-[#5C625F]">
                          {t("formats.from")}
                        </p>
                        <p className="leading-none">
                          <span className="text-xl font-bold text-[#202422] sm:text-[22px]">
                            {item.priceFrom}
                          </span>
                          <span className="ml-1 whitespace-nowrap text-xs font-medium text-[#5C625F] sm:text-sm">
                            {item.priceUnit}
                          </span>
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center rounded-full border border-[#31876D] px-3 py-2 text-sm font-semibold text-[#31876D] transition-colors group-hover:bg-[#31876D] group-hover:text-white sm:px-4">
                        {t("formats.more")}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
