// src/app/routes/AppRoutes.tsx
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "../../features/auth/pages/LoginPage";
import ResetPasswordPage from "../../features/auth/pages/ResetPasswordPage";

import DashboardPage from "../../pages/DashboardPage";
import HomePage from "../../pages/HomePage";
import HowItWorksPage from "../../pages/HowItWorksPage";
import StatsPage from "../../pages/StatsPage";
import ContactPage from "../../pages/ContactPage";
import TablesManagementPage from "../../features/table/pages/TablesManagementPage";
import SessionsHistoryPage from "../../features/table/pages/SessionsHistoryPage";
import IoTDevicesPage from "../../features/table/pages/IoTDevicesPage";
import RevenueManagementPage from "../../features/revenue/pages/RevenueManagementPage";
import UsersManagementPage from "../../features/user/pages/UsersManagementPage";
import AiInsightsPage from "../../features/ai/pages/AiInsightsPage";
import AdminAiSettingsPage from "../../features/ai/pages/AdminAiSettingsPage";
import SubscriptionDetailPage from "../../features/subscription/pages/SubscriptionDetailPage";
import AdminSubscriptionPage from "../../features/subscription/pages/AdminSubscriptionPage";
import VenueProfilePage from "../../features/venue/pages/VenueProfilePage";
import VenueRegistrationPage from "../../features/venue/pages/VenueRegistrationPage";
import AdminVenueApprovalPage from "../../features/venue/pages/AdminVenueApprovalPage";
import ShiftManagementPage from "../../features/shift/pages/ShiftManagementPage";

import ProtectedRoute from "./ProtectedRoute";
import RoleProtectedRoute from "./RoleProtectedRoute";

export default function AppRoutes() {
  return (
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
  );
}
