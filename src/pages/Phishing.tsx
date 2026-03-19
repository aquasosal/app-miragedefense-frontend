import DashboardLayout from '../layouts/DashboardLayout';
import PhishingTraining from '../phishing-training/PhishingTraining';

const Phishing = () => {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* 페이지 헤더 */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">피싱 훈련</h1>
          <p className="text-gray-600 mt-2">직원들의 보안 의식을 높이는 피싱 시뮬레이션</p>
        </div>

        {/* 피싱 훈련 콘텐츠 */}
        <PhishingTraining />
      </div>
    </DashboardLayout>
  );
};

export default Phishing;