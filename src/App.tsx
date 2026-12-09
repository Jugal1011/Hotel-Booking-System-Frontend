import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { HotelDetailPage } from './pages/HotelDetailPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { BookingCheckoutPage } from './pages/BookingCheckoutPage';
import { PaymentStatusPage } from './pages/PaymentStatusPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminHotelsPage } from './pages/admin/AdminHotelsPage';
import { AdminHotelManagePage } from './pages/admin/AdminHotelManagePage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#141619]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/hotels/:hotelId" element={<HotelDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />

                <Route
                  path="/bookings"
                  element={
                    <ProtectedRoute>
                      <MyBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/bookings/:bookingId"
                  element={
                    <ProtectedRoute>
                      <BookingCheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/payments/:bookingId/status"
                  element={
                    <ProtectedRoute>
                      <PaymentStatusPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireManager>
                      <AdminHotelsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/hotels/:hotelId"
                  element={
                    <ProtectedRoute requireManager>
                      <AdminHotelManagePage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
