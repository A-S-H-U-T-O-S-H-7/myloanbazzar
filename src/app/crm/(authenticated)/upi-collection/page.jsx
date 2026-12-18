import CollectionPage from '@/components/Admin/collection-reporting/CollectionPage'
import ProtectedRoute from '@/components/Admin/ProtectedRoute'
import UPICollectionPage from '@/components/Admin/upi/UPICollectionPage';
import React from 'react'

export const metadata = {
  title: 'UPI Collection - ATD Money',
};

function page() {
  return (
    <div>
      <ProtectedRoute requiredPermission="auto_collection">
      <UPICollectionPage/>
      </ProtectedRoute>
    </div>
  )
}

export default page
