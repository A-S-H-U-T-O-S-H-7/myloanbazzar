// components/Web/profile/steps/StepInProgressProfile.jsx
'use client';

import { useState } from 'react';
import { User, CreditCard, Building2, IndianRupee, Users, CheckCircle, Zap, Clock, FileText, Copy, Gift, TrendingUp, Target, Award, UserCheck, Briefcase, FileCheck, Landmark, Upload, UserPlus, Shield } from 'lucide-react';
import Header from './Header';
import ProtectedRoute from './ProtectRoute';
import Footer from '../Footer';
import CreditScoreSection from './CreditScore';
import { TokenManager } from '@/utils/tokenManager';
import PersonalDetailsModal from './PersonalDetailModal';
import BankLoanModal from './BankLoanModal';
import OrganizationModal from './OrganizationModal';


export default function StepInProgressProfile({ user, router, userStep, logout }) {
  // Modal state
  const [showPersonalModal, setShowPersonalModal] = useState(false);
  const [showBankLoanModal, setShowBankLoanModal] = useState(false);
  const [showOrganizationModal, setShowOrganizationModal] = useState(false);
  
  const totalSteps = 5;
  const progress = Math.round(((userStep-1) / totalSteps) * 100);
  
  const handleClientHistory = () => router.push('/client-history');
  
  const handleLogout = async () => {
    TokenManager.clearAllTokens();
    await logout();
    router.push('/login.php');
  };

  const handleContinueRegistration = () => {
    router.push('/loan-registration');
  };

  // Step descriptions and icons for better UX
  const getStepInfo = (step) => {
    const stepInfo = {
      1: { title: "Personal Details", icon: UserCheck, color: "text-blue-600", bgColor: "bg-blue-100" },
      2: { title: "Bank & Loan Details", icon: CreditCard, color: "text-green-600", bgColor: "bg-green-100" },
      3: { title: "Organization Details", icon: Briefcase, color: "text-purple-600", bgColor: "bg-purple-100" },
      4: { title: "Document Upload", icon: Upload, color: "text-orange-600", bgColor: "bg-orange-100" },
      5: { title: "Reference Details", icon: UserPlus, color: "text-teal-600", bgColor: "bg-teal-100" },
    };
    return stepInfo[step] || { title: "Processing...", icon: Clock, color: "text-gray-600", bgColor: "bg-gray-100" };
  };

  const getStepMessage = (step) => {
    if (step <= 2) return "You're making great progress!";
    if (step <= 4) return "Almost halfway there!";
    return "You're almost done!";
  };

  // Handle step click - only steps 1-3 are clickable when completed
  const handleStepClick = (stepNumber) => {
    const isCompleted = stepNumber < userStep;
    
    // Only allow clicks on steps 1, 2, 3 when completed
    if (isCompleted) {
      if (stepNumber === 1) {
        setShowPersonalModal(true);
      } else if (stepNumber === 2) {
        setShowBankLoanModal(true);
      } else if (stepNumber === 3) {
        setShowOrganizationModal(true);
      }
      // Steps 4 and 5 are NOT clickable even if completed
    }
  };

  // Mock user data for demonstration - replace with actual API data
  const mockUser = {
    phone: 95699999126,
    crnno: "S01AM126",
    accountId: "ATDFSLS01AM126JULY2025",
    fname: "Satmkenijia",
    lname: "Sharma",
    dob: "1988-08-01",
    phone_verified: true,
    email: "satyendra.alltimedata@gmail.com",
    email_verified: true,
    pan_no: "AMjhj5184B",
    aadhar_no: 6898989965896,
    company: "ATD Financial Services Private Limited",
    netsalary: 550,
    referral_code: "HLT9BT3G",
    
    // Additional fields for modals
    gender: "Male",
    fathername: "Mr. Sharma",
    current_house_no: "123",
    current_address: "MG Road",
    current_city: "Bangalore",
    current_state: "Karnataka",
    current_pincode: "560001",
    house_no: "456",
    address: "JP Nagar",
    city: "Bangalore",
    state: "Karnataka",
    pincode: "560078",
    ref_name: "Raj Kumar",
    ref_relation: "Friend",
    ref_mobile: "9876543210",
    ref_email: "raj@example.com",
    ref_address: "Indiranagar, Bangalore",
    alt_email: "alt.email@example.com",
    mobile: "9569999126",
    
    // Organization details
    organisation_name: "ATD Financial Services",
    designation: "Software Engineer",
    organisation_address: "BTM Layout, Bangalore",
    website: "www.atd.com",
    work_since_mm: "01",
    work_since_yy: "2020",
    office_phone: "080-12345678",
    official_email: "employee@atd.com",
    contact_person: "HR Manager",
    hr_mail: "hr@atd.com",
    gross_monthly_salary: 75000,
    net_monthly_salary: 65000,
    net_house_hold_income: 85000,
    existing_emi: 15000,
    
    // Bank & Loan details
    applied_amount: 500000,
    tenure: 365,
    bank_name: "HDFC Bank",
    branch_name: "MG Road",
    ifsc_code: "HDFC0001234",
    account_type: "Savings",
    account_no: "1234567890123456"
  };

  const userData = user || mockUser;

  const VerifiedBadge = () => (
    <CheckCircle className="w-4 h-4 text-emerald-500 ml-1" />
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <ProtectedRoute>
      <div>
        <Header 
          user={user} 
          onLogout={handleLogout} 
          onClientHistory={handleClientHistory} 
        />
        
        <div className="min-h-screen mt-15 md:mt-20 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 relative">
          {/* Abstract Background Shapes */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-10 w-32 h-32 bg-blue-200/20 rounded-full"></div>
            <div className="absolute top-40 right-20 w-24 h-24 bg-purple-200/30 rotate-45"></div>
            <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-pink-200/25 rounded-full"></div>
            <div className="absolute top-1/3 right-1/3 w-16 h-16 bg-indigo-200/20 rotate-12"></div>
            <div className="absolute bottom-20 right-10 w-28 h-28 bg-cyan-200/25 rounded-full"></div>
            
            <svg className="absolute top-0 left-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <path d="M0,100 Q150,50 300,100 T600,100" stroke="rgba(99, 102, 241, 0.1)" strokeWidth="2" fill="none"/>
              <path d="M100,200 Q250,150 400,200 T700,200" stroke="rgba(139, 92, 246, 0.1)" strokeWidth="2" fill="none"/>
            </svg>
          </div>

          <div className="relative pt-8 px-4 lg:px-20 pb-8">
            <div className="w-full mx-auto">
              
              {/* Welcome Section - Responsive */}
              <div className="text-center mb-6 lg:mb-10">
                <h1 className="text-2xl lg:text-4xl font-bold text-slate-800 mb-1 lg:mb-2">
                  Welcome back, {userData?.fname || 'User'}! 🚀
                </h1>
                <p className="text-slate-600 text-sm lg:text-lg">Let's complete your loan application</p>
              </div>

              {/* Progress Section - Two Column Layout */}
              <div className="max-w-8xl mx-auto mb-8 lg:mb-12">
                <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
                  
                  {/* Progress Card - Left Column */}
                  <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl lg:rounded-3xl p-5 lg:p-8 text-white shadow-xl shadow-blue-200 overflow-hidden">
                    <div className="absolute -top-4 -right-4 lg:-top-8 lg:-right-8 w-20 h-20 lg:w-32 lg:h-32 bg-white/10 rounded-full"></div>
                    <div className="absolute -bottom-3 -left-3 lg:-bottom-6 lg:-left-6 w-16 h-16 lg:w-24 lg:h-24 bg-white/10 rounded-full"></div>
                    <div className="absolute top-2 right-8 lg:top-4 lg:right-16 w-8 h-8 lg:w-12 lg:h-12 border border-white/20 rounded-full"></div>
                    
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4 lg:mb-6">
                        <div className="flex items-center gap-2 lg:gap-3">
                          <Target className="w-5 h-5 lg:w-7 lg:h-7" />
                          <h3 className="text-lg lg:text-2xl font-bold">Application Progress</h3>
                        </div>
                        <div className="flex items-center gap-1 bg-white/20 px-2 py-1 lg:px-3 lg:py-2 rounded-full text-xs lg:text-sm">
                          <TrendingUp className="w-3 h-3 lg:w-4 lg:h-4" />
                          <span>{progress}%</span>
                        </div>
                      </div>
                      
                      <div className="mb-4 lg:mb-6">
                        <div className="text-xs lg:text-sm opacity-90 mb-1 lg:mb-2">Step {userStep-1}: {getStepInfo(userStep-1).title}</div>                        
                        <div className="text-2xl lg:text-4xl font-bold">{getStepMessage(userStep)}</div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4 lg:mb-6">
                        <div className="w-full bg-white/20 rounded-full h-2 lg:h-3 mb-2 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-yellow-400 to-orange-400 h-2 lg:h-3 rounded-full transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs lg:text-sm opacity-90">
                          <span>Step {userStep-1} of {totalSteps}</span>
                          <span>{totalSteps - (userStep-1)} steps remaining</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs lg:text-sm mb-4 lg:mb-8 opacity-90">
                        <div className="flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 lg:w-4 lg:h-4" />
                          <span>Secure process</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 lg:w-4 lg:h-4" />
                          <span>3-7 min</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Award className="w-3 h-3 lg:w-4 lg:h-4" />
                          <span>Almost there</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={handleContinueRegistration}
                        className="w-full cursor-pointer bg-white text-blue-600 py-3 px-4 lg:py-4 lg:px-6 rounded-xl lg:rounded-2xl font-semibold lg:text-lg
                                 hover:bg-gray-50 transform hover:scale-105 transition-all duration-200 
                                 shadow-lg flex items-center justify-center gap-2"
                      >
                        Continue Loan Application
                        <Zap className="w-4 h-4 lg:w-5 lg:h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Step Status Tracker - Right Column */}
                  <div className="bg-white/80 backdrop-blur-sm rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-lg border border-white/50">
                    <div className="flex items-center gap-3 mb-4 lg:mb-6">
                      <FileCheck className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
                      <h3 className="text-lg lg:text-xl font-bold text-slate-800">Application Steps</h3>
                    </div>
                    
                    {/* Compact Step Grid */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {Array.from({ length: totalSteps }, (_, index) => {
                        const stepNumber = index + 1;
                        const stepInfo = getStepInfo(stepNumber);
                        const isCompleted = stepNumber < userStep;
                        const isCurrent = stepNumber === userStep;
                        
                        // Only steps 1, 2, 3 are clickable when completed
                        const isClickable = isCompleted && (stepNumber === 1 || stepNumber === 2 || stepNumber === 3);
                        
                        // Shorter step names for compact display
                        const shortNames = {
                          1: "Personal Details", 
                          2: "Bank & Loan Details",
                          3: "Organization Details",
                          4: "Document Upload",
                          5: "References",
                        };
                        
                        return (
                          <div
                            key={stepNumber}
                            onClick={() => isClickable && handleStepClick(stepNumber)}
                            className={`relative flex items-center gap-2 p-3 rounded-xl transition-all duration-300 ${
                              isCompleted 
                                ? stepNumber <= 3
                                  ? 'bg-green-50 border border-green-200 cursor-pointer hover:shadow-md hover:scale-[1.02] hover:border-green-400' 
                                  : 'bg-green-50 border border-green-200 cursor-default opacity-90'
                                : isCurrent 
                                  ? 'bg-blue-50 border-2 border-blue-300 shadow-md cursor-default' 
                                  : 'bg-gray-50 border border-gray-200 cursor-not-allowed opacity-70'
                            }`}
                            title={isClickable ? "Click to view details" : ""}
                          >
                            {/* Step Icon */}
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                              isCompleted 
                                ? 'bg-green-500 text-white' 
                                : isCurrent 
                                  ? `${stepInfo.bgColor} ${stepInfo.color}` 
                                  : 'bg-gray-300 text-gray-600'
                            }`}>
                              {isCompleted ? (
                                <CheckCircle className="w-4 h-4" />
                              ) : (
                                <stepInfo.icon className="w-4 h-4" />
                              )}
                            </div>
                            
                            {/* Step Name */}
                            <div className="flex-grow min-w-0">
                              <h4 className={`font-semibold text-sm truncate ${
                                isCompleted 
                                  ? 'text-green-700' 
                                  : isCurrent 
                                    ? 'text-blue-700' 
                                    : 'text-gray-600'
                              }`}>
                                {shortNames[stepNumber]}
                              </h4>
                              {isClickable && (
                                <p className="text-[10px] text-green-600 font-medium">Click to view</p>
                              )}
                              {isCompleted && !isClickable && stepNumber > 3 && (
                                <p className="text-[10px] text-gray-500">Completed</p>
                              )}
                            </div>
                            
                            {/* Current Step Badge */}
                            {isCurrent && (
                              <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Progress Summary */}
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span className="font-medium text-sm">{userStep - 1} Completed</span>
                      </div>
                      <div className="flex items-center gap-2 text-blue-600">
                        <Target className="w-4 h-4" />
                        <span className="font-medium text-sm">{totalSteps - userStep + 1} Remaining</span>
                      </div>
                    </div>
                    
                    {/* Info Text */}
                    <div className="mt-3 text-xs text-center text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-green-500" />
                        <span>Click on green completed steps 1-3 to view details</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Profile Cards Grid - Responsive */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-8 mb-6 lg:mb-10">
                
                {/* Personal Info */}
                <div className="bg-white/70 backdrop-blur-sm rounded-xl lg:rounded-2xl shadow-md border border-dashed border-cyan-400 p-4 lg:p-6">
                  <div className="flex items-center gap-2 lg:gap-3 mb-3 lg:mb-4">
                    <User className="w-4 h-4 lg:w-5 lg:h-5 text-blue-600" />
                    <h3 className="font-semibold lg:text-lg text-slate-800">Personal Details</h3>
                  </div>
                  
                  <div className="space-y-2 lg:space-y-3 text-sm lg:text-base">
                    <div className="flex justify-between items-center p-2 lg:p-3 bg-blue-100/50 rounded-lg">
                      <span className="text-slate-600">Name</span>
                      <span className="font-medium">{userData?.fname || 'N/A'} {userData?.lname || ''}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 lg:p-3 bg-green-100/50 rounded-lg">
                      <span className="text-slate-600">DOB</span>
                      <span className="font-medium">{userData?.dob ? formatDate(userData.dob) : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 lg:p-3 bg-purple-100/50 rounded-lg">
                      <span className="text-slate-600 flex items-center">
                        Phone
                      </span>
                      <div className="flex items-center font-medium">
                        +91 {userData?.phone || 'N/A'}
                        {userData?.phone_verified && <VerifiedBadge />}
                      </div>
                    </div>
                    <div className="flex justify-between items-center p-2 lg:p-3 bg-cyan-100/50 rounded-lg">
                      <span className="text-slate-600 flex items-center">
                        Email
                      </span>
                      <div className="flex items-center font-medium text-xs lg:text-sm">
                        {userData?.email?.split('@')[0] || 'N/A'}@...
                        {userData?.email_verified && <VerifiedBadge />}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Account & Documents */}
                <div className="bg-white/70 backdrop-blur-sm rounded-xl lg:rounded-2xl border-dashed border-emerald-400 shadow-md border p-4 lg:p-6">
                  <div className="flex items-center gap-2 lg:gap-3 mb-3 lg:mb-4">
                    <Building2 className="w-4 h-4 lg:w-5 lg:h-5 text-indigo-600" />
                    <h3 className="font-semibold lg:text-lg text-slate-800">Account & Documents</h3>
                  </div>
                  
                  <div className="space-y-2 lg:space-y-3 text-sm lg:text-base">
                    <div className="flex justify-between items-center p-2 lg:p-3 bg-indigo-100/50 rounded-lg">
                      <span className="text-slate-600">CRN</span>
                      <span className="font-medium font-mono">{userData?.crnno || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 lg:p-3 bg-yellow-100/50 rounded-lg">
                      <span className="text-slate-600 flex items-center">
                        PAN No.
                      </span>
                      <span className="font-medium font-mono">{userData?.pan_no || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 lg:p-3 bg-red-100/50 rounded-lg">
                      <span className="text-slate-600">Aadhar No.</span>
                      <span className="font-medium font-mono">{userData?.aadhar_no || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 lg:p-3 bg-emerald-100/50 rounded-lg">
                      <span className="text-slate-600 flex items-center">
                        Net Salary
                      </span>
                      <span className="font-medium">{userData?.net_monthly_salary ? formatCurrency(userData.net_monthly_salary) : 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <CreditScoreSection/>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                {/* Referral Program - Enhanced Design */}
                <div className="bg-gradient-to-r from-violet-500 to-purple-600 rounded-xl lg:rounded-2xl p-4 lg:p-6 text-white shadow-lg relative overflow-hidden md:col-span-2 order-2 md:order-1 lg:col-span-1">
                  <div className="absolute -top-2 -right-2 lg:-top-4 lg:-right-4 w-16 h-16 lg:w-20 lg:h-20 bg-white/10 rounded-full"></div>
                  <div className="absolute -bottom-1 -left-1 lg:-bottom-2 lg:-left-2 w-12 h-12 lg:w-16 lg:h-16 bg-white/10 rounded-full"></div>
                  <div className="absolute top-1/2 right-1/4 w-6 h-6 lg:w-8 lg:h-8 bg-white/10 rotate-45"></div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3 lg:mb-4">
                      <div className="flex items-center gap-2 lg:gap-3">
                        <Gift className="w-5 h-5 lg:w-6 lg:h-6" />
                        <h3 className="font-bold lg:text-lg">Referral Program</h3>
                      </div>
                      <div className="text-xs lg:text-sm bg-yellow-400/30 px-2 py-1 rounded-full">
                        Earn ₹100
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mb-2 lg:mb-3">
                      <div>
                        <div className="text-xs lg:text-sm opacity-90 mb-1">Your referral code</div>
                        <div className="text-xl lg:text-2xl font-bold tracking-widest">
                          {userData?.referral_code || 'N/A'}
                        </div>
                      </div>
                      <button className="bg-white/20 hover:bg-white/30 transition-colors p-2 lg:p-3 rounded-lg">
                        <Copy className="w-4 h-4 lg:w-5 lg:h-5" />
                      </button>
                    </div>
                    
                    <div className="text-xs lg:text-sm opacity-90">
                      Share with friends and earn rewards instantly
                    </div>
                  </div>
                </div>

                {/* Company Info - Single Row */}
                <div className="bg-gradient-to-br from-cyan-200 to-violet-200 backdrop-blur-sm rounded-xl lg:rounded-2xl shadow-md border border-dashed border-violet-500 p-4 lg:p-6 order-1 md:order-2">
                  <div className="flex flex-col items-center justify-between">
                    <div className="text-4xl mb-4">💼</div>
                    <div className="flex justify-center items-center gap-2 lg:gap-3">
                      <span className="font-semibold mb-4 lg:text-lg text-slate-800">Company Name</span>
                    </div>
                    <span className="text-sm lg:text-lg font-medium text-slate-700">{userData?.organisation_name || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modals */}
        <PersonalDetailsModal 
          isOpen={showPersonalModal} 
          onClose={() => setShowPersonalModal(false)} 
          user={userData} 
        />
        
        <BankLoanModal 
          isOpen={showBankLoanModal} 
          onClose={() => setShowBankLoanModal(false)} 
          user={userData} 
        />
        
        <OrganizationModal 
          isOpen={showOrganizationModal} 
          onClose={() => setShowOrganizationModal(false)} 
          user={userData} 
        />

        <Footer />
      </div>
    </ProtectedRoute>
  );
}