// app/crm/voice-campaigns/page.jsx
"use client";
import toast from "react-hot-toast";
import React, { useState, useEffect } from "react";
import { ArrowLeft, RefreshCw, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeStore } from "@/lib/store/useThemeStore";
import { voiceCampaignAPI, formatCampaignForUI } from "@/lib/services/voiceCampaignService";
import VoiceCampaignTable from "./VoiceCampaignTable";
import CampaignFormModal from "./CampaignFormModal";
import AdvancedSearchBar from "../AdvanceSearchBar";
import CampaignViewModal from "./CampaignViewModal";
import Swal from 'sweetalert2';

const VoiceCampaigns = () => {
  const { theme } = useThemeStore();
  const isDark = theme === "dark";
  const router = useRouter();

  // State Management
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search States
  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Data states
  const [campaigns, setCampaigns] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pageSizeOptions] = useState([10, 20, 50, 100, 150, 200]);

  // Search Options with dropdown support using the existing options pattern
  const SearchOptions = [
    { 
      value: 'name', 
      label: 'Campaign Name'
      // No options = text input
    },
    { 
      value: 'description', 
      label: 'Description'
      // No options = text input
    },
    { 
      value: 'campaign_type', 
      label: 'Campaign Type',
      options: [
        { value: 'emi', label: 'EMI' },
        { value: 'edi', label: 'EDI' },
        { value: 'lead', label: 'Lead' }
      ]
    },
    { 
      value: 'region', 
      label: 'Region',
      options: [
        { value: 'north', label: 'North' },
        { value: 'south', label: 'South' },
        { value: 'east', label: 'East' },
        { value: 'west', label: 'West' },
        { value: 'central', label: 'Central' }
      ]
    },
  ];

  const handlePageSizeChange = (newSize) => {
    setItemsPerPage(newSize);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const buildApiParams = () => {
    const params = {
      per_page: itemsPerPage,
      page: currentPage,
    };

    if (searchField && searchTerm.trim()) {
      params.search_by = searchField;
      params.search_value = searchTerm.trim();
    }

    return params;
  };

  // Fetch campaigns
  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await voiceCampaignAPI.getCampaigns(buildApiParams());

      if (response && response.status) {
        const campaignsData = response.data || [];
        const formattedCampaigns = campaignsData.map(formatCampaignForUI);
        setCampaigns(formattedCampaigns);
        setTotalCount(response.pagination?.total ?? campaignsData.length);
        setTotalPages(response.pagination?.total_pages ?? (campaignsData.length ? 1 : 0));
      } else {
        setCampaigns([]);
        setTotalCount(0);
        setTotalPages(0);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error("Failed to load voice campaigns");
      setCampaigns([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  };

  // Handle search
  const handleSearch = ({ field, term }) => {
    if (!field || !term.trim()) {
      setSearchField("");
      setSearchTerm("");
      setCurrentPage(1);
      return;
    }

    setSearchField(field);
    setSearchTerm(term.trim());
    setCurrentPage(1);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchField("");
    setSearchTerm("");
    setCurrentPage(1);
  };

  // Load data when the page, page size, or server-side filters change
  useEffect(() => {
    fetchCampaigns();
  }, [currentPage, itemsPerPage, searchField, searchTerm]);

  // Handle View Campaign
  const handleViewCampaign = (campaign) => {
    setSelectedCampaign(campaign);
    setIsViewModalOpen(true);
  };

  // Handle Edit Campaign
  const handleEditCampaign = (campaign) => {
    setEditingCampaign(campaign);
    setIsModalOpen(true);
  };

  // Handle Delete Campaign
  const handleDeleteCampaign = async (campaign) => {
    const result = await Swal.fire({
      title: 'Delete Campaign?',
      text: `Are you sure you want to delete "${campaign.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Delete!',
      cancelButtonText: 'Cancel',
      background: isDark ? "#1f2937" : "#ffffff",
      color: isDark ? "#f9fafb" : "#111827",
    });

    if (result.isConfirmed) {
      try {
        const toastId = toast.loading('Deleting campaign...');
        await voiceCampaignAPI.deleteCampaign(campaign.camId || campaign.id);
        toast.success('Campaign deleted successfully!', { id: toastId });
        fetchCampaigns();
      } catch (error) {
        toast.error('Failed to delete campaign. Please try again.');
      }
    }
  };

  // Handle Add New Campaign
  const handleAddNew = () => {
    setEditingCampaign(null);
    setIsModalOpen(true);
  };

  // Handle Form Submit (Create/Update)
  const handleFormSubmit = async (formData) => {
    try {
      setIsSubmitting(true);
      const toastId = toast.loading(editingCampaign ? 'Updating campaign...' : 'Creating campaign...');

      if (editingCampaign) {
        await voiceCampaignAPI.updateCampaign(editingCampaign.camId || editingCampaign.id, formData);
        toast.success('Campaign updated successfully!', { id: toastId });
      } else {
        await voiceCampaignAPI.createCampaign(formData);
        toast.success('Campaign created successfully!', { id: toastId });
      }

      setIsModalOpen(false);
      setEditingCampaign(null);
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save campaign');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && campaigns.length === 0) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDark ? "bg-gray-900" : "bg-emerald-50/30"
      }`}>
        <div className="text-center">
          <RefreshCw className={`w-8 h-8 animate-spin mx-auto mb-4 ${
            isDark ? "text-emerald-400" : "text-emerald-600"
          }`} />
          <p className={`text-lg font-medium ${
            isDark ? "text-gray-300" : "text-gray-700"
          }`}>
            Loading voice campaigns...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? "bg-gray-900" : "bg-neutral-300"
    }`}>
      <div className="p-0 md:p-4">
        {/* Header */}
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
                <ArrowLeft className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  isDark ? "text-emerald-400" : "text-emerald-600"
                }`} />
              </button>
              <h1 className={`text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r truncate ${
                isDark ? "from-emerald-400 to-teal-400" : "from-emerald-600 to-teal-600"
              } bg-clip-text text-transparent`}>
                Voice Campaigns ({totalCount})
              </h1>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={handleAddNew}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-purple-600 hover:bg-purple-700 text-white"
                    : "bg-purple-500 hover:bg-purple-600 text-white"
                }`}
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="text-xs sm:text-sm">Add Campaign</span>
              </button>

              <button
                onClick={() => fetchCampaigns()}
                disabled={loading}
                className={`px-3 sm:px-4 py-2 rounded-lg sm:rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 flex-1 sm:flex-initial ${
                  isDark
                    ? "bg-gray-700 hover:bg-gray-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="text-xs sm:text-sm">Refresh</span>
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 md:grid md:grid-cols-2">
            <AdvancedSearchBar 
              searchOptions={SearchOptions}
              onSearch={handleSearch}
              isDark={isDark}
              placeholder="Search voice campaigns..."
              buttonText="Search"
            />
          </div>

          {/* Filter Summary */}
          {searchTerm && (
            <div className={`mb-4 p-4 rounded-lg border ${
              isDark ? "bg-gray-800/50 border-emerald-600/30" : "bg-emerald-50/50 border-emerald-200"
            }`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <span className={`text-sm font-medium ${
                    isDark ? "text-emerald-400" : "text-emerald-600"
                  }`}>
                    Active Filters:
                  </span>
                  {searchTerm && (
                    <span className={`px-3 py-1 rounded-full text-sm ${
                      isDark ? "bg-emerald-900/30 text-emerald-300" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      {SearchOptions.find(opt => opt.value === searchField)?.label}: {searchTerm}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}>
                    {totalCount} matching campaign{totalCount === 1 ? "" : "s"}
                  </span>
                  <button
                    onClick={clearAllFilters}
                    className={`text-sm px-4 py-2 rounded-lg transition-colors duration-200 ${
                      isDark 
                        ? "bg-gray-700 hover:bg-gray-600 text-gray-300" 
                        : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                    }`}
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        <VoiceCampaignTable
          campaigns={campaigns}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalCount}
          itemsPerPage={itemsPerPage}
          isDark={isDark}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          pageSizeOptions={pageSizeOptions}
          onView={handleViewCampaign}
          onEdit={handleEditCampaign}
          onDelete={handleDeleteCampaign}
          onAddNew={handleAddNew}
          loading={loading}
        />

        {/* Create/Edit Modal */}
        <CampaignFormModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingCampaign(null);
          }}
          onSubmit={handleFormSubmit}
          campaign={editingCampaign}
          isDark={isDark}
          isLoading={isSubmitting}
        />

        {/* View Campaign Modal */}
        <CampaignViewModal
          isOpen={isViewModalOpen}
          onClose={() => {
            setIsViewModalOpen(false);
            setSelectedCampaign(null);
          }}
          campaign={selectedCampaign}
          isDark={isDark}
        />
      </div>
    </div>
  );
};

export default VoiceCampaigns;
