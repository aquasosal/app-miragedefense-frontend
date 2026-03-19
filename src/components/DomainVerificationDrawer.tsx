import React, { useState, useEffect } from 'react';
import { X, Copy, CheckCircle, AlertCircle, Download, Upload, FileText } from 'lucide-react';
import { makeApiCall, API_ENDPOINTS } from '../config/api';

interface DomainVerificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  domain: string;
  onVerified: () => void;
}

type TabType = 'dns' | 'html';

interface DNSRecord {
  type: string;
  name: string;
  value: string;
}

const DomainVerificationDrawer: React.FC<DomainVerificationDrawerProps> = ({
  isOpen,
  onClose,
  domain,
  onVerified,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('dns');
  const [dnsRecord, setDnsRecord] = useState<DNSRecord | null>(null);
  const [htmlToken, setHtmlToken] = useState<string>('');
  const [verifying, setVerifying] = useState(false);
  const [copied, setCopied] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen && domain) {
      // Auto-generate DNS record when drawer opens
      generateDNSRecord();
      generateHTMLToken();
    }
  }, [isOpen, domain]);

  const generateDNSRecord = async () => {
    try {
      setError('');
      const response = await makeApiCall(API_ENDPOINTS.AUTH.DNS_VERIFY, {
        method: 'POST',
        body: { domain },
      });

      if (response.success && response.data?.dns_record) {
        setDnsRecord(response.data.dns_record);
      } else {
        setError(response.error || 'DNS 레코드 생성에 실패했습니다.');
      }
    } catch (err: any) {
      setError(err.message || 'DNS 레코드 생성 중 오류가 발생했습니다.');
    }
  };

  const generateHTMLToken = async () => {
    try {
      setError('');
      // Call backend to generate HTML verification token
      const response = await makeApiCall(`${API_ENDPOINTS.AUTH.VERIFY_DOMAIN}/html-token`, {
        method: 'POST',
        body: { domain },
      });

      if (response.success && response.data?.token) {
        setHtmlToken(response.data.token);
      } else {
        setError(response.error || 'HTML 토큰 생성에 실패했습니다.');
      }
    } catch (err: any) {
      // If endpoint doesn't exist yet, generate client-side token
      const token = `miragedefense-verify-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      setHtmlToken(token);
    }
  };

  const verifyDNS = async () => {
    setVerifying(true);
    setError('');

    try {
      const response = await makeApiCall(API_ENDPOINTS.AUTH.DNS_VERIFY_STATUS, {
        method: 'POST',
        body: { domain },
      });

      if (response.success && response.data?.verified) {
        // Domain verified!
        onVerified();
        onClose();
      } else {
        setError(response.error || 'DNS 레코드를 찾을 수 없습니다. DNS 전파에 시간이 걸릴 수 있습니다.');
      }
    } catch (err: any) {
      setError(err.message || 'DNS 검증 중 오류가 발생했습니다.');
    } finally {
      setVerifying(false);
    }
  };

  const verifyHTML = async () => {
    setVerifying(true);
    setError('');

    try {
      const response = await makeApiCall(`${API_ENDPOINTS.AUTH.VERIFY_DOMAIN}/html-check`, {
        method: 'POST',
        body: { domain, token: htmlToken },
      });

      if (response.success && response.data?.verified) {
        // Domain verified!
        onVerified();
        onClose();
      } else {
        setError(response.error || 'HTML 파일을 찾을 수 없습니다. 파일 업로드를 확인해주세요.');
      }
    } catch (err: any) {
      setError(err.message || 'HTML 검증 중 오류가 발생했습니다.');
    } finally {
      setVerifying(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const downloadHTMLFile = () => {
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta name="miragedefense-verification" content="${htmlToken}" />
  <title>MirageDefense Domain Verification</title>
</head>
<body>
  <h1>MirageDefense Domain Verification</h1>
  <p>This file verifies domain ownership for MirageDefense security services.</p>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `miragedefense-verify.html`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 transform transition-transform duration-300 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">도메인 인증</h2>
            <p className="text-sm text-gray-600 mt-1">{domain}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 px-6">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('dns')}
              className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                activeTab === 'dns'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              DNS 인증
            </button>
            <button
              onClick={() => setActiveTab('html')}
              className={`py-4 px-2 border-b-2 font-medium transition-colors ${
                activeTab === 'html'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              HTML 파일 인증
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* DNS Tab */}
          {activeTab === 'dns' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>DNS TXT 레코드를 추가하여 도메인 소유권을 인증하세요.</strong>
                  <br />
                  DNS 설정 페이지에서 아래 레코드를 추가한 후 "인증 확인" 버튼을 클릭하세요.
                </p>
              </div>

              {dnsRecord && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      레코드 유형
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={dnsRecord.type}
                        readOnly
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                      />
                      <button
                        onClick={() => copyToClipboard(dnsRecord.type, 'type')}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="복사"
                      >
                        {copied === 'type' ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <Copy className="w-5 h-5 text-gray-600" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      호스트/이름
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={dnsRecord.name}
                        readOnly
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                      />
                      <button
                        onClick={() => copyToClipboard(dnsRecord.name, 'name')}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="복사"
                      >
                        {copied === 'name' ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <Copy className="w-5 h-5 text-gray-600" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      값/데이터
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={dnsRecord.value}
                        readOnly
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 font-mono text-sm"
                      />
                      <button
                        onClick={() => copyToClipboard(dnsRecord.value, 'value')}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="복사"
                      >
                        {copied === 'value' ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <Copy className="w-5 h-5 text-gray-600" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={verifyDNS}
                    disabled={verifying}
                    className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                  >
                    {verifying ? '확인 중...' : '인증 확인'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* HTML Tab */}
          {activeTab === 'html' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>HTML 파일을 웹사이트 루트에 업로드하여 도메인 소유권을 인증하세요.</strong>
                  <br />
                  아래 파일을 다운로드하여 웹사이트의 루트 디렉토리에 업로드하세요.
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <div className="flex items-center gap-4 mb-4">
                  <FileText className="w-12 h-12 text-blue-600" />
                  <div>
                    <p className="font-medium text-gray-900">miragedefense-verify.html</p>
                    <p className="text-sm text-gray-600">HTML 인증 파일</p>
                  </div>
                </div>

                <button
                  onClick={downloadHTMLFile}
                  className="w-full px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  파일 다운로드
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="font-medium text-gray-900">업로드 위치</h3>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-700 font-mono">
                    https://{domain}/miragedefense-verify.html
                  </p>
                </div>
                <p className="text-sm text-gray-600">
                  파일이 위 URL에서 접근 가능해야 합니다.
                </p>
              </div>

              <button
                onClick={verifyHTML}
                disabled={verifying}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                {verifying ? '확인 중...' : '인증 확인'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DomainVerificationDrawer;
