import React, { useEffect, useRef, useState, useCallback } from 'react';
import svgPanZoom from 'svg-pan-zoom';
import megaTowersLayoutData1 from '../assets/mega-towers-1-storage.json';
import megaTowersLayoutData2 from '../assets/mega-towers-2-storage.json';
import mainWarehouseLayoutData from '../assets/Main_Individual_storage.json';
import komfortLayoutData1 from '../assets/ZHK_Komfort_storage.json';
import komfortLayoutData2 from '../assets/second_ZHK_Komfort_storage.json';
import exitIcon from '../assets/exit.png';
import { MEGA_TOWER_CEILING_M } from '../shared/components/MegaTowerVolumeLegend.jsx';

/** Pinch-to-zoom + one-finger pan for mobile (ТЗ §7). */
function createPinchPanEventsHandler() {
  return {
    haltEventListeners: ['touchstart', 'touchend', 'touchmove', 'touchleave', 'touchcancel'],
    init({ svgElement, instance }) {
      let lastDistance = null;
      let lastCenter = null;
      let lastSingle = null;
      let listeners = [];

      const bind = (type, handler, opts) => {
        svgElement.addEventListener(type, handler, opts);
        listeners.push([type, handler, opts]);
      };

      const touchDistance = (touches) =>
        Math.hypot(
          touches[0].clientX - touches[1].clientX,
          touches[0].clientY - touches[1].clientY
        );

      const touchCenter = (touches) => ({
        x: (touches[0].clientX + touches[1].clientX) / 2,
        y: (touches[0].clientY + touches[1].clientY) / 2,
      });

      const toSvgPoint = (clientX, clientY) => {
        const rect = svgElement.getBoundingClientRect();
        return {
          x: clientX - rect.left,
          y: clientY - rect.top,
        };
      };

      bind(
        'touchstart',
        (e) => {
          if (e.touches.length === 2) {
            lastDistance = touchDistance(e.touches);
            lastCenter = touchCenter(e.touches);
            lastSingle = null;
          } else if (e.touches.length === 1) {
            lastSingle = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            lastDistance = null;
            lastCenter = null;
          }
        },
        { passive: true }
      );

      bind(
        'touchmove',
        (e) => {
          if (e.touches.length === 2 && lastDistance != null) {
            e.preventDefault();
            const nextDistance = touchDistance(e.touches);
            const nextCenter = touchCenter(e.touches);
            const scale = nextDistance / lastDistance;
            if (Number.isFinite(scale) && scale > 0) {
              const point = toSvgPoint(nextCenter.x, nextCenter.y);
              instance.zoomAtPoint(instance.getZoom() * scale, point);
            }
            if (lastCenter) {
              instance.panBy({
                x: nextCenter.x - lastCenter.x,
                y: nextCenter.y - lastCenter.y,
              });
            }
            lastDistance = nextDistance;
            lastCenter = nextCenter;
            lastSingle = null;
          } else if (e.touches.length === 1 && lastSingle) {
            e.preventDefault();
            const x = e.touches[0].clientX;
            const y = e.touches[0].clientY;
            instance.panBy({ x: x - lastSingle.x, y: y - lastSingle.y });
            lastSingle = { x, y };
          }
        },
        { passive: false }
      );

      bind(
        'touchend',
        (e) => {
          if (e.touches.length === 1) {
            lastSingle = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            lastDistance = null;
            lastCenter = null;
          } else if (e.touches.length === 0) {
            lastDistance = null;
            lastCenter = null;
            lastSingle = null;
          }
        },
        { passive: true }
      );

      bind(
        'touchcancel',
        () => {
          lastDistance = null;
          lastCenter = null;
          lastSingle = null;
        },
        { passive: true }
      );

      this._destroy = () => {
        listeners.forEach(([type, handler, opts]) => {
          svgElement.removeEventListener(type, handler, opts);
        });
        listeners = [];
      };
    },
    destroy() {
      this._destroy?.();
    },
  };
}

const WarehouseSVGMap = React.forwardRef(({ 
  warehouse,
  storageBoxes = [], 
  onBoxSelect, 
  selectedStorage,
  highlightedBoxes = [],
  selectedMap: initialSelectedMap = 1,
  onMapChange,
  // 'status' — цвета по статусам бокса для кабинета менеджера (Figma 140:1074); по умолчанию — схема бронирования
  palette = 'booking',
  hideMapSelector = false,
  tierTabsAlign = "center",
}, ref) => {
  const svgRef = useRef(null);
  const panZoomRef = useRef(null);
  // Последний автоматически подогнанный вид: пока пользователь не двигал карту, подгоняем её заново при изменении размера блока
  const lastInitialViewRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedMap, setSelectedMap] = useState(initialSelectedMap);
  const animationFrameRef = useRef(null);
  const getPanBoundsRef = useRef(null);
  const constrainPanRef = useRef(null);
  const touchStartRef = useRef(null);
  const isMobileRef = useRef(false);

  const warehouseName = warehouse?.name || '';
  
  // Отслеживаем текущий key SVG (должно быть после определения warehouseName и selectedMap)
  const svgKeyRef = useRef(`${warehouseName}-${selectedMap}`);

  // Детект мобильного устройства
  useEffect(() => {
    if (typeof window !== 'undefined') {
      isMobileRef.current =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0;
    }
  }, []);

  // Определяем размеры и данные в зависимости от склада
  const getWarehouseConfig = (overrideName = null, overrideSelectedMap = null) => {
    const name = (overrideName ?? warehouseName)?.toLowerCase() || '';
    const mapNum = overrideSelectedMap ?? selectedMap;
    
    if (name.includes('mega')) {
      const isFirstMap = mapNum === 1;
      return {
        width: 1192,
        height: 617,
        layoutData: isFirstMap ? megaTowersLayoutData1 : megaTowersLayoutData2,
        viewBox: '0 0 1192 617'
      };
    } else if (name.includes('есентай') || name.includes('esentai')) {
      return {
        width: 1101,
        height: 686,
        layoutData: mainWarehouseLayoutData,
        viewBox: '0 0 1101 686'
      };
    } else if (name.includes('комфорт') || name.includes('komfort')) {
      const isFirstMap = mapNum === 1;
      return {
        width: 960,
        height: 705,
        layoutData: isFirstMap ? komfortLayoutData1 : komfortLayoutData2,
        viewBox: '0 0 960 705'
      };
    }
    
    // Default
    return {
      width: 1192,
      height: 617,
      layoutData: megaTowersLayoutData1,
      viewBox: '0 0 1192 617'
    };
  };

  const config = React.useMemo(() => {
    const cfg = getWarehouseConfig(warehouseName, selectedMap);
    if (import.meta.env.DEV) {
      console.log('📦 Config обновлен:', {
        warehouse: warehouseName,
        map: selectedMap,
        width: cfg.width,
        height: cfg.height,
        boxCount: cfg.layoutData?.length || 0
      });
    }
    return cfg;
  }, [warehouseName, selectedMap]);

  // Функция для вычисления адаптивных minZoom и maxZoom
  const getAdaptiveZoomLimits = useCallback((containerWidth, containerHeight, nameArg = null, mapArg = null) => {
    if (!containerWidth || !containerHeight) {
      return { minZoom: 0.2, maxZoom: 3 };
    }

    const currentConfig = getWarehouseConfig(nameArg ?? warehouseName, mapArg ?? selectedMap);

    const zoomByWidth = (containerWidth * 0.95) / currentConfig.width;
    const zoomByHeight = (containerHeight * 0.95) / currentConfig.height;
    const minZoom = Math.min(zoomByWidth, zoomByHeight, 0.7);
    
    const maxZoom = Math.min(minZoom * 4, 3);
    
    return { 
      minZoom: Math.max(0.2, minZoom),
      maxZoom: Math.max(1.5, maxZoom)
    };
  }, [warehouseName, selectedMap]);

  // Вычисление границ всех боксов для адаптивной окантовки
  const getBoundingBox = useCallback(() => {
    const currentConfig = getWarehouseConfig();
    
    if (!currentConfig.layoutData || currentConfig.layoutData.length === 0) {
      return { minX: 0, minY: 0, maxX: currentConfig.width, maxY: currentConfig.height };
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    currentConfig.layoutData.forEach((box) => {
      if (box.points && box.points.length > 0) {
        for (let i = 0; i < box.points.length; i += 2) {
          const x = box.x + box.points[i];
          const y = box.y + box.points[i + 1];
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      } else {
        const boxMinX = box.x;
        const boxMinY = box.y;
        const boxMaxX = box.x + (box.width || 0);
        const boxMaxY = box.y + (box.height || 0);
        
        minX = Math.min(minX, boxMinX);
        minY = Math.min(minY, boxMinY);
        maxX = Math.max(maxX, boxMaxX);
        maxY = Math.max(maxY, boxMaxY);
      }
    });

    const padding = 20;
    return {
      minX: Math.max(0, minX - padding),
      minY: Math.max(0, minY - padding),
      maxX: Math.min(currentConfig.width, maxX + padding),
      maxY: Math.min(currentConfig.height, maxY + padding)
    };
  }, [warehouseName, selectedMap]);

  // Функция для вычисления оптимальной начальной позиции на основе реальных границ боксов
  const getInitialView = useCallback((nameArg, mapArg, containerWidth, containerHeight) => {
    const name = nameArg?.toLowerCase() || '';

    const currentConfig = getWarehouseConfig(nameArg, mapArg);

    let optimalZoom, optimalPanX, optimalPanY;

    if (name.includes('mega')) {
      // Mega Tower: 615x1195 (высокая, узкая карта)
      const zoomByHeight = (containerHeight * 0.9) / currentConfig.height;
      const zoomByWidth = (containerWidth * 0.9) / currentConfig.width;
      optimalZoom = Math.min(zoomByHeight, zoomByWidth, 1.0);

      const scaledWidth = currentConfig.width * optimalZoom;
      const scaledHeight = currentConfig.height * optimalZoom;
      optimalPanX = (containerWidth - scaledWidth) / 2;
      optimalPanY = (containerHeight - scaledHeight) * 0.1; // 10% отступ сверху

    } else if (name.includes('есентай') || name.includes('esentai')) {
      // Esentai: 1101x686 (широкая, низкая карта)
      const zoomByWidth = (containerWidth * 0.95) / currentConfig.width;
      const zoomByHeight = (containerHeight * 0.95) / currentConfig.height;
      optimalZoom = Math.min(zoomByWidth, zoomByHeight, 1.0);

      const scaledWidth = currentConfig.width * optimalZoom;
      const scaledHeight = currentConfig.height * optimalZoom;
      optimalPanX = (containerWidth - scaledWidth) / 2;
      optimalPanY = (containerHeight - scaledHeight) / 2;

    } else if (name.includes('комфорт') || name.includes('komfort')) {
      // Komfort: очень широкая, низкая карта
      const zoomByWidth = (containerWidth * 0.95) / currentConfig.width;
      const zoomByHeight = (containerHeight * 0.95) / currentConfig.height;
      optimalZoom = Math.min(zoomByWidth, zoomByHeight, 1.0);

      const scaledWidth = currentConfig.width * optimalZoom;
      const scaledHeight = currentConfig.height * optimalZoom;
      optimalPanX = (containerWidth - scaledWidth) / 2;
      optimalPanY = (containerHeight - scaledHeight) / 2;

    } else {
      // Default: используем fit
      const zoomByWidth = (containerWidth * 0.9) / currentConfig.width;
      const zoomByHeight = (containerHeight * 0.9) / currentConfig.height;
      optimalZoom = Math.min(zoomByWidth, zoomByHeight, 1.0);

      const scaledWidth = currentConfig.width * optimalZoom;
      const scaledHeight = currentConfig.height * optimalZoom;
      optimalPanX = (containerWidth - scaledWidth) / 2;
      optimalPanY = (containerHeight - scaledHeight) / 2;
    }

    optimalZoom = Math.max(0.2, Math.min(optimalZoom, 1.0));

    return { zoom: optimalZoom, panX: optimalPanX, panY: optimalPanY };
  }, []);

  // Функция для вычисления границ панорамирования
  const getPanBounds = useCallback(() => {
    if (!panZoomRef.current || !svgRef.current) {
      return { minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity };
    }

    const container = svgRef.current.parentElement;
    if (!container) {
      return { minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity };
    }

    const currentConfig = getWarehouseConfig();

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    const currentZoom = panZoomRef.current.getZoom();
    const scaledWidth = currentConfig.width * currentZoom;
    const scaledHeight = currentConfig.height * currentZoom;
    const isWideMap = currentConfig.width > currentConfig.height * 1.5;

    const zoomLimits = getAdaptiveZoomLimits(containerWidth, containerHeight);
    const minZoom = zoomLimits.minZoom;
    const maxZoom = zoomLimits.maxZoom;
    
    const zoomRange = maxZoom - minZoom;
    const zoomProgress = zoomRange > 0 ? Math.max(0, Math.min(1, (currentZoom - minZoom) / zoomRange)) : 0;
    
    const minMultiplier = 0.3;
    const maxMultiplier = 3.0;
    const paddingMultiplier = minMultiplier + (zoomProgress * (maxMultiplier - minMultiplier));
    
    const basePaddingX = isWideMap ? 80 : 40;
    const basePaddingY = isWideMap ? 80 : 40;

    const paddingX = basePaddingX * paddingMultiplier;
    const paddingY = basePaddingY * paddingMultiplier;

    let minX, maxX, minY, maxY;

    if (scaledWidth > containerWidth) {
      minX = containerWidth - scaledWidth - paddingX;
      maxX = paddingX;
    } else {
      const diffX = containerWidth - scaledWidth;
      minX = -diffX / 2 - paddingX;
      maxX = diffX / 2 + paddingX;
    }

    if (scaledHeight > containerHeight) {
      minY = containerHeight - scaledHeight - paddingY;
      maxY = paddingY;
    } else {
      const diffY = containerHeight - scaledHeight;
      minY = -diffY / 2 - paddingY;
      maxY = diffY / 2 + paddingY;
    }

    return { minX, maxX, minY, maxY };
  }, [warehouseName, selectedMap, getAdaptiveZoomLimits]);

  useEffect(() => {
    getPanBoundsRef.current = getPanBounds;
  }, [getPanBounds]);

  const constrainPan = useCallback((panX, panY) => {
    const bounds = getPanBounds();
    return {
      x: Math.max(bounds.minX, Math.min(bounds.maxX, panX)),
      y: Math.max(bounds.minY, Math.min(bounds.maxY, panY))
    };
  }, [getPanBounds]);

  useEffect(() => {
    constrainPanRef.current = constrainPan;
  }, [constrainPan]);

  // Получение статуса бокса
  const getBoxStatus = useCallback((boxName) => {
    const box = storageBoxes.find(storage => 
      storage.name.toLowerCase() === boxName.toLowerCase() && 
      storage.storage_type === 'INDIVIDUAL'
    );
    return box ? box.status : 'OCCUPIED';
  }, [storageBoxes]);

  // Получение данных бокса
  const getBoxData = useCallback((boxName) => {
    return storageBoxes.find(storage => 
      storage.name.toLowerCase() === boxName.toLowerCase() && 
      storage.storage_type === 'INDIVIDUAL'
    );
  }, [storageBoxes]);

  // Проверка выбранного бокса (включая подсветку от калькулятора)
  const isBoxSelected = useCallback((boxName) => {
    if (selectedStorage?.name?.toLowerCase() === boxName?.toLowerCase()) return true;
    if (Array.isArray(highlightedBoxes) && highlightedBoxes.length > 0) {
      return highlightedBoxes.some(
        (b) => b?.name?.toLowerCase() === boxName?.toLowerCase()
      );
    }
    return false;
  }, [selectedStorage, highlightedBoxes]);

  // Проверка занятости
  const isBoxOccupied = (status) => {
    return status === 'OCCUPIED' || status === 'PENDING';
  };

  // Обработчик клика по боксу
  const handleBoxClick = useCallback((boxName, event) => {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    const boxData = getBoxData(boxName);
    if (boxData && onBoxSelect) {
      onBoxSelect(boxData);
      
      // Figma (мобильная схема, бокс выбран): карта остаётся целиком, без авто-приближения.
      const keepWholeMap = isMobileRef.current && palette !== 'status';
      if (panZoomRef.current && svgRef.current && !keepWholeMap) {
        const currentConfig = getWarehouseConfig(warehouseName, selectedMap);
        const box = currentConfig.layoutData.find(b => 
          b.name.toLowerCase() === boxName.toLowerCase()
        );
        
        if (box) {
          let centerX, centerY;
          
          if (box.points && box.points.length > 0) {
            // Улучшенное вычисление центра полигона
            let sumX = 0, sumY = 0;
            let signedArea = 0;
            const numPoints = box.points.length / 2;
            
            if (numPoints <= 4) {
              for (let i = 0; i < box.points.length; i += 2) {
                sumX += box.points[i];
                sumY += box.points[i + 1];
              }
              centerX = box.x + (sumX / numPoints);
              centerY = box.y + (sumY / numPoints);
            } else {
              // Для сложных полигонов используем центроид
              for (let i = 0; i < box.points.length - 2; i += 2) {
                const x0 = box.points[i];
                const y0 = box.points[i + 1];
                const x1 = box.points[i + 2];
                const y1 = box.points[i + 3];
                const a = x0 * y1 - x1 * y0;
                signedArea += a;
                sumX += (x0 + x1) * a;
                sumY += (y0 + y1) * a;
              }
              // Замыкаем полигон
              const x0 = box.points[box.points.length - 2];
              const y0 = box.points[box.points.length - 1];
              const x1 = box.points[0];
              const y1 = box.points[1];
              const a = x0 * y1 - x1 * y0;
              signedArea += a;
              sumX += (x0 + x1) * a;
              sumY += (y0 + y1) * a;
              
              signedArea *= 0.5;
              if (Math.abs(signedArea) > 0.001) {
                centerX = box.x + (sumX / (6 * signedArea));
                centerY = box.y + (sumY / (6 * signedArea));
              } else {
                // Fallback: простое среднее
                sumX = 0; sumY = 0;
                for (let i = 0; i < box.points.length; i += 2) {
                  sumX += box.points[i];
                  sumY += box.points[i + 1];
                }
                centerX = box.x + (sumX / numPoints);
                centerY = box.y + (sumY / numPoints);
              }
            }
          } else {
            centerX = box.x + (box.width || 0) / 2;
            centerY = box.y + (box.height || 0) / 2;
          }
          
          const container = svgRef.current?.parentElement;
          if (container) {
            const containerWidth = container.clientWidth;
            const containerHeight = container.clientHeight;
            
            const startZoom = panZoomRef.current.getZoom();
            const startPan = panZoomRef.current.getPan();
            const targetZoom = isMobileRef.current ? 1.6 : 2.0;
            
            const viewportCenterX = containerWidth / 2;
            const viewportCenterY = containerHeight / 2;
            
            const targetBoxZoomedX = centerX * targetZoom;
            const targetBoxZoomedY = centerY * targetZoom;
            const targetPanX = viewportCenterX - targetBoxZoomedX;
            const targetPanY = viewportCenterY - targetBoxZoomedY;
            
            if (animationFrameRef.current) {
              cancelAnimationFrame(animationFrameRef.current);
              animationFrameRef.current = null;
            }
            
            const duration = 600;
            const startTime = performance.now();
            
            const easeOutCubic = (t) => {
              return 1 - Math.pow(1 - t, 3);
            };
            
            const animate = (currentTime) => {
              if (!panZoomRef.current) {
                return;
              }
              
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              const eased = easeOutCubic(progress);
              
              const currentZoomValue = startZoom + (targetZoom - startZoom) * eased;
              
              const boxAfterZoomX = centerX * currentZoomValue;
              const boxAfterZoomY = centerY * currentZoomValue;
              
              const neededPanX = viewportCenterX - boxAfterZoomX;
              const neededPanY = viewportCenterY - boxAfterZoomY;
              
              let currentPanX = startPan.x + (neededPanX - startPan.x) * eased;
              let currentPanY = startPan.y + (neededPanY - startPan.y) * eased;
              
              const constrainedPan = constrainPan(currentPanX, currentPanY);
              currentPanX = constrainedPan.x;
              currentPanY = constrainedPan.y;
              
              panZoomRef.current.zoomAtPoint(currentZoomValue, {
                x: viewportCenterX,
                y: viewportCenterY
              });
              
              panZoomRef.current.pan({
                x: currentPanX,
                y: currentPanY
              });
              
              if (progress < 1) {
                animationFrameRef.current = requestAnimationFrame(animate);
              } else {
                panZoomRef.current.zoomAtPoint(targetZoom, {
                  x: viewportCenterX,
                  y: viewportCenterY
                });
                
                const finalConstrainedPan = constrainPan(targetPanX, targetPanY);
                panZoomRef.current.pan({ 
                  x: finalConstrainedPan.x, 
                  y: finalConstrainedPan.y 
                });
                
                animationFrameRef.current = null;
              }
            };
            
            animationFrameRef.current = requestAnimationFrame(animate);
          }
        }
      }
    }
  }, [getBoxData, onBoxSelect, constrainPan, warehouseName, selectedMap, palette]);

  // Инициализация svg-pan-zoom - ТОЛЬКО при первой загрузке компонента
  useEffect(() => {
    if (!svgRef.current || panZoomRef.current || !warehouse) {
      return;
    }

    // Сохраняем текущие значения
    const currentWarehouseName = warehouseName;
    const currentSelectedMap = selectedMap;
    
    if (import.meta.env.DEV) {
      console.log('🎬 Первая инициализация svg-pan-zoom для:', currentWarehouseName);
    }
    
    try {
      const container = svgRef.current.parentElement;
      const containerWidth = container ? container.clientWidth : 800;
      const containerHeight = container ? container.clientHeight : 600;
      const zoomLimits = getAdaptiveZoomLimits(containerWidth, containerHeight, currentWarehouseName, currentSelectedMap);
      
      panZoomRef.current = svgPanZoom(svgRef.current, {
        panEnabled: true,
        controlIconsEnabled: false,
        zoomEnabled: true,
        dblClickZoomEnabled: !isMobileRef.current,
        mouseWheelZoomEnabled: !isMobileRef.current,
        preventMouseEventsDefault: true,
        zoomScaleSensitivity: isMobileRef.current ? 0.08 : 0.2,
        minZoom: zoomLimits.minZoom,
        maxZoom: zoomLimits.maxZoom,
        fit: false,
        contain: false,
        center: false,
        refreshRate: 60,
        customEventsHandler: isMobileRef.current ? createPinchPanEventsHandler() : undefined,
        beforeMouseDown: (e) => e.button === 0,
        beforePan: (oldPan, newPan) => {
          if (!getPanBoundsRef.current) {
            return { x: newPan.x, y: newPan.y };
          }
          
          const bounds = getPanBoundsRef.current();
          const constrainedX = Math.max(bounds.minX, Math.min(bounds.maxX, newPan.x));
          const constrainedY = Math.max(bounds.minY, Math.min(bounds.maxY, newPan.y));
          
          return { x: constrainedX, y: constrainedY };
        },
        onZoom: () => {
          if (panZoomRef.current && constrainPanRef.current) {
            const currentPan = panZoomRef.current.getPan();
            const constrainedPan = constrainPanRef.current(currentPan.x, currentPan.y);
            
            if (constrainedPan.x !== currentPan.x || constrainedPan.y !== currentPan.y) {
              panZoomRef.current.pan({ 
                x: constrainedPan.x, 
                y: constrainedPan.y 
              });
            }
          }
        }
      });
      
      // Применяем начальный вид сразу после создания
      requestAnimationFrame(() => {
        if (panZoomRef.current && svgRef.current) {
          const container = svgRef.current.parentElement;
          if (container) {
            const containerWidth = container.clientWidth;
            const containerHeight = container.clientHeight;
            const initialView = getInitialView(currentWarehouseName, currentSelectedMap, containerWidth, containerHeight);
            
            panZoomRef.current.zoomAtPoint(initialView.zoom, {
              x: containerWidth / 2,
              y: containerHeight / 2
            });
            
            panZoomRef.current.pan({ 
              x: initialView.panX, 
              y: initialView.panY 
            });
            
            lastInitialViewRef.current = { zoom: panZoomRef.current.getZoom(), ...panZoomRef.current.getPan() };
          }
        }
      });
    } catch (error) {
      console.error('Error initializing svg-pan-zoom:', error);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      
      if (panZoomRef.current) {
        try {
          panZoomRef.current.destroy();
        } catch (error) {
          console.error('Error destroying svg-pan-zoom:', error);
        }
        panZoomRef.current = null;
      }
    };
  }, [warehouse]);

  // Вспомогательная функция для инициализации panZoom
  const initPanZoom = useCallback((name, mapNum, container) => {
    if (!svgRef.current) return false;

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    
    if (containerWidth === 0 || containerHeight === 0) {
      return false;
    }
    
    const zoomLimits = getAdaptiveZoomLimits(containerWidth, containerHeight, name, mapNum);

    try {
      // Уничтожаем старый экземпляр, если есть
      if (panZoomRef.current) {
        try {
          panZoomRef.current.destroy();
        } catch (error) {
          // Игнорируем ошибки при уничтожении
        }
        panZoomRef.current = null;
      }

      panZoomRef.current = svgPanZoom(svgRef.current, {
        panEnabled: true,
        controlIconsEnabled: false,
        zoomEnabled: true,
        dblClickZoomEnabled: !isMobileRef.current,
        mouseWheelZoomEnabled: !isMobileRef.current,
        preventMouseEventsDefault: true,
        zoomScaleSensitivity: isMobileRef.current ? 0.08 : 0.2,
        minZoom: zoomLimits.minZoom,
        maxZoom: zoomLimits.maxZoom,
        fit: false,
        contain: false,
        center: false,
        refreshRate: 60,
        customEventsHandler: isMobileRef.current ? createPinchPanEventsHandler() : undefined,
        beforeMouseDown: (e) => e.button === 0,
        beforePan: (oldPan, newPan) => {
          if (!getPanBoundsRef.current) {
            return { x: newPan.x, y: newPan.y };
          }
          const bounds = getPanBoundsRef.current();
          return {
            x: Math.max(bounds.minX, Math.min(bounds.maxX, newPan.x)),
            y: Math.max(bounds.minY, Math.min(bounds.maxY, newPan.y))
          };
        },
        onZoom: () => {
          if (panZoomRef.current && constrainPanRef.current) {
            const currentPan = panZoomRef.current.getPan();
            const constrainedPan = constrainPanRef.current(currentPan.x, currentPan.y);
            if (constrainedPan.x !== currentPan.x || constrainedPan.y !== currentPan.y) {
              panZoomRef.current.pan({ x: constrainedPan.x, y: constrainedPan.y });
            }
          }
        }
      });

      // Применяем начальный вид сразу после создания
      if (panZoomRef.current) {
        const initialView = getInitialView(name, mapNum, containerWidth, containerHeight);
        panZoomRef.current.zoomAtPoint(initialView.zoom, {
          x: containerWidth / 2,
          y: containerHeight / 2
        });
        panZoomRef.current.pan({ 
          x: initialView.panX, 
          y: initialView.panY 
        });
        lastInitialViewRef.current = { zoom: panZoomRef.current.getZoom(), ...panZoomRef.current.getPan() };
        
        if (import.meta.env.DEV) {
          console.log('✅ panZoom успешно инициализирован для:', { name, mapNum });
        }
        return true;
      }
    } catch (error) {
      console.error('Error creating panZoom:', error);
      panZoomRef.current = null;
      return false;
    }
    
    return false;
  }, [getAdaptiveZoomLimits, getInitialView]);

  // Обновление при изменении склада или карты - ПЕРЕСОЗДАЕМ panZoom если SVG изменился
  useEffect(() => {
    if (!svgRef.current || !warehouse) {
      return;
    }

    // Проверяем, изменился ли key SVG (это означает, что React пересоздал элемент)
    const currentKey = `${warehouseName}-${selectedMap}`;
    const needsReinit = panZoomRef.current && svgKeyRef.current !== currentKey;

    if (import.meta.env.DEV) {
      console.log('🔄 Обновление вида карты:', {
        warehouse: warehouseName,
        map: selectedMap,
        currentKey,
        previousKey: svgKeyRef.current,
        needsReinit,
        hasPanZoom: !!panZoomRef.current
      });
    }

    // Если SVG изменился (из-за key), пересоздаем panZoom
    if (needsReinit) {
      if (import.meta.env.DEV) {
        console.log('🔄 SVG key изменился - пересоздаем panZoom');
      }
      
      // Обновляем отслеживаемый key
      svgKeyRef.current = currentKey;
      
      // Используем двойной requestAnimationFrame для надежного ожидания обновления DOM
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!svgRef.current) {
            if (import.meta.env.DEV) {
              console.warn('SVG ref is null after DOM update');
            }
            return;
          }
          
          const container = svgRef.current.parentElement;
          if (!container) {
            console.error('Map container not found');
            return;
          }

          // Если контейнер еще не имеет размеров, ждем еще немного
          if (container.clientWidth === 0 || container.clientHeight === 0) {
            setTimeout(() => {
              if (svgRef.current) {
                const retryContainer = svgRef.current.parentElement;
                if (retryContainer && retryContainer.clientWidth > 0 && retryContainer.clientHeight > 0) {
                  initPanZoom(warehouseName, selectedMap, retryContainer);
                }
              }
            }, 100);
            return;
          }

          initPanZoom(warehouseName, selectedMap, container);
        });
      });
      
      return; // Выходим, чтобы не применять вид дважды
    }

    // Если panZoom не существует, но должен быть - инициализируем
    if (!panZoomRef.current && svgRef.current) {
      const container = svgRef.current.parentElement;
      if (container && container.clientWidth > 0 && container.clientHeight > 0) {
        svgKeyRef.current = currentKey;
        initPanZoom(warehouseName, selectedMap, container);
        return;
      }
    }

    // Применяем начальный вид для существующего panZoom
    if (panZoomRef.current && svgRef.current) {
      requestAnimationFrame(() => {
        if (panZoomRef.current && svgRef.current) {
          const container = svgRef.current.parentElement;
          if (container) {
            const containerWidth = container.clientWidth;
            const containerHeight = container.clientHeight;
            
            // Обновляем zoom limits
            const zoomLimits = getAdaptiveZoomLimits(containerWidth, containerHeight, warehouseName, selectedMap);
            try {
              panZoomRef.current.updateBBox();
              panZoomRef.current.setMinZoom(zoomLimits.minZoom);
              panZoomRef.current.setMaxZoom(zoomLimits.maxZoom);
            } catch (error) {
              console.error('Error updating panZoom limits:', error);
              // Если обновление не удалось, переинициализируем
              svgKeyRef.current = currentKey;
              initPanZoom(warehouseName, selectedMap, container);
              return;
            }
            
            // Применяем начальный вид
            const initialView = getInitialView(warehouseName, selectedMap, containerWidth, containerHeight);
            
            if (import.meta.env.DEV) {
              console.log('🎯 Применение начального вида:', {
                zoom: initialView.zoom,
                panX: initialView.panX,
                panY: initialView.panY
              });
            }
            
            try {
              panZoomRef.current.zoomAtPoint(initialView.zoom, {
                x: containerWidth / 2,
                y: containerHeight / 2
              });
              
              panZoomRef.current.pan({ 
                x: initialView.panX, 
                y: initialView.panY 
              });
              
              lastInitialViewRef.current = { zoom: panZoomRef.current.getZoom(), ...panZoomRef.current.getPan() };
            } catch (error) {
              console.error('Error applying initial view:', error);
              // Если применение не удалось, переинициализируем
              svgKeyRef.current = currentKey;
              initPanZoom(warehouseName, selectedMap, container);
            }
          }
        }
      });
    }
  }, [warehouseName, selectedMap, warehouse, getAdaptiveZoomLimits, getInitialView, initPanZoom]);

  useEffect(() => {
    if (initialSelectedMap !== selectedMap) {
      setSelectedMap(initialSelectedMap);
    }
  }, [initialSelectedMap]);

  // Блок со схемой может поменять высоту после первой подгонки (догрузились данные, шрифты).
  // Если вид не менялся пользователем, подгоняем карту под новый размер, чтобы её не обрезало.
  useEffect(() => {
    const container = svgRef.current?.parentElement;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const pz = panZoomRef.current;
        const last = lastInitialViewRef.current;
        if (!pz || !last || !container.clientWidth || !container.clientHeight) return;
        const pan = pz.getPan();
        const untouched =
          Math.abs(pz.getZoom() - last.zoom) < 0.001 &&
          Math.abs(pan.x - last.x) < 1 &&
          Math.abs(pan.y - last.y) < 1;
        if (!untouched) return;
        const view = getInitialView(warehouseName, selectedMap, container.clientWidth, container.clientHeight);
        try {
          pz.zoomAtPoint(view.zoom, { x: container.clientWidth / 2, y: container.clientHeight / 2 });
          pz.pan({ x: view.panX, y: view.panY });
          lastInitialViewRef.current = { zoom: pz.getZoom(), ...pz.getPan() };
        } catch {
          // карта ещё не готова — оставляем как есть
        }
      });
    });
    observer.observe(container);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [warehouseName, selectedMap, getInitialView]);

  // Обработчик изменения размера окна
  useEffect(() => {
    const handleResize = () => {
      if (panZoomRef.current && svgRef.current) {
        const container = svgRef.current.parentElement;
        if (container) {
          const containerWidth = container.clientWidth;
          const containerHeight = container.clientHeight;
          const zoomLimits = getAdaptiveZoomLimits(containerWidth, containerHeight);
          
          const currentZoom = panZoomRef.current.getZoom();
          if (currentZoom < zoomLimits.minZoom) {
            panZoomRef.current.zoomAtPoint(zoomLimits.minZoom, {
              x: containerWidth / 2,
              y: containerHeight / 2
            });
          } else if (currentZoom > zoomLimits.maxZoom) {
            panZoomRef.current.zoomAtPoint(zoomLimits.maxZoom, {
              x: containerWidth / 2,
              y: containerHeight / 2
            });
          }
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [getAdaptiveZoomLimits]);

  // Получение цветов для бокса
  const getBoxColors = (boxName) => {
    const status = getBoxStatus(boxName);
    const isSelected = isBoxSelected(boxName);
    const isHovered = hoveredId === boxName;
    const isOccupied = isBoxOccupied(status);

    if (palette === 'status') {
      const known = Boolean(getBoxData(boxName));
      const tone = !known
        ? { fill: '#c9cfcc', text: '#374151' }
        : status === 'VACANT'
          ? { fill: '#9ed5c4', text: '#004743' }
          : status === 'PENDING'
            ? { fill: '#f5c451', text: '#4a3500' }
            : { fill: '#008675', text: '#ffffff' };
      return {
        fillColor: tone.fill,
        strokeColor: isSelected ? '#ffffff' : isHovered ? '#ffffff' : 'rgba(0,0,0,0.12)',
        strokeWidth: isSelected ? 4 : isHovered ? 2.5 : 1,
        textColor: tone.text,
        isOccupied,
      };
    }

    let fillColor, strokeColor, strokeWidth, textColor;

    // Figma: туалет — тёмно-серый без замка
    if (/^(wc|туалет)$/i.test(String(boxName).trim())) {
      return { fillColor: '#4A5466', strokeColor: '#4A5466', strokeWidth: 1, textColor: '#C9CED6', isOccupied };
    }

    // Figma: свободный — тёмно-зелёный, занятый — серый с замком, выбранный — белый
    if (isSelected) {
      fillColor = isOccupied ? '#7D8996' : '#FFFFFF';
      strokeColor = '#FFFFFF';
      strokeWidth = 3;
      textColor = isOccupied ? '#FFFFFF' : '#07574F';
    } else if (isHovered) {
      fillColor = isOccupied ? '#7D8996' : '#0D7A6B';
      strokeColor = '#FFFFFF';
      strokeWidth = 2;
      textColor = '#FFFFFF';
    } else {
      fillColor = isOccupied ? '#8E99A6' : '#07574F';
      strokeColor = isOccupied ? '#8E99A6' : '#07574F';
      strokeWidth = 1;
      textColor = isOccupied ? '#F3F5F7' : '#FFFFFF';
    }

    return { fillColor, strokeColor, strokeWidth, textColor, isOccupied };
  };

  // Вычисление центра для полигонов
  const getPolygonCenter = (points, x, y) => {
    if (!points || points.length === 0) return { x: 0, y: 0 };
    let sumX = 0, sumY = 0;
    for (let i = 0; i < points.length; i += 2) {
      sumX += points[i];
      sumY += points[i + 1];
    }
    return {
      x: x + (sumX / (points.length / 2)),
      y: y + (sumY / (points.length / 2))
    };
  };

  // Обработчик изменения карты для Комфорт и Mega Towers
  const handleMapChange = (mapNumber) => {
    setSelectedMap(mapNumber);
    if (onMapChange) {
      onMapChange(mapNumber);
    }
  };

  const isKomfortWarehouse = warehouseName?.includes('Комфорт') || warehouseName?.includes('Komfort');
  const isMegaWarehouse = warehouseName?.toLowerCase().includes('mega towers') || warehouseName?.toLowerCase().includes('mega tower') || warehouseName?.toLowerCase().includes('mega');

  // Если нет склада или это CLOUD склад, не рендерим карту
  if (!warehouse || warehouse.type === 'CLOUD') {
    return null;
  }

  // Проверяем, есть ли layoutData для этого склада
  if (!config.layoutData || config.layoutData.length === 0) {
    return (
      <div style={{
        minHeight: '220px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        color: '#6B6B6B'
      }}>
        Для выбранного склада пока нет схемы. Пожалуйста, свяжитесь с менеджером для подробной информации.
      </div>
    );
  }

  // Функции зума для использования через ref
  const handleZoomIn = useCallback(() => {
    if (panZoomRef.current && svgRef.current) {
      const container = svgRef.current.parentElement;
      if (container) {
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const zoomLimits = getAdaptiveZoomLimits(containerWidth, containerHeight);
        const currentZoom = panZoomRef.current.getZoom();
        const newZoom = Math.min(currentZoom * 1.2, zoomLimits.maxZoom);
        
        panZoomRef.current.zoomAtPoint(newZoom, {
          x: containerWidth / 2,
          y: containerHeight / 2
        });
      }
    }
  }, [getAdaptiveZoomLimits]);

  const handleZoomOut = useCallback(() => {
    if (panZoomRef.current && svgRef.current) {
      const container = svgRef.current.parentElement;
      if (container) {
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const zoomLimits = getAdaptiveZoomLimits(containerWidth, containerHeight);
        const currentZoom = panZoomRef.current.getZoom();
        const newZoom = Math.max(currentZoom / 1.2, zoomLimits.minZoom);
        
        panZoomRef.current.zoomAtPoint(newZoom, {
          x: containerWidth / 2,
          y: containerHeight / 2
        });
      }
    }
  }, [getAdaptiveZoomLimits]);

  // Expose zoom functions via ref
  React.useImperativeHandle(ref, () => ({
    zoomIn: handleZoomIn,
    zoomOut: handleZoomOut
  }));

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      overflow: 'hidden', 
      position: 'relative',
      perspective: '1200px',
      perspectiveOrigin: '50% 50%'
    }}>
      {/* Селектор карт для Комфорт и Mega Towers - вверху слева */}
      {(isKomfortWarehouse || isMegaWarehouse) && !hideMapSelector && (
        <div style={{
          position: 'absolute',
          top: '16px',
          left: tierTabsAlign === 'start' ? '12px' : '50%',
          transform: tierTabsAlign === 'start' ? 'none' : 'translateX(-50%)',
          zIndex: 10,
          display: 'inline-flex',
          gap: '8px'
        }}>
          {[1, 2].map((mapNumber) => {
            const isActive = selectedMap === mapNumber;
            return (
              <button
                key={mapNumber}
                onClick={() => handleMapChange(mapNumber)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  whiteSpace: 'nowrap',
                  background: isActive ? '#FFFFFF' : 'transparent',
                  color: isActive ? '#1F5E4B' : 'white',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontFamily: 'Montserrat, sans-serif',
                  transition: 'all 0.2s',
                  border: '2px solid white',
                  boxShadow: isActive ? '0 2px 8px rgba(0, 0, 0, 0.15)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.target.style.background = 'rgba(255, 255, 255, 0.15)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.target.style.background = 'transparent';
                  }
                }}
                aria-pressed={isActive}
              >
                {(isMegaWarehouse || isKomfortWarehouse) ? `Ярус ${mapNumber}` : `Карта ${mapNumber}`}
              </button>
            );
          })}
        </div>
      )}

      <svg
        key={`${warehouseName}-${selectedMap}`}
        ref={svgRef}
        width={config.width}
        height={config.height}
        viewBox={config.viewBox}
        style={{ 
          display: 'block', 
          cursor: 'grab',
          transform: 'rotateX(30deg)',
          transformStyle: 'preserve-3d',
          transformOrigin: 'center center',
          touchAction: 'none'
        }}
        onMouseDown={(e) => {
          if (e.target.tagName === 'svg' || e.target.classList.contains('box-rect') || e.target.classList.contains('box-polygon')) {
            if (svgRef.current) {
              svgRef.current.style.cursor = 'grabbing';
            }
          }
        }}
        onMouseUp={() => {
          if (svgRef.current) {
            svgRef.current.style.cursor = 'grab';
          }
        }}
      >
        <defs>
          {/* ClipPath для закругления углов изображений выхода */}
          <clipPath id="roundedExitClip" clipPathUnits="objectBoundingBox">
            <rect x="0" y="0" width="1" height="1" rx="0.2" ry="0.2" />
          </clipPath>
          <clipPath id="roundedExitSmallClip" clipPathUnits="objectBoundingBox">
            <rect x="0" y="0" width="1" height="1" rx="0.2" ry="0.2" />
          </clipPath>
          <clipPath id="roundedExitTinyClip" clipPathUnits="objectBoundingBox">
            <rect x="0" y="0" width="1" height="1" rx="0.2" ry="0.2" />
          </clipPath>
        </defs>
        <g>
          {/* Адаптивная окантовка вокруг всех боксов */}
          {(() => {
            const bounds = getBoundingBox();
            const width = bounds.maxX - bounds.minX;
            const height = bounds.maxY - bounds.minY;
            
            return (
              <rect
                x={bounds.minX}
                y={bounds.minY}
                width={width}
                height={height}
                fill={palette === 'status' ? '#3a4441' : '#C5E0DB'}
                stroke="none"
                rx="8"
                style={{ pointerEvents: 'none' }}
              />
            );
          })()}
          
          {/* Рендеринг боксов */}
          {config.layoutData.map((box) => {
            const { fillColor, strokeColor, strokeWidth, textColor, isOccupied } = getBoxColors(box.name);
            const boxData = getBoxData(box.name);
            const boxStatus = boxData?.status ?? getBoxStatus(box.name);
            const showBookedLock = boxStatus === 'PENDING';
            // Замок у занятых боксов на схеме бронирования (как в Figma)
            const isServiceRoom = /^(wc|туалет)$/i.test(String(box.name).trim());
            const showInlineLock = palette !== 'status' && isOccupied && !isServiceRoom;
            const labelHalfWidth = String(box.name).length * 5;
            
            let centerX, centerY;
            
            if (box.points && box.points.length > 0) {
              const center = getPolygonCenter(box.points, box.x, box.y);
              centerX = center.x;
              centerY = center.y;
            } else {
              centerX = box.x + (box.width || 0) / 2;
              centerY = box.y + (box.height || 0) / 2;
            }

            return (
              <g key={box.name}>
                {box.points && box.points.length > 0 ? (
                  <polygon
                    className="box-polygon"
                    points={box.points.map((p, i) => {
                      if (i % 2 === 0) {
                        return box.x + p;
                      } else {
                        return box.y + p;
                      }
                    }).join(' ')}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    style={{ 
                      cursor: 'pointer',
                      filter: isBoxSelected(box.name) ? 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.6))' : 'none',
                      transition: 'all 0.2s ease',
                      touchAction: 'manipulation'
                    }}
                    onClick={(e) => handleBoxClick(box.name, e)}
                    onTouchStart={(e) => {
                      touchStartRef.current = {
                        x: e.touches[0].clientX,
                        y: e.touches[0].clientY,
                        time: Date.now()
                      };
                    }}
                    onTouchEnd={(e) => {
                      if (touchStartRef.current) {
                        const touchEnd = e.changedTouches[0];
                        const deltaX = Math.abs(touchEnd.clientX - touchStartRef.current.x);
                        const deltaY = Math.abs(touchEnd.clientY - touchStartRef.current.y);
                        const deltaTime = Date.now() - touchStartRef.current.time;
                        
                        // Если движение было небольшое и быстрое - это клик
                        if (deltaX < 10 && deltaY < 10 && deltaTime < 300) {
                          handleBoxClick(box.name, e);
                        }
                        touchStartRef.current = null;
                      }
                    }}
                    onMouseEnter={() => setHoveredId(box.name)}
                    onMouseLeave={() => setHoveredId(null)}
                  />
                ) : (
                  <rect
                    className="box-rect"
                    x={box.x}
                    y={box.y}
                    width={box.width || 0}
                    height={box.height || 0}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    rx="4"
                    style={{ 
                      cursor: 'pointer',
                      filter: isBoxSelected(box.name) ? 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.6))' : 'none',
                      transition: 'all 0.2s ease',
                      touchAction: 'manipulation'
                    }}
                    onClick={(e) => handleBoxClick(box.name, e)}
                    onTouchStart={(e) => {
                      touchStartRef.current = {
                        x: e.touches[0].clientX,
                        y: e.touches[0].clientY,
                        time: Date.now()
                      };
                    }}
                    onTouchEnd={(e) => {
                      if (touchStartRef.current) {
                        const touchEnd = e.changedTouches[0];
                        const deltaX = Math.abs(touchEnd.clientX - touchStartRef.current.x);
                        const deltaY = Math.abs(touchEnd.clientY - touchStartRef.current.y);
                        const deltaTime = Date.now() - touchStartRef.current.time;
                        
                        // Если движение было небольшое и быстрое - это клик
                        if (deltaX < 10 && deltaY < 10 && deltaTime < 300) {
                          handleBoxClick(box.name, e);
                        }
                        touchStartRef.current = null;
                      }
                    }}
                    onMouseEnter={() => setHoveredId(box.name)}
                    onMouseLeave={() => setHoveredId(null)}
                  />
                )}
                
                {/* Название бокса */}
                <text
                  x={showInlineLock ? centerX - 7 : centerX}
                  y={centerY}
                  textAnchor="middle"
                  fontSize="16"
                  fontFamily="Montserrat, sans-serif"
                  fontWeight="bold"
                  fill={textColor}
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {box.name}
                </text>
                {showInlineLock && (
                  <g
                    transform={`translate(${centerX - 7 + labelHalfWidth + 3}, ${centerY - 12})`}
                    style={{ pointerEvents: 'none' }}
                    aria-hidden="true"
                  >
                    <path
                      d="M3 6 V4.2 a3.5 3.5 0 0 1 7 0 V6"
                      fill="none"
                      stroke={textColor}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <rect x="1" y="6" width="11" height="8" rx="2" fill="none" stroke={textColor} strokeWidth="1.6" />
                  </g>
                )}
                
                {/* Информация при hover: Mega Tower — площадь и объём (× высота потолков) */}
                {(hoveredId === box.name || isBoxSelected(box?.name)) && boxData && !showInlineLock && (
                  showBookedLock ? (
                    <g style={{ pointerEvents: 'none', userSelect: 'none' }}>
                      <rect
                        x={centerX - 8}
                        y={centerY + 10}
                        width="16"
                        height="11"
                        rx="2.5"
                        fill={textColor}
                        opacity="0.95"
                      />
                      <path
                        d={`M ${centerX - 4.5} ${centerY + 10} v-3.2 a 4.5 4.5 0 0 1 9 0 v3.2`}
                        fill="none"
                        stroke={textColor}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        opacity="0.95"
                      />
                      <circle
                        cx={centerX}
                        cy={centerY + 15.5}
                        r="1.2"
                        fill={fillColor}
                      />
                    </g>
                  ) : isMegaWarehouse ? (
                    <text
                      x={centerX}
                      y={centerY + 20}
                      textAnchor="middle"
                      fontSize="11"
                      fontFamily="Montserrat, sans-serif"
                      fill={textColor}
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      <tspan x={centerX} dy="0">
                        {(() => {
                          const raw = parseFloat(boxData.available_volume ?? boxData.volume);
                          if (!Number.isFinite(raw)) return '';
                          const m2 = Math.round(raw * 100) / 100;
                          const s = Number.isInteger(m2) ? String(m2) : String(m2).replace('.', ',');
                          return `${s} м²`;
                        })()}
                      </tspan>
                      <tspan x={centerX} dy="13">
                        {(() => {
                          const raw = parseFloat(boxData.available_volume ?? boxData.volume);
                          if (!Number.isFinite(raw)) return '';
                          const m3 = Math.round(raw * MEGA_TOWER_CEILING_M * 100) / 100;
                          const s = Number.isInteger(m3) ? String(m3) : String(m3).replace('.', ',');
                          return `${s} м³`;
                        })()}
                      </tspan>
                    </text>
                  ) : (
                    <text
                      x={centerX}
                      y={centerY + 22}
                      textAnchor="middle"
                      fontSize="12"
                      fontFamily="Montserrat, sans-serif"
                      fill={textColor}
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      {boxData.available_volume || boxData.volume || ''} м²
                    </text>
                  )
                )}
              </g>
            );
          })}
          
          {/* Входные группы для карты Есентай */}
          {(warehouseName?.toLowerCase().includes('есентай') || warehouseName?.toLowerCase().includes('esentai')) && (
            <>
              {/* Первый вход: Top-Center - между блоками 37 и 38 */}
              <g clipPath="url(#roundedExitClip)">
                <image
                  x={600 - 25}
                  y={5}
                  width={50}
                  height={50}
                  href={exitIcon}
                  style={{ pointerEvents: 'none' }}
                />
              </g>
              {/* Второй вход: Top-Right - над блоком 1 */}
              <g clipPath="url(#roundedExitTinyClip)">
                <image
                  x={1068}
                  y={4}
                  width={32}
                  height={32}
                  href={exitIcon}
                  style={{ pointerEvents: 'none' }}
                />
              </g>
            </>
          )}
          
          {/* Входные группы для карты Mega Tower Almaty ярус 1 */}
          {(warehouseName?.toLowerCase().includes('mega') && selectedMap === 1) && (
            <>
              {/* Вход: Top-Right - на правой стене, справа от блока 1 */}
              <g clipPath="url(#roundedExitClip)">
                <image
                  x={1133}
                  y={120}
                  width={50}
                  height={50}
                  href={exitIcon}
                  style={{ pointerEvents: 'none' }}
                />
              </g>
            </>
          )}
          
          {/* Входные группы для карты Комфорт сити */}
          {(warehouseName?.toLowerCase().includes('комфорт') || warehouseName?.toLowerCase().includes('komfort')) && (
            <>
              {/* Ярус 1: между блоками 102 и 152 */}
              {selectedMap === 1 && (
                <g clipPath="url(#roundedExitSmallClip)">
                  <image
                    x={850}
                    y={544}
                    width={40}
                    height={40}
                    href={exitIcon}
                    style={{ pointerEvents: 'none' }}
                  />
                </g>
              )}
              {/* Ярус 2: между блоками 103 и 153 */}
              {selectedMap === 2 && (
                <g clipPath="url(#roundedExitSmallClip)">
                  <image
                    x={850}
                    y={544}
                    width={40}
                    height={40}
                    href={exitIcon}
                    style={{ pointerEvents: 'none' }}
                  />
                </g>
              )}
            </>
          )}
        </g>
      </svg>
    </div>
  );
});

WarehouseSVGMap.displayName = 'WarehouseSVGMap';

export default WarehouseSVGMap;

