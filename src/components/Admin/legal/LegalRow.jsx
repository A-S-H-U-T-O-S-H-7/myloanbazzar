import React, { useState } from "react";
import NoticePdfControl from "./NoticePdfControl";
import {
  Calendar,
  Phone,
  Building2,
  CreditCard,
  FileText,
  MapPin,
  Clock,
  User,
  Hash,
  Mail,
  Receipt,
  Scale,
  AlertCircle,
  CalendarDays,
  CheckCircle,
  XCircle,
  ExternalLink,
  Smartphone,
  Landmark,
  ChevronDown,
  ChevronUp,
  IndianRupee,
} from "lucide-react";

const LegalRow = ({ 
  legal, 
  index, 
  isDark, 
  onCreateNotice,      // For Legal Notice - 138
  onCriminalCase,      // For Criminal Case - 138
  onShowCriminalStatus, 
  onArbitrationCriminal, // For Criminal Case - Arbitration
  onArbitrationNotice,   // For Legal Notice - Arbitration
  onShowAddress, 
  onEdit, 
  onCreatePASSANotice,    // New: For Legal Notice - PASSA
  onCreatePASSACriminal,
  onShowCaseStatus,   
}) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  
  const commonClasses = {
    fieldLabel: isDark 
      ? "text-xs text-gray-400" 
      : "text-xs text-gray-500",
    
    valueText: isDark 
      ? "text-sm text-gray-300"  
      : "text-sm text-gray-600",
    
    importantValue: isDark 
      ? "text-sm font-medium text-gray-200" 
      : "text-sm font-medium text-gray-900",
    
    specialValue: (type) => {
      switch(type) {
        case 'loanId':
          return isDark ? "text-emerald-400" : "text-emerald-600";
        case 'crnNo':
          return isDark ? "text-orange-400" : "text-orange-600";
        case 'amount':
          return isDark ? "text-green-400" : "text-green-600";
        case 'important':
          return isDark ? "text-gray-200" : "text-gray-900";
        default:
          return isDark ? "text-gray-300" : "text-gray-600";
      }
    },
    
    cellBorder: isDark 
      ? "border-r border-gray-600" 
      : "border-r border-gray-800/20",
    
    icon: {
      blue: isDark ? "text-blue-400" : "text-blue-600",
      green: isDark ? "text-green-400" : "text-green-600",
      red: isDark ? "text-red-400" : "text-red-600",
      orange: isDark ? "text-orange-400" : "text-orange-600",
      purple: isDark ? "text-purple-400" : "text-purple-600",
      emerald: isDark ? "text-emerald-400" : "text-emerald-600",
      yellow: isDark ? "text-yellow-400" : "text-yellow-600",
    }
  };

  const getMediumColor = (medium) => {
    const lowerMedium = medium?.toLowerCase() || '';
    if (lowerMedium.includes('emandate') || lowerMedium.includes('e-mandate')) {
      return isDark
        ? "bg-gray-800/80 hover:bg-gray-700/80 border-r-4 border-gray-500"
        : "bg-gray-50 hover:bg-gray-100 border-r-4 border-gray-300";
    } else if (lowerMedium.includes('cheque')) {
      return isDark
        ? "bg-emerald-900/80 hover:bg-emerald-900/70 border-r-4 border-emerald-500"
        : "bg-emerald-100 hover:bg-emerald-200 border-r-4 border-emerald-400";
    } else {
      return isDark
        ? "bg-purple-900/20 hover:bg-purple-900/30 border-r-4 border-purple-500"
        : "bg-purple-50 hover:bg-purple-100 border-r-4 border-purple-400";
    }
  };

  const getDeliveryStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return isDark
          ? "bg-green-900/50 text-green-300 border-green-700"
          : "bg-green-100 text-green-800 border-green-200";
      case "returned back":
      case "returned":
        return isDark
          ? "bg-yellow-900/50 text-yellow-300 border-yellow-700"
          : "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "not delivered":
        return isDark
          ? "bg-orange-900/50 text-orange-300 border-orange-700"
          : "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return isDark
          ? "bg-gray-700 text-gray-300 border-gray-600"
          : "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getCriminalCaseStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "filed":
      case "completed":
        return isDark
          ? "bg-green-900/50 text-green-300 border-green-700"
          : "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return isDark
          ? "bg-yellow-900/50 text-yellow-300 border-yellow-700"
          : "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "dismissed":
        return isDark
          ? "bg-red-900/50 text-red-300 border-red-700"
          : "bg-red-100 text-red-800 border-red-200";
      default:
        return isDark
          ? "bg-gray-700 text-gray-300 border-gray-600"
          : "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getMediumIcon = (medium) => {
    const lowerMedium = medium?.toLowerCase() || '';
    if (lowerMedium.includes('emandate') || lowerMedium.includes('e-mandate')) {
      return <Smartphone className="w-4 h-4" />;
    } else if (lowerMedium.includes('cheque')) {
      return <Landmark className="w-4 h-4" />;
    }
    return <FileText className="w-4 h-4" />;
  };

  const getMediumTextColor = (medium) => {
    const lowerMedium = medium?.toLowerCase() || '';
    if (lowerMedium.includes('emandate') || lowerMedium.includes('e-mandate')) {
      return isDark ? "text-emerald-300" : "text-emerald-700";
    } else if (lowerMedium.includes('cheque')) {
      return isDark ? "text-blue-300" : "text-blue-700";
    }
    return isDark ? "text-purple-300" : "text-purple-700";
  };

  const getBounceReasonColor = (reason) => {
    if (!reason || reason === 'N/A') return '';
    
    const lowerReason = reason.toLowerCase();
    if (lowerReason.includes('insufficient') || lowerReason.includes('fund')) {
      return isDark ? "text-red-400 font-semibold" : "text-red-600 font-semibold";
    }
    if (lowerReason.includes('stop') || lowerReason.includes('payment')) {
      return isDark ? "text-orange-400 font-semibold" : "text-orange-600 font-semibold";
    }
    if (lowerReason.includes('account') || lowerReason.includes('closed')) {
      return isDark ? "text-purple-400 font-semibold" : "text-purple-600 font-semibold";
    }
    return isDark ? "text-yellow-400 font-semibold" : "text-yellow-600 font-semibold";
  };

  const hasBounceDetails = legal.bounceDate && 
                          legal.bounceDate !== 'N/A' && 
                          legal.bounceDate !== null && 
                          legal.bounceDate !== 'null';

  const isChequeBounced = hasBounceDetails;
  const isEmandateMedium = (() => {
    const lowerMedium = legal.medium?.toLowerCase() || "";
    return lowerMedium.includes("emandate") || lowerMedium.includes("e-mandate");
  })();

  const primaryAddress = legal.addresses && legal.addresses.length > 0 
    ? legal.addresses[0].address 
    : legal.currentAddress || legal.permanentAddress || legal.companyAddress || 'N/A';

  // Dropdown handlers
  const toggleDropdown = (dropdownName) => {
    setOpenDropdown(openDropdown === dropdownName ? null : dropdownName);
  };

  // Handle Create Notice options
  const handleCreateNoticeOption = (type) => {
    if (type === '138') {
      onCreateNotice(legal);
    } else if (type === 'PASSA') {
      // Call PASSA notice handler - you'll need to create this modal
      if (onCreatePASSANotice) {
        onCreatePASSANotice(legal);
      }
    } else if (type === 'Arbitration') {
      onArbitrationNotice(legal);
    }
    setOpenDropdown(null);
  };

  // Handle Create Criminal Case options
  const handleCreateCriminalCaseOption = (type) => {
    if (type === '138') {
      onCriminalCase(legal);
    } else if (type === 'PASSA') {
      // Call PASSA criminal handler - you'll need to create this modal
      if (onCreatePASSACriminal) {
        onCreatePASSACriminal(legal);
      }
    } else if (type === 'Arbitration') {
      onArbitrationCriminal(legal);
    }
    setOpenDropdown(null);
  };

  return (
    <tr
      className={`border-b transition-all duration-200 hover:shadow-lg ${getMediumColor(legal.medium)} ${
        isDark
          ? "border-emerald-700/30 hover:bg-gray-700/30"
          : "border-emerald-700/30 hover:bg-emerald-50/50"
      }`}
    >
      {/* S.No */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`}>
        <span className={`font-bold ${isDark ? "text-gray-100" : "text-gray-900"}`}>
          {legal.displaySNo ?? index + 1}
        </span>
      </td>

      {/* Medium Column */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "80px" }}>
        <div className="flex flex-col items-center justify-center space-y-2">
          {getMediumIcon(legal.medium)}
          <span className={`text-sm font-bold ${getMediumTextColor(legal.medium)}`}>
            {legal.medium || 'N/A'}
          </span>
        </div> 
      </td>

      {/* Customer Information */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "220px" }}>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <User className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`font-medium text-sm ${isDark ? "text-gray-100" : "text-gray-900"}`}>
              {legal.customerName}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <User className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>
              Father: {legal.fatherHusbandName}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Phone className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>
              {legal.mobileNo}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Hash className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm font-medium ${commonClasses.specialValue('loanId')}`}>
              Loan ID: {legal.loanId}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <FileText className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm font-medium ${commonClasses.specialValue('crnNo')}`}>
              CRN: {legal.crnNo}
            </span>
          </div>
        </div>
      </td>

      {/* Address */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "300px" }}>
        <div className="space-y-3">
          <div className="flex items-start space-x-2">
            <MapPin className={`w-4 h-4 mt-0.5 ${commonClasses.icon.blue}`} />
            <div className="flex-1">
              <p className={`text-xs font-medium mb-1 ${isDark ? "text-gray-200" : "text-gray-900"}`}>
                Address
              </p>
              <p className={`text-xs ${isDark ? "text-gray-300" : "text-gray-600"} line-clamp-2`}>
                {primaryAddress}
              </p>
              {legal.addresses && legal.addresses.length > 0 && (
                <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  +{legal.addresses.length - 1} more address{legal.addresses.length - 1 !== 1 ? 'es' : ''}
                </p>
              )}
            </div>
          </div>
          
          <button
            onClick={() => onShowAddress(legal)}
            className={`w-full px-3 py-2 text-sm rounded-lg flex items-center justify-center space-x-2 transition-colors ${
              isDark
                ? "bg-blue-900/30 hover:bg-blue-800/40 text-blue-300 border border-blue-700/50"
                : "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
            }`}
          >
            <ExternalLink className="w-3 h-3" />
            <span>Show Address</span>
          </button>
        </div>
      </td>

      {/* Loan Details */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "320px" }}>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className={`text-sm font-medium ${commonClasses.fieldLabel}`}>Approved:</span>
              <span className={`text-sm font-medium ${commonClasses.specialValue('amount')}`}>
                ₹{legal.approvedAmount?.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`text-sm font-medium ${commonClasses.fieldLabel}`}>Aprv. Date:</span>
              <span className={`text-sm ${commonClasses.valueText}`}>
                {legal.approvedDate || 'N/A'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-medium ${commonClasses.fieldLabel}`}>Tenure:</span>
              <span className={`text-sm ${commonClasses.valueText}`}>
                {legal.tenure || 'N/A'} days
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-medium ${commonClasses.fieldLabel}`}>ROI:</span>
              <span className={`text-sm ${commonClasses.valueText}`}>
                {legal.roi || 'N/A'}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-medium ${commonClasses.fieldLabel}`}>Disbursed:</span>
              <span className={`text-sm font-medium ${commonClasses.specialValue('amount')}`}>
                ₹{legal.disbursementAmount?.toLocaleString() || '0'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-medium ${commonClasses.fieldLabel}`}>Due Date:</span>
              <span className={`text-sm ${commonClasses.valueText}`}>
                {legal.dueDate || 'N/A'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-medium ${commonClasses.fieldLabel}`}>Processing Fee:</span>
              <span className={`text-sm ${commonClasses.valueText}`}>
                ₹{legal.processingFee?.toLocaleString() || '0'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-medium ${commonClasses.fieldLabel}`}>GST:</span>
              <span className={`text-sm ${commonClasses.valueText}`}>
                ₹{legal.gst?.toLocaleString() || '0'}
              </span>
            </div>
          </div>

          <div className={`pt-2 border-t ${isDark ? "border-gray-700" : "border-gray-200"}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                Total (PF+GST):
              </span>
              <span className={`text-sm font-bold ${isDark ? "text-emerald-300" : "text-emerald-700"}`}>
                ₹{legal.totalPfGst?.toLocaleString() || '0'}
              </span>
            </div>
          </div>
        </div>
      </td>

      {/* ATD Bank Details */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "200px" }}>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Building2 className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm font-medium ${commonClasses.specialValue('important')}`}>
              {legal.companyBankName || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              A/C: {legal.companyAccountNo || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              IFSC: {legal.companyIfsc || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              Branch: {legal.companyBankBranch || 'N/A'}
            </span>
          </div>
        </div>
      </td>

      {/* Customer Bank Details */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "200px" }}>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Building2 className={`w-4 h-4 ${commonClasses.icon.green}`} />
            <span className={`text-sm font-medium ${commonClasses.specialValue('important')}`}>
              {legal.bankName || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              A/C: {legal.accountNo || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              IFSC: {legal.ifsc || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              Branch: {legal.bankBranch || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              Type: {legal.accountType || 'N/A'}
            </span>
          </div>
        </div>
      </td>

     {/* Cheque Details */}
<td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "220px" }}>
  <div className="space-y-2">
    <div className="flex items-center space-x-2">
      <FileText className={`w-4 h-4 ${commonClasses.icon.blue}`} />
      <span className={`text-sm font-medium ${commonClasses.specialValue('important')}`}>
        Cheque / E-Mandate: {legal.chequeNo}
      </span>
    </div>
    <div className="flex items-center space-x-2">
      <Calendar className={`w-4 h-4 ${commonClasses.icon.blue}`} />
      <span className={`text-sm ${commonClasses.valueText}`}>
        Date: {legal.chequeDate}
      </span>
    </div>
    <div className="flex items-center space-x-2">
      <CreditCard className={`w-4 h-4 ${commonClasses.icon.green}`} />
      <span className={`text-sm ${commonClasses.valueText}`}>
        Amount: ₹{legal.chequeAmount?.toLocaleString()}
      </span>
    </div>
    <div className="flex items-center space-x-2">
      <CalendarDays className={`w-4 h-4 ${commonClasses.icon.blue}`} />
      <span className={`text-sm ${commonClasses.valueText}`}>
        Deposit: {legal.depositDate || 'N/A'}
      </span>
    </div>
    <div className="flex items-center space-x-2">
      {isChequeBounced ? (
        <>
          <XCircle className={`w-4 h-4 ${commonClasses.icon.red}`} />
          <span className={`text-sm ${isDark ? "text-red-300" : "text-red-600"}`}>
            {isEmandateMedium ? "E-mandate Bounced" : "Cheque Bounced"}
          </span>
        </>
      ) : (
        <>
          <CheckCircle className={`w-4 h-4 ${commonClasses.icon.green}`} />
          <span className={`text-sm ${isDark ? "text-green-300" : "text-green-600"}`}>
            {isEmandateMedium ? "Emandate clear" : "Cheque Clear"}
          </span>
        </>
      )}
    </div>
    
    {/* Divider */}
    <div className={`border-t ${isDark ? "border-gray-700" : "border-gray-200"} my-1`}></div>
    
    {/* Added By */}
    <div className="flex items-center space-x-2 pt-1">
      <User className={`w-4 h-4 ${commonClasses.icon.blue}`} />
      <span className={`text-xs ${commonClasses.fieldLabel}`}>
        Added by:
      </span>
      <span className={`text-sm font-medium ${commonClasses.valueText}`}>
        {legal.updatedBy || "N/A"}
      </span>
    </div>
    
    {/* Created At  */}
    <div className="flex items-center space-x-2">
      <Clock className={`w-4 h-4 ${commonClasses.icon.blue}`} />
        <span className={`text-xs ${commonClasses.valueText}`}>
        {legal.createdAt || "N/A"}
      </span>
    </div>
  </div>
</td>

      {/* Financial Information */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "170px" }}>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <CreditCard className={`w-4 h-4 ${commonClasses.icon.green}`} />
            <span className={`text-sm font-medium ${commonClasses.specialValue('important')}`}>
              Principal: ₹{legal.principal?.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              Interest: ₹{legal.interest?.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              Penal Interest: ₹{legal.penalInterest?.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              Penalty: ₹{legal.penalty?.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm ${commonClasses.valueText}`}>
              Bounce Charge: ₹{legal.bounceCharge?.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center space-x-2 pt-1 mt-1 border-t border-gray-200 dark:border-gray-700">
            <span className={`text-sm font-medium ${isDark ? "text-red-300" : "text-red-600"}`}>
              Total: ₹{legal.totalAmount?.toLocaleString()}
            </span>
          </div>
        </div>
      </td>

      {/* Cheque Return Details */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "280px" }}>
        <div className="space-y-2">
          {isChequeBounced ? (
            <>
              <div className="flex items-center space-x-2">
                <AlertCircle className={`w-4 h-4 ${commonClasses.icon.red}`} />
                <span className={`text-sm font-medium ${commonClasses.specialValue('important')}`}>
                  Bounce Date: {legal.bounceDate}
                </span>
              </div>
              
              {legal.memoReceivedDate && legal.memoReceivedDate !== 'N/A' && (
                <div className="flex items-center space-x-2">
                  <Receipt className={`w-4 h-4 ${commonClasses.icon.orange}`} />
                  <span className={`text-sm ${commonClasses.valueText}`}>
                    Memo Received: {legal.memoReceivedDate}
                  </span>
                </div>
              )}
              
              {legal.intimationMailDespatch && legal.intimationMailDespatch !== 'N/A' && (
                <div className="flex items-center space-x-2">
                  <Mail className={`w-4 h-4 ${commonClasses.icon.blue}`} />
                  <span className={`text-sm ${commonClasses.valueText}`}>
                    Intimation Dispatch: {legal.intimationMailDespatch}
                  </span>
                </div>
              )}
              
              {legal.intimationMailDeliver && legal.intimationMailDeliver !== 'N/A' && (
                <div className="flex items-center space-x-2">
                  <Mail className={`w-4 h-4 ${commonClasses.icon.green}`} />
                  <span className={`text-sm ${commonClasses.valueText}`}>
                    Intimation Deliver: {legal.intimationMailDeliver}
                  </span>
                </div>
              )}
              
              {legal.chequeReturnMemo && legal.chequeReturnMemo !== 'N/A' && (
                <div className="flex items-center space-x-2">
                  <FileText className={`w-4 h-4 ${commonClasses.icon.purple}`} />
                  <span className={`text-sm ${commonClasses.valueText}`}>
                    Return Memo: {legal.chequeReturnMemo}
                  </span>
                </div>
              )}
              
              {legal.bounceReason && legal.bounceReason !== 'N/A' && (
                <div className="flex items-start space-x-2 mt-2">
                  <AlertCircle className={`w-4 h-4 mt-0.5 ${commonClasses.icon.red}`} />
                  <div>
                    <span className={`text-sm font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                      Reason for Bounce:
                    </span>
                    <span className={`text-sm ml-1 mt-0.5 ${getBounceReasonColor(legal.bounceReason)}`}>
                      {legal.bounceReason}
                    </span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <CheckCircle className={`w-4 h-4 ${commonClasses.icon.green}`} />
              <span className={`text-sm ${isDark ? "text-green-300" : "text-green-600"}`}>
                ✓ No Bounce Recorded
              </span>
            </div>
          )}
        </div>
      </td>

      {/* Important Dates */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "260px" }}>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Calendar className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Approved: {legal.approvedDate}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Transaction: {legal.transactionDate || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Last Collection: {legal.lastCollectionDate || 'N/A'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <FileText className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Loan Agreement: {legal.loanAgreementDate}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <FileText className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Sanction date: {legal.loanApplicationDate || "N/A"}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <FileText className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Board Resolution: {legal.boardResolutionDate}
            </span>
          </div>
        </div>
      </td>

      {/* Legal Notice Status */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "250px" }}>
        <div className="space-y-2">
          <div className="flex items-center space-x-2 mb-2">
            {legal.deliveryStatus?.toLowerCase() === 'delivered' ? (
              <CheckCircle className={`w-5 h-5 ${commonClasses.icon.green}`} />
            ) : (
              <AlertCircle className={`w-5 h-5 ${commonClasses.icon.orange}`} />
            )}
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getDeliveryStatusColor(legal.deliveryStatus)}`}>
              {legal.deliveryStatus || 'N/A'}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <FileText className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Notice Date: {legal.noticeDate}
            </span>
          </div>
          
          <div className="space-y-1"> 
            {legal.addresses && legal.addresses.length > 0 ? (
              (() => {
                const sortedAddresses = [...legal.addresses].sort((a, b) => {
                  const dateA = new Date(a.posted_date || 0);
                  const dateB = new Date(b.posted_date || 0);
                  return dateB - dateA; 
                });
                
                const latestAddress = sortedAddresses[0];
                
                return (
                  <div className="flex flex-col space-y-1 pl-6 border-l border-gray-300 dark:border-gray-600 ml-2">
                    <div className="flex items-center space-x-2">
                      <Mail className={`w-4 h-4 ${commonClasses.icon.blue}`} />
                      <span className={`text-sm ${commonClasses.valueText}`}>
                        Speed Post: {latestAddress.posted_date || 'No date'}
                      </span>
                    </div>
                    
                    {latestAddress.delivered_date && latestAddress.delivered_date !== 'N/A' && (
                      <div className="flex items-center space-x-2 ml-4">
                        <CheckCircle className={`w-4 h-4 ${commonClasses.icon.green}`} />
                        <span className={`text-sm ${commonClasses.valueText}`}>
                          Received: {latestAddress.delivered_date}
                        </span>
                      </div>
                    )}
                    
                    <div className="ml-4">
                      {latestAddress.tracking_no && latestAddress.tracking_no !== 'N/A' && (
                        <span className={`text-xs ${commonClasses.fieldLabel}`}>
                          Track: {latestAddress.tracking_no}
                        </span>
                      )}
                    </div>
                    
                    <div className="ml-4">
                      {latestAddress.status && latestAddress.status !== 'N/A' && (
                        <button
                          onClick={() => onShowAddress(legal)}
                          className={`text-xs px-2 py-0.5 rounded inline-block cursor-pointer transition-all duration-200 hover:scale-105 ${
                            latestAddress.status.toLowerCase() === 'delivered' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/70 hover:shadow-sm'
                              : latestAddress.status.toLowerCase() === 'posted'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/70 hover:shadow-sm'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 hover:shadow-sm'
                          }`}
                        >
                          {latestAddress.status}
                        </button>
                      )}
                    </div>
                    
                    {legal.addresses.length > 1 && (
                      <div className="mt-1 ml-4">
                        <span className={`text-xs ${commonClasses.fieldLabel}`}>
                          +{legal.addresses.length - 1} more record{legal.addresses.length - 1 !== 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()
            ) : (
              <div className="flex items-center space-x-2">
                <Mail className={`w-4 h-4 ${commonClasses.icon.blue}`} />
                <span className={`text-sm ${commonClasses.valueText}`}>
                  No speed post records
                </span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Scale className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Reply Received: {legal.replyReceivedDate}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Scale className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Case Filed: {legal.caseFilledDate}
            </span>
          </div>
          {legal.remarkWithCaseDetails && legal.remarkWithCaseDetails !== 'N/A' && (
            <div className="mt-2">
              <span className={`text-sm ${commonClasses.valueText}`}>
                Remarks: {legal.remarkWithCaseDetails}
              </span>
            </div>
          )}
        </div>
      </td>

      {/* Criminal Case Status */}
<td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "250px" }}>
  <div className="space-y-2">
    <div className="flex items-center space-x-2 mb-2">
      {legal.criminalCaseStatus?.toLowerCase() === 'closed' ? (
        <CheckCircle className={`w-5 h-5 ${commonClasses.icon.green}`} />
      ) : legal.criminalCaseStatus?.toLowerCase() === 'filed' ? (
        <CheckCircle className={`w-5 h-5 ${commonClasses.icon.green}`} />
      ) : (
        <AlertCircle className={`w-5 h-5 ${commonClasses.icon.yellow}`} />
      )}
      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCriminalCaseStatusColor(legal.criminalCaseStatus)}`}>
        {legal.criminalCaseStatus || 'Pending'}
      </span>
    </div>
    
    {legal.criminalComplaintNo && legal.criminalComplaintNo !== 'N/A' && (
      <div className="flex items-center space-x-2">
        <FileText className={`w-4 h-4 ${commonClasses.icon.red}`} />
        <span className={`text-sm ${commonClasses.valueText}`}>
          Complaint No: {legal.criminalComplaintNo}
        </span>
      </div>
    )}
    
    <div className="flex items-center space-x-2">
      <Building2 className={`w-4 h-4 ${commonClasses.icon.blue}`} />
      <span className={`text-sm ${commonClasses.valueText}`}>
        Police Station: {legal.policeStation || 'N/A'}
      </span>
    </div>
    
    {/* Show Close Date and Amount when status is Closed */}
    {legal.criminalCaseStatus?.toLowerCase() === 'closed' && (
      <>
        {legal.criminalCloseDate && legal.criminalCloseDate !== 'N/A' && (
          <div className="flex items-center space-x-2">
            <Calendar className={`w-4 h-4 ${commonClasses.icon.blue}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Close Date: {legal.criminalCloseDate}
            </span>
          </div>
        )}
        {legal.criminalCloseAmount && legal.criminalCloseAmount !== 'N/A' && (
          <div className="flex items-center space-x-2">
            <IndianRupee className={`w-4 h-4 ${commonClasses.icon.green}`} />
            <span className={`text-sm ${commonClasses.valueText}`}>
              Close Amount: ₹{parseFloat(legal.criminalCloseAmount).toLocaleString()}
            </span>
          </div>
        )}
      </>
    )}
    
    <button
      onClick={() => onShowCriminalStatus(legal)}
      className={`w-full px-3 py-2 mt-2 text-sm rounded-lg flex items-center justify-center space-x-2 transition-colors ${
        isDark
          ? "bg-purple-900/30 hover:bg-purple-800/40 text-purple-300 border border-purple-700/50"
          : "bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
      }`}
    >
      <Scale className="w-3 h-3" />
      <span>Show Criminal Status</span>
    </button>
  </div>
</td>

      {/* Edit Column */}
      <td className={`px-2 py-4 ${commonClasses.cellBorder}`} style={{ minWidth: "80px" }}>
        <button
          onClick={() => onEdit(legal)}
          className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
            isDark
              ? "bg-blue-900/50 hover:bg-blue-800 text-blue-300 border border-blue-700"
              : "bg-blue-100 hover:bg-blue-200 text-blue-700 border border-blue-600"
          }`}
        >
          Edit
        </button>
      </td>

      {/* Actions Column */}
      <td className="px-2 py-4" style={{ width: "450px", minWidth: "450px", maxWidth: "450px" }}>
        <div className="flex flex-col gap-3">
         <div>
  <button
    onClick={() => onShowCaseStatus(legal)}
    disabled={legal?.criminalCaseStatus === 'Closed'}
    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2 cursor-pointer w-full justify-center ${
      legal?.criminalCaseStatus === 'Closed'
        ? isDark
          ? "bg-gray-700 text-gray-400 cursor-not-allowed border border-gray-600"
          : "bg-gray-200 text-gray-700 cursor-not-allowed border border-gray-300"
        : isDark
          ? "bg-blue-900/50 hover:bg-blue-800 text-blue-300 border border-blue-700"
          : "bg-blue-100 hover:bg-blue-200 text-blue-700 border border-blue-200"
    }`}
  >
    <Scale className="w-4 h-4" />
    <span>Case Status: {legal?.criminalCaseStatus || 'Open'}</span>
  </button>
</div>
          <div>
            <button
              onClick={() => toggleDropdown('createNotice')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2 cursor-pointer ${
                isDark
                  ? "bg-green-900/50 hover:bg-green-800 text-green-300 border border-green-700"
                  : "bg-green-100 hover:bg-green-200 text-green-700 border border-green-200"
              }`}
            >
              {openDropdown === 'createNotice' ? 'Hide Notice Actions' : 'Create Notice'}
              {openDropdown === 'createNotice' ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            
            {openDropdown === 'createNotice' && (
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => handleCreateNoticeOption('138')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isDark 
                      ? "bg-green-950/50 hover:bg-green-900 text-green-200 border border-green-800"
                      : "bg-green-50 hover:bg-green-100 text-green-700 border border-green-200"
                  }`}
                >
                  Notice 138
                </button>
                <button
                  onClick={() => handleCreateNoticeOption('PASSA')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isDark 
                      ? "bg-green-950/50 hover:bg-green-900 text-green-200 border border-green-800"
                      : "bg-green-50 hover:bg-green-100 text-green-700 border border-green-200"
                  }`}
                >
                  Notice PASSA
                </button>
                <button
                  onClick={() => handleCreateNoticeOption('Arbitration')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isDark 
                      ? "bg-green-950/50 hover:bg-green-900 text-green-200 border border-green-800"
                      : "bg-green-50 hover:bg-green-100 text-green-700 border border-green-200"
                  }`}
                >
                  Notice Arbitration
                </button>
              </div>
            )}
          </div>

          <div>
            <button
              onClick={() => toggleDropdown('createCriminal')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2 cursor-pointer ${
                isDark
                  ? "bg-purple-900/50 hover:bg-purple-800 text-purple-300 border border-purple-700"
                  : "bg-purple-100 hover:bg-purple-200 text-purple-700 border border-purple-200"
              }`}
            >
              {openDropdown === 'createCriminal' ? 'Hide Criminal Actions' : 'Create Criminal Case'}
              {openDropdown === 'createCriminal' ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            
            {openDropdown === 'createCriminal' && (
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => handleCreateCriminalCaseOption('138')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isDark 
                      ? "bg-purple-950/50 hover:bg-purple-900 text-purple-200 border border-purple-800"
                      : "bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
                  }`}
                >
                  Criminal 138
                </button>
                <button
                  onClick={() => handleCreateCriminalCaseOption('PASSA')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isDark 
                      ? "bg-purple-950/50 hover:bg-purple-900 text-purple-200 border border-purple-800"
                      : "bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
                  }`} 
                >
                  Criminal PASSA
                </button>
                <button
                  onClick={() => handleCreateCriminalCaseOption('Arbitration')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 cursor-pointer ${
                    isDark 
                      ? "bg-purple-950/50 hover:bg-purple-900 text-purple-200 border border-purple-800"
                      : "bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
                  }`}
                >
                  Criminal Arbitration
                </button>
              </div>
            )}
          </div>

          <div>
            <button
              onClick={() => toggleDropdown('sendNotice')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2 cursor-pointer ${
                isDark
                  ? "bg-amber-900/50 hover:bg-amber-800 text-amber-300 border border-amber-700"
                  : "bg-amber-100 hover:bg-amber-200 text-amber-700 border border-amber-200"
              }`}
            >
              {openDropdown === 'sendNotice' ? 'Hide PDF Actions' : 'Send Notice PDF'}
              {openDropdown === 'sendNotice' ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            
            {openDropdown === 'sendNotice' && (
              <div className="mt-2 grid w-full min-w-0 gap-2">
                {['138', 'PASSA', 'Arbitration'].map((type) => (
                  <NoticePdfControl key={type} chequeId={legal.chequeId} type={type} isDark={isDark} />
                ))}
              </div>
            )}
          </div>
        </div>
      </td>

   

    </tr>
  );
};

export default LegalRow;
