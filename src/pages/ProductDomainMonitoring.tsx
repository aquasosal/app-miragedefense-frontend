import { Link } from 'react-router-dom';
import { Globe, Search, AlertTriangle, Mail, Database, CheckCircle, ArrowRight, Zap } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const ProductDomainMonitoring = () => {
  return (
    <div className="min-h-screen bg-white">
      <Header isScrolled={true} />

      {/* Hero Section */}
      <section className="pt-24 pb-16 bg-gradient-to-br from-green-50 via-white to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium mb-6">
                <Globe className="h-4 w-4 mr-2" />
                도메인 모니터링 솔루션
              </div>
              <h1 className="text-5xl font-bold text-gray-900 mb-6">
                브랜드를 보호하고<br />
                <span className="text-green-600">도메인 위협</span>을 차단하세요
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                타이포스쿼팅, 서브도메인 취약점, 이메일 스푸핑을 실시간으로 모니터링하고
                브랜드 침해로부터 조직을 보호하세요.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/auth"
                  className="inline-flex items-center justify-center px-8 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all transform hover:scale-105 font-semibold text-lg"
                >
                  시작하기
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-green-600 hover:text-green-600 transition-all font-semibold text-lg"
                >
                  자세히 알아보기
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl shadow-2xl flex items-center justify-center">
                <Globe className="h-48 w-48 text-white opacity-20" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">99%</div>
              <div className="text-gray-600">위협 탐지율</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">24/7</div>
              <div className="text-gray-600">실시간 모니터링</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">10분</div>
              <div className="text-gray-600">스캔 완료 시간</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">즉시</div>
              <div className="text-gray-600">위협 알림</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              강력한 도메인 보안 기능
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              포괄적인 도메인 모니터링으로 브랜드를 보호하세요
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">타이포스쿼팅 탐지</h3>
              <p className="text-gray-600">
                유사 도메인을 자동으로 발견하고 피싱 사이트를 조기에 차단합니다.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Search className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">서브도메인 스캔</h3>
              <p className="text-gray-600">
                숨겨진 서브도메인과 취약점을 자동으로 발견하여 보안 위험을 최소화합니다.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Mail className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">이메일 보안 검증</h3>
              <p className="text-gray-600">
                SPF, DKIM, DMARC 설정을 자동으로 검증하여 이메일 스푸핑을 방지합니다.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Database className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">SSL/TLS 모니터링</h3>
              <p className="text-gray-600">
                인증서 만료일을 추적하고 SSL/TLS 설정 오류를 사전에 감지합니다.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-yellow-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">실시간 알림</h3>
              <p className="text-gray-600">
                새로운 위협 발견 시 이메일, 웹훅을 통해 즉시 알림을 받습니다.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <CheckCircle className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">상세 리포트</h3>
              <p className="text-gray-600">
                발견된 위협과 취약점에 대한 상세한 분석 리포트를 제공합니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              간단한 3단계 프로세스
            </h2>
            <p className="text-xl text-gray-600">
              5분 만에 도메인 보안 모니터링을 시작하세요
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">도메인 등록</h3>
              <p className="text-gray-600">
                보호할 도메인을 등록하고 모니터링 범위를 설정하세요.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">자동 스캔</h3>
              <p className="text-gray-600">
                AI 기반 스캐너가 자동으로 위협을 탐지하고 분석합니다.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">위협 대응</h3>
              <p className="text-gray-600">
                발견된 위협에 대한 상세 리포트를 받고 즉시 조치하세요.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm font-bold mb-4">
              <Zap className="h-4 w-4 mr-2" />
              런칭 특별가 20% 할인
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              합리적인 가격으로 시작하세요
            </h2>
            <p className="text-xl text-gray-600">
              조직 규모에 맞는 플랜을 선택하세요
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* 스타터 */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200 hover:border-green-500 transition-all">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">스타터</h3>
              <div className="mb-6">
                <div className="flex items-baseline">
                  <span className="text-gray-400 line-through mr-2">₩25,000</span>
                  <span className="text-4xl font-bold text-gray-900">₩20,000</span>
                  <span className="text-gray-600 ml-2">/월</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">도메인 3개</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">월 10회 스캔</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">기본 리포트</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">이메일 알림</span>
                </li>
              </ul>
              <Link
                to="/auth"
                className="block w-full text-center px-6 py-3 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 transition-colors font-semibold"
              >
                시작하기
              </Link>
            </div>

            {/* 프로페셔널 */}
            <div className="bg-white rounded-xl shadow-2xl p-8 border-2 border-green-600 relative transform scale-105">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-4 py-1 rounded-full text-sm font-bold">
                추천
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">프로페셔널</h3>
              <div className="mb-6">
                <div className="flex items-baseline">
                  <span className="text-gray-400 line-through mr-2">₩62,500</span>
                  <span className="text-4xl font-bold text-gray-900">₩50,000</span>
                  <span className="text-gray-600 ml-2">/월</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">도메인 10개</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">월 50회 스캔</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">고급 리포트</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">웹훅 알림</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">스캔 비교 기능</span>
                </li>
              </ul>
              <Link
                to="/auth"
                className="block w-full text-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
              >
                시작하기
              </Link>
            </div>

            {/* 엔터프라이즈 */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-gray-200 hover:border-green-500 transition-all">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">엔터프라이즈</h3>
              <div className="mb-6">
                <div className="flex items-baseline">
                  <span className="text-gray-400 line-through mr-2">₩125,000</span>
                  <span className="text-4xl font-bold text-gray-900">₩100,000</span>
                  <span className="text-gray-600 ml-2">/월</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">무제한 도메인</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">무제한 스캔</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">API 액세스</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">전담 지원</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">커스텀 리포트</span>
                </li>
              </ul>
              <Link
                to="/auth"
                className="block w-full text-center px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-semibold"
              >
                시작하기
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-green-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-8">
            지금 바로 도메인 보안을 강화하세요
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/auth"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-green-600 rounded-lg hover:bg-gray-100 transition-all transform hover:scale-105 font-semibold text-lg"
            >
              시작하기
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ProductDomainMonitoring;
