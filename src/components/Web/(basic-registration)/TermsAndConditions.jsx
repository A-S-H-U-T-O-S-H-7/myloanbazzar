import React from "react";
import { Field, ErrorMessage } from "formik";
import Link from "next/link";

export const TermsAndConditions = () => {
  return (
    <Field name="agreeToTerms">
      {({ field, form }) => (
        <div className="mb-6">
          <label
            htmlFor="agreeToTerms"
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
              field.value ? "border-[#F2B98A] bg-[#FFF4EA]" : "border-[#F3E1D3] bg-[#FFFBF7] hover:border-[#EBC3A2]"
            }`}
          >
            <input
              id="agreeToTerms"
              type="checkbox"
              checked={field.value}
              onChange={e => form.setFieldValue("agreeToTerms", e.target.checked)}
              className="mt-0.5 h-5 w-5 flex-shrink-0 cursor-pointer rounded accent-[#E3680C]"
            />
            <span className="text-sm leading-relaxed text-slate-600">
              I agree to the{" "}
              <Link 
                href="/privacy-policy.php" 
                className="font-semibold text-[#C95509] hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Privacy Policy
              </Link>
              {" "}and{" "}
              <Link 
                href="/terms-of-use.php" 
                className="font-semibold text-[#C95509] hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Terms & Conditions
              </Link>
              . I consent to receive communications and marketing materials.
            </span>
          </label>
          <ErrorMessage name="agreeToTerms" component="p" className="text-red-500 text-xs mt-2 ml-1" />
        </div>
      )}
    </Field>
  );
};
