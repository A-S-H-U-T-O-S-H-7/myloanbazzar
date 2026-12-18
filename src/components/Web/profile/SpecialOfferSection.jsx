// SpecialOfferSection.js - Using date calculation
import { useState, useEffect } from 'react';
import { Gift, Sparkles, ArrowRight } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { TokenManager } from '@/utils/tokenManager';
import SpecialOfferModal from './SpecialOfferModal';

const PAYMENT_STEPS = [
  'Click "Proceed to Pay Now" button.',
  'Select Card / NetBanking / UPI or Virtual Account.',
  'Enter your settlement amount.',
  'Share your receipt by WhatsApp or email for faster verification.',
];

const SpecialOfferSection = ({ user, userId, onPayNow }) => {
  const [showModal, setShowModal] = useState(false);
  const [settlementData, setSettlementData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const resolvedUserId = userId || user?.application_id || user?.applicationId || user?.loan_id || user?.loanId || user?.user_id || user?.id;

  // Calculate overdue days from due date
  const calculateOverdueDays = () => {
    if (!user?.duedate) return 0;
    const dueDate = new Date(user.duedate);
    const currentDate = new Date();
    return differenceInDays(currentDate, dueDate);
  };

  const overdueDays = calculateOverdueDays();

  const shouldShowOffer = () => {
    if (!user?.loan_status || !user?.duedate) return false;
    if (user.loan_status !== 11 && user.loan_status !== 12) return false;
    // Only show if overdue days >= 120
    return overdueDays >= 120;
  };

  const fetchSettlementData = async () => {
    if (!resolvedUserId) return;
    setLoading(true);
    setError(null);

    try {
      const tokenData = TokenManager.getToken();
      const token = tokenData?.token || localStorage.getItem('access_token') || localStorage.getItem('user_auth_token');

      if (!token) {
        setError('Please log in again to view your offer.');
        return;
      }

      const response = await fetch(`https://live.atdmoney.com/api/user/settlement/${resolvedUserId}`, {
        method: 'GET',
        headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setSettlementData(data.data);
      } else {
        const message = response.status === 401
          ? 'You are not authenticated. Please log in again.'
          : data.message || 'Failed to fetch settlement offer';
        setError(message);
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    setShowModal(true);
    if (!settlementData && !loading) fetchSettlementData();
  };

  const handleProceedToPay = () => {
    setShowModal(false);
    if (onPayNow) {
      onPayNow();
    } else {
      const payNowButton = document.querySelector('[class*="Pay Now"]');
      if (payNowButton) payNowButton.closest('button')?.click();
    }
  };

  useEffect(() => {
    if (!showModal) return;
    const onKey = (e) => e.key === 'Escape' && setShowModal(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showModal]);

  if (!shouldShowOffer()) return null;

  const savingsPercent =
    settlementData?.outstanding && settlementData?.total_saving
      ? Math.round((settlementData.total_saving / settlementData.outstanding) * 100)
      : null;

  // Determine offer type based on overdue days
  const isFullWaiver = overdueDays >= 120 && overdueDays <= 365;
  const isSanctionOnly = overdueDays > 365;

  // Badge text based on overdue days
  const getBadgeText = () => {
    if (isFullWaiver) {
      return {
        line1: '100% Penal',
        line2: 'Charges Waived'
      };
    } else if (isSanctionOnly) {
      return {
        line1: '100% Interest',
        line2: '& Penal Waived'
      };
    }
    // Default fallback
    return {
      line1: '100% Penal',
      line2: 'Charges Waived'
    };
  };

  const badgeText = getBadgeText();

  // Subtitle text based on overdue days
  const getSubtitleText = () => {
    if (isFullWaiver) {
      return 'Pay Your Sanctioned Loan Amount & interest 💫';
    } else if (isSanctionOnly) {
      return 'Pay Only Your Sanctioned Loan Amount. 💫';
    }
    return 'Pay Your Sanctioned Loan Amount & interest 💫';
  };

  const subtitleText = getSubtitleText();

  return (
    <>
      <style>{`
        @keyframes atdShimmer {
          0%   { transform: translateX(-60%) skewX(-14deg); opacity: 0; }
          15%  { opacity: 0.55; }
          55%  { opacity: 0.55; }
          75%  { opacity: 0; }
          100% { transform: translateX(220%) skewX(-14deg); opacity: 0; }
        }
        @keyframes atdGlow {
          0%, 100% { opacity: 0.45; transform: scale(1); }
          50%      { opacity: 0.85; transform: scale(1.18); }
        }
        @keyframes atdFloat {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50%      { transform: translateY(-3px) rotate(-6deg); }
        }
        @keyframes atdPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .atd-shimmer { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
        .atd-shimmer::before {
          content: '';
          position: absolute;
          top: -25%;
          left: 0;
          width: 30%;
          height: 150%;
          background: linear-gradient(115deg, transparent, rgba(255,255,255,0.16), transparent);
          animation: atdShimmer 6s ease-in-out infinite;
        }
        .atd-glow { animation: atdGlow 7s ease-in-out infinite; }
        .atd-float { display: inline-block; animation: atdFloat 2.6s ease-in-out infinite; }

        /* Circle Badge */
        .circle-badge {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 110px;
          height: 110px;
          border-radius: 50%;
          background: ${isFullWaiver 
            ? 'linear-gradient(135deg, #60a5fa, #3b82f6, #60a5fa)' 
            : 'linear-gradient(135deg, #fbbf24, #f59e0b, #fbbf24)'};
          box-shadow: ${isFullWaiver 
            ? '0 0 30px rgba(59, 130, 246, 0.4)' 
            : '0 0 30px rgba(251, 191, 36, 0.4)'};
          animation: atdPulse 2.5s ease-in-out infinite;
          flex-shrink: 0;
        }
        .circle-badge .badge-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          color: ${isFullWaiver ? '#ffffff' : '#1e1b4b'};
          font-weight: 700;
          line-height: 1.2;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, ${isFullWaiver ? '0.1' : '0.12'});
          border-radius: 50%;
          backdrop-filter: blur(2px);
          padding: 10px;
        }
        .circle-badge .badge-content .line1 {
          font-size: 11px;
          letter-spacing: 0.3px;
          font-weight: 800;
        }
        .circle-badge .badge-content .line2 {
          font-size: 10px;
          font-weight: 700;
          opacity: 0.95;
        }
        .circle-badge .badge-content .emoji {
          font-size: 16px;
          margin-top: 2px;
        }

        @media (prefers-reduced-motion: reduce) {
          .atd-shimmer::before, .atd-glow, .atd-ping, .atd-float, 
          .circle-badge { 
            animation: none !important; 
          }
        }

        @media (max-width: 640px) {
          .circle-badge {
            width: 90px;
            height: 90px;
          }
          .circle-badge .badge-content .line1 {
            font-size: 9px;
          }
          .circle-badge .badge-content .line2 {
            font-size: 8px;
          }
          .circle-badge .badge-content .emoji {
            font-size: 13px;
          }
        }
      `}</style>

      {/* Sidebar offer card */}
      <div className="relative my-2 rounded-2xl overflow-hidden shadow-[0_10px_30px_-10px_rgba(67,20,120,0.55)] bg-gradient-to-br from-[#1e1b4b] via-[#3a1763] to-[#581c87]">
        <div className="absolute -top-10 -right-8 w-32 h-32 rounded-full bg-fuchsia-800/20 blur-2xl atd-glow" />
        <div
          className="absolute -bottom-10 -left-8 w-28 h-28 rounded-full bg-amber-400/10 blur-2xl atd-glow"
          style={{ animationDelay: '2.2s' }}
        />
        <div className="atd-shimmer" />

        <div className="relative z-10 px-3 md:px-5 py-5 pb-5">
          <div className="flex items-center justify-between gap-2 mb-5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase text-amber-200/90">
              <span className="relative flex h-1.5 w-1.5">
                <span className="atd-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 animate-ping" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-300" />
              </span>
              ✨ Exclusive offer
            </span>
            
            {/* Circle Badge with Text Inside */}
            <div className="circle-badge">
              <div className="badge-content">
                <span className="line1">{badgeText.line1}</span>
                <span className="line2">{badgeText.line2}</span>
                <span className="emoji">🎉</span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 mb-7">
            <div className="shrink-0 w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center ring-1 ring-white/15">
              <Gift className="w-5 h-5 text-sky-200" />
            </div>
            <div className="min-w-0">
              <p className="text-[17px] font-bold text-white leading-snug tracking-tight">
                <span className="atd-float">🎊</span>
                Settle Your Loan In{' '}
                <span className="relative inline-flex items-baseline whitespace-nowrap pr-2 pb-[1px]">
                  <span className="bg-gradient-to-r from-amber-200 via-yellow-200 to-amber-300 bg-clip-text text-transparent italic">
                    One Payment{''}.
                  </span>
                  
                  <svg
                    className="absolute left-0 -bottom-0.5 w-full"
                    height="6"
                    viewBox="0 0 100 6"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 4 Q 25 0, 50 3 T 100 2"
                      fill="none"
                      stroke="url(#atd-underline)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="atd-underline" x1="0" y1="0" x2="100" y2="0">
                        <stop offset="0%" stopColor="#fcd34d" />
                        <stop offset="100%" stopColor="#fde68a" />
                      </linearGradient>
                    </defs>
                  </svg>
                </span>
              </p>
              <p className="text-[13px] text-indigo-100/70 leading-snug mt-1">
                {subtitleText}
              </p>
            </div>
          </div>

          <button
            onClick={handleOpenModal}
            className="group w-full cursor-pointer flex items-center justify-center gap-1.5 text-[13px] font-semibold text-indigo-950 bg-amber-300 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 py-2.5 rounded-xl shadow-sm transition-colors"
          >
            View My Settlement Offer 🧧
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>

          <p className="mt-2.5 text-center text-[10.5px] text-indigo-200/50">
            Offer is time-bound and subject to approval.
          </p>
        </div>
      </div>

      <SpecialOfferModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        loading={loading}
        error={error}
        settlementData={settlementData}
        savingsPercent={savingsPercent}
        onRetry={fetchSettlementData}
        onProceedToPay={handleProceedToPay}
        paymentSteps={PAYMENT_STEPS}
        overdueDays={overdueDays}
      />
    </>
  );
};

export default SpecialOfferSection;