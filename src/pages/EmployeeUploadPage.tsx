import React from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import EmployeeUpload from '../components/EmployeeUpload';

const EmployeeUploadPage: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* 페이지 헤더 */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">대상자 관리</h1>
          <p className="text-gray-600 mt-2">훈련 대상자 목록을 업로드하고 관리하세요</p>
        </div>

        {/* 직원 업로드 컴포넌트 */}
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <EmployeeUpload
            onUploadComplete={(employeeCount, employees) => {
              console.log(`✅ Uploaded ${employeeCount} employees`, employees);
            }}
            onCampaignLaunch={(campaignId) => {
              console.log(`🚀 Campaign launched: ${campaignId}`);
            }}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmployeeUploadPage;
