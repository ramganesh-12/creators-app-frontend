import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthFlowProvider } from './context/AuthFlowContext'
import { BookingsProvider } from './context/BookingsContext'
import { AuthLayout } from './layouts/AuthLayout'
import { DashboardLayout } from './layouts/DashboardLayout'
import { LandingPage } from './pages/LandingPage'
import { AuthCheckInboxPage } from './pages/auth/AuthCheckInboxPage'
import { AuthCreatePasswordPage } from './pages/auth/AuthCreatePasswordPage'
import { AuthNewPasswordPage } from './pages/auth/AuthNewPasswordPage'
import { AuthOtpPage } from './pages/auth/AuthOtpPage'
import { AuthPasswordPage } from './pages/auth/AuthPasswordPage'
import { AuthProfilePage } from './pages/auth/AuthProfilePage'
import { AuthResetPasswordPage } from './pages/auth/AuthResetPasswordPage'
import { AuthStartPage } from './pages/auth/AuthStartPage'
import { AuthWebsitePreviewPage } from './pages/auth/AuthWebsitePreviewPage'
import { AvailabilityPricingPage } from './pages/bookings/AvailabilityPricingPage'
import { BookingsIntroPage } from './pages/bookings/BookingsIntroPage'
import { CallsLandingPage } from './pages/bookings/CallsLandingPage'
import { DashboardHomePage } from './pages/bookings/DashboardHomePage'

export default function App() {
  return (
    <AuthFlowProvider>
      <BookingsProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* Flow A: 01 — Creator Registration & Login */}
          <Route path="/auth" element={<AuthLayout />}>
            <Route index element={<Navigate to="/auth/start" replace />} />
            <Route path="start" element={<AuthStartPage />} />
            <Route path="password" element={<AuthPasswordPage />} />
            <Route path="reset-password" element={<AuthResetPasswordPage />} />
            <Route path="check-inbox" element={<AuthCheckInboxPage />} />
            <Route path="new-password" element={<AuthNewPasswordPage />} />
            <Route path="create-password" element={<AuthCreatePasswordPage />} />
            <Route path="otp" element={<AuthOtpPage />} />
            <Route path="profile" element={<AuthProfilePage />} />
          </Route>

          <Route path="/auth/website-preview" element={<AuthWebsitePreviewPage />} />

          {/* Flow B: Bookings */}
          <Route path="/bookings" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/bookings/intro" replace />} />
            <Route path="home" element={<DashboardHomePage />} />
            <Route path="intro" element={<BookingsIntroPage />} />
            <Route path="calls" element={<CallsLandingPage />} />
            <Route path="availability" element={<AvailabilityPricingPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BookingsProvider>
    </AuthFlowProvider>
  )
}
