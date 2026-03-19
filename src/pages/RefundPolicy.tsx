import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Clock, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const RefundPolicy = () => {
  return (
    <div className="bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* 뒤로가기 */}
        <Link to="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          홈으로 돌아가기
        </Link>

        <div className="bg-white p-8 shadow-lg rounded-lg">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">환불 정책</h1>
          <p className="text-sm text-gray-500 mb-8">시행일: 2024년 11월 1일 | 최종 수정: 2024년 11월 26일</p>

          <div className="prose prose-lg max-w-none">
            {/* 요약 박스 */}
            <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg mb-8">
              <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
                <AlertCircle className="w-5 h-5 mr-2" />
                환불 정책 요약
              </h3>
              <ul className="space-y-2 text-blue-800">
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-0.5" />
                  <span><strong>구독 서비스:</strong> 결제 후 7일 이내, 서비스 미사용 시 전액 환불</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-0.5" />
                  <span><strong>원타임 패키지:</strong> 첫 캠페인 발송 전까지 전액 환불 가능</span>
                </li>
                <li className="flex items-start">
                  <Clock className="w-5 h-5 mr-2 text-orange-600 flex-shrink-0 mt-0.5" />
                  <span><strong>환불 처리:</strong> 신청 후 영업일 기준 3~5일 소요</span>
                </li>
              </ul>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제1조 (목적)</h2>
            <p>본 환불 정책은 ㈜미라지디펜스(이하 '회사')가 제공하는 MirageDefense 피싱 훈련 시뮬레이션 서비스(이하 '서비스')의 결제 및 환불에 관한 사항을 규정함을 목적으로 합니다.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제2조 (정기 구독 서비스 환불)</h2>
            <p>정기 구독 서비스(스타터, 그로스, 비즈니스 플랜)의 환불은 다음과 같이 처리됩니다.</p>

            <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">1. 전액 환불 조건</h3>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <ul className="space-y-2">
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>결제일로부터 7일 이내</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>피싱 캠페인을 1회도 발송하지 않은 경우</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>AI 템플릿 생성 기능을 사용하지 않은 경우</span>
                </li>
              </ul>
            </div>

            <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">2. 부분 환불 (연간 구독)</h3>
            <p>연간 구독 중도 해지 시, 다음과 같이 부분 환불이 가능합니다:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>사용한 개월 수를 월간 요금으로 계산 후 차액 환불</li>
              <li>연간 할인 혜택(20%)은 환불 시 적용되지 않음</li>
              <li>환불 금액 = 연간 결제 금액 - (월간 요금 × 사용 개월 수)</li>
            </ul>
            <div className="bg-gray-100 rounded-lg p-4 text-sm">
              <strong>예시:</strong> 그로스 연간 플랜(₩4,680,000) 결제 후 3개월 사용 시<br/>
              환불 금액 = ₩4,680,000 - (₩490,000 × 3개월) = ₩3,210,000
            </div>

            <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">3. 환불 불가 조건</h3>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <ul className="space-y-2">
                <li className="flex items-start">
                  <XCircle className="w-5 h-5 mr-2 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>결제일로부터 7일 경과 후 (월간 구독)</span>
                </li>
                <li className="flex items-start">
                  <XCircle className="w-5 h-5 mr-2 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>피싱 캠페인을 1회 이상 발송한 경우</span>
                </li>
                <li className="flex items-start">
                  <XCircle className="w-5 h-5 mr-2 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>프로모션 또는 특별 할인 적용 결제</span>
                </li>
                <li className="flex items-start">
                  <XCircle className="w-5 h-5 mr-2 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>이용약관 위반으로 인한 서비스 제한</span>
                </li>
              </ul>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제3조 (원타임 패키지 환불)</h2>
            <p>1회성 결제 상품인 원타임 패키지(₩3,500,000)의 환불은 다음과 같이 처리됩니다.</p>

            <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">1. 전액 환불 조건</h3>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>첫 번째 캠페인 발송 전까지 전액 환불 가능</li>
              <li>결제일로부터 30일 이내</li>
            </ul>

            <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">2. 부분 환불</h3>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>1회 캠페인 발송 후: 50% 환불 (₩1,750,000)</li>
              <li>2회 캠페인 모두 발송 후: 환불 불가</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제4조 (엔터프라이즈 플랜)</h2>
            <p>엔터프라이즈 플랜의 환불은 개별 계약 조건에 따릅니다. 계약서에 명시된 환불 조항을 우선 적용하며, 명시되지 않은 사항은 본 정책을 따릅니다.</p>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제5조 (환불 절차)</h2>
            <div className="bg-gray-50 rounded-lg p-6 mb-4">
              <ol className="space-y-4">
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm font-semibold">1</span>
                  <div>
                    <strong>환불 신청</strong>
                    <p className="text-gray-600 text-sm mt-1">고객센터 이메일 또는 서비스 내 '문의하기'를 통해 환불 신청</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm font-semibold">2</span>
                  <div>
                    <strong>환불 검토</strong>
                    <p className="text-gray-600 text-sm mt-1">환불 조건 충족 여부 확인 (영업일 기준 1~2일)</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm font-semibold">3</span>
                  <div>
                    <strong>환불 승인</strong>
                    <p className="text-gray-600 text-sm mt-1">환불 승인 및 고객 통보</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mr-3 text-sm font-semibold">4</span>
                  <div>
                    <strong>환불 처리</strong>
                    <p className="text-gray-600 text-sm mt-1">결제 수단에 따라 3~5영업일 내 환불 완료</p>
                  </div>
                </li>
              </ol>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제6조 (환불 금액 지급)</h2>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li><strong>신용카드:</strong> 카드사 정책에 따라 3~5영업일 내 승인 취소</li>
              <li><strong>계좌이체:</strong> 환불 신청 시 기재한 계좌로 3영업일 내 입금</li>
              <li><strong>기타 결제 수단:</strong> 해당 결제 수단의 환불 정책에 따름</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제7조 (구독 취소)</h2>
            <p>환불 없이 다음 결제 주기부터 구독을 취소하고자 하는 경우:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>서비스 내 '계정 설정 → 구독 관리'에서 직접 취소 가능</li>
              <li>다음 결제일 전까지 취소 시 추가 결제 없이 해지</li>
              <li>현재 결제 기간까지는 서비스 이용 가능</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제8조 (특별 사유로 인한 환불)</h2>
            <p>다음의 경우 환불 정책과 관계없이 전액 환불이 가능합니다:</p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>회사의 귀책 사유로 서비스를 제공하지 못한 경우</li>
              <li>서비스의 중대한 오류로 인해 정상적인 이용이 불가능한 경우</li>
              <li>법령에 의해 환불이 요구되는 경우</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">제9조 (정책 변경)</h2>
            <p>회사는 관련 법령의 변경 또는 서비스 정책 변경에 따라 본 환불 정책을 변경할 수 있습니다. 변경 시 최소 7일 전에 서비스 내 공지사항을 통해 안내드립니다.</p>

            {/* 문의 정보 */}
            <div className="mt-12 p-6 bg-gray-50 border border-gray-200 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">환불 문의</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Mail className="w-5 h-5 text-gray-500 mr-3" />
                  <span>이메일: <a href="mailto:support@miragedefense.com" className="text-blue-600 hover:underline">support@miragedefense.com</a></span>
                </div>
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-gray-500 mr-3" />
                  <span>전화: 02-1234-5678 (평일 09:00~18:00)</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-gray-500 mr-3" />
                  <span>환불 처리 시간: 영업일 기준 3~5일</span>
                </div>
              </div>
            </div>

            {/* 관련 링크 */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">관련 정책</h3>
              <div className="flex flex-wrap gap-4">
                <Link to="/terms" className="text-blue-600 hover:underline">이용약관</Link>
                <Link to="/privacy" className="text-blue-600 hover:underline">개인정보처리방침</Link>
                <Link to="/pricing" className="text-blue-600 hover:underline">요금제 안내</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefundPolicy;
