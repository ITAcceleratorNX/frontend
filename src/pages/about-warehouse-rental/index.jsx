import React, { useMemo, useState } from 'react';
import { Header } from '../../widgets';
import Vector038 from '../../assets/Vector_038.svg';
import Image23 from '../../assets/image_23.webp';
import topVector from '../../assets/Vector_9.png';
import Vector4 from '../../assets/Vector_4.png';
import extraspaceLogo from '../../assets/extraspace_logo.png';
import Footer from '../../widgets/Footer';
import PageSeo from '../../shared/seo/PageSeo';
import {
  PAGE_SEO,
  ABOUT_FAQ_ITEMS,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildSelfStorageJsonLd,
} from '../../shared/seo/pageMeta';

const TWO_GIS_URL = 'https://2gis.kz/almaty/firm/70000001109783334';
const ROUTE_URL =
  'https://2gis.kz/almaty/directions/points/%7C76.900575%2C43.201302%3B?m=76.900575%2C43.201302%2F18';

export default function AboutWarehouseRentPage() {
  const seo = PAGE_SEO.about;
  const warehouses = useMemo(() => [
    {
      id: 3,
      name: "Жилой комплекс «Комфорт Сити»",
      address: "ЖК «Комфорт Сити», проспект Серкебаева, 146, Алматы",
      phone: "+7 778 391 1425",
      workingHours: "Круглосуточно",
      available: true,
      image: extraspaceLogo,
    },
  ], []);

  const [viewMode, setViewMode] = useState('list');

  return (
    <>
      <PageSeo
        title={seo.title}
        description={seo.description}
        path={seo.path}
        jsonLd={[
          buildSelfStorageJsonLd(),
          buildBreadcrumbJsonLd([
            { name: 'Главная', path: '/' },
            { name: 'Об аренде склада', path: seo.path },
          ]),
          buildFaqPageJsonLd(ABOUT_FAQ_ITEMS),
        ]}
        jsonLdId="about"
      />
      <div className="bg-white font-sans">
        <Header />

        {/* Main Section */}
        <div className="relative w-full min-h-[650px] flex flex-col items-center justify-start">
          <img
              src={Image23}
              alt="background"
              className="absolute inset-0 w-full h-full mt-12 object-cover object-center z-10 hidden md:block"
              style={{ minHeight: '650px', height: '100%', width: '100%' }}
          />
          <img src={topVector} alt="top vector" className="absolute top-[-12px] left-0 w-full h-[180px] z-20" />
          <img src={Vector4} alt="bottom vector" className="absolute bottom-[-12px] left-0 w-full h-[200px] z-20" />

          {/* Header Title Over Image */}
          <div className="relative z-30 w-full flex flex-col items-center pt-10 pb-4">
            <div className="flex flex-col items-center justify-center px-4 text-center">
              <div className="flex items-center justify-between w-full max-w-md mx-auto mb-2">
                <img src={Vector038} alt="icon-left" className="w-8 h-8" />
                <div className="flex flex-col items-center">
                  <h1 className="text-[38px] md:text-[50px] font-bold text-[#273655] font-['Montserrat'] tracking-[0.05em] leading-tight uppercase">
                    об аренде
                    <span className="block">склада</span>
                  </h1>
                </div>
                <img src={Vector038} alt="icon-right" className="w-8 h-8" />
              </div>
              <p className="text-[16px] md:text-[18px] text-[#273655] font-['Montserrat'] font-bold">Удобное и безопасное хранение ваших вещей</p>
            </div>
          </div>
        </div>
        {/* Text Block */}
        <section className="relative z-30 w-full flex flex-col items-center mt-[-97px]">
          <div className="w-full px-4 pt-[10px] pb-[50px] bg-white">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-[32px] font-bold text-[#273655] mb-3 font-['DM Sans'] text-left">Ищете надежное и удобное решение для хранения?</h2>
              <p className="text-[14px] text-[#273655] font-medium leading-relaxed font-['Montserrat'] text-left">Компания ExtraSpace предлагает аренду современных складских помещений для бизнеса и частных клиентов. Мы предоставляем склады различного формата — от небольших боксов до просторных помещений — с круглосуточным доступом и охраной.</p>
            </div>
          </div>
        </section>

        {/* Warehouse View Switcher */}
        <section className="w-full flex flex-col items-center justify-center py-10 bg-white mt-[-30px]">
          <h2 className="text-[32px] font-bold text-[#273655] mb-5 text-center">Наши склады</h2>
          <div className="flex flex-row items-center justify-center mb-8 gap-2">
            <div className="flex bg-[#E6E6E6] rounded-full p-1">
              <button
                  className={`px-6 py-1 rounded-full text-[16px] font-semibold focus:outline-none transition-colors duration-200 ${viewMode === 'map' ? 'bg-[#A35656] text-white shadow' : 'bg-transparent text-[#383838]'}`}
                  onClick={() => setViewMode('map')}
                  type="button"
              >
                На карте
              </button>
              <button
                  className={`px-6 py-1 rounded-full text-[16px] font-semibold focus:outline-none transition-colors duration-200 ${viewMode === 'list' ? 'bg-[#A35656] text-white shadow' : 'bg-transparent text-[#383838]'}`}
                  onClick={() => setViewMode('list')}
                  type="button"
              >
                Списком
              </button>
            </div>
          </div>

          <div className="w-full flex justify-center">
            {viewMode === 'map' && (
                <div className="w-full max-w-xl px-8">
                  <div className="flex flex-col gap-4 rounded-3xl border border-[#DCE7E3] bg-white p-6 shadow-lg">
                    <h3 className="text-[18px] font-bold text-[#273655]">ЖК «Комфорт Сити»</h3>
                    <p className="text-[14px] text-[#333]">проспект Серкебаева, 146, Алматы</p>
                    <p className="text-[14px] text-[#333]">Круглосуточно</p>
                    <p className="text-[14px] text-[#333]">Телефон: +7 778 391 1425</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <a
                        href={TWO_GIS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-[#31876D] px-4 text-sm font-semibold text-white"
                      >
                        Открыть в 2ГИС
                      </a>
                      <a
                        href={ROUTE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-[#d5d8e1] px-4 text-sm font-semibold text-[#273655]"
                      >
                        Маршрут
                      </a>
                    </div>
                  </div>
                </div>
            )}

            {viewMode === 'list' && (
                <div className="grid grid-cols-1 gap-6 w-full max-w-xl px-8">
                  {warehouses.map((wh) => (
                      <div key={wh.id} className="flex flex-col bg-white rounded-3xl shadow-lg p-6">
                        <img src={wh.image} alt={wh.name} className="w-24 h-24 object-contain mb-4" />
                        <h3 className="text-[18px] font-bold text-[#273655] mb-2">{wh.name}</h3>
                        <p className="text-[14px] text-[#333] mb-1">{wh.address}</p>
                        <p className="text-[14px] text-[#333] mb-1">Телефон: {wh.phone}</p>
                        <p className="text-[14px] text-[#333]">{wh.workingHours}</p>
                      </div>
                  ))}
                </div>
            )}
          </div>
        </section>
      </div>
      
      <Footer />
    </>
  );
} 