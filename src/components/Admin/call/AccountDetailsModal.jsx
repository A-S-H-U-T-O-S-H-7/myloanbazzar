import React, { useEffect, useRef, useState } from "react";
import { X, Building, Copy, Share2, QrCode, Download, Check, Users, Wallet, Percent } from "lucide-react";
import { IoLogoWhatsapp } from "react-icons/io5";
import toast from "react-hot-toast";

const AccountDetailsModal = ({ isOpen, onClose, accountDetails = null, isDark, customerData = null }) => {
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const qrRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscKey);
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Format QR code data (remove base64 prefix if present)
  const getQRCodeSrc = (qrData) => {
    if (!qrData) return null;
    if (qrData.startsWith('data:image')) {
      return qrData;
    }
    return `data:image/svg+xml;base64,${qrData}`;
  };

  // Convert QR code to blob for sharing
  const getQRCodeBlob = async () => {
    const qrSrc = getQRCodeSrc(accountDetails?.qr_code);
    if (!qrSrc) return null;
    
    try {
      const response = await fetch(qrSrc);
      const blob = await response.blob();
      return blob;
    } catch (error) {
      console.error('Error fetching QR code:', error);
      return null;
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "₹0.00";
    const cleaned = typeof amount === 'string' ? amount.replace(/,/g, '') : amount;
    const numericAmount = parseFloat(cleaned) || 0;
    return `₹${numericAmount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch (error) {
      return "N/A";
    }
  };

  // Parse overdue amount (handle string with commas)
  const parseOverdueAmount = (value) => {
    if (!value) return 0;
    const cleaned = String(value).replace(/,/g, '');
    return parseFloat(cleaned) || 0;
  };

  // Check if overdue amount exists and is > 0
  const hasOverdue = () => {
    const customer = customerData || {};
    return parseOverdueAmount(customer.overdueamount) > 0;
  };

  // Get formatted overdue amount
  const getFormattedOverdue = () => {
    const customer = customerData || {};
    const amount = parseOverdueAmount(customer.overdueamount);
    return amount > 0 ? formatCurrency(amount) : "--";
  };

  // Get the amount to show (either due or overdue)
  const getDisplayAmount = () => {
    const customer = customerData || {};
    if (hasOverdue()) {
      return {
        label: "Overdue Amount",
        value: getFormattedOverdue()
      };
    } else {
      return {
        label: "Due Amount",
        value: formatCurrency(customer.dueamount)
      };
    }
  };

  // Get UPI link from account details
  const getUPILink = () => {
    return accountDetails?.upi_link || null;
  };

  // Get UPI link without amount (for partial payment)
  const getUPILinkWithoutAmount = () => {
    const upiLink = getUPILink();
    if (!upiLink) return null;
    
    try {
      let amIndex = upiLink.indexOf('&am=');
      if (amIndex !== -1) {
        const nextAmpIndex = upiLink.indexOf('&', amIndex + 1);
        if (nextAmpIndex === -1) {
          return upiLink.substring(0, amIndex);
        }
        return upiLink.substring(0, amIndex) + upiLink.substring(nextAmpIndex);
      }
      
      amIndex = upiLink.indexOf('am=');
      if (amIndex !== -1) {
        const nextAmpIndex = upiLink.indexOf('&', amIndex);
        if (nextAmpIndex === -1) {
          return upiLink.substring(0, amIndex - 1);
        }
        return upiLink.substring(0, amIndex) + upiLink.substring(nextAmpIndex + 1);
      }
      
      return upiLink;
    } catch (error) {
      console.error('Error removing amount from UPI link:', error);
      return upiLink;
    }
  };

  // Format mobile number for WhatsApp (add +91 prefix)
  const formatMobileForWhatsApp = (mobile) => {
    if (!mobile) return null;
    const cleanMobile = mobile.replace(/[^0-9]/g, '');
    const trimmedMobile = cleanMobile.replace(/^0+/, '');
    if (trimmedMobile.length === 10) {
      return `91${trimmedMobile}`;
    }
    return trimmedMobile;
  };

  // Build Full Payment share message (with QR)
  const buildFullPaymentMessage = () => {
    const customer = customerData || {};
    const upiLink = getUPILink();
    
    let amountLabel, amountValue;
    if (hasOverdue()) {
      amountLabel = "Overdue Amount";
      amountValue = getFormattedOverdue();
    } else {
      amountLabel = "Due Amount";
      amountValue = formatCurrency(customer.dueamount);
    }

    let message = `🏦 ATD FINANCIAL SERVICES - ATD Money

Loan Details for Re-Payment:
Name: ${customer.name || "N/A"}
Mobile: ${customer.mobile || "N/A"}
Alternate Mobile: ${customer.alternate_no || " "}
Loan No: ${customer.loan_no || "N/A"}
Due Date: ${formatDate(customer.duedate)}
${amountLabel}: ${amountValue}`;

    if (upiLink) {
      message += `\n\nUPI Payment Link:\n${upiLink}\n\nNote: Click the link above to pay via UPI. You can also scan the QR code using any UPI app.`;
    } else {
      message += `\n\nScan QR Code to Pay via UPI`;
    }

    message += `\n\nPlease make the payment and share the transaction details.`;
    
    return message;
  };

  // Build Partial Payment message (NO QR)
  const buildPartialPaymentMessage = () => {
    const customer = customerData || {};
    const upiLinkWithoutAmount = getUPILinkWithoutAmount();
    
    let amountLabel, amountValue;
    if (hasOverdue()) {
      amountLabel = "Overdue Amount";
      amountValue = getFormattedOverdue();
    } else {
      amountLabel = "Due Amount";
      amountValue = formatCurrency(customer.dueamount);
    }

    let message = `🏦 ATD FINANCIAL SERVICES - ATD Money

Loan Details for Re-Payment:
Name: ${customer.name || "N/A"}
Mobile: ${customer.mobile || "N/A"}
Alternate Mobile: ${customer.alternate_no || " "}
Loan No: ${customer.loan_no || "N/A"}
Due Date: ${formatDate(customer.duedate)}
${amountLabel}: ${amountValue}

You can make Full or Partial Payment using the link below. Enter the amount you wish to pay.
UPI Payment Link:\n${upiLinkWithoutAmount}

Please make the payment and share the transaction details.`;
    
    return message;
  };

  // Build Virtual Account share message
  const buildVirtualShareMessage = () => {
    const virtualDetails = accountDetails?.virtual_details || {};
    
    let message = `🏦 ATD FINANCIAL SERVICES - Virtual Account Details

Virtual Account Details:
Name: ${virtualDetails.name || "N/A"}
Account No: ${virtualDetails.virtual_ac_no || "N/A"}
IFSC: ${virtualDetails.ifsc || "N/A"}

Please make the payment to the above account and share the transaction details.`;
    
    return message;
  };

  // Open WhatsApp chat with customer (Full Payment)
  const handleWhatsAppChat = () => {
    const customerMobile = customerData?.mobile;
    if (!customerMobile) {
      toast.error('Customer mobile number not available');
      return;
    }

    const formattedMobile = formatMobileForWhatsApp(customerMobile);
    if (!formattedMobile) {
      toast.error('Invalid mobile number');
      return;
    }

    const message = buildFullPaymentMessage();
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedMobile}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  };

  // Open WhatsApp chat with customer (Partial Payment) - For Web Use
  const handlePartialPaymentChat = () => {
    const customerMobile = customerData?.mobile;
    if (!customerMobile) {
      toast.error('Customer mobile number not available');
      return;
    }

    const formattedMobile = formatMobileForWhatsApp(customerMobile);
    if (!formattedMobile) {
      toast.error('Invalid mobile number');
      return;
    }

    const message = buildPartialPaymentMessage();
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedMobile}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  };

  // Share Full Payment via Native Share API (With QR)
  const handleShareFullPayment = async () => {
    if (!accountDetails) return;

    const shareText = buildFullPaymentMessage();

    try {
      const qrBlob = await getQRCodeBlob();
      
      if (navigator.share && qrBlob) {
        const qrFile = new File([qrBlob], 'ATD_Payment_QR.svg', { type: 'image/svg+xml' });
        
        await navigator.share({
          title: 'ATD Finance - Full Payment',
          text: shareText,
          files: [qrFile],
        });
      } else if (navigator.share) {
        await navigator.share({
          title: 'ATD Finance - Full Payment',
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        toast.success('Payment details copied to clipboard!');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(shareText);
          toast.success('Payment details copied to clipboard!');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (copyError) {
          toast.error('Failed to share. Please copy manually.');
        }
      }
    }
  };

  // Share Partial Payment via Native Share API (NO QR - Only Details)
  const handleSharePartialPayment = async () => {
    if (!accountDetails) return;

    const shareText = buildPartialPaymentMessage();

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'ATD Finance - Partial Payment',
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        toast.success('Partial payment details copied to clipboard!');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(shareText);
          toast.success('Partial payment details copied to clipboard!');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (copyError) {
          toast.error('Failed to share. Please copy manually.');
        }
      }
    }
  };

  // Share Virtual Account Details only
  const handleShareVirtual = async () => {
    if (!accountDetails) return;

    const shareText = buildVirtualShareMessage();

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'ATD Finance - Virtual Account Details',
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        toast.success('Virtual account details copied to clipboard!');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(shareText);
          toast.success('Virtual account details copied to clipboard!');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (copyError) {
          toast.error('Failed to share. Please copy manually.');
        }
      }
    }
  };

  // Copy Virtual Account Details
  const handleCopyVirtual = async () => {
    const shareText = buildVirtualShareMessage();
    
    try {
      await navigator.clipboard.writeText(shareText);
      toast.success('Virtual account details copied to clipboard!');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy details');
    }
  };

  // Copy UPI Link
  const handleCopyUPILink = () => {
    const upiLink = getUPILink();
    if (!upiLink) {
      toast.error('UPI link not available');
      return;
    }

    navigator.clipboard.writeText(upiLink);
    setCopiedLink(true);
    toast.success('UPI link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Download QR Code
  const handleDownloadQR = () => {
    const qrSrc = getQRCodeSrc(accountDetails?.qr_code);
    if (!qrSrc) {
      toast.error('QR Code not available');
      return;
    }

    try {
      const link = document.createElement('a');
      link.download = `ATD_Payment_QR_${Date.now()}.svg`;
      link.href = qrSrc;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('QR Code downloaded!');
    } catch (error) {
      toast.error('Failed to download QR Code');
    }
  };

  // Open UPI Link in new tab
  const handleOpenUPILink = () => {
    const upiLink = getUPILink();
    if (upiLink) {
      window.open(upiLink, '_blank');
    }
  };

  const displayAmount = getDisplayAmount();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop - Click to close */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
        onClick={onClose}
      />
      
      {/* Modal Content - Stop click propagation */}
      <div 
        className={`relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl border-2 z-10 ${
          isDark ? "bg-gray-900 border-gray-600" : "bg-white border-blue-200"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`sticky top-0 z-10 flex items-center justify-between p-4 border-b ${
          isDark ? "border-gray-600 bg-gray-900" : "border-blue-200 bg-white"
        }`}>
          <div className="flex items-center space-x-2">
            <Building className="w-5 h-5 text-green-600" />
            <h3 className={`text-lg font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
              Account Details
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`text-xs font-medium ${isDark ? "text-gray-500" : "text-emerald-400"}`}>
                  For Web Use:-
                </span>
            {/* Partial Payment Button - For Web Use */}
            {customerData?.mobile && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handlePartialPaymentChat}
                  className={`p-1.5 rounded-md transition-all duration-200 cursor-pointer text-xs border font-medium flex items-center gap-1 ${
                    isDark 
                      ? "hover:bg-gray-700 bg-gray-800 text-blue-400" 
                      : "hover:bg-blue-100 bg-blue-50 text-blue-600"
                  }`}
                  title="Send partial payment details"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Partial Payment</span>
                </button>
                
              </div>
            )}
            
            {/* WhatsApp Chat Button */}
            {customerData?.mobile && (
              <button
                onClick={handleWhatsAppChat}
                className={`p-1.5 rounded-md transition-all duration-200 cursor-pointer ${
                  isDark 
                    ? "hover:bg-gray-700" 
                    : "hover:bg-green-100"
                }`}
                title="Chat with customer on WhatsApp"
              >
                <IoLogoWhatsapp className="w-5 h-5 text-green-500" />
              </button>
            )}
            
            <button
              onClick={onClose}
              className={`p-1.5 rounded-full cursor-pointer ${
                isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-red-100 text-gray-500"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="p-4 space-y-4">
          {accountDetails ? (
            <div className={`text-sm space-y-4 ${isDark ? "text-gray-300" : "text-gray-700"}`}>
              {/* Customer Information Section */}
              {customerData && (
                <div className={`p-3 rounded-lg border ${
                  isDark ? "border-gray-600 bg-gray-800" : "border-purple-200 bg-purple-50"
                }`}>
                  <h4 className="font-semibold text-left mb-2 flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-600" />
                    Customer Information
                  </h4>
                  <table className="w-full border-collapse">
                    <tbody>
                      <tr className="border-b border-gray-400">
                        <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                          Name:
                        </td>
                        <td className="py-1.5 text-right w-full">
                          <span className="font-semibold">
                            {customerData.name || "N/A"}
                          </span>
                        </td>
                      </tr>
                      <tr className="border-b border-gray-400">
                        <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                          Mobile:
                        </td>
                        <td className="py-1.5 text-right w-full">
                          <span className={`font-bold px-2 py-1 rounded cursor-pointer hover:opacity-80 transition-opacity ${
                            isDark 
                              ? "text-blue-400 bg-blue-900/30" 
                              : "text-blue-700 bg-blue-100"
                          }`}>
                            {customerData.mobile || "N/A"}
                          </span>
                        </td>
                      </tr>
                      <tr className="border-b border-gray-400">
                        <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                          Alt Mobile:
                        </td>
                        <td className="py-1.5 text-right w-full">
                          <span className={`font-bold px-2 py-1 rounded cursor-pointer hover:opacity-80 transition-opacity ${
                            isDark 
                              ? "text-blue-400 bg-blue-900/30" 
                              : "text-blue-700 bg-blue-100"
                          }`}>
                            {customerData.alternate_no || "N/A"}
                          </span>
                        </td> 
                      </tr>
                      <tr className="border-b border-gray-400">
                        <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                          Loan No:
                        </td>
                        <td className="py-1.5 text-right w-full">
                          <span className={`font-bold px-2 py-1 rounded ${
                            isDark 
                              ? "text-purple-400 bg-purple-900/30" 
                              : "text-purple-700 bg-purple-100"
                          }`}>
                            {customerData.loan_no || "N/A"}
                          </span>
                        </td>
                      </tr>
                      <tr className="border-b border-gray-400">
                        <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                          Due Date:
                        </td>
                        <td className="py-1.5 text-right w-full">
                          <span className="font-medium">
                            {formatDate(customerData.duedate)}
                          </span>
                        </td>
                      </tr>
                      <tr className="border-b border-gray-400">
                        <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                          {displayAmount.label}:
                        </td>
                        <td className="py-1.5 text-right w-full">
                          <span className={`font-bold px-2 py-1 rounded ${
                            isDark 
                              ? hasOverdue() ? "text-red-400 bg-red-900/30" : "text-red-400 bg-red-900/30"
                              : hasOverdue() ? "text-red-600 bg-red-100" : "text-red-600 bg-red-100"
                          }`}>
                            {displayAmount.value}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* QR Code Section */}
              {accountDetails.qr_code && (
                <div className={`p-4 rounded-lg border-2 text-center ${
                  isDark ? "border-gray-600 bg-gray-800" : "border-orange-300 bg-orange-50"
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-orange-600" />
                      QR Code Payment
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleDownloadQR}
                        className={`p-1.5 rounded transition-all duration-200 cursor-pointer ${
                          isDark 
                            ? "hover:bg-gray-700 text-gray-400" 
                            : "hover:bg-orange-100 text-orange-600"
                        }`}
                        title="Download QR Code"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-center" ref={qrRef}>
                    <img 
                      src={getQRCodeSrc(accountDetails.qr_code)} 
                      alt="UPI Payment QR Code" 
                      className="w-48 h-48 object-contain border rounded-lg bg-white p-2 cursor-pointer"
                      onClick={() => {
                        const qrSrc = getQRCodeSrc(accountDetails.qr_code);
                        if (qrSrc) {
                          window.open(qrSrc, '_blank');
                        }
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = `
                          <div class="flex flex-col items-center justify-center p-8 text-gray-500">
                            <QrCode class="w-16 h-16 text-gray-400 mb-2" />
                            <span class="text-xs">QR Code not available</span>
                          </div>
                        `;
                      }}
                    />
                  </div>
                  
                  {/* UPI Link Display */}
                  {getUPILink() && (
                    <div className={`mt-3 p-2 rounded-lg border ${
                      isDark ? "border-blue-600 bg-blue-900/20" : "border-blue-200 bg-blue-50"
                    }`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0 cursor-pointer" onClick={handleOpenUPILink}>
                          <p className={`text-xs font-medium text-left ${isDark ? "text-blue-300" : "text-blue-700"}`}>
                            UPI Link (Click to open):
                          </p>
                          <p className={`text-xs truncate font-mono hover:underline ${isDark ? "text-blue-400" : "text-blue-600"}`}>
                            {getUPILink()}
                          </p>
                        </div>
                        <button
                          onClick={handleCopyUPILink}
                          className={`p-1.5 rounded transition-all duration-200 flex-shrink-0 cursor-pointer ${
                            isDark 
                              ? "hover:bg-gray-700 text-blue-400" 
                              : "hover:bg-blue-100 text-blue-600"
                          }`}
                          title="Copy UPI link"
                        >
                          {copiedLink ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <p className="text-sm font-semibold text-emerald-500 mt-3">
                    For App Use
                  </p>
                  
                  {/* Share Buttons with Labels */}
                  <div className="mt-3 space-y-2">
                    <div className="flex gap-2">
                      <button
                        onClick={handleShareFullPayment}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                          isDark
                            ? "bg-orange-600 hover:bg-orange-700 text-white"
                            : "bg-orange-500 hover:bg-orange-600 text-white shadow-md hover:shadow-lg"
                        }`}
                      >
                        <Share2 className="w-4 h-4" />
                        Share QR & Details - Full
                      </button>
                      <button
                        onClick={handleSharePartialPayment}
                        className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                          isDark
                            ? "bg-blue-600 hover:bg-blue-700 text-white"
                            : "bg-blue-500 hover:bg-blue-600 text-white shadow-md hover:shadow-lg"
                        }`}
                      >
                        <Share2 className="w-4 h-4" />
                        Share Details - Partial
                      </button>
                    </div>
                    
                  </div>
                </div>
              )}

              {/* Virtual Account Section */}
              <div className={`p-3 rounded-lg border ${
                isDark ? "border-gray-600 bg-gray-800" : "border-blue-200 bg-blue-50"
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-blue-600" />
                    Virtual Account Details
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyVirtual}
                      className={`p-1.5 rounded transition-all duration-200 cursor-pointer ${
                        isDark 
                          ? "hover:bg-gray-700 text-gray-400" 
                          : "hover:bg-blue-100 text-blue-600"
                      }`}
                      title="Copy virtual account details"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={handleShareVirtual}
                      className={`p-1.5 rounded transition-all duration-200 cursor-pointer ${
                        isDark 
                          ? "hover:bg-gray-700 text-gray-400" 
                          : "hover:bg-blue-100 text-blue-600"
                      }`}
                      title="Share virtual account details"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <table className="w-full border-collapse">
                  <tbody>
                    <tr className="border-b border-gray-400">
                      <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                        Name:
                      </td>
                      <td className="py-1.5 text-right w-full">
                        <span className="font-medium">
                          {accountDetails.virtual_details?.name || "N/A"}
                        </span>
                      </td>
                    </tr>
                    <tr className="border-b border-gray-400">
                      <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                        Account No:
                      </td>
                      <td className="py-1.5 text-right w-full">
                        <span className={`font-bold px-2 py-1 rounded cursor-pointer hover:opacity-80 transition-opacity ${
                          isDark 
                            ? "text-blue-400 bg-blue-900/30" 
                            : "text-blue-700 bg-blue-100"
                        }`}
                        onClick={() => {
                          const accountNo = accountDetails.virtual_details?.virtual_ac_no;
                          if (accountNo) {
                            navigator.clipboard.writeText(accountNo);
                            toast.success('Account number copied!');
                          }
                        }}>
                          {accountDetails.virtual_details?.virtual_ac_no || "N/A"}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-2 font-medium text-left whitespace-nowrap">
                        IFSC:
                      </td>
                      <td className="py-1.5 text-right w-full">
                        <span className="font-medium cursor-pointer hover:text-blue-600 transition-colors"
                          onClick={() => {
                            const ifsc = accountDetails.virtual_details?.ifsc;
                            if (ifsc) {
                              navigator.clipboard.writeText(ifsc);
                              toast.success('IFSC code copied!');
                            }
                          }}>
                          {accountDetails.virtual_details?.ifsc || "N/A"}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              No account details available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountDetailsModal;