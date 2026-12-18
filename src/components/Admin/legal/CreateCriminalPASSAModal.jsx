// components/legal/modals/CreateCriminalPASSAModal.jsx
"use client";
import React, { useState, useEffect } from "react";
import { X, Scale, Download, ChevronDown } from "lucide-react";
import api from "@/utils/axiosInstance";
import toast from "react-hot-toast";

const CreateCriminalPASSAModal = ({ 
  isOpen, 
  onClose, 
  legal, 
  isDark, 
  onSuccess 
}) => {
  const [formData, setFormData] = useState({
    criminalComplaintNo: '',
    policeStation: '',
    boardResolutionDate: '',
    loanAgreementDate: '',
    loanApplicationDate: '',
    noticeDate: '',
    caseFilledDate: '',
    courtId: '',
    advocateId: '',
    authorisedId: ''
  });

  const [courts, setCourts] = useState([]);
  const [advocates, setAdvocates] = useState([]);
  const [authorisedReps, setAuthorisedReps] = useState([]);
  const [isLoadingCourts, setIsLoadingCourts] = useState(false);
  const [isLoadingAdvocates, setIsLoadingAdvocates] = useState(false);
  const [isLoadingReps, setIsLoadingReps] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Format date from DD-MM-YYYY to YYYY-MM-DD for input field
  const formatDateForInput = (dateString) => {
    if (!dateString || dateString === 'N/A') return '';
    
    if (dateString.match(/^\d{2}-\d{2}-\d{4}$/)) {
      const [day, month, year] = dateString.split('-');
      return `${year}-${month}-${day}`;
    }
    
    return '';
  };

  // Fetch dropdown data when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchCourts();
      fetchAdvocates();
      fetchAuthorisedRepresentatives();
      
      // Pre-fill form data from legal prop
      setFormData({
        criminalComplaintNo: legal?.criminalComplaintNo !== 'N/A' ? legal?.criminalComplaintNo || '' : '',
        policeStation: legal?.policeStation !== 'N/A' ? legal?.policeStation || '' : '',
        boardResolutionDate: formatDateForInput(legal?.boardResolutionDate),
        loanAgreementDate: formatDateForInput(legal?.loanAgreementDate),
        loanApplicationDate: formatDateForInput(legal?.loanApplicationDate),
        noticeDate: formatDateForInput(legal?.noticeDate) || new Date().toISOString().split('T')[0],
        caseFilledDate: '',
        courtId: '',
        advocateId: '',
        authorisedId: ''
      });
    }
  }, [isOpen, legal]);

  const fetchCourts = async () => {
    try {
      setIsLoadingCourts(true);
      const response = await api.get("/crm/legal/court");
      
      if (Array.isArray(response)) {
        setCourts(response);
      } else if (response && Array.isArray(response.data)) {
        setCourts(response.data);
      } else if (response && response.data && Array.isArray(response.data.courts)) {
        setCourts(response.data.courts);
      } else {
        setCourts([]);
      }
    } catch (error) {
      toast.error("Failed to load courts");
      setCourts([]);
    } finally {
      setIsLoadingCourts(false);
    }
  };

  const fetchAdvocates = async () => {
    try {
      setIsLoadingAdvocates(true);
      const response = await api.get("/crm/legal/advocate");
      
      if (Array.isArray(response)) {
        setAdvocates(response);
      } else if (response && Array.isArray(response.data)) {
        setAdvocates(response.data);
      } else if (response && response.data && Array.isArray(response.data.advocates)) {
        setAdvocates(response.data.advocates);
      } else {
        setAdvocates([]);
      }
    } catch (error) {
      toast.error("Failed to load advocates");
      setAdvocates([]);
    } finally {
      setIsLoadingAdvocates(false);
    }
  };

  const fetchAuthorisedRepresentatives = async () => {
    try {
      setIsLoadingReps(true);
      const response = await api.get("/crm/legal/authorised");
      
      if (Array.isArray(response)) {
        setAuthorisedReps(response);
      } else if (response && Array.isArray(response.data)) {
        setAuthorisedReps(response.data);
      } else if (response && response.data && Array.isArray(response.data.representatives)) {
        setAuthorisedReps(response.data.representatives);
      } else {
        setAuthorisedReps([]);
      }
    } catch (error) {
      toast.error("Failed to load authorised representatives");
      setAuthorisedReps([]);
    } finally {
      setIsLoadingReps(false);
    }
  };

  const handleDownloadFile = (blob, fileName) => {
    // Determine correct file extension based on blob type
    let finalFileName = fileName;
    let finalBlob = blob;
    
    // If blob is a ZIP but should be DOCX
    if (blob.type === 'application/zip' && !fileName.endsWith('.docx')) {
      finalFileName = fileName.replace('.doc', '.docx');
    }
    // If blob is DOCX but file has .doc extension
    else if (blob.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' && fileName.endsWith('.doc')) {
      finalFileName = fileName.replace('.doc', '.docx');
    }
    // If blob is DOC
    else if (blob.type === 'application/msword' && !fileName.endsWith('.doc')) {
      finalFileName = fileName.replace('.docx', '.doc');
    }
    
    const url = window.URL.createObjectURL(finalBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = finalFileName;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const formatDateForAPI = (dateString) => {
    if (!dateString) return null;
    
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return dateString;
    }
    
    if (dateString.match(/^\d{2}-\d{2}-\d{4}$/)) {
      const parts = dateString.split('-');
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    
    return dateString;
  };

  const getFileExtension = (blob) => {
    if (blob.type === 'application/msword') return '.doc';
    if (blob.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return '.docx';
    if (blob.type === 'application/zip') return '.docx'; // Often .docx files are served as zip
    return '.doc';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.courtId) {
      toast.error("Please select a court");
      return;
    }

    if (!formData.advocateId) {
      toast.error("Please select an advocate");
      return;
    }

    if (!formData.authorisedId) {
      toast.error("Please select an authorised representative");
      return;
    }

    if (!legal?.id) {
      toast.error("Invalid legal case");
      return;
    }

    try {
      setIsSubmitting(true);
      
      const caseData = {
        criminal_complaint_no: formData.criminalComplaintNo || null,
        police_station: formData.policeStation || "",
        board_resolution_date: formatDateForAPI(formData.boardResolutionDate),
        loan_agreement_date: formatDateForAPI(formData.loanAgreementDate),
        loan_application_date: formatDateForAPI(formData.loanApplicationDate),
        notice_date: formatDateForAPI(formData.noticeDate),
        case_filled_date: formatDateForAPI(formData.caseFilledDate),
        court_id: parseInt(formData.courtId),
        advocate_id: parseInt(formData.advocateId),
        authorised_id: parseInt(formData.authorisedId)
      };

      const response = await api.put(
        `/crm/legal/create-crminal-case/${legal.id}/passa`,
        caseData,
        { responseType: 'blob' }
      );

      if (response instanceof Blob) {
        const customerName = legal?.customerName?.replace(/[^a-zA-Z0-9-_]/g, '_') || 'document';
        const dateStr = new Date().toISOString().split('T')[0];
        const fileExt = getFileExtension(response);
        const fileName = `Criminal_PASSA_Case_${customerName}_${dateStr}${fileExt}`;
        
        handleDownloadFile(response, fileName);
        toast.success("Criminal PASSA document generated successfully!");
        
        if (onSuccess) onSuccess();
        onClose();
      } else {
        const text = await response.text();
        try {
          const jsonResponse = JSON.parse(text);
          if (jsonResponse.success) {
            toast.success("Criminal PASSA case created successfully!");
            if (onSuccess) onSuccess();
            onClose();
          } else {
            toast.error(jsonResponse.message || "Failed to generate document");
          }
        } catch {
          toast.error("Unexpected response from server");
        }
      }
    } catch (error) {
      if (error.response && error.response instanceof Blob) {
        const errorText = await error.response.text();
        try {
          const errorJson = JSON.parse(errorText);
          toast.error(errorJson.message || "Failed to create criminal PASSA case");
        } catch {
          const customerName = legal?.customerName?.replace(/[^a-zA-Z0-9-_]/g, '_') || 'document';
          const dateStr = new Date().toISOString().split('T')[0];
          const fileExt = getFileExtension(error.response);
          const fileName = `Criminal_PASSA_Case_${customerName}_${dateStr}${fileExt}`;
          handleDownloadFile(error.response, fileName);
          toast.success("Document downloaded successfully!");
          if (onSuccess) onSuccess();
          onClose();
        }
      } else {
        const errorMsg = error.response?.data?.message || error.message || "Failed to create criminal PASSA case";
        toast.error(errorMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className={`relative z-10 w-full max-w-2xl mx-4 rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto ${
        isDark ? "bg-gray-800" : "bg-white"
      }`}>
        <div className={`sticky top-0 px-6 py-4 border-b z-10 ${
          isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Scale className={`w-5 h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
              <h3 className={`text-lg font-semibold ${
                isDark ? "text-gray-100" : "text-gray-900"
              }`}>
                Create Criminal PASSA Case - {legal?.customerName}
              </h3>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                isDark 
                  ? "hover:bg-gray-700 text-gray-400 hover:text-gray-200"
                  : "hover:bg-gray-100 text-gray-500 hover:text-gray-700"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Criminal Complaint No and Police Station */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Criminal Complaint No.
              </label>
              <input
                type="text"
                value={formData.criminalComplaintNo}
                onChange={(e) => setFormData({...formData, criminalComplaintNo: e.target.value})}
                placeholder="CC/2026/001234 (Optional)"
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark 
                    ? "bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                }`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Police Station
              </label>
              <input
                type="text"
                value={formData.policeStation}
                onChange={(e) => setFormData({...formData, policeStation: e.target.value})}
                placeholder="Enter police station"
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark 
                    ? "bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                }`}
              />
            </div>
          </div>

          {/* Date Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Board Resolution Date
              </label>
              <input
                type="date"
                value={formData.boardResolutionDate}
                onChange={(e) => setFormData({...formData, boardResolutionDate: e.target.value})}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark 
                    ? "bg-gray-700 border-gray-600 text-gray-100"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Loan Agreement Date
              </label>
              <input
                type="date"
                value={formData.loanAgreementDate}
                onChange={(e) => setFormData({...formData, loanAgreementDate: e.target.value})}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark 
                    ? "bg-gray-700 border-gray-600 text-gray-100"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              />
            </div>
          </div>

          {/* More Date Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Sanction Date
              </label>
              <input
                type="date"
                value={formData.loanApplicationDate}
                onChange={(e) => setFormData({...formData, loanApplicationDate: e.target.value})}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark 
                    ? "bg-gray-700 border-gray-600 text-gray-100"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Legal Notice Date
              </label>
              <input
                type="date"
                value={formData.noticeDate}
                onChange={(e) => setFormData({...formData, noticeDate: e.target.value})}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark 
                    ? "bg-gray-700 border-gray-600 text-gray-100"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              />
            </div>
          </div>

          {/* Dropdown Fields with Icons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Court <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.courtId}
                  onChange={(e) => setFormData({...formData, courtId: e.target.value})}
                  required
                  disabled={isLoadingCourts}
                  className={`w-full px-3 py-2 rounded-lg border appearance-none ${
                    isDark 
                      ? "bg-gray-700 border-gray-600 text-gray-100 disabled:bg-gray-800/60"
                      : "bg-white border-gray-300 text-gray-900 disabled:bg-gray-100"
                  } ${isLoadingCourts ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <option value="">Select Court</option>
                  {courts.map((court) => (
                    <option key={court.id} value={court.id}>
                      {court.court_name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <ChevronDown className={`w-4 h-4 ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`} />
                </div>
              </div>
              {isLoadingCourts && (
                <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  Loading courts...
                </p>
              )}
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Advocate <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.advocateId}
                  onChange={(e) => setFormData({...formData, advocateId: e.target.value})}
                  required
                  disabled={isLoadingAdvocates}
                  className={`w-full px-3 py-2 rounded-lg border appearance-none ${
                    isDark 
                      ? "bg-gray-700 border-gray-600 text-gray-100 disabled:bg-gray-800/60"
                      : "bg-white border-gray-300 text-gray-900 disabled:bg-gray-100"
                  } ${isLoadingAdvocates ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <option value="">Select Advocate</option>
                  {advocates.map((advocate) => (
                    <option key={advocate.id} value={advocate.id}>
                      {advocate.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <ChevronDown className={`w-4 h-4 ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`} />
                </div>
              </div>
              {isLoadingAdvocates && (
                <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  Loading advocates...
                </p>
              )}
            </div>
          </div>

          {/* Authorised Representative and Case Filled Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Authorised Representative <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.authorisedId}
                  onChange={(e) => setFormData({...formData, authorisedId: e.target.value})}
                  required
                  disabled={isLoadingReps}
                  className={`w-full px-3 py-2 rounded-lg border appearance-none ${
                    isDark 
                      ? "bg-gray-700 border-gray-600 text-gray-100 disabled:bg-gray-800/60"
                      : "bg-white border-gray-300 text-gray-900 disabled:bg-gray-100"
                  } ${isLoadingReps ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <option value="">Select Representative</option>
                  {authorisedReps.map((rep) => (
                    <option key={rep.id} value={rep.id}>
                      {rep.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <ChevronDown className={`w-4 h-4 ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`} />
                </div>
              </div>
              {isLoadingReps && (
                <p className={`text-xs mt-1 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  Loading representatives...
                </p>
              )}
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? "text-gray-300" : "text-gray-700"
              }`}>
                Case Filled Date
              </label>
              <input
                type="date"
                value={formData.caseFilledDate}
                onChange={(e) => setFormData({...formData, caseFilledDate: e.target.value})}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark 
                    ? "bg-gray-700 border-gray-600 text-gray-100"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={isSubmitting || !formData.courtId || !formData.advocateId || !formData.authorisedId}
              className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                isSubmitting || !formData.courtId || !formData.advocateId || !formData.authorisedId
                  ? isDark
                    ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : isDark
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-emerald-500 hover:bg-emerald-600 text-white"
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Generating & Downloading...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Generate PASSA Document</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCriminalPASSAModal;