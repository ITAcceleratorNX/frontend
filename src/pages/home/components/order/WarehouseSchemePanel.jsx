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
            className="flex aspect-square min-h-[420px] w-full flex-col rounded-2xl max-lg:aspect-auto max-lg:h-[70vh] max-lg:max-h-[720px]"
            style={{
                background: "linear-gradient(to bottom, #00A991 0%, #31876D 100%)",
                padding: "20px",
                borderRadius: "20px",
                boxShadow: "0 10px 40px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)",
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
                <div className="flex gap-2 flex-shrink-0">
                    <button
                        onClick={() => mapRef?.current?.zoomIn?.()}
                        className="w-10 h-10 rounded-full bg-[#A8E6CF] text-gray-600 flex items-center justify-center hover:bg-[#90D4B8] transition-colors shadow-md font-bold text-xl"
                        aria-label={t('map.zoomIn')}
                    >
                        +
                    </button>

                    <button
                        onClick={() => mapRef?.current?.zoomOut?.()}
                        className="w-10 h-10 rounded-full bg-[#A8E6CF] text-gray-600 flex items-center justify-center hover:bg-[#90D4B8] transition-colors shadow-md font-bold text-xl"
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

            <div className="flex-1 w-full h-full min-h-0 min-w-0 relative z-0">
                <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
                    {renderWarehouseScheme({ isFullscreen: true })}
                </div>
                <p className="pointer-events-none absolute bottom-3 left-0 right-0 px-3 text-center text-[11px] font-medium text-white/90 drop-shadow lg:hidden">
                    {t('map.pinchHint')}
                </p>
            </div>
        </div>
    );
}

export default memo(WarehouseSchemePanel);