import React, { useMemo, useState } from "react";
import { Box, FileText, CreditCard, Truck, Play, MessageSquareText } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui";
import arendaBoksaVideo from "@/video/arenda_boksa.mp4";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

const STEP_ICONS = [Box, FileText, MessageSquareText, CreditCard, Truck];

function StepCard({ Icon, title, text }) {
    return (
        <div className="flex flex-col items-center text-center min-w-0 relative z-10">
            <div className="w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0 rounded-full bg-[#F7F8FA] flex items-center justify-center mb-3 relative z-10">
                <Icon size={22} className="text-[#31876D] sm:w-7 sm:h-7" strokeWidth={1.5} />
            </div>
            <h3 className="font-bold text-[#202422] text-sm sm:text-base mb-1.5">
                {title}
            </h3>
            <p className="text-[#5C625F] text-xs font-normal leading-relaxed">
                {text}
            </p>
        </div>
    );
}

function VideoModal({ open, onOpenChange, videoSrc, unsupportedLabel }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!max-w-[100vw] w-[100vw] sm:w-auto sm:max-w-[95vw] !h-[95vh] sm:!h-auto sm:!min-h-0 p-0 gap-0 overflow-hidden bg-transparent sm:bg-transparent border-0 shadow-none rounded-none [&>button]:text-white [&>button]:hover:text-white [&>button]:sm:bg-black/50 [&>button]:sm:rounded-full">
                <div className="relative w-full h-full min-h-[85vh] sm:min-h-0 sm:flex sm:items-center sm:justify-center">
                    <video
                        src={videoSrc}
                        controls
                        className="block w-full h-full sm:w-auto sm:h-auto sm:max-h-[90vh] sm:max-w-full object-contain"
                        autoPlay
                        playsInline
                    >
                        {unsupportedLabel}
                    </video>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default function QuickBookingSection() {
    const { t, c } = useLocale();
    const [isVideoOpen, setIsVideoOpen] = useState(false);

    const steps = useMemo(() => {
        const defs = c("quickSteps") ?? [];
        return defs.map((step, index) => ({
            Icon: STEP_ICONS[index] ?? Box,
            title: step.title,
            text: step.delivery ? t("delivery.step") : step.text,
        }));
    }, [c, t]);

    return (
        <section className="w-full bg-white py-12 sm:py-16 lg:py-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">

                <h2 className="font-soyuz-grotesk text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-[#202422] font-bold text-center mb-8 sm:mb-10">
                    {t("quick.title")}
                </h2>

                <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8 w-full max-w-6xl mx-auto mb-10 sm:mb-12 lg:before:content-[''] lg:before:absolute lg:before:left-[10%] lg:before:w-[80%] lg:before:top-7 lg:before:h-[2px] lg:before:bg-[#31876D] lg:before:opacity-60 lg:before:z-0">
                    {steps.map((step, i) => (
                        <StepCard key={i} {...step} />
                    ))}
                </div>

                <div className="flex justify-center">
                    <button
                        type="button"
                        onClick={() => setIsVideoOpen(true)}
                        className="inline-flex items-center gap-2 text-[#31876D] font-semibold hover:opacity-80 transition-opacity"
                    >
                        <Play size={18} />
                        {t("quick.watch")}
                    </button>
                </div>
            </div>

            <VideoModal
                open={isVideoOpen}
                onOpenChange={setIsVideoOpen}
                videoSrc={arendaBoksaVideo}
                unsupportedLabel={t("video.unsupported")}
            />
        </section>
    );
}