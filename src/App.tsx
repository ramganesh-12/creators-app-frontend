import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthFlowProvider } from './context/AuthFlowContext'
import { BookingsProvider } from './context/BookingsContext'
import { AuthLayout } from './layouts/AuthLayout'
import { DashboardLayout } from './layouts/DashboardLayout'
import { LandingPage } from './pages/LandingPage'

const AuthStartPage = lazy(() =>
  import('./pages/auth/AuthStartPage').then((m) => ({ default: m.AuthStartPage })),
)
const AuthPasswordPage = lazy(() =>
  import('./pages/auth/AuthPasswordPage').then((m) => ({ default: m.AuthPasswordPage })),
)
const AuthResetPasswordPage = lazy(() =>
  import('./pages/auth/AuthResetPasswordPage').then((m) => ({ default: m.AuthResetPasswordPage })),
)
const AuthCheckInboxPage = lazy(() =>
  import('./pages/auth/AuthCheckInboxPage').then((m) => ({ default: m.AuthCheckInboxPage })),
)
const AuthCreatePasswordPage = lazy(() =>
  import('./pages/auth/AuthCreatePasswordPage').then((m) => ({
    default: m.AuthCreatePasswordPage,
  })),
)
const AuthOtpPage = lazy(() =>
  import('./pages/auth/AuthOtpPage').then((m) => ({ default: m.AuthOtpPage })),
)
const AuthProfilePage = lazy(() =>
  import('./pages/auth/AuthProfilePage').then((m) => ({ default: m.AuthProfilePage })),
)
const AuthWebsitePreviewPage = lazy(() =>
  import('./pages/auth/AuthWebsitePreviewPage').then((m) => ({
    default: m.AuthWebsitePreviewPage,
  })),
)
const DashboardHomePage = lazy(() =>
  import('./pages/bookings/DashboardHomePage').then((m) => ({ default: m.DashboardHomePage })),
)
const BookingsIntroPage = lazy(() =>
  import('./pages/bookings/BookingsIntroPage').then((m) => ({ default: m.BookingsIntroPage })),
)
const CallsLandingPage = lazy(() =>
  import('./pages/bookings/CallsLandingPage').then((m) => ({ default: m.CallsLandingPage })),
)
const AvailabilityPricingPage = lazy(() =>
  import('./pages/bookings/AvailabilityPricingPage').then((m) => ({
    default: m.AvailabilityPricingPage,
  })),
)

export default function App() {
  return (
    <AuthFlowProvider>
      <BookingsProvider>
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            {/* Flow A: 01 — Creator Registration & Login */}
            <Route path="/auth" element={<AuthLayout />}>
              <Route index element={<Navigate to="/auth/start" replace />} />
              <Route path="start" element={<AuthStartPage />} />
              <Route path="password" element={<AuthPasswordPage />} />
              <Route path="reset-password" element={<AuthResetPasswordPage />} />
              <Route path="check-inbox" element={<AuthCheckInboxPage />} />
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
        </Suspense>
      </BookingsProvider>
    </AuthFlowProvider>
  )
}
