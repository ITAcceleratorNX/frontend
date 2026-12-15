import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Box, KeyRound, Luggage } from "lucide-react";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

const EXPLAINER_ICONS = [KeyRound, Box, Luggage];

export default function StorageFormatsExplainerSection() {
  const { t, c } = useLocale();

  const explainerItems = useMemo(() => {
    const blocks = c("formatExplainer") ?? [];
    return blocks.map((item, index) => ({
      ...item,
      Icon: EXPLAINER_ICONS[index] ?? Box,
    }));
  }, [c]);

  return (
    <section className="w-full bg-white py-12 sm:py-14 lg:py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="lg:col-span-5">
            <h2 className="font-soyuz-grotesk text-3xl font-bold lowercase leading-tight text-[#202422] sm:text-4xl md:text-5xl">
              {t("explainer.title")}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#5C625F] sm:text-base">
              {t("explainer.lead")}
            </p>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {explainerItems.map((item, index) => (
              <motion.article
                key={item.title}
                className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.35, delay: index * 0.1, ease: "easeOut" }}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3F5F4]">
                    <item.Icon className="h-5 w-5 text-green-normal" aria-hidden />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#202422] sm:text-lg">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#5C625F] sm:text-[15px]">{item.text}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}