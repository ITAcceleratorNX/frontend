import React, { useState, useEffect } from 'react';
import { Header } from '../../widgets';
import Footer from '../../widgets/Footer';
import PageSeo from '../../shared/seo/PageSeo.jsx';
import {
  OFFER_TITLE,
  OFFER_SUBTITLE,
  OFFER_SECTIONS,
} from './offerContent.js';

const PublicOfferPage = () => {
  const [activeSection, setActiveSection] = useState(OFFER_SECTIONS[0]?.id || 'section1');

  useEffect(() => {
    const handleScroll = () => {
      const headerHeight = 96;
      const scrollPosition = window.scrollY + headerHeight;
      for (let i = OFFER_SECTIONS.length - 1; i >= 0; i--) {
        const element = document.getElementById(OFFER_SECTIONS[i].id);
        if (element && element.offsetTop <= scrollPosition) {
          setActiveSection(OFFER_SECTIONS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const headerHeight = 96;
      window.scrollTo({
        top: element.offsetTop - headerHeight,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PageSeo
        title="Публичная оферта · Extra Space"
        description="Условия хранения вещей в Extra Space: договор, оплата, сроки и ответственность сторон. ТОО «Valar Group»."
        path="/public-offer"
      />
      <style>{`
        html {
          scroll-behavior: smooth;
          scrollbar-width: thin;
          scrollbar-color: #00A991 #F0F9FF;
        }
        html::-webkit-scrollbar { width: 12px; }
        html::-webkit-scrollbar-track { background: #F0F9FF; border-radius: 10px; }
        html::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #00A991 0%, #008B7A 100%);
          border-radius: 10px;
          border: 2px solid #F0F9FF;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #F0F9FF; border-radius: 10px; margin: 4px 0; }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #00A991 0%, #008B7A 100%);
          border-radius: 10px;
        }
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #00A991 #F0F9FF;
        }
      `}</style>
      <Header />
      
      <div className="bg-gradient-to-r from-[#E0F2FE] to-white py-16 px-4">
        <div className="container mx-auto max-w-6xl text-center">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#273655] mb-4 font-['Montserrat'] leading-tight">
            {OFFER_TITLE}
          </h1>
          <p className="text-sm md:text-base text-[#273655] font-['Montserrat']">
            {OFFER_SUBTITLE}
          </p>
        </div>
      </div>

      <div className="flex-1 bg-white">
        <div className="container mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-col lg:flex-row gap-8">
            <aside className="lg:w-64 flex-shrink-0">
              <nav className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar" aria-label="Оглавление оферты">
                <ul className="space-y-2">
                  {OFFER_SECTIONS.map((section) => (
                    <li key={section.id}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(section.id)}
                        className={`w-full text-left px-4 py-2 rounded transition-colors font-['Montserrat'] text-sm ${
                          activeSection === section.id
                            ? 'text-[#00A991] font-semibold'
                            : 'text-[#273655] hover:text-[#00A991] hover:bg-gray-50'
                        }`}
                      >
                        {section.num}. {section.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            <div className="flex-1 font-['Montserrat'] text-[#273655]">
              {OFFER_SECTIONS.map((section) => (
                <section key={section.id} id={section.id} className="mb-12 scroll-mt-24">
                  <h2 className="text-2xl md:text-3xl font-bold mb-6">
                    {section.num}. {section.title}
                  </h2>
                  <div className="space-y-4 text-sm md:text-base leading-relaxed">
                    {section.blocks.map((block, idx) => {
                      if (block.type === 'ul') {
                        return (
                          <ul key={idx} className="list-disc pl-6 space-y-2">
                            {block.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        );
                      }
                      return <p key={idx}>{block.text}</p>;
                    })}
                </div>
              </section>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default PublicOfferPage;
