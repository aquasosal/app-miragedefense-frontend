import React from 'react';
import Header from '../components/Header';
import PricingSection from '../components/PricingSection';
import Footer from '../components/Footer';
import CTASection from '../components/CTASection';

const PricingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Page Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            요금제 안내
          </h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            우리 회사 규모에 딱 맞는 요금제를 선택하세요.
            <br />
            숨겨진 비용 없이 투명하게 제공됩니다.
          </p>
        </div>
      </div>

      {/* Pricing Section */}
      <PricingSection />

      {/* CTA Section */}
      <CTASection />

      <Footer />
    </div>
  );
};

export default PricingPage;
