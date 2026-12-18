import React from "react";
import ProtectedRoute from "@/components/Admin/ProtectedRoute";
import AgencyOverduePage from "@/components/Admin/agency-overdue/AgencyOverduePage";

export const metadata = {
  title: "Agency Overdue Applicants - ATD Money",
};

function page() {
  return (
    <ProtectedRoute requiredPermission="agency_overdue">
      <AgencyOverduePage />
    </ProtectedRoute>
  );
}

export default page;
