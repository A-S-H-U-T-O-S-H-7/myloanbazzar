"use client";

import { useEffect } from 'react';

export default function AggregatorReturnPage() {
  useEffect(() => {
    if (window.parent !== window) {
      window.parent.postMessage({
        type: 'atd:aggregator-return',
        success: new URLSearchParams(window.location.search).get('success') === '1'
      }, window.location.origin);
    }
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-teal-50 p-6 text-center">
      <div className="max-w-md rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-xl font-semibold text-gray-800">Bank connection flow returned</h1>
        <p className="mt-3 text-gray-600">You can close this window and continue your application.</p>
      </div>
    </main>
  );
}
