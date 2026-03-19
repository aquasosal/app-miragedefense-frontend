import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import React from 'react';

// Auth components
import AuthFlow from './auth/AuthFlow';
import { AuthFlowProvider, type AuthStep } from './contexts/AuthFlowContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { AuthProvider } from './contexts/AuthContext';

// Page components
import EmployeeUploadPage from './pages/EmployeeUploadPage';
import EmployeesManagementPage from './pages/EmployeesManagementPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CampaignCreate from './pages/CampaignCreate';
import CampaignDetails from './pages/CampaignDetails';
import Phishing from './pages/Phishing';
import Templates from './pages/Templates';
import EmailVerification from './pages/EmailVerification';
import DomainVerification from './pages/DomainVerification';
import ProtectedRoute from './components/ProtectedRoute';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import RefundPolicy from './pages/RefundPolicy';
import PhishingResultPage from './pages/PhishingResultPage';
import AITemplateGeneratorSimple from './templates/AITemplateGeneratorSimple';
import DashboardLayout from './layouts/DashboardLayout';
import UpgradePage from './pages/UpgradePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import HelpPage from './pages/HelpPage';
import AccountSettings from './pages/AccountSettings';
import PlanPage from './pages/PlanPage';
import ThreatIntelligence from './pages/ThreatIntelligence';
import Reports from './pages/Reports';
import DomainMonitoring from './pages/DomainMonitoring';
import VulnScan from './pages/VulnScan';
import ScanHistory from './pages/ScanHistory';

// Toss Payments components
import TossCheckoutPage from './pages/TossCheckoutPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import PaymentBillingSuccessPage from './pages/PaymentBillingSuccessPage';
import PaymentFailPage from './pages/PaymentFailPage';

// Admin components - Lazy loaded (only loads when accessed)
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));

// Admin path from environment variable (not exposed in main bundle)
const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || '/0627adm';

// Root redirect component - redirect to login or dashboard
const RootRedirect = () => {
  React.useEffect(() => {
    // Check if user is authenticated (use correct token key from AUTH_CONFIG)
    const token = localStorage.getItem('miragedefense_auth_token');
    if (token) {
      window.location.href = '/dashboard';
    } else {
      window.location.href = '/login';
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
};

// Auth page component
const AuthPage = ({ initialStep }: { initialStep?: AuthStep }) => {
  // Read step from URL path (e.g., /auth/basic) or query parameters
  const pathname = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);

  // Extract step from pathname (e.g., /auth/basic -> 'basic')
  const pathStep = pathname.split('/auth/')[1]?.split('?')[0] as AuthStep | undefined;
  const stepFromQuery = searchParams.get('step') as AuthStep | null;
  const emailFromQuery = searchParams.get('email');

  const effectiveStep = pathStep || stepFromQuery || initialStep || 'email';

  // If initialStep is 'login', clear localStorage to force login page
  // This must happen BEFORE AuthFlowProvider mounts
  if (effectiveStep === 'login') {
    localStorage.removeItem('miragedefense_auth_flow');
  }

  return (
    <NotificationProvider>
      <AuthFlowProvider initialEmail={emailFromQuery || undefined}>
        <div className="min-h-screen bg-gray-50">
          <AuthFlow
            initialStep={effectiveStep}
            onComplete={() => {
              // On completion, redirect to dashboard
              window.location.href = '/dashboard'; // Using href for full reload to ensure state is fresh
            }}
          />
        </div>
      </AuthFlowProvider>
    </NotificationProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router basename={import.meta.env.BASE_URL}>
        <div className="relative">
          <Routes>
            {/* Root route - redirect to login or dashboard */}
            <Route path="/" element={<RootRedirect />} />

            {/* Auth routes */}
            <Route path="/auth/verify" element={<EmailVerification />} />
            <Route path="/auth/verify-domain" element={<DomainVerification />} />
            <Route path="/auth/*" element={<AuthPage initialStep="email" />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/upgrade" element={<UpgradePage />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/refund" element={<RefundPolicy />} />
            <Route path="/phishing-result" element={<PhishingResultPage />} />

            {/* Toss Payments routes */}
            <Route path="/checkout" element={
              <ProtectedRoute>
                <TossCheckoutPage />
              </ProtectedRoute>
            } />
            <Route path="/payment/success" element={<PaymentSuccessPage />} />
            <Route path="/payment/billing-success" element={<PaymentBillingSuccessPage />} />
            <Route path="/payment/fail" element={<PaymentFailPage />} />

            {/* Protected routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />

            <Route path="/phishing/campaigns/:id" element={
              <ProtectedRoute>
                <CampaignDetails />
              </ProtectedRoute>
            } />

            <Route path="/phishing/new" element={
              <ProtectedRoute>
                <CampaignCreate />
              </ProtectedRoute>
            } />

            <Route path="/phishing" element={
              <ProtectedRoute>
                <Phishing />
              </ProtectedRoute>
            } />

            <Route path="/templates" element={
              <ProtectedRoute>
                <Templates />
              </ProtectedRoute>
            } />

            <Route path="/templates/create" element={
              <ProtectedRoute>
                <DashboardLayout>
                  <AITemplateGeneratorSimple />
                </DashboardLayout>
              </ProtectedRoute>
            } />

            <Route path="/templates/:id" element={
              <ProtectedRoute>
                <Templates />
              </ProtectedRoute>
            } />

            {/* Employee Management Pages */}
            <Route path="/employees" element={
              <ProtectedRoute>
                <EmployeesManagementPage />
              </ProtectedRoute>
            } />
            <Route path="/employees/upload" element={
              <ProtectedRoute>
                <EmployeeUploadPage />
              </ProtectedRoute>
            } />

            {/* Help Page */}
            <Route path="/help" element={
              <ProtectedRoute>
                <HelpPage />
              </ProtectedRoute>
            } />

            {/* Account Settings */}
            <Route path="/settings" element={
              <ProtectedRoute>
                <AccountSettings />
              </ProtectedRoute>
            } />

            {/* Plan & Pricing */}
            <Route path="/plan" element={
              <ProtectedRoute>
                <PlanPage />
              </ProtectedRoute>
            } />
            {/* Threat Intelligence */}
            <Route path="/threat-intelligence" element={
              <ProtectedRoute>
                <ThreatIntelligence />
              </ProtectedRoute>
            } />

            {/* Reports */}
            <Route path="/reports" element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            } />

            {/* Domain Monitoring */}
            <Route path="/domain-monitoring" element={
              <ProtectedRoute>
                <DomainMonitoring />
              </ProtectedRoute>
            } />

            {/* Vulnerability Scan */}
            <Route path="/vuln-scan" element={
              <ProtectedRoute>
                <VulnScan />
              </ProtectedRoute>
            } />

            {/* Scan History */}
            <Route path="/scan-history" element={
              <ProtectedRoute>
                <ScanHistory />
              </ProtectedRoute>
            } />

            {/* Admin routes - Lazy loaded */}
            <Route path={`${ADMIN_PATH}/login`} element={
              <Suspense fallback={<div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
              </div>}>
                <AdminLogin />
              </Suspense>
            } />
            <Route path={ADMIN_PATH} element={
              <Suspense fallback={<div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
              </div>}>
                <AdminDashboard />
              </Suspense>
            } />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
