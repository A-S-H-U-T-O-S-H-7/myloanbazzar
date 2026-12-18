'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, X } from 'lucide-react';
import { BeatLoader } from 'react-spinners';
import { TokenManager } from '@/utils/tokenManager';

const validApplicationId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

export default function BankAggregatorConnection({
  applicationId,
  previousApplicationId,
  required = true,
  onBeforeOpen,
  onComplete,
}) {
  const [isOpening, setIsOpening] = useState(false);
  const [aggregatorUrl, setAggregatorUrl] = useState(null);
  const [aggregatorReturned, setAggregatorReturned] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const frameRef = useRef(null);
  const buttonRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!aggregatorUrl) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const closeDialog = () => {
      setAggregatorUrl(null);
      buttonRef.current?.focus();
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeDialog();
    };
    const handleReturn = (event) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== frameRef.current?.contentWindow ||
        event.data?.type !== 'atd:aggregator-return'
      ) return;

      const completed = event.data.success === true;
      setAggregatorReturned(completed);
      if (completed) onComplete?.(true);
      closeDialog();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('message', handleReturn);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('message', handleReturn);
    };
  }, [aggregatorUrl, onComplete]);

  const handleOpenAggregator = async () => {
    if (isOpening) return;

    const token = TokenManager.getToken()?.token;
    if (!token) {
      setErrorMessage('Your session has expired. Please sign in again.');
      return;
    }

    setIsOpening(true);
    setErrorMessage('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      let id = validApplicationId(applicationId);
      if (onBeforeOpen) {
        id = validApplicationId(await onBeforeOpen());
      }
      const apiBase = process.env.NEXT_PUBLIC_ATD_API || 'https://live.atdmoney.com';

      // The apply response may not carry the new id. Then read it from the profile,
      // retrying a few times while the profile still points at the previous loan.
      const previousId = validApplicationId(previousApplicationId);
      for (let attempt = 0; !id && attempt < 3; attempt += 1) {
        if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 2000));
        const userResponse = await fetch(`${apiBase}/api/user/me`, {
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        if (!userResponse.ok) {
          throw new Error('Could not load your new application. Please try again.');
        }
        const userResult = await userResponse.json();
        const currentUser = userResult?.user || userResult?.data || userResult;
        const profileId = validApplicationId(
          currentUser?.application_id || currentUser?.applicationId
        );
        if (profileId && profileId !== previousId) id = profileId;
      }

      if (!id) {
        throw new Error('The new application ID is not available yet. Please try again.');
      }
      if (id === validApplicationId(previousApplicationId)) {
        throw new Error('The new application is still being prepared. Please try again shortly.');
      }

      const response = await fetch(`${apiBase}/api/user/aggregator`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          return_url: new URL('/aggregator?success=1', window.location.origin).href,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success || !result?.onboard_url) {
        throw new Error(
          result?.message || 'Could not open the bank aggregator. Please try again.'
        );
      }

      const onboardUrl = new URL(result.onboard_url);
      if (
        onboardUrl.protocol !== 'https:' ||
        onboardUrl.hostname !== 'consent.saafe.tech'
      ) {
        throw new Error('Invalid bank aggregator URL.');
      }

      setAggregatorUrl(onboardUrl.href);
    } catch (error) {
      setErrorMessage(
        error?.name === 'AbortError'
          ? 'The bank connection request timed out. Please try again.'
          : error?.message || 'Could not open the bank aggregator. Please try again.'
      );
    } finally {
      clearTimeout(timeout);
      setIsOpening(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-700">
        Bank Aggregator {required && <span className="text-orange-700">(Required)</span>}
      </p>
      <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900">
        <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">i</span>
        <p>Connect the bank account where your <strong>salary is credited</strong>.</p>
      </div>
      <div className="flex h-20 w-full items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-white/50">
        <button
          ref={buttonRef}
          type="button"
          onClick={handleOpenAggregator}
          disabled={isOpening}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-3 font-semibold text-white shadow-md transition-all duration-200 hover:from-teal-600 hover:to-emerald-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isOpening ? (
            <BeatLoader color="#fff" size={6} />
          ) : (
            <>Connect Bank Account <ChevronRight className="h-4 w-4" /></>
          )}
        </button>
      </div>
      {errorMessage && <p role="alert" className="text-sm text-red-600">{errorMessage}</p>}
      {aggregatorReturned && (
        <p role="status" className="text-sm text-teal-700">
          Bank connection completed. You can finish your application.
        </p>
      )}

      {aggregatorUrl && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-2 sm:p-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reloan-aggregator-title"
            className="flex h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:h-[90dvh]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-4 py-3">
              <h2 id="reloan-aggregator-title" className="text-lg font-semibold text-gray-800">
                Connect Bank Account
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => {
                  setAggregatorUrl(null);
                  buttonRef.current?.focus();
                }}
                className="cursor-pointer rounded-lg p-2 text-gray-600 hover:bg-gray-100"
                aria-label="Close bank connection"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <iframe
              ref={frameRef}
              src={aggregatorUrl}
              title="Bank account connection"
              referrerPolicy="no-referrer"
              className="min-h-0 w-full flex-1 border-0"
            />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
