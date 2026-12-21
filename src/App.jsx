import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient.js';
import { AuthProvider, useAuth } from './context/AuthContext';
import { OrderProvider } from './context/OrderContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AssistantWidget } from './components/assistant/AssistantWidget';
import { InstallBanner } from './components/InstallBanner';
import { PageLoader } from './components/PageLoader';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotFound } from './pages/NotFound';

// Eager: common landing + auth paths
import { Home } from './pages/Home';
import { CatalogPage } from './pages/catalog/CatalogPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

// Lazy: heavy, less frequently visited routes (FE-06 code splitting)
const OrderCreatorPage = lazy(() =>
  import('./pages/order/OrderCreatorPage').then((m) => ({ default: m.OrderCreatorPage }))
);
const MyOrdersPage = lazy(() =>
  import('./pages/orders/MyOrdersPage').then((m) => ({ default: m.MyOrdersPage }))
);
const InvoicesPage = lazy(() =>
  import('./pages/invoices/InvoicesPage').then((m) => ({ default: m.InvoicesPage }))
);
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const ReportsPage = lazy(() =>
  import('./pages/admin/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const BuyerDashboard = lazy(() =>
  import('./pages/buyer/BuyerDashboard').then((m) => ({ default: m.BuyerDashboard }))
);
const SettingsPage = lazy(() =>
  import('./pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const TrackPage = lazy(() =>
  import('./pages/track/TrackPage').then((m) => ({ default: m.TrackPage }))
);
// Stripe Checkout return pages (review fix H5): the backend redirects
// the buyer's browser here after card checkout, so they are public
// routes (no ProtectedRoute) and make no API calls themselves.
const PaymentSuccessPage = lazy(() =>
  import('./pages/payments/PaymentSuccessPage').then((m) => ({ default: m.PaymentSuccessPage }))
);
const PaymentCancelledPage = lazy(() =>
  import('./pages/payments/PaymentCancelledPage').then((m) => ({ default: m.PaymentCancelledPage }))
);
// Standalone 3D demo (yaar/demo-3d): three.js lives ONLY in this
// route's lazy chunk — nothing on the main bundle path imports it.
const Demo3DPage = lazy(() =>
  import('./pages/Demo3DPage').then((m) => ({ default: m.Demo3DPage }))
);

// Route Guard for Authenticated Users
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

// Route Guard for Admin Only
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
};

// Error boundary scoped to the routed content only: the navbar and
// footer sit outside it, so a page crash (or a stale lazy chunk after
// a deploy) shows the fallback inside the shell instead of blanking
// the app. resetKey = pathname auto-resets the boundary on navigation.
const RouteBoundary = ({ children }) => {
  const location = useLocation();
  return <ErrorBoundary resetKey={location.pathname}>{children}</ErrorBoundary>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <OrderProvider>
          <div className="app-wrapper">
            <Navbar />
            <main className="main-content">
              <RouteBoundary>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/catalog" element={<CatalogPage />} />
                  <Route path="/demo-3d" element={<Demo3DPage />} />
                  <Route path="/order-creator" element={<OrderCreatorPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  {/* Public shipment tracking (v0.6 F2): the token in
                      the URL is the credential — no ProtectedRoute. */}
                  <Route path="/track/:token" element={<TrackPage />} />
                  {/* Stripe Checkout returns (review fix H5): public —
                      Stripe sends the browser here, possibly before the
                      session is restored; the pages only read the
                      ?paymentId= param the backend appends. */}
                  <Route path="/payment-success" element={<PaymentSuccessPage />} />
                  <Route path="/payment-cancelled" element={<PaymentCancelledPage />} />

                  {/* Protected Buyer Routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <BuyerDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-orders"
                    element={
                      <ProtectedRoute>
                        <MyOrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/invoices"
                    element={
                      <ProtectedRoute>
                        <InvoicesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Protected Admin Routes */}
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminDashboard />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/reports"
                    element={
                      <AdminRoute>
                        <ReportsPage />
                      </AdminRoute>
                    }
                  />

                  {/* Fallback: real 404 page (FE-16) */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              </RouteBoundary>
            </main>
            <Footer />
            {/* PWA install prompt (FE-15): renders only when the browser
                fires beforeinstallprompt and it was not dismissed. */}
            <InstallBanner />
            {/* Assistant chat (v0.7 FEAT-16): renders only for
                authenticated users; the drawer itself is lazy-loaded. */}
            <AssistantWidget />
          </div>
        </OrderProvider>
      </AuthProvider>
    </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
