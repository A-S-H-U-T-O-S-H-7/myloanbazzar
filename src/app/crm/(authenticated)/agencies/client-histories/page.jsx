import React from "react";
import ProtectedRoute from "@/components/Admin/ProtectedRoute";
import AgencyClientHistoryPage from "@/components/Admin/agency-client-history/AgencyClientHistoryPage";

export const metadata = {
  title: "Agency Client Histories - ATD Money",
};

function page() {
  return (
    <ProtectedRoute requiredPermission="agency_client">
      <AgencyClientHistoryPage />
    </ProtectedRoute>
  );
}

export default page;
