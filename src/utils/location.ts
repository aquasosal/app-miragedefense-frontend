/**
 * 사용자 위치 감지 유틸리티
 * 국내/해외 사용자를 구분하여 적절한 결제 시스템 선택
 */

// 한국 타임존 체크
export const isKoreanTimezone = (): boolean => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return timezone === 'Asia/Seoul';
};

// 한국어 브라우저 체크
export const isKoreanLanguage = (): boolean => {
  const language = navigator.language || navigator.languages?.[0];
  return language?.startsWith('ko') || false;
};

// IP 기반 위치 감지 (간단한 버전)
export const detectLocationByIP = async (): Promise<'domestic' | 'international'> => {
  try {
    // 무료 IP geolocation API 사용
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();

    // 한국 국가 코드: KR
    if (data.country_code === 'KR') {
      return 'domestic';
    }
    return 'international';
  } catch (error) {
    console.error('Location detection failed:', error);
    // 실패 시 타임존과 언어로 fallback
    return isKoreanTimezone() && isKoreanLanguage() ? 'domestic' : 'international';
  }
};

// 캐시된 위치 정보
let cachedLocation: 'domestic' | 'international' | null = null;

// 사용자 위치 감지 (캐시 활용)
export const getUserLocation = async (): Promise<'domestic' | 'international'> => {
  if (cachedLocation) {
    return cachedLocation;
  }

  // 1. localStorage에서 캐시된 정보 확인
  const cached = localStorage.getItem('user_location');
  if (cached && (cached === 'domestic' || cached === 'international')) {
    cachedLocation = cached;
    return cached;
  }

  // 2. IP 기반 감지 시도
  try {
    const location = await detectLocationByIP();
    cachedLocation = location;
    localStorage.setItem('user_location', location);
    return location;
  } catch (error) {
    // 3. Fallback: 타임존 + 언어
    const location = isKoreanTimezone() && isKoreanLanguage() ? 'domestic' : 'international';
    cachedLocation = location;
    localStorage.setItem('user_location', location);
    return location;
  }
};

// 위치 정보 캐시 초기화
export const clearLocationCache = () => {
  cachedLocation = null;
  localStorage.removeItem('user_location');
};
