import React from 'react';
import { Shield, Mail, MapPin, Facebook, Twitter, Linkedin, Youtube } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = 2025;

  const footerLinks = {
    product: {
      title: "제품",
      links: [
        { name: "기능", href: "#features" },
        { name: "요금제", href: "#pricing" },
        { name: "API 문서", href: "#" },
        { name: "보안", href: "#" }
      ]
    },
    company: {
      title: "회사",
      links: [
        { name: "회사 소개", href: "#" },
        { name: "팀", href: "#" },
        { name: "채용", href: "#" },
        { name: "뉴스", href: "#" }
      ]
    },
    resources: {
      title: "자료실",
      links: [
        { name: "블로그", href: "#" },
        { name: "가이드", href: "#" },
        { name: "웨비나", href: "#" },
        { name: "케이스 스터디", href: "#" }
      ]
    },
    support: {
      title: "지원",
      links: [
        { name: "고객 지원", href: "#" },
        { name: "FAQ", href: "#" },
        { name: "상태 페이지", href: "#" },
        { name: "개발자 커뮤니티", href: "#" }
      ]
    }
  };

  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* 메인 푸터 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* 브랜드 섹션 */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-2 mb-6">
              <Shield className="h-8 w-8 text-blue-500" />
              <span className="text-2xl font-bold text-white">MirageDefense</span>
            </div>

            <p className="text-gray-400 mb-6 leading-relaxed">
              5분만으로 완성하는 AI 피싱 훈련.<br />
              소기업을 위한 쉽고 강력한 보안 솔루션으로<br />
              직원들의 보안 의식을 높이세요.
            </p>

            {/* 연락처 정보 */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-blue-500" />
                <span className="text-sm">support@miragedefense.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-4 h-4 text-blue-500" />
                <span className="text-sm">서울시 강서구 양천로 24길 16, 1층</span>
              </div>
            </div>

            {/* 소셜 미디어 */}
            <div className="flex space-x-4">
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* 링크 섹션들 */}
          {Object.entries(footerLinks).map(([key, section]) => (
            <div key={key}>
              <h3 className="text-white font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-3">
                {section.links.map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-gray-400 hover:text-white transition-colors text-sm"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 인증 및 보안 배지 */}
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex flex-wrap items-center gap-6 mb-6 md:mb-0">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-400">ISO 27001 인증 준수</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-gray-400">GDPR 준수</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-purple-500" />
                <span className="text-sm text-gray-400">ISMS 인증 준수</span>
              </div>
            </div>

            {/* 언어 선택 */}
            <div className="flex items-center space-x-4">
              <select className="bg-gray-800 border border-gray-700 rounded px-3 py-1 text-sm text-gray-300 focus:outline-none focus:border-blue-500">
                <option value="ko">한국어</option>
                <option value="en">English</option>
                <option value="ja">日本語</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 하단 저작권 */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-gray-400 mb-4 md:mb-0">
              © {currentYear} MirageDefense. All rights reserved.
            </div>

            <div className="flex flex-wrap items-center space-x-6 text-sm">
              <a href="/privacy" className="text-gray-400 hover:text-white transition-colors">
                개인정보처리방침
              </a>
              <a href="/terms" className="text-gray-400 hover:text-white transition-colors">
                이용약관
              </a>
              <a href="/refund" className="text-gray-400 hover:text-white transition-colors">
                환불정책
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                쿠키 정책
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                사업자정보
              </a>
            </div>
          </div>

          {/* 추가 법적 정보 */}
          <div className="mt-4 pt-4 border-t border-gray-800">
            <div className="text-xs text-gray-500 leading-relaxed">
              <p className="mb-2">
                <strong>㈜미라지디펜스</strong> | 사업자등록번호: 869-60-00698 | 통신판매신고: 제2025-서울강서-3228호
              </p>
              <p className="mb-2">
                대표: 손유정 | 대표전화: 010-3092-3656
              </p>
              <p className="mb-2">
                주소: 서울특별시 강서구 양천로 24길 16, 1층
              </p>
              <p>
                MirageDefense는 기업의 정보보안 강화를 위한 피싱 시뮬레이션 서비스를 제공합니다.
                모든 데이터는 국내 데이터센터에서 암호화되어 안전하게 처리됩니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;