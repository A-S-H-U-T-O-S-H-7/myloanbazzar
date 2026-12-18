"use client";
import React, { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import AdvancedSearchBar from "../AdvanceSearchBar";
import ClientHistoryTable from "../client-history/ClientHistoryTable";
import ClientViewModal from "../client-history/ClientViewModal";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { agencyClientService } from "@/lib/services/AgencyClientHistoryService";

const AgencyClientHistoryPage = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientHistoryData, setClientHistoryData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

  const searchOptions = [
    { value: "crnNo", label: "CRN No" },
    { value: "name", label: "Name" },
    { value: "phone", label: "Phone Number" },
    { value: "email", label: "Email" },
  ];

  const mapFieldToApi = (field) => {
    const fieldMap = {
      accountId: "accountId",
      crnNo: "crnno",
      name: "name",
      phone: "phone",
      email: "email",
    };

    return fieldMap[field] || field;
  };

  const buildApiParams = () => {
    const params = {
      per_page: itemsPerPage,
      page: currentPage,
    };

    if (searchField && searchTerm.trim()) {
      params.searchBy = mapFieldToApi(searchField);
      params.searchValue = searchTerm.trim();
    }

    return params;
  };

  const transformClientData = (clients) => {
    if (!Array.isArray(clients)) return [];

    return clients.map((client, index) => ({
      id: client.user_id || client.id || `agency-client-${index}`,
      name: client.fullname || client.name || "Unknown",
      loanNo: client.loan_no || "N/A",
      fatherName: client.fathername || client.father_name || "N/A",
      crnNo: client.crnno || client.crn || "N/A",
      accountId: client.accountId || client.account_id || "N/A",
      phone: client.phone || client.phone_number || "N/A",
      email: client.email || client.email_address || "N/A",
      date: client.created_at || client.date || new Date().toISOString().split("T")[0],
      sn: index + 1,
    }));
  };

  const fetchClientHistories = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = buildApiParams();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request timeout")), 15000)
      );

      try {
        const apiCall = agencyClientService.getClientHistories(params);
        const response = await Promise.race([apiCall, timeoutPromise]);

        let clients = [];
        let total = 0;

        if (response?.data && Array.isArray(response.data)) {
          clients = response.data;
          total = response.total || response.pagination?.total || response.data.length;
          setTotalPages(
            response.last_page ||
              response.pagination?.total_pages ||
              Math.ceil(response.data.length / itemsPerPage)
          );
        } else if (Array.isArray(response)) {
          clients = response;
          total = response.length;
          setTotalPages(Math.ceil(response.length / itemsPerPage));
        } else if (response?.clients && Array.isArray(response.clients)) {
          clients = response.clients;
          total = response.total || response.clients.length;
          setTotalPages(response.total_pages || Math.ceil(response.clients.length / itemsPerPage));
        } else {
          throw new Error("Unexpected API response format");
        }

        const transformedData = transformClientData(clients);
        setClientHistoryData(transformedData);
        setTotalCount(total);
      } catch (apiError) {
        console.error("Agency client history API Error:", apiError);

        if (apiError.response) {
          switch (apiError.response.status) {
            case 401:
              setError("Session expired. Please login again.");
              break;
            case 404:
              setError("API endpoint not found.");
              break;
            case 422:
              setError("Invalid search parameters.");
              break;
            case 500:
              setError("Server error. Please try again later.");
              break;
            default:
              setError(apiError.response.data?.message || "Failed to fetch data");
          }
        } else if (apiError.message === "Request timeout") {
          setError("Request timeout. Please check your connection.");
        } else if (apiError.message.includes("Network")) {
          setError("Network error. Please check your internet connection.");
        } else {
          setError(apiError.message || "Failed to fetch agency client histories.");
        }

        setClientHistoryData([]);
        setTotalCount(0);
        setTotalPages(0);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("An unexpected error occurred.");
      setClientHistoryData([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientHistories();
  }, [currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage === 1) {
      fetchClientHistories();
    } else {
      setCurrentPage(1);
    }
  }, [searchField, searchTerm]);

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  const handleViewClick = async (client) => {
    try {
      setLoading(true);
      const response = await agencyClientService.getClientDetails(client.id);

      if (response?.success || response?.details) {
        const details = response.details || response;

        const clientDetails = {
          ...client,
          dob: details.dob,
          selfie: details.selfie,
          gender: details.gender,
          location: details.address || details.current_address,
          panNo: details.pan_no,
          aadharNo: details.aadhar_no,
          fullname: details.fullname,
          fathername: details.fathername,
          phone: details.phone,
          email: details.email,
          loans: response.loans || details.loans || [],
          references: response.references || details.references || [],
          verified_references: response.verified_references || details.verified_references || [],
        };

        setSelectedClient(clientDetails);
        setIsViewModalOpen(true);
      } else {
        setError(response?.message || "Failed to fetch client details");
      }
    } catch (err) {
      console.error("Error fetching agency client details:", err);
      setError("Failed to fetch client details");
    } finally {
      setLoading(false);
    }
  };

  const handleAdvancedSearch = ({ field, term }) => {
    if (!field || !term.trim()) {
      setSearchField("");
      setSearchTerm("");
      return;
    }

    setSearchField(field);
    setSearchTerm(term.trim());
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setCurrentPage(1);
  };

  const paginatedClientData = clientHistoryData.map((client, index) => ({
    ...client,
    srNo: (currentPage - 1) * itemsPerPage + index + 1,
  }));

  if (loading && clientHistoryData.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? "bg-gray-900" : "bg-emerald-50/30"}`}>
        <div className="text-center">
          <RefreshCw className={`w-8 h-8 animate-spin mx-auto mb-4 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
          <p className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
            Loading agency client histories...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900" : "bg-emerald-50/30"}`}>
      <div className="p-0 md:p-4">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={() => router.back()}
                className={`p-2.5 sm:p-3 rounded-lg sm:rounded-xl transition-all duration-200 hover:scale-105 flex-shrink-0 ${
                  isDark
                    ? "hover:bg-gray-800 bg-gray-800/50 border border-emerald-600/30"
                    : "hover:bg-emerald-50 bg-emerald-50/50 border border-emerald-200"
                }`}
              >
                <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`} />
              </button>
              <h1
                className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r truncate ${
                  isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
                } bg-clip-text text-transparent`}
              >
                Client History ({totalCount})
              </h1>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={fetchClientHistories}
                disabled={loading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? "animate-spin" : ""}`} />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>
            </div>
          </div>

          {error && (
            <div className={`mb-4 p-4 rounded-lg border ${isDark ? "bg-red-900/20 border-red-700 text-red-300" : "bg-red-100 border-red-400 text-red-700"}`}>
              <div className="flex justify-between items-center">
                <span>{error}</span>
                <button
                  onClick={() => setError(null)}
                  className={`ml-2 ${isDark ? "text-red-400 hover:text-red-300" : "text-red-800 hover:text-red-900"}`}
                >
                  x
                </button>
              </div>
            </div>
          )}

          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar
              searchOptions={searchOptions}
              onSearch={handleAdvancedSearch}
              isDark={isDark}
              placeholder="Search agency client history..."
              buttonText="Search"
            />
          </div>

          {searchTerm && (
            <div className={`mb-4 p-4 rounded-lg border ${isDark ? "bg-gray-800/50 border-emerald-600/30" : "bg-emerald-50/50 border-emerald-200"}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <span className={`text-sm font-medium ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                    Active Filters:
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm ${isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"}`}>
                    {searchOptions.find((opt) => opt.value === searchField)?.label || searchField}: {searchTerm}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                    Showing {clientHistoryData.length} of {totalCount}
                  </span>
                  <button
                    onClick={clearAllFilters}
                    className={`text-sm px-4 py-2 rounded-lg transition-colors duration-200 ${
                      isDark ? "bg-gray-700 hover:bg-gray-600 text-gray-300" : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                    }`}
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <ClientHistoryTable
          paginatedClientData={paginatedClientData}
          filteredClientData={clientHistoryData}
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={pageSizeOptions}
          onViewClick={handleViewClick}
          loading={loading}
          totalCount={totalCount}
        />
      </div>

      <ClientViewModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedClient(null);
        }}
        clientData={selectedClient}
        isDark={isDark}
        loading={loading}
      />
    </div>
  );
};

export default AgencyClientHistoryPage;
