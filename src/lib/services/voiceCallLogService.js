// lib/services/voiceCallLogService.js
import api from "@/utils/axiosInstance";

/**
 * Formats a duration in seconds into a short human string, e.g. "2m 5s".
 */
const formatDurationShort = (seconds) => {
  const total = Number(seconds) || 0;
  if (total <= 0) return "0s";
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
};

/**
 * Formats an ISO date string using en-GB, returns 'N/A' for anything invalid.
 */
const formatDateTime = (value, options) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString("en-GB", options);
};

export const voiceCallLogAPI = {
  /**
   * Get a paginated list of call logs.
   */
  getCallLogs: (params = {}) =>
    api.get("/crm/zapim/voice/calls", {
      params: {
        ...params,
        per_page: params.per_page || 10,
        page: params.page || 1,
      },
    }),

  /**
   * Get metadata for a single call log.
   */
  getCallLog: (callId) => api.get(`/crm/zapim/voice/call/${callId}`),

  /**
   * Get the recording audio for a call as a Blob.
   * This hits the same endpoint used for call metadata, but the API
   * returns the raw audio bytes (MP3) for a given recording id.
   */
  getCallRecording: async (recordingId, { signal } = {}) => {
    const response = await api.get(`/crm/zapim/voice/call/${recordingId}`, {
      responseType: "blob",
      headers: { Accept: "audio/*, application/octet-stream" },
      signal,
    });

    // Depending on the axios instance's response interceptor, `response`
    // may already be unwrapped to the Blob, or still be the full response.
    const payload = response instanceof Blob ? response : response?.data;

    if (!(payload instanceof Blob)) {
      throw new Error("Recording response was not audio data");
    }

    // Some backends return a JSON error body with a 200 status when the
    // recording is missing. Guard against silently treating that as audio.
    if (payload.type && payload.type.includes("json")) {
      const text = await payload.text();
      let message = "Recording not available";
      try {
        message = JSON.parse(text)?.message || message;
      } catch {
        // ignore parse failure, use default message
      }
      throw new Error(message);
    }

    return payload;
  },
};

/**
 * Normalizes a raw call log record from the API into the shape the UI uses.
 */
export const formatCallLogForUI = (call = {}) => ({
  id: call.id,
  callId: call.call_id || "N/A",
  customerId: call.customer_id || "N/A",
  agentId: call.agent_id || "N/A",
  campaignName: call.campaign_name || "N/A",
  loanId: call.loan_id || "N/A",
  name: call.name || "N/A",
  phone: call.phone || "N/A",
  language: call.language || "N/A",
  fromPhone: call.from_phone || "N/A",
  status: call.status || "N/A",
  direction: call.direction || "outbound",
  duration: call.duration || 0,
  disposition: call.disposition || "N/A",
  summary: call.summary || "",
  startTime: call.start_time || null,
  endTime: call.end_time || null,
  recordingId: call.recording_id || null,
  transcriptId: call.transcript_id || null,
  createdAt: call.created_at || null,
  updatedAt: call.updated_at || null,
  extractedData: call.extracted_data || [],
  additionalData: call.additional_data || [],

  // Pre-formatted display strings
  formattedStartTime: formatDateTime(call.start_time, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }),
  formattedEndTime: formatDateTime(call.end_time, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }),
  formattedDuration: formatDurationShort(call.duration),
  formattedCreatedAt: call.created_at
    ? new Date(call.created_at).toLocaleDateString("en-GB")
    : "N/A",

  // Convenience flags
  isContacted: call.status === "Contacted",
  isNotContacted: call.status === "Not Contacted",
  isFailed: call.status === "Failed",
  isInProgress: call.status === "In Progress",
  isCompleted: call.status === "Completed",
  isOutbound: call.direction === "outbound",
  isInbound: call.direction === "inbound",
});
