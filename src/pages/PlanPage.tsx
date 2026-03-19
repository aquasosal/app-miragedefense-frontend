import DashboardLayout from '../layouts/DashboardLayout';
import PricingSection from '../components/PricingSection';

const PlanPage = () => {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* 페이지 헤더 */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">요금제 & 결제</h1>
          <p className="text-gray-600 mt-2">우리 회사에 맞는 요금제를 선택하세요</p>
        </div>

        {/* Pricing Section */}
        <div className="-mx-4">
          <PricingSection isInDashboard={true} />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PlanPage;
