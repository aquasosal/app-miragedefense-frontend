import React, { useState } from 'react';
import { Shield, BarChart3, FileText, User, Settings, LogOut, ChevronDown, ChevronRight, HelpCircle, Menu, X, PanelLeftClose, PanelLeftOpen, Lock, Users, CreditCard, Activity, FileBarChart, Globe, Bug, Pin, Mail } from 'lucide-react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import PaymentRequiredModal from '../components/PaymentRequiredModal';

interface NavigationItem {
  name: string;
  href: string;
  icon?: React.ComponentType<any>; // 하위 메뉴는 아이콘 없을 수 있음
  current: boolean;
  description: string;
  requiresSubscription?: boolean;
}

interface ExpandableMenuItem {
  name: string;
  icon: React.ComponentType<any>;
  description: string;
  items?: NavigationItem[]; // 직접 링크 아이템
  subMenus?: ExpandableMenuItem[]; // 중첩된 하위 메뉴
  requiresSubscription?: boolean;
}

interface NavigationCategory {
  name: string;
  icon: React.ComponentType<any>;
  expandableMenus: ExpandableMenuItem[];
}

const getNavigation = (currentPath: string) => {
  // 대시보드 (단일 메뉴)
  const dashboardItem: NavigationItem = {
    name: '대시보드',
    href: '/dashboard',
    icon: BarChart3,
    current: currentPath === '/dashboard',
    description: '전체 현황 및 통계',
    requiresSubscription: true
  };

  // 카테고리들
  const categories: NavigationCategory[] = [
    {
      name: '보안 교육',
      icon: Shield,
      expandableMenus: [
        {
          name: '스팸메일훈련',
          icon: Mail,
          description: '시뮬레이션 기반 보안 훈련',
          requiresSubscription: true,
          items: [
            {
              name: '캠페인 관리',
              href: '/phishing',
              current: currentPath === '/phishing',
              description: '피싱 캠페인 생성 및 관리',
              requiresSubscription: true
            },
            {
              name: '대상자 관리',
              href: '/employees',
              current: currentPath === '/employees',
              description: '직원 목록 업로드 및 관리',
              requiresSubscription: true
            },
            {
              name: '템플릿 라이브러리',
              href: '/templates',
              current: currentPath === '/templates' || currentPath.startsWith('/templates/'),
              description: 'AI 템플릿 및 커스터마이징',
              requiresSubscription: false
            }
          ]
        }
      ]
    },
    {
      name: '위협 모니터링',
      icon: Activity,
      expandableMenus: [
        {
          name: '위협 인텔리전스',
          icon: Activity,
          description: '실시간 피싱 위협 동향',
          requiresSubscription: false,
          items: [
            {
              name: '위협 인텔리전스',
              href: '/threat-intelligence',
              current: currentPath === '/threat-intelligence',
              description: '실시간 피싱 위협 동향',
              requiresSubscription: false
            }
          ]
        },
        {
          name: '도메인 모니터링',
          icon: Globe,
          description: '도메인 보안 및 타이포스쿼팅 탐지',
          requiresSubscription: true,
          items: [
            {
              name: '도메인 모니터링',
              href: '/domain-monitoring',
              current: currentPath === '/domain-monitoring' || currentPath.startsWith('/domain-monitoring/'),
              description: '도메인 보안 및 타이포스쿼팅 탐지',
              requiresSubscription: true
            }
          ]
        }
      ]
    },
    {
      name: '취약점 진단',
      icon: Bug,
      expandableMenus: [
        {
          name: '취약점 스캔',
          icon: Bug,
          description: 'CVE 취약점 탐지 및 기술 스택 분석',
          requiresSubscription: true,
          items: [
            {
              name: '취약점 스캔',
              href: '/vuln-scan',
              current: currentPath === '/vuln-scan' || currentPath.startsWith('/vuln-scan/'),
              description: 'CVE 취약점 탐지 및 기술 스택 분석',
              requiresSubscription: true
            }
          ]
        }
      ]
    }
  ];

  // 하단 메뉴 아이템
  const bottomMenuItems: NavigationItem[] = [
    {
      name: '리포팅 센터',
      href: '/reports',
      icon: FileBarChart,
      current: currentPath === '/reports',
      description: '통합 리포트 및 분석',
      requiresSubscription: true
    },
    {
      name: '요금제 & 결제',
      href: '/plan',
      icon: CreditCard,
      current: currentPath === '/plan',
      description: '요금제 선택 및 결제 관리',
      requiresSubscription: false
    }
  ];

  return { dashboardItem, categories, bottomMenuItems };
};

const AccountInfo = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="relative border-t border-gray-200 pt-4">
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center w-full px-3 py-3 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
      >
        <div className="flex items-center flex-1">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <User className="h-5 w-5 text-white" />
          </div>
          <div className="ml-3 text-left">
            <p className="text-sm font-medium text-gray-900">{user?.name || '사용자'}</p>
            <p className="text-xs text-gray-500">{user?.email || 'user@company.com'}</p>
          </div>
        </div>
        <ChevronDown className="h-4 w-4 text-gray-400" />
      </button>

      {isDropdownOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="py-1">
            <Link
              to="/settings"
              className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <Settings className="h-4 w-4 mr-2" />
              설정
            </Link>
            <hr className="my-1" />
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4 mr-2" />
              로그아웃
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const Sidebar = ({ isMobileMenuOpen, setIsMobileMenuOpen, isCollapsed, setIsCollapsed, onShowPaymentModal }: {
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  onShowPaymentModal: (featureName: string) => void;
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { dashboardItem, categories, bottomMenuItems } = getNavigation(location.pathname);

  // Category collapse state
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  // Expandable menu state (카테고리명:메뉴명 형식으로 저장)
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});

  // Hover state for auto-expand when not pinned
  const [isHovered, setIsHovered] = useState(false);

  // Pinned state (독립적으로 관리)
  const [isPinned, setIsPinned] = useState(() => {
    return localStorage.getItem('sidebar-pinned') === 'true';
  });

  // ADMIN 계정은 모든 메뉴 접근 가능
  const isAdmin = user?.role === 'admin';
  const hasPaidSubscription = user?.subscription_tier && user.subscription_tier !== 'free';

  // 실제 표시 상태: pinned이거나 hovered일 때 펼쳐짐
  const isExpanded = isPinned || isHovered;

  const handleMenuItemClick = (item: NavigationItem, e: React.MouseEvent, isSubMenuItem: boolean = false) => {
    // ADMIN 계정은 구독 체크 스킵
    const isLocked = item.requiresSubscription && !hasPaidSubscription && !isAdmin;
    if (isLocked) {
      e.preventDefault();
      onShowPaymentModal(item.name);
      return;
    }
    // 하위 메뉴 클릭 시에는 모바일 메뉴를 닫지 않음
    if (!isSubMenuItem) {
      setIsMobileMenuOpen(false);
    }
  };

  const handleTogglePin = () => {
    const newPinned = !isPinned;
    setIsPinned(newPinned);
    localStorage.setItem('sidebar-pinned', newPinned.toString());
  };

  const toggleCategory = (categoryName: string) => {
    setCollapsedCategories(prev => ({
      ...prev,
      [categoryName]: !prev[categoryName]
    }));
  };

  const toggleExpandableMenu = (key: string) => {
    setExpandedMenus(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <>
      {/* 사이드바 */}
      <div
        className={`
          fixed top-0 left-0 bottom-0 z-40 bg-white border-r border-gray-200 transform transition-all duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${isExpanded ? 'lg:w-64' : 'lg:w-16'} w-72
        `}
        onMouseEnter={() => !isPinned && setIsHovered(true)}
        onMouseLeave={() => !isPinned && setIsHovered(false)}
      >
        <div className="flex flex-col h-full">
          {/* 헤더 (로고) */}
          <div className="flex items-center justify-between px-4 py-4 lg:py-6 border-b border-gray-200 lg:border-b-0">
            {/* 데스크톱 헤더 */}
            <div className="hidden lg:flex items-center justify-center w-full">
              {isExpanded ? (
                <div className="flex items-center min-w-0">
                  <Shield className="h-8 w-8 text-blue-600 flex-shrink-0" />
                  <span className="ml-3 text-xl font-bold text-gray-900 truncate">
                    MirageDefense
                  </span>
                </div>
              ) : (
                <Shield className="h-8 w-8 text-blue-600 flex-shrink-0" />
              )}
            </div>

            {/* 모바일 헤더 - 로고 + 닫기 버튼 */}
            <div className="lg:hidden flex items-center justify-between w-full">
              <div className="flex items-center">
                <Shield className="h-8 w-8 text-blue-600" />
                <span className="ml-3 text-xl font-bold text-gray-900">MirageDefense</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* 스크롤 가능한 메뉴 영역 */}
          <div className="flex-1 overflow-y-auto">
            {/* 네비게이션 메뉴 */}
            <nav className="px-2 py-4 space-y-1">
            {/* 대시보드 */}
            {(() => {
              const isLocked = dashboardItem.requiresSubscription && !hasPaidSubscription && !isAdmin;
              const Icon = dashboardItem.icon;
              return (
                <Link
                  key={dashboardItem.name}
                  to={isLocked ? '#' : dashboardItem.href}
                  onClick={(e) => handleMenuItemClick(dashboardItem, e)}
                  className={`${
                    dashboardItem.current
                      ? 'bg-blue-50 text-blue-700'
                      : isLocked
                      ? 'text-gray-400 hover:bg-gray-50'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-3 py-3 text-sm font-semibold rounded-lg transition-colors ${
                    isLocked ? 'relative' : ''
                  } ${!isExpanded ? 'justify-center' : ''}`}
                  title={!isExpanded ? dashboardItem.name : ''}
                >
                  {Icon && <Icon className={`h-5 w-5 flex-shrink-0 ${isExpanded ? 'mr-3' : ''}`} />}
                  {isExpanded && (
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold flex items-center">
                        {dashboardItem.name}
                        {isLocked && <Lock className="h-3 w-3 ml-2 text-gray-400" />}
                      </div>
                    </div>
                  )}
                </Link>
              );
            })()}

            {/* 구분선 */}
            <div className="py-2">
              <div className="border-t border-gray-200"></div>
            </div>

            {/* 카테고리들 */}
            {categories.map((category) => (
              <div key={category.name} className="space-y-1">
                {/* 카테고리 헤더 */}
                <button
                  onClick={() => toggleCategory(category.name)}
                  className={`w-full flex items-center px-3 py-2.5 text-sm font-bold text-gray-900 uppercase tracking-wider hover:bg-gray-100 rounded-lg transition-colors ${
                    !isExpanded ? 'justify-center' : 'justify-between'
                  }`}
                  title={!isExpanded ? category.name : ''}
                >
                  {isExpanded ? (
                    <>
                      <div className="flex items-center">
                        <category.icon className="h-5 w-5 mr-2 text-blue-600" />
                        <span>{category.name}</span>
                      </div>
                      {collapsedCategories[category.name] ? (
                        <ChevronRight className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </>
                  ) : (
                    <category.icon className="h-5 w-5 text-blue-600" />
                  )}
                </button>

                {/* 카테고리 메뉴들 */}
                {isExpanded && !collapsedCategories[category.name] && (
                  <div className="space-y-1">
                    {category.expandableMenus.map((menu) => {
                      const menuKey = `${category.name}:${menu.name}`;
                      const hasSubItems = menu.items && menu.items.length > 0;

                      // 단일 아이템인 경우 (위협 인텔리전스, 도메인 모니터링, 취약점 스캔)
                      if (hasSubItems && menu.items.length === 1 && menu.items[0].name === menu.name) {
                        const item = menu.items[0];
                        const isLocked = item.requiresSubscription && !hasPaidSubscription && !isAdmin;
                        return (
                          <Link
                            key={menuKey}
                            to={isLocked ? '#' : item.href}
                            onClick={(e) => handleMenuItemClick(item, e)}
                            className={`${
                              item.current
                                ? 'bg-blue-50 text-blue-700'
                                : isLocked
                                ? 'text-gray-400 hover:bg-gray-50'
                                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                            } group flex items-center px-3 py-2.5 text-base font-semibold rounded-lg transition-colors ml-2 ${
                              isLocked ? 'relative' : ''
                            }`}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold flex items-center">
                                {item.name}
                                {isLocked && <Lock className="h-3 w-3 ml-2 text-gray-400" />}
                              </div>
                            </div>
                          </Link>
                        );
                      }

                      // 확장 가능한 메뉴 (스팸메일훈련)
                      return (
                        <div key={menuKey} className="ml-2">
                          <button
                            onClick={() => toggleExpandableMenu(menuKey)}
                            className={`w-full flex items-center px-3 py-2.5 text-base font-semibold rounded-lg transition-colors ${
                              menu.items?.some(item => item.current)
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                            } justify-between`}
                          >
                            <div className="flex-1 min-w-0 text-left">
                              <div className="font-semibold">{menu.name}</div>
                            </div>
                            {isExpanded && (
                              expandedMenus[menuKey] ? (
                                <ChevronDown className="h-4 w-4 flex-shrink-0 ml-2" />
                              ) : (
                                <ChevronRight className="h-4 w-4 flex-shrink-0 ml-2" />
                              )
                            )}
                          </button>

                          {/* 하위 메뉴 아이템들 (아이콘 없음) */}
                          {expandedMenus[menuKey] && isExpanded && menu.items && (
                            <div className="space-y-1 ml-6 mt-1">
                              {menu.items.map((item) => {
                                const isLocked = item.requiresSubscription && !hasPaidSubscription && !isAdmin;
                                return (
                                  <Link
                                    key={item.name}
                                    to={isLocked ? '#' : item.href}
                                    onClick={(e) => handleMenuItemClick(item, e, true)}
                                    className={`{
                                      item.current
                                        ? 'bg-blue-50 text-blue-700'
                                        : isLocked
                                        ? 'text-gray-400 hover:bg-gray-50'
                                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                    } group flex items-center px-3 py-2 rounded-lg transition-colors ${
                                      isLocked ? 'relative' : ''
                                    }`}
                                  >
                                    <div className="flex-1 min-w-0">
                                      <div className="font-semibold flex items-center">
                                        {item.name}
                                        {isLocked && <Lock className="h-3 w-3 ml-2 text-gray-400" />}
                                      </div>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {/* 구분선 */}
            <div className="py-2">
              <div className="border-t border-gray-200"></div>
            </div>

            {/* 하단 메뉴 아이템 (리포팅 센터, 요금제) */}
            {bottomMenuItems.map((item) => {
              const isLocked = item.requiresSubscription && !hasPaidSubscription && !isAdmin;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={isLocked ? '#' : item.href}
                  onClick={(e) => handleMenuItemClick(item, e)}
                  className={`${
                    item.current
                      ? 'bg-blue-50 text-blue-700'
                      : isLocked
                      ? 'text-gray-400 hover:bg-gray-50'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-3 py-3 text-sm font-semibold rounded-lg transition-colors ${
                    isLocked ? 'relative' : ''
                  } ${!isExpanded ? 'justify-center' : ''}`}
                  title={!isExpanded ? item.name : ''}
                >
                  {Icon && <Icon className={`h-5 w-5 flex-shrink-0 ${isExpanded ? 'mr-3' : ''}`} />}
                  {isExpanded && (
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold flex items-center">
                        {item.name}
                        {isLocked && <Lock className="h-3 w-3 ml-2 text-gray-400" />}
                      </div>
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 하단 메뉴 및 계정 정보 */}
          <div className="px-2 pb-6 space-y-3">
            {/* Pin/Unpin sidebar 버튼 */}
            <button
              onClick={handleTogglePin}
              className={`w-full flex items-center px-3 py-2 text-xs font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-700 rounded-lg transition-colors ${
                !isExpanded ? 'justify-center' : ''
              }`}
              title={isPinned ? 'Unpin sidebar' : 'Pin sidebar'}
            >
              <Pin className={`h-4 w-4 ${!isExpanded ? 'mr-0' : 'mr-2'} ${isPinned ? 'text-blue-500' : ''}`} />
              {isExpanded && (
                <span>
                  {isPinned ? 'Unpin sidebar' : 'Pin sidebar'}
                </span>
              )}
            </button>

            {/* Help 메뉴 */}
            <Link
              to="/help"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`group flex items-center px-3 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors ${
                !isExpanded ? 'justify-center' : ''
              }`}
              title={!isExpanded ? '도움말' : ''}
            >
              <HelpCircle className={`text-gray-400 group-hover:text-gray-500 h-5 w-5 flex-shrink-0 ${!isExpanded ? 'mr-0' : 'mr-3'}`} />
              {isExpanded && (
                <div className="flex-1 min-w-0">
                  <div className="font-semibold">도움말</div>
                </div>
              )}
            </Link>

            {/* 계정 정보 */}
            {isExpanded ? (
              <AccountInfo />
            ) : (
              <div className="flex justify-center">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
    </>
  );
};


interface DashboardLayoutProps {
  children: React.ReactNode;
}

const MobileHeader = ({ onMenuClick }: { onMenuClick: () => void }) => {
  return (
    <div className="lg:hidden fixed top-0 left-0 right-0 z-20 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between px-4 py-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div className="flex items-center">
          <Shield className="h-6 w-6 text-blue-600" />
          <span className="ml-2 text-lg font-bold text-gray-900">MirageDefense</span>
        </div>
        <div className="w-10" /> {/* Spacer for centering */}
      </div>
    </div>
  );
};


const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Sidebar collapsed by default, expanded when pinned
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-pinned');
    return saved !== 'true'; // collapsed if not pinned
  });
  const [paymentModal, setPaymentModal] = useState<{ isOpen: boolean; featureName: string }>({
    isOpen: false,
    featureName: ''
  });

  const handleShowPaymentModal = (featureName: string) => {
    setPaymentModal({ isOpen: true, featureName });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 모바일 헤더 */}
      <MobileHeader onMenuClick={() => setIsMobileMenuOpen(true)} />

      {/* 왼쪽 사이드바 */}
      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        onShowPaymentModal={handleShowPaymentModal}
      />

      {/* 메인 콘텐츠 영역 */}
      <div className={`pt-16 lg:pt-0 ${isCollapsed ? 'lg:pl-16' : 'lg:pl-64'} transition-all duration-300 ease-in-out`}>
        {/* 페이지 콘텐츠 */}
        <main className="py-8">
          <div className="max-w-none mx-auto px-4 sm:px-6 lg:px-12">
            {children}
          </div>
        </main>
      </div>

      {/* Payment Modal - 전체 화면에 렌더링 */}
      <PaymentRequiredModal
        isOpen={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false, featureName: '' })}
        featureName={paymentModal.featureName}
      />
    </div>
  );
};

export default DashboardLayout;
