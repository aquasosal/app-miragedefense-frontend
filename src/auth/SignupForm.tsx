import React, { useState } from 'react';
import { User, Lock, Building, Phone, Loader, CheckCircle, AlertTriangle } from 'lucide-react';
import { makeApiCall, API_ENDPOINTS } from '../config/api';

interface SignupFormProps {
  email?: string; // Pre-filled from email verification
  onComplete?: (data: {
    userId: string;
    name: string;
    company: string;
  }) => void;
}

interface SignupRequest {
  email: string;
  password: string;
  name: string;
  company_name: string;
  phone?: string;
}

interface SignupResponse {
  success: boolean;
  user_id?: string;
  message?: string;
  error?: string;
}

const SignupForm: React.FC<SignupFormProps> = ({ email, onComplete }) => {
  const [formData, setFormData] = useState({
    email: email || '',
    password: '',
    confirmPassword: '',
    name: '',
    company: '',
    phone: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(''); // Clear error when user types
  };

  const validateForm = (): string | null => {
    if (!formData.email) {
      return '이메일을 입력해주세요.';
    }

    if (!formData.password) {
      return '비밀번호를 입력해주세요.';
    }

    if (formData.password.length < 8) {
      return '비밀번호는 최소 8자 이상이어야 합니다.';
    }

    if (formData.password !== formData.confirmPassword) {
      return '비밀번호가 일치하지 않습니다.';
    }

    if (!formData.name) {
      return '이름을 입력해주세요.';
    }

    if (!formData.company) {
      return '회사명을 입력해주세요.';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const request: SignupRequest = {
        email: formData.email,
        password: formData.password,
        name: formData.name,
        company_name: formData.company,
        phone: formData.phone || undefined,
      };

      const response = await makeApiCall<SignupResponse>(
        API_ENDPOINTS.AUTH.SIGNUP,
        {
          method: 'POST',
          body: request,
          requireAuth: false,
        }
      );

      if (!response.success || !response.user_id) {
        throw new Error(response.error || '회원가입에 실패했습니다.');
      }

      setSuccess(true);

      // Call onComplete callback
      if (onComplete) {
        setTimeout(() => {
          onComplete({
            userId: response.user_id!,
            name: formData.name,
            company: formData.company,
          });
        }, 1500);
      }

    } catch (err) {
      console.error('Signup failed:', err);

      let errorMessage = '회원가입에 실패했습니다. 다시 시도해주세요.';

      if (err && typeof err === 'object' && 'message' in err) {
        errorMessage = (err as Error).message;
      }

      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-12 w-12 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">회원가입 완료!</h3>
        <p className="text-gray-600 mb-4">
          {formData.name}님, 환영합니다!
        </p>
        <p className="text-sm text-gray-500">
          잠시 후 대시보드로 이동합니다...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">회원가입</h2>
        <p className="text-gray-600">
          기본 정보를 입력하여 회원가입을 완료하세요
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email (read-only) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            이메일
          </label>
          <div className="relative">
            <input
              type="email"
              value={formData.email}
              readOnly
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
            />
            <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          </div>
          <p className="mt-1 text-xs text-gray-500">
            이메일 인증이 완료되었습니다
          </p>
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            비밀번호 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              placeholder="최소 8자 이상"
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            비밀번호 확인 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              placeholder="비밀번호를 다시 입력하세요"
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            이름 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="홍길동"
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Company */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            회사명 <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={formData.company}
              onChange={(e) => handleInputChange('company', e.target.value)}
              placeholder="(주)회사명"
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <Building className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Phone (Optional) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            전화번호 (선택)
          </label>
          <div className="relative">
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="010-1234-5678"
              className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <Phone className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start">
            <AlertTriangle className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader className="h-5 w-5 animate-spin" />
              회원가입 중...
            </>
          ) : (
            <>
              <CheckCircle className="h-5 w-5" />
              회원가입 완료
            </>
          )}
        </button>
      </form>

      <div className="mt-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-5 border border-blue-100">
        <h4 className="text-sm font-semibold text-blue-900 mb-3 flex items-center">
          <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
          회원가입 후 이용 가능한 기능
        </h4>
        <ul className="space-y-2">
          <li className="flex items-start text-sm">
            <CheckCircle className="h-4 w-4 mr-2 text-green-500 mt-0.5 flex-shrink-0" />
            <span className="text-blue-900 font-medium">샘플 템플릿 확인</span>
          </li>
          <li className="flex items-start text-sm opacity-40">
            <div className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0 rounded-full border-2 border-gray-400" />
            <span className="text-gray-600">피싱 훈련 캠페인 생성</span>
          </li>
          <li className="flex items-start text-sm opacity-40">
            <div className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0 rounded-full border-2 border-gray-400" />
            <span className="text-gray-600">임직원 대상 보안 인식 교육</span>
          </li>
          <li className="flex items-start text-sm opacity-40">
            <div className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0 rounded-full border-2 border-gray-400" />
            <span className="text-gray-600">기본 분석 리포트 제공</span>
          </li>
        </ul>
        <div className="mt-3 pt-3 border-t border-blue-200">
          <p className="text-xs text-blue-700">
            💡 추가 기능은 회사 인증 후 이용 가능합니다
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupForm;
