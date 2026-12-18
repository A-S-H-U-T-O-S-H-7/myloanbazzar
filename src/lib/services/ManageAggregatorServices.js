"use client";
import axios from "axios";
import api from "@/utils/axiosInstance";

export const manageAggregatorAPI = {
  getAggregatorDetails: async (applicationId) => {
    return api.get(`/crm/application/aggregator/details/${encodeURIComponent(applicationId)}`, {
      headers: { Accept: "application/json" },
    });
  },

  getAggregatorFile: async (signedUrl) => {
    const response = await axios.get(signedUrl, {
      headers: { Accept: "application/json" },
    });
    return response.data;
  },

  // Pull the bank statement data for one consent (fair use ID + consent + txn).
  fetchAggregatorData: async ({ fair_use_id, consent_id, txn_id, user_id }) => {
    return api.post(
      "/crm/application/aggregator/data/fetch",
      { fair_use_id, consent_id, txn_id, user_id },
      { headers: { Accept: "application/json", "Content-Type": "application/json" } }
    );
  },

  getAggregators: async (params = {}) => {
    try {
      return await api.get("/crm/application/aggregator/manage", {
        params,
        headers: { Accept: "application/json" },
      });
    } catch (error) {
      throw error;
    }
  },
};

// Keep API fields available for the details view while exposing the customer
// fields used by the table in the same shape as other application pages.
export const formatAggregatorForUI = (aggregator) => ({
  ...aggregator,
  crnNo: aggregator.application?.user?.crnno || null,
  customerName: aggregator.application?.user?.name || null,
  phone: aggregator.application?.user?.phone || null,
  email: aggregator.application?.user?.email || null,
  aggregatorStatuses: aggregator.aggregator_statuses || [],
});
