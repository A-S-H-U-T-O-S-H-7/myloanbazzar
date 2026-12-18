// lib/services/voiceCampaignService.js
import api from "@/utils/axiosInstance";

export const voiceCampaignAPI = {
    // Get all voice campaigns with filters
    getCampaigns: async (params = {}) => {
        try {
            const response = await api.get("/crm/zapim/voice/campaigns", { params });
            return response;
        } catch (error) {
            throw error;
        }
    },

    // Get single campaign by ID
    getCampaign: async (campaignId) => {
        try {
            const response = await api.get(`/crm/zapim/voice/campaigns/${campaignId}`);
            return response;
        } catch (error) {
            throw error;
        }
    },

    // Create new campaign
    createCampaign: async (data) => {
        try {
            const response = await api.post("/crm/zapim/voice/campaigns", data);
            return response;
        } catch (error) {
            throw error;
        }
    },

    // Update campaign
    updateCampaign: async (campaignId, data) => {
        try {
            const response = await api.put(`/crm/zapim/voice/campaigns/${campaignId}`, data);
            return response;
        } catch (error) {
            throw error;
        }
    },

    // Delete campaign
    deleteCampaign: async (campaignId) => {
        try {
            const response = await api.delete(`/crm/zapim/voice/campaigns/${campaignId}`);
            return response;
        } catch (error) {
            throw error;
        }
    }
};

// Format campaign data for UI
export const formatCampaignForUI = (campaign) => {
    return {
        id: campaign.id,
        camId: campaign.cam_id || campaign.id,
        name: campaign.name || 'N/A',
        description: campaign.description || 'N/A',
        campaignType: campaign.campaign_type || campaign.collectionType || 'N/A',
        region: campaign.region || 'N/A',
        startDate: campaign.startDate || campaign.start_date || null,
        startTime: campaign.startTime || campaign.start_time || null,
        endDate: campaign.endDate || campaign.end_date || null,
        endTime: campaign.endTime || campaign.end_time || null,
        languages: campaign.languages || [],
        active: campaign.active !== undefined ? campaign.active : true,
        createdBy: campaign.created_by || 'N/A',
        createdAt: campaign.created_at || null,
        
        // Format dates for display
        formattedStartDate: campaign.startDate || campaign.start_date 
            ? new Date(campaign.startDate || campaign.start_date).toLocaleDateString('en-GB') 
            : 'N/A',
        formattedEndDate: campaign.endDate || campaign.end_date 
            ? new Date(campaign.endDate || campaign.end_date).toLocaleDateString('en-GB') 
            : 'N/A',
        formattedCreatedAt: campaign.created_at 
            ? new Date(campaign.created_at).toLocaleDateString('en-GB') 
            : 'N/A',
        formattedStartTime: campaign.startTime || campaign.start_time || 'N/A',
        formattedEndTime: campaign.endTime || campaign.end_time || 'N/A',
            
        // Status
        status: campaign.active ? 'Active' : 'Inactive',
        isActive: campaign.active,
    };
};