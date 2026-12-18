"use client";
import React, { useState } from 'react';
import { Formik, Form, FieldArray, Field, ErrorMessage } from "formik";
import { ReferencesSchema } from '../validations/UserRegistrationValidations';
import { useUser } from '@/lib/UserRegistrationContext';
import { Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

import FullPageLoader from '../referenceChunks/PageLoader';
import ReferenceCard from '../referenceChunks/ReferenceCard';
import ImportantGuidelines from '../referenceChunks/GuideLines';
import NavigationButtons from '../referenceChunks/NavigationButtons';

import { useReferencesValidation } from '@/components/utils/useReferenceValidation';
import { transformToApiFormat, formatPhoneNumber } from '@/components/utils/referenceApiHelper';

function References() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchUserData } = useAuth();

  const {
    referenceData,
    setReferenceData,
    step,
    setStep,
    loader,
    setLoader,
    errorMessage,
    setErrorMessage,
    phoneData,
    token 
  } = useUser();

  // Default relations for each reference
  const defaultRelations = [
    ['husband', 'wife', 'brother', 'sister'],
    ['father', 'mother'],
    ['colleague'],
    ['friend'],
    ['colleague', 'friend']
  ];

  const handleReferences = async (values) => {
    try {
      setReferenceData({ ...values });
      setLoader(true);
      setIsSubmitting(true);
      setErrorMessage("");
      
      const apiPayload = transformToApiFormat(values, phoneData);

      const response = await fetch(`${process.env.NEXT_PUBLIC_ATD_API}/api/user/form`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(apiPayload),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        localStorage.setItem('showCongratulations', 'true');
        await fetchUserData(true);
        router.push('/userProfile');
      } else {
        setErrorMessage(
          result?.message || 
          result?.error || 
          `API Error: ${response.status} ${response.statusText}`
        );
        setLoader(false);
        setIsSubmitting(false);
      }
      
    } catch (error) {
      setErrorMessage("Network error: " + (error?.message || "Unable to connect to server"));
      setLoader(false);
      setIsSubmitting(false);
    }
  };
  
  // Initialize references with empty values including relation
  const initialReferences = Array(5).fill().map((_, index) => ({
  relation: defaultRelations[index]?.[0] || '',
    name: "",
    phone: "",
    email: ""
  }));

  // Merge with existing referenceData if available
  const initialValues = {
    references: referenceData?.references?.length === 5 
      ? referenceData.references 
      : initialReferences,
    consentToContact: referenceData?.consentToContact || false
  };

  return (
    <>
      <FullPageLoader isVisible={isSubmitting} />
      
      <div className='min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 p-4 md:p-6'>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Personal References
            </h1>
            <p className="text-gray-600">
              Please provide 5 personal references who can speak about your reliability
            </p>
          </div>

          <Formik
            initialValues={initialValues}
            validationSchema={ReferencesSchema}
            onSubmit={handleReferences}
            enableReinitialize
          >
            {({ values }) => {
              const references = Array.isArray(values?.references) ? values.references : 
                Array(5).fill().map(() => ({ relation: "", name: "", phone: "", email: "" }));

              const { 
                completedCount, 
                duplicates, 
                userPhoneMatches,
                restrictedPhoneMatches,
                restrictedEmailMatches 
              } = useReferencesValidation(references);
              
              const hasDuplicates = Object.keys(duplicates).length > 0;
              const hasUserPhoneMatches = Object.keys(userPhoneMatches).length > 0;
              const hasRestrictedPhoneMatches = Object.keys(restrictedPhoneMatches).length > 0;
              const hasRestrictedEmailMatches = Object.keys(restrictedEmailMatches).length > 0;
              
              const isFormValid = completedCount === 5 && 
                                 !hasDuplicates && 
                                 !hasUserPhoneMatches &&
                                 !hasRestrictedPhoneMatches &&
                                 !hasRestrictedEmailMatches && 
                                 values.consentToContact; 

              return (
                <Form className="space-y-8">
                  {errorMessage && (
                    <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 rounded-2xl p-4">
                      <p className='text-red-600 text-center font-medium'>{errorMessage}</p>
                    </div>
                  )}

                  <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-xl p-4 md:p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-lg flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <h2 className="text-xl font-semibold text-gray-800">Reference Information</h2>
                    </div>

                    <FieldArray name="references">
                      {() => (
                        <div className="space-y-8">
                          {references.map((reference, index) => {
                            // Get relation options based on index
                            let relationOptions = [];
                            if (index === 0) {
                              relationOptions = ['husband', 'wife', 'brother', 'sister'];
                            } else if (index === 1) {
                              relationOptions = ['father', 'mother'];
                            } else if (index === 2) {
                              relationOptions = ['colleague'];
                            } else if (index === 3) {
                              relationOptions = ['friend'];
                            } else if (index === 4) {
                              relationOptions = ['colleague', 'friend'];
                            }
                            
                            return (
                              <ReferenceCard
                                key={`reference-${index}`}
                                reference={reference}
                                index={index}
                                relationOptions={relationOptions}
                                duplicatePhones={duplicates[`phone_${index}`] || []}
                                duplicateEmails={duplicates[`email_${index}`] || []}
                                userPhoneMatch={userPhoneMatches[`phone_${index}`]}
                                restrictedPhoneMatch={restrictedPhoneMatches[`phone_${index}`]}
                                restrictedEmailMatch={restrictedEmailMatches[`email_${index}`]}
                                formatPhoneNumber={formatPhoneNumber}
                              />
                            );
                          })}
                        </div>
                      )}
                    </FieldArray>

                    <div className="mt-8 p-4 bg-blue-50/50 backdrop-blur-sm border border-blue-200 rounded-xl">
                      <Field name="consentToContact">
                        {({ field, form }) => (
                          <label className="flex items-start gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              {...field}
                              checked={field.value || false}
                              onChange={(e) => form.setFieldValue('consentToContact', e.target.checked)}
                              className="w-5 h-5 text-teal-500 bg-white border-2 border-gray-300 rounded focus:ring-teal-500 focus:ring-2 mt-1"
                            />
                            <div className="flex-1">                              
                              <p className="text-sm text-gray-800 mt-1">
                                I hereby confirm that NBFC can contact my above-mentioned references in case of default or not contactable.
                              </p>
                            </div>
                          </label>
                        )}
                      </Field>
                      <ErrorMessage 
                        name="consentToContact" 
                        component="p" 
                        className="text-red-500 text-sm mt-2" 
                      />
                    </div>
                  </div>

                  <ImportantGuidelines />

                  <NavigationButtons
                    step={step}
                    setStep={setStep}
                    loader={loader}
                    completedCount={completedCount}
                    hasDuplicates={hasDuplicates}
                    hasUserPhoneMatches={hasUserPhoneMatches}
                    hasRestrictedPhoneMatches={hasRestrictedPhoneMatches}
                    hasRestrictedEmailMatches={hasRestrictedEmailMatches}
                    isSubmitting={isSubmitting}
                    values={values}
                    isFormValid={isFormValid}
                  />
                </Form>
              );
            }}
          </Formik>
        </div>
      </div>
    </>
  );
}

export default References;