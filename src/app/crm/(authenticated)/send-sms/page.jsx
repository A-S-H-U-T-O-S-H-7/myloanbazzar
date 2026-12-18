import ProtectedRoute from '@/components/Admin/ProtectedRoute';
import ManageSms from '@/components/Admin/sms/ManageSms';

export const metadata = {
  title: 'Send SMS - ATD Money',
};

export default function SendSmsPage() {
  return (
    <ProtectedRoute requiredPermission="send_sms">
      <ManageSms />
    </ProtectedRoute>
  );
}
