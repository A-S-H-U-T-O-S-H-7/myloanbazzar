"use client";
import api from "@/utils/axiosInstance";

const jsonHeaders = { Accept: "application/json", "Content-Type": "application/json" };

export const smsAPI = {
  getSmsList: async (params = {}) => {
    return api.get("/crm/sms/manage", { params, headers: jsonHeaders });
  },

  createSms: async ({ subject, message }) => {
    return api.post("/crm/sms/create", { subject, message }, { headers: jsonHeaders });
  },

  updateSms: async (id, { subject, message }) => {
    return api.put(`/crm/sms/update/${encodeURIComponent(id)}`, { subject, message }, { headers: jsonHeaders });
  },

  // Send the SMS to a few mobiles before sending it to customers.
  testSms: async (id, mobiles) => {
    return api.post("/crm/sms/test", { id, mobiles }, { headers: jsonHeaders });
  },

  // Preview the customers the SMS will go to: { application: <status id>, filters: { count, order } }.
  filterSms: async (id, { application, filters }) => {
    return api.post("/crm/sms/filter", { id, application, filters }, { headers: jsonHeaders });
  },

  // Schedule the SMS for the customers picked by the last filter.
  dispatchSms: async (id) => {
    return api.post("/crm/sms/dispatch", { id }, { headers: jsonHeaders });
  },
};

// The list API returns the body as `messages`, while create/update take `message`.
export const formatSmsForUI = (sms) => ({
  ...sms,
  message: sms.messages ?? sms.message ?? "",
  createdBy: sms.admin?.name || null,
  isLive: Boolean(Number(sms.live)),
  // Backend moves an SMS PENDING -> FILTER (after test) -> DISPATCH (after filter).
  canTest: String(sms.status).toUpperCase() === "PENDING",
  canFilter: String(sms.status).toUpperCase() === "FILTER",
  canSend: String(sms.status).toUpperCase() === "DISPATCH",
});
