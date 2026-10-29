import { Navigate, Route, Routes } from "react-router-dom";

import { AppLayout } from "@/components/layout/AppLayout";
import { ToastProvider } from "@/components/ui/toast/ToastProvider";

import { ProtectedRoute } from "@/routes/ProtectedRoute";

import { AgenciesPage } from "@/pages/agencies/AgenciesPage";
import { AuthPage } from "@/pages/auth/AuthPage";
import { CartPage } from "@/pages/cart/CartPage";
import { ContentPage } from "@/pages/content/ContentPage";
import { VerificationHistoryPage } from "@/pages/history/VerificationHistoryPage";
import { HomePage } from "@/pages/home/HomePage";
import { NotificationsPage } from "@/pages/notifications/NotificationsPage";
import { OrderDetailPage } from "@/pages/orders/OrderDetailPage";
import { OrdersPage } from "@/pages/orders/OrdersPage";
import { PaymentResultPage } from "@/pages/payment/PaymentResultPage";
import { ProductDetailPage } from "@/pages/products/ProductDetailPage";
import { ProductsPage } from "@/pages/products/ProductsPage";
import { ProfilePage } from "@/pages/profile/ProfilePage";
import { SupportPage } from "@/pages/support/SupportPage";
import { ScannerPage } from "@/pages/verification/ScannerPage";
import { VerifyPage } from "@/pages/verification/VerifyPage";

import "./index.css";

function App() {
  return (
    <ToastProvider>
      <AppLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />

          <Route path="/cart" element={<CartPage />} />
          <Route path="/payment/result" element={<PaymentResultPage />} />

          <Route path="/agencies" element={<AgenciesPage />} />

          <Route path="/about" element={<ContentPage page="about" />} />
          <Route path="/contact" element={<ContentPage page="contact" />} />

          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/verify/:token" element={<VerifyPage tokenFromUrl />} />
          <Route path="/scanner" element={<ScannerPage />} />

          <Route path="/auth" element={<AuthPage />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <VerificationHistoryPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/support"
            element={
              <ProtectedRoute>
                <SupportPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </ToastProvider>
  );
}

export default App;
