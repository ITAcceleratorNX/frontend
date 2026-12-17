import React from "react";
import { cn } from "@/shared/lib/utils";

const VOLUMES = [1, 2, 3, 4];

export default function VolumePills({ value, onChange, className }) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {VOLUMES.map((m) => {
        const active = value === m;
        return (
          <button
            key={m}
            type="button"
            onClick={() => onChange(m)}
            className={cn(
              "h-10 min-w-[3.75rem] rounded-full px-4 text-sm font-semibold transition-colors duration-200",
              "hover:!translate-y-0 hover:!shadow-none active:scale-[0.98]",
              active
                ? "bg-[#31876D] text-white"
                : "bg-[#ECEFEE] text-[#3D4542] hover:bg-[#E1E6E3]"
            )}
          >
            {m} м²
          </button>
        );
      })}
    </div>
  );
}
