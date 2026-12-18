import React from "react";
import { BadgeCheck, MailCheck } from "lucide-react";
import Image from "next/image";
import { BeatLoader } from "react-spinners";

export const EmailVerification = ({ 
  isEmailVerified, 
  verifiedEmail, 
  googleLoading, 
  handleGoogleVerify 
}) => {
  return (
    <div className="mb-5">
      {!isEmailVerified ? (
        <div className="flex flex-col gap-4 rounded-2xl border-2 border-dashed border-[#F2C29B] bg-[#FFF8F2] p-4 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-3">
            <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white text-[#E3680C] shadow-sm ring-1 ring-[#F6D9C2]">
              <MailCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#3A0C0C]">
                Email not verified <span className="text-[#E43A13]">*</span>
              </p>
              <p className="text-xs text-slate-500">
                Verify with Google to continue. We&apos;ll use your Google account&apos;s email.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleGoogleVerify}
            disabled={googleLoading}
            className="inline-flex min-w-[170px] items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-[#E3680C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E3680C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {googleLoading ? (
              <BeatLoader color="#E3680C" size={6} />
            ) : (
              <>
                <Image src="/google-logo.png" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                <span>Verify with Google</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-green-200 bg-gradient-to-r from-green-50 to-white p-4">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-600">
            <BadgeCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-green-800">Email verified</p>
            <p className="truncate text-xs text-green-700">{verifiedEmail}</p>
          </div>
          <span className="whitespace-nowrap rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
            ✓ Verified
          </span>
        </div>
      )}
    </div>
  );
};
