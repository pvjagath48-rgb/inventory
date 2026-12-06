import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useNexusStore } from '@/store/useNexusStore';
import { CinematicIntro } from '@/components/cinematic/CinematicIntro';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { pageTransitionVariants } from '@/animations/motion';

const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const OverviewDashboard = lazy(() =>
  import('@/pages/OverviewDashboard').then((m) => ({ default: m.OverviewDashboard }))
);
const WarehousePage = lazy(() =>
  import('@/pages/WarehousePage').then((m) => ({ default: m.WarehousePage }))
);
const ProductsPage = lazy(() =>
  import('@/pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const CategoriesPage = lazy(() =>
  import('@/pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);
const InventoryPage = lazy(() =>
  import('@/pages/InventoryPage').then((m) => ({ default: m.InventoryPage }))
);
const StockMovementsPage = lazy(() =>
  import('@/pages/StockMovementsPage').then((m) => ({ default: m.StockMovementsPage }))
);
const SuppliersPage = lazy(() =>
  import('@/pages/SuppliersPage').then((m) => ({ default: m.SuppliersPage }))
);
const CustomersPage = lazy(() =>
  import('@/pages/CustomersPage').then((m) => ({ default: m.CustomersPage }))
);
const PurchaseOrdersPage = lazy(() =>
  import('@/pages/PurchaseOrdersPage').then((m) => ({ default: m.PurchaseOrdersPage }))
);
const SalesPosPage = lazy(() =>
  import('@/pages/SalesPosPage').then((m) => ({ default: m.SalesPosPage }))
);
const AnalyticsPage = lazy(() =>
  import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const ReportsPage = lazy(() =>
  import('@/pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const SkeletonFallback: React.FC = () => (
  <div className="space-y-6 p-6 animate-pulse">
    <div className="h-10 w-64 rounded-xl bg-white/5" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-32 rounded-2xl bg-white/5 border border-white/5" />
      ))}
    </div>
    <div className="h-80 rounded-2xl bg-white/5 border border-white/5" />
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useNexusStore((s) => s.isAuthenticated);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const isAuthenticated = useNexusStore((s) => s.isAuthenticated);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageTransitionVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="w-full"
      >
        <Suspense fallback={<SkeletonFallback />}>
          <Routes location={location}>
            <Route
              path="/login"
              element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
            />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<OverviewDashboard />} />
              <Route path="warehouse" element={<WarehousePage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="movements" element={<StockMovementsPage />} />
              <Route path="suppliers" element={<SuppliersPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="purchase-orders" element={<PurchaseOrdersPage />} />
              <Route path="sales" element={<SalesPosPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

export function App() {
  const introSeen = useNexusStore((s) => s.introSeen);
  const markIntroSeen = useNexusStore((s) => s.markIntroSeen);

  return (
    <BrowserRouter>
      <CustomCursor />
      <ToastContainer />
      <CommandPalette />
      {!introSeen && <CinematicIntro onComplete={markIntroSeen} />}
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
