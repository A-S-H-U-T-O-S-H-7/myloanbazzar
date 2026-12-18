import ProtectedRoute from '@/components/Admin/ProtectedRoute';
import ManageAggregators from '@/components/Admin/manage-aggregators/ManageAggregators';

export const metadata = {
  title: 'Manage Aggregators - ATD Money',
};

export default function ManageAggregatorsPage() {
  return (
    <ProtectedRoute requiredPermission="manage_application">
      <ManageAggregators />
    </ProtectedRoute>
  );
}
