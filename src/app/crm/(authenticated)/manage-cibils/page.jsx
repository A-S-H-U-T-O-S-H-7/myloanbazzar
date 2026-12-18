import ProtectedRoute from '@/components/Admin/ProtectedRoute';
import ManageCibils from '@/components/Admin/manage-cibils/ManageCibils';

export const metadata = {
  title: 'Manage Cibils - ATD Money',
};

export default function ManageCibilsPage() {
  return (
    <ProtectedRoute requiredPermission="manage_application">
      <ManageCibils />
    </ProtectedRoute>
  );
}
