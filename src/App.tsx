import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";

import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { RequireAdmin } from "@/components/layout/RequireAdmin";

import { LoginPage } from "@/modules/auth/LoginPage";
import { DashboardPage } from "@/modules/dashboard/DashboardPage";
import { UsersListPage } from "@/modules/users/UsersListPage";
import { UserDetailPage } from "@/modules/users/UserDetailPage";
import { UserFormPage } from "@/modules/users/UserFormPage";
import { OrgsListPage } from "@/modules/organizations/OrgsListPage";
import { PlacesListPage } from "@/modules/accommodation/PlacesListPage";
import { PlaceDetailPage } from "@/modules/accommodation/PlaceDetailPage";
import { MyReservationsPage } from "@/modules/reservations/MyReservationsPage";
import { AllReservationsPage } from "@/modules/reservations/AllReservationsPage";
import { ReservationDetailPage } from "@/modules/reservations/ReservationDetailPage";
import { CreateReservationPage } from "@/modules/reservations/CreateReservationPage";
import { SpecialPlansPage } from "@/modules/plans/SpecialPlansPage";
import { PlanRequestsPage } from "@/modules/plans/PlanRequestsPage";
import { ProfilePage } from "@/modules/profile/ProfilePage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />

              {/* Admin-only routes */}
              <Route element={<RequireAdmin />}>
                <Route path="users" element={<UsersListPage />} />
                <Route path="users/new" element={<UserFormPage />} />
                <Route path="users/:userId" element={<UserDetailPage />} />
                <Route path="users/:userId/edit" element={<UserFormPage />} />
                <Route path="organizations" element={<OrgsListPage />} />
                <Route path="reservations" element={<AllReservationsPage />} />
                <Route path="plans" element={<SpecialPlansPage />} />
              </Route>

              {/* Places */}
              <Route path="places" element={<PlacesListPage />} />
              <Route path="places/:placeId" element={<PlaceDetailPage />} />

              {/* Plan Requests */}
              <Route path="plan-requests" element={<PlanRequestsPage />} />

              {/* Reservations */}
              <Route path="reservations/mine" element={<MyReservationsPage />} />
              <Route path="reservations/new" element={<CreateReservationPage />} />
              <Route path="reservations/:reservationId" element={<ReservationDetailPage />} />

              {/* Profile */}
              <Route path="profile" element={<ProfilePage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            fontFamily: "Vazirmatn, system-ui, sans-serif",
            fontSize: "14px",
            direction: "rtl",
          },
        }}
      />
    </QueryClientProvider>
  );
}
