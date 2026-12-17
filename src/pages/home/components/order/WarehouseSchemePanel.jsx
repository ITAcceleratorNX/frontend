import React, {memo} from "react";
import { Dropdown } from "../../../../shared/components/Dropdown.jsx";
import BoxCalculator from "./BoxCalculator.jsx";
import { useLocale } from "@/shared/context/LocaleContext.jsx";

function WarehouseSchemePanel({ dropdownItems = [],
                                  selectedWarehouse = "",
                                  setSelectedWarehouse,
                                  mapRef,
                                  renderWarehouseScheme,
                                  storageBoxes = [],
                                  selectedMap = 1,
                                  onHighlightedBoxes,
                                  onBoxSelect,
                                  initialSearchSize,
                              }) {
    const { t } = useLocale();

    return (
        <div
            className="flex aspect-[756/696] min-h-[420px] w-full flex-col rounded-2xl max-lg:aspect-auto max-lg:min-h-0 max-lg:!p-4"
            style={{
                background: "linear-gradient(to bottom, #58AB8E 0%, #3F8A6E 100%)",
                padding: "24px",
                borderRadius: "28px",
                position: "relative",
                minHeight: 0,
                overflow: "hidden",
            }}
        >
            {/* header controls */}
            <div
                className="mb-2 flex items-center gap-3 flex-wrap justify-center"
                style={{ position: "relative", zIndex: 1, flexShrink: 0 }}
            >
                <div className="w-fit [&_button]:bg-transparent [&_button]:text-white [&_button]:border-2 [&_button]:border-white [&_button]:rounded-full [&_button]:hover:bg-white/10 [&_svg]:text-white">
                    <Dropdown
                      items={Array.isArray(dropdownItems) ? dropdownItems : []}
                      value={selectedWarehouse ? (selectedWarehouse.id ?? selectedWarehouse.value) : undefined}
                      onChange={(_, item) => setSelectedWarehouse(item)}
                      placeholder={t('booking.chooseWarehouse')}
                      searchable={false}
                      getKey={(w) => w.id}
                      getLabel={(w) => w.name}
                      getDescription={(w) => w.address}
                      className="bg-transparent text-white border-2 border-white rounded-full hover:bg-white/10 w-auto min-w-[200px]"
                      popoverProps={{ className: "p-0" }}
                    />
                </div>

                {/* zoom buttons */}
                <div className="flex gap-2 flex-shrink-0 max-lg:hidden">
                    <button
                        onClick={() => mapRef?.current?.zoomIn?.()}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#CFE8DD] text-xl font-bold text-[#1F5E4B] transition-colors hover:!translate-y-0 hover:bg-[#BFE0D2] hover:!shadow-none"
                        aria-label={t('map.zoomIn')}
                    >
                        +
                    </button>

                    <button
                        onClick={() => mapRef?.current?.zoomOut?.()}
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#CFE8DD] text-xl font-bold text-[#1F5E4B] transition-colors hover:!translate-y-0 hover:bg-[#BFE0D2] hover:!shadow-none"
                        aria-label={t('map.zoomOut')}
                    >
                        −
                    </button>
                </div>
            </div>

            <BoxCalculator
                storageBoxes={storageBoxes}
                selectedWarehouse={selectedWarehouse}
                selectedMap={selectedMap}
                onHighlightedBoxes={onHighlightedBoxes}
                onBoxSelect={onBoxSelect}
                initialSearchSize={initialSearchSize}
            />

            <div className="relative z-0 h-full min-h-0 w-full min-w-0 flex-1 max-lg:aspect-[20/17] max-lg:h-auto max-lg:flex-none">
                <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
                    {renderWarehouseScheme({ isFullscreen: true })}
                </div>
                {/* Figma mobile: zoom buttons in the tier row */}
                <div className="absolute right-2 top-4 z-10 flex gap-2 lg:hidden">
                    <button
                        onClick={() => mapRef?.current?.zoomIn?.()}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#CFE8DD] text-xl font-bold text-[#1F5E4B] transition-colors hover:!translate-y-0 hover:bg-[#BFE0D2] hover:!shadow-none"
                        aria-label={t('map.zoomIn')}
                    >
                        +
                    </button>

                    <button
                        onClick={() => mapRef?.current?.zoomOut?.()}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#CFE8DD] text-xl font-bold text-[#1F5E4B] transition-colors hover:!translate-y-0 hover:bg-[#BFE0D2] hover:!shadow-none"
                        aria-label={t('map.zoomOut')}
                    >
                        −
                    </button>
                </div>
            </div>
            <p className="pointer-events-none mt-3 shrink-0 px-3 text-center text-[11px] font-medium text-white/85 lg:hidden">
                {t('map.pinchHint')}
            </p>
        </div>
    );
}

export default memo(WarehouseSchemePanel);