// SpecialOfferModal.js - Updated with payable_amount
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Gift, CheckCircle, Mail, Phone, X, ArrowRight, Sparkles, PartyPopper } from 'lucide-react';

const SpecialOfferModal = ({
  isOpen,
  onClose,
  loading,
  error,
  settlementData,
  savingsPercent,
  onRetry,
  onProceedToPay,
  paymentSteps = [],
  overdueDays = null,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Get the payable amount from the correct field
  const payableAmount = settlementData?.payable_amount || settlementData?.payable_amoount || 0;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] flex flex-col bg-white rounded-2xl shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Settlement offer"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 rounded-t-2xl">
          <div className="relative px-5 pt-5 pb-6 bg-gradient-to-br from-[#3a0c0c] via-[#3a0c0c] to-[#681f13] rounded-t-2xl overflow-hidden">
            <div className="absolute -top-8 -right-6 w-28 h-28 rounded-full bg-fuchsia-500/20 blur-2xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.15),transparent_45%)]" />
            
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 z-20"
            >
              <X className="w-4 h-4 text-white" />
            </button>
            <div className="relative z-10 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center ring-1 ring-white/15">
                <Gift className="w-4 h-4 text-sky-200" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">🎊 Your settlement offer</h2>
                <p className="text-xs text-indigo-100/70">Review the details below</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="w-8 h-8 border-2 border-slate-200 border-t-violet-700 rounded-full animate-spin" />
              <p className="mt-3 text-sm text-slate-500">Loading your offer...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-sm font-medium text-red-600 mb-1">Something went wrong</p>
              <p className="text-sm text-slate-500">{error}</p>
              <button
                onClick={onRetry}
                className="mt-4 text-sm font-medium text-white bg-violet-700 hover:bg-violet-800 px-4 py-2 rounded-lg"
              >
                Try again
              </button>
            </div>
          ) : settlementData ? (
            <>
              {/* Payable Amount - Prominent First */}
              <div className="relative overflow-hidden rounded-2xl border-2 border-violet-200 bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 p-5 mb-4">
                <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-violet-300/20 blur-2xl" />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-indigo-300/20 blur-2xl" />
                
                <div className="relative">
                  <p className="text-xs font-semibold text-violet-700 uppercase tracking-wide mb-1 flex items-center gap-1.5">
                    <span>💰</span> Payable Now
                  </p>
                  <p className="text-4xl font-extrabold text-violet-900 leading-tight">
                    ₹{payableAmount.toLocaleString()}
                  </p>
                  <p className="text-xs text-violet-600/80 mt-1">
                    One-time settlement amount
                  </p>
                </div>
              </div>

              {/* Grid Row: Outstanding Amount + You Save */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {/* Outstanding Amount */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <p className="text-xs text-slate-500 mb-0.5 flex items-center gap-1.5">
                    <span>📊</span> Outstanding
                  </p>
                  <p className="text-base font-semibold text-slate-700">
                    ₹{settlementData.outstanding?.toLocaleString()}
                  </p>
                </div>

                {/* You Save - Amount Tilted with BG */}
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 border-2 border-amber-200 p-4">
                  <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-amber-300/20 blur-2xl" />
                  <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-rose-300/20 blur-2xl" />
                  
                  <div className="relative">
                    <div className="flex items-center gap-1.5 mb-1">
                      <PartyPopper className="w-4 h-4 text-amber-600" />
                      <span className="text-xs font-bold text-amber-700 uppercase tracking-wide">You Save</span>
                      <Sparkles className="w-3 h-3 text-amber-500" />
                    </div>
                    
                    {/* Tilted Amount with Background */}
                    <div className="inline-block transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                      <span className="inline-block px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg shadow-lg">
                        <span className="text-xl font-extrabold text-white">
                          ₹{settlementData.total_saving?.toLocaleString()}
                        </span>
                      </span>
                    </div>
                    
                    {savingsPercent !== null && (
                      <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 rounded-full border border-amber-200">
                        <span className="text-[10px] font-bold text-amber-700">
                          {savingsPercent}% OFF
                        </span>
                        <span className="text-xs">🎉</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Details */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-[11px] text-slate-500">📄 Sanctioned</p>
                  <p className="text-sm font-medium text-slate-900">₹{settlementData.sanction_amount}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-[11px] text-slate-500">✅ Already paid</p>
                  <p className="text-sm font-medium text-slate-900">₹{settlementData.already_paid}</p>
                </div>
              </div>

              {/* Payment Instructions */}
              <div className="border border-slate-100 rounded-lg p-4 mb-4">
                <p className="text-xs font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-teal-500" />
                  How to complete your payment
                </p>
                <ol className="space-y-2.5">
                  {paymentSteps.map((step, index) => (
                    <li key={index} className="flex gap-2.5 text-xs text-slate-600 leading-relaxed">
                      <span className="shrink-0 mt-0.5 w-4 h-4 rounded-full bg-slate-100 text-slate-500 text-[10px] font-semibold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Contact Info with both numbers */}
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 mb-2">
                <a href="mailto:info@atdmoney.com" className="flex items-center gap-1 hover:text-slate-700 transition-colors">
                  <Mail className="w-3 h-3" />
                  info@atdmoney.com
                </a>
                <span className="text-slate-300">|</span>
                <a href="tel:9999589201" className="flex items-center gap-1 hover:text-slate-700 transition-colors">
                  <Phone className="w-3 h-3" />
                  9999589201
                </a>
                <span className="text-slate-300">|</span>
                <a href="tel:9999589227" className="flex items-center gap-1 hover:text-slate-700 transition-colors">
                  <Phone className="w-3 h-3" />
                  9999589227
                </a>
              </div>

              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                Pay only the settlement amount communicated by ATD Money. Short payments may delay settlement.
              </p>
            </>
          ) : null}
        </div>

        {/* Sticky Payment Button */}
        <div className="sticky bottom-0 z-20 bg-white px-5 py-4 border-t border-slate-100 rounded-b-2xl">
          <button
            onClick={onProceedToPay}
            className="group w-full cursor-pointer py-3.5 bg-gradient-to-r from-[#3a0c0c] via-[#3a0c0c] to-[#681f13] text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 transition-opacity"
          >
            Proceed to Pay Now ✨
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default SpecialOfferModal;