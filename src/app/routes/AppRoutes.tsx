// src/app/routes/AppRoutes.tsx
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "../../features/auth/pages/LoginPage";

import HomePage from "../../pages/HomePage";

import RoleProtectedRoute from "./RoleProtectedRoute";

// Loaded when the page is opened, so visitors do not download the management screens.
const ResetPasswordPage = lazy(() => import("../../features/auth/pages/ResetPasswordPage"));
const DashboardPage = lazy(() => import("../../pages/DashboardPage"));
const HowItWorksPage = lazy(() => import("../../pages/HowItWorksPage"));
const StatsPage = lazy(() => import("../../pages/StatsPage"));
const ContactPage = lazy(() => import("../../pages/ContactPage"));
const TablesManagementPage = lazy(() => import("../../features/table/pages/TablesManagementPage"));
const SessionsHistoryPage = lazy(() => import("../../features/table/pages/SessionsHistoryPage"));
const IoTDevicesPage = lazy(() => import("../../features/table/pages/IoTDevicesPage"));
const RevenueManagementPage = lazy(() => import("../../features/revenue/pages/RevenueManagementPage"));
const UsersManagementPage = lazy(() => import("../../features/user/pages/UsersManagementPage"));
const AiInsightsPage = lazy(() => import("../../features/ai/pages/AiInsightsPage"));
const AdminAiSettingsPage = lazy(() => import("../../features/ai/pages/AdminAiSettingsPage"));
const SubscriptionDetailPage = lazy(() => import("../../features/subscription/pages/SubscriptionDetailPage"));
const AdminSubscriptionPage = lazy(() => import("../../features/subscription/pages/AdminSubscriptionPage"));
const VenueProfilePage = lazy(() => import("../../features/venue/pages/VenueProfilePage"));
const VenueRegistrationPage = lazy(() => import("../../features/venue/pages/VenueRegistrationPage"));
const AdminVenueApprovalPage = lazy(() => import("../../features/venue/pages/AdminVenueApprovalPage"));
const ShiftManagementPage = lazy(() => import("../../features/shift/pages/ShiftManagementPage"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">Đang tải...</p>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/register-venue" element={<VenueRegistrationPage />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* SuperAdmin + Manager + Staff */}
        <Route
          path="/dashboard"
          element={
            <RoleProtectedRoute allow={["SuperAdmin", "Manager", "Staff"]}>
              <DashboardPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/tables-management"
          element={
            <RoleProtectedRoute allow={["Manager", "Staff"]}>
              <TablesManagementPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/sessions-history"
          element={
            <RoleProtectedRoute allow={["Manager", "Staff"]}>
              <SessionsHistoryPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/iot-devices"
          element={
            <RoleProtectedRoute allow={["Manager", "Staff"]}>
              <IoTDevicesPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/revenue-management"
          element={
            <RoleProtectedRoute allow={["Manager", "Staff"]}>
              <RevenueManagementPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/shifts"
          element={
            <RoleProtectedRoute allow={["Manager", "Staff"]}>
              <ShiftManagementPage />
            </RoleProtectedRoute>
          }
        />

        {/* Manager only */}
        <Route
          path="/ai-insights"
          element={
            <RoleProtectedRoute allow={["Manager"]}>
              <AiInsightsPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/subscriptions"
          element={
            <RoleProtectedRoute allow={["Manager"]}>
              <SubscriptionDetailPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/venue-profile"
          element={
            <RoleProtectedRoute allow={["Manager"]}>
              <VenueProfilePage />
            </RoleProtectedRoute>
          }
        />

        {/* SuperAdmin + Manager */}
        <Route
          path="/users-management"
          element={
            <RoleProtectedRoute allow={["SuperAdmin", "Manager"]}>
              <UsersManagementPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin/ai-settings"
          element={
            <RoleProtectedRoute allow={["SuperAdmin"]}>
              <AdminAiSettingsPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin/subscriptions"
          element={
            <RoleProtectedRoute allow={["SuperAdmin"]}>
              <AdminSubscriptionPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/admin/venues"
          element={
            <RoleProtectedRoute allow={["SuperAdmin"]}>
              <AdminVenueApprovalPage />
            </RoleProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}
