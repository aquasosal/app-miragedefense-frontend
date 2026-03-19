// CVE API Configuration
// MirageDefense 백엔드를 통해 CVE 스캔 수행 (CORS 문제 해결)

const MIRAGE_DEFENSE_API = import.meta.env.VITE_API_URL || 'https://suy827hbb9.execute-api.ap-northeast-2.amazonaws.com/v1';

export const CVE_ENDPOINTS = {
  // CVE 스캔 시작
  SCAN: `${MIRAGE_DEFENSE_API}/dashboard/cve/scan`,
  
  // CVE 핑거프린트 조회
  FINGERPRINT: (domain: string) => `${MIRAGE_DEFENSE_API}/dashboard/cve/fingerprint?domain=${domain}`,
  
  // 스캔 결과 조회
  SCAN_RESULT: (scanId: string) => `${MIRAGE_DEFENSE_API}/dashboard/cve/scans/${scanId}`,
  
  // CVE 상세 정보
  CVE_DETAIL: (cveId: string) => `${MIRAGE_DEFENSE_API}/dashboard/cve/${cveId}`,
  
  // 스캔 목록
  SCAN_LIST: `${MIRAGE_DEFENSE_API}/dashboard/cve/scans`,
  
  // 스캔 보고서 (PDF)
  SCAN_REPORT: (scanId: string) => `${MIRAGE_DEFENSE_API}/dashboard/cve/scans/${scanId}/report?format=pdf`,
};
