import React, { useState, useEffect, useCallback, memo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Menu, X, ChevronDown } from 'lucide-react';

interface HeaderProps {
  isScrolled?: boolean;
}

const Header: React.FC<HeaderProps> = ({ isScrolled = false }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false);
  const [isMobileProductOpen, setIsMobileProductOpen] = useState(false);
  const [scrolled, setScrolled] = useState(isScrolled);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      const isScrolledNow = window.scrollY > 50;
      setScrolled(isScrolledNow);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = useCallback((href: string) => {
    setIsMobileMenuOpen(false);

    // If clicking pricing anchor link on homepage, scroll to section
    if (href === '#pricing' && location.pathname === '/') {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    // If it's a page route (starts with /), navigate
    if (href.startsWith('/')) {
      navigate(href);
      return;
    }

    // If we're not on homepage, navigate to homepage first with hash
    if (location.pathname !== '/') {
      navigate('/' + href);
      return;
    }

    // Otherwise, scroll to element on current page
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [navigate, location]);

  return (
    <header className={`fixed w-full z-50 transition-all duration-300 ${
      scrolled ? 'bg-white/95 backdrop-blur-sm shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* 로고 */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <img src="/logo-icon.svg" alt="MirageDefense" className="h-8 w-8" />
              <span className={`text-xl font-bold ${scrolled ? 'text-gray-900' : 'text-gray-900'}`}>
                MirageDefense
              </span>
            </Link>
          </div>

          {/* 데스크탑 네비게이션 */}
          <nav className="hidden md:flex space-x-8 items-center">
            {/* 제품 드롭다운 */}
            <div
              className="relative"
              onMouseEnter={() => setIsProductDropdownOpen(true)}
              onMouseLeave={() => setIsProductDropdownOpen(false)}
            >
              <button
                className={`${scrolled ? 'text-gray-600 hover:text-blue-600' : 'text-gray-700 hover:text-blue-600'} transition-colors font-medium flex items-center py-2`}
              >
                제품
                <ChevronDown className="ml-1 h-4 w-4" />
              </button>

              {/* 드롭다운 메뉴 */}
              {isProductDropdownOpen && (
                <div className="absolute left-0 top-full pt-2 z-50">
                  <div className="w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
                    <Link
                      to="/products/phishing-training"
                      className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <div className="font-medium">피싱 훈련</div>
                      <div className="text-xs text-gray-500 mt-1">모의 피싱 공격으로 직원 보안 의식 강화</div>
                    </Link>
                    <Link
                      to="/products/domain-monitoring"
                      className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <div className="font-medium">도메인 모니터링</div>
                      <div className="text-xs text-gray-500 mt-1">브랜드 보호 및 타이포스쿼팅 탐지</div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => handleNavClick('#process')}
              className={`${scrolled ? 'text-gray-600 hover:text-blue-600' : 'text-gray-700 hover:text-blue-600'} transition-colors font-medium`}
            >
              시작방법
            </button>
            <button
              onClick={() => handleNavClick('#pricing')}
              className={`${scrolled ? 'text-gray-600 hover:text-blue-600' : 'text-gray-700 hover:text-blue-600'} transition-colors font-medium`}
            >
              요금제
            </button>
            <button
              onClick={() => handleNavClick('#testimonials')}
              className={`${scrolled ? 'text-gray-600 hover:text-blue-600' : 'text-gray-700 hover:text-blue-600'} transition-colors font-medium`}
            >
              고객사례
            </button>
          </nav>

          {/* CTA 버튼 */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/login" className={`${scrolled ? 'text-gray-600 hover:text-blue-600' : 'text-gray-700 hover:text-blue-600'} transition-colors font-medium`}>
              로그인
            </Link>
            <Link to="/auth" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 font-semibold">
              회원가입
            </Link>
          </div>

          {/* 모바일 메뉴 버튼 */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`${scrolled ? 'text-gray-600' : 'text-gray-700'} hover:text-blue-600 transition-colors`}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* 모바일 메뉴 */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200 shadow-lg">
              {/* 제품 메뉴 */}
              <div>
                <button
                  onClick={() => setIsMobileProductOpen(!isMobileProductOpen)}
                  className="flex items-center justify-between w-full px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors font-medium"
                >
                  제품
                  <ChevronDown className={`h-4 w-4 transition-transform ${isMobileProductOpen ? 'rotate-180' : ''}`} />
                </button>
                {isMobileProductOpen && (
                  <div className="ml-4 mt-1 space-y-1">
                    <Link
                      to="/products/phishing-training"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block px-3 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    >
                      피싱 훈련
                    </Link>
                    <Link
                      to="/products/domain-monitoring"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block px-3 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    >
                      도메인 모니터링
                    </Link>
                  </div>
                )}
              </div>
              <button
                onClick={() => handleNavClick('#process')}
                className="block px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors w-full text-left font-medium"
              >
                시작방법
              </button>
              <button
                onClick={() => handleNavClick('#pricing')}
                className="block px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors w-full text-left font-medium"
              >
                요금제
              </button>
              <button
                onClick={() => handleNavClick('#testimonials')}
                className="block px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors w-full text-left font-medium"
              >
                고객사례
              </button>
              <div className="border-t border-gray-200 pt-3 mt-3">
                <Link to="/login" className="block px-3 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors w-full text-left font-medium mb-2">
                  로그인
                </Link>
                <Link to="/auth" className="block w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-center">
                  회원가입
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default memo(Header);