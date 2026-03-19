import React from 'react';
import { BarChart3, TrendingUp, Users, Mail, Shield, AlertTriangle } from 'lucide-react';

const MockDashboard: React.FC = () => {
  return (
    <div className="relative">
      {/* 대시보드 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Shield className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">피싱 훈련 대시보드</h3>
        </div>
        <div className="text-sm text-gray-500">실시간 업데이트</div>
      </div>

      {/* 통계 카드들 */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-600 text-sm font-medium">전송 완료</p>
              <p className="text-2xl font-bold text-blue-900">95%</p>
            </div>
            <Mail className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-600 text-sm font-medium">참여율</p>
              <p className="text-2xl font-bold text-green-900">87%</p>
            </div>
            <Users className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-50 to-red-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-600 text-sm font-medium">클릭률</p>
              <p className="text-2xl font-bold text-red-900">23%</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-600 text-sm font-medium">개선도</p>
              <p className="text-2xl font-bold text-purple-900">+42%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* 차트 영역 */}
      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-gray-700">부서별 클릭률 분석</h4>
          <BarChart3 className="w-4 h-4 text-gray-500" />
        </div>

        {/* 간단한 막대 차트 */}
        <div className="space-y-3">
          <div className="flex items-center">
            <div className="w-16 text-xs text-gray-600">영업팀</div>
            <div className="flex-1 bg-gray-200 rounded-full h-2 mx-2">
              <div className="bg-red-500 h-2 rounded-full" style={{ width: '35%' }}></div>
            </div>
            <div className="w-8 text-xs text-gray-600">35%</div>
          </div>

          <div className="flex items-center">
            <div className="w-16 text-xs text-gray-600">개발팀</div>
            <div className="flex-1 bg-gray-200 rounded-full h-2 mx-2">
              <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '18%' }}></div>
            </div>
            <div className="w-8 text-xs text-gray-600">18%</div>
          </div>

          <div className="flex items-center">
            <div className="w-16 text-xs text-gray-600">총무팀</div>
            <div className="flex-1 bg-gray-200 rounded-full h-2 mx-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '12%' }}></div>
            </div>
            <div className="w-8 text-xs text-gray-600">12%</div>
          </div>
        </div>
      </div>

      {/* 최근 활동 */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">최근 활동</h4>
        <div className="space-y-2">
          <div className="flex items-center space-x-3 text-xs">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-gray-600">김대리님이 교육을 완료했습니다.</span>
            <span className="text-gray-400">방금</span>
          </div>
          <div className="flex items-center space-x-3 text-xs">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <span className="text-gray-600">이과장님이 피싱 링크를 클릭했습니다.</span>
            <span className="text-gray-400">5분 전</span>
          </div>
          <div className="flex items-center space-x-3 text-xs">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span className="text-gray-600">새로운 캠페인이 시작되었습니다.</span>
            <span className="text-gray-400">1시간 전</span>
          </div>
        </div>
      </div>

      {/* 떠 있는 알림 */}
      <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">
        실시간
      </div>
    </div>
  );
};

export default MockDashboard;