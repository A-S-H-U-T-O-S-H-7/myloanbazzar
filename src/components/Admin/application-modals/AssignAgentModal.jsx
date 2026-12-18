// components/action-buttons/AssignAgentModal.jsx
"use client";
import React, { useState, useEffect } from "react";
import { X, User, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { assignAgentAPI } from "@/lib/services/assignAgentService";
import toast from "react-hot-toast";

const AssignAgentModal = ({
  isOpen,
  onClose,
  applicationId,
  userId,
  isDark,
  onSuccess
}) => {
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch agents when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchAgents();
    }
  }, [isOpen]);

  const fetchAgents = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await assignAgentAPI.getAgents();
      if (response && response.success) {
        setAgents(response.data || []);
      } else {
        setError("Failed to fetch agents list");
      }
    } catch (err) {
      console.error("Error fetching agents:", err);
      setError(err.response?.data?.message || "Failed to fetch agents");
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedAgentId) {
      toast.error("Please select an agent");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await assignAgentAPI.assignAgent({
        application_id: applicationId,
        agent_id: parseInt(selectedAgentId)
      });

      if (response && response.success) {
        toast.success(response.message || "Agent assigned successfully!");
        if (onSuccess) onSuccess();
        onClose();
      } else {
        setError(response?.message || "Failed to assign agent");
      }
    } catch (err) {
      console.error("Error assigning agent:", err);
      setError(err.response?.data?.message || "Failed to assign agent");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        className={`relative w-full max-w-md rounded-2xl shadow-2xl ${
          isDark ? "bg-gray-800 border border-emerald-600/30" : "bg-white border border-emerald-200"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDark ? "border-gray-700" : "border-emerald-200"
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              isDark ? "bg-indigo-900/30" : "bg-indigo-100"
            }`}>
              <User className={`w-5 h-5 ${isDark ? "text-indigo-400" : "text-indigo-600"}`} />
            </div>
            <div>
              <h3 className={`text-lg font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                Assign Agent
              </h3>
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                Application ID: {applicationId}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-full transition-all ${
              isDark
                ? "hover:bg-gray-700 text-gray-400 hover:text-white"
                : "hover:bg-gray-100 text-gray-500 hover:text-gray-700"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {error && (
            <div className={`mb-4 p-3 rounded-lg border flex items-start gap-2 ${
              isDark ? "border-red-500 bg-red-900/20" : "border-red-300 bg-red-50"
            }`}>
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <span className={`text-sm ${isDark ? "text-red-400" : "text-red-600"}`}>
                {error}
              </span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mb-3" />
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                Loading agents...
              </p>
            </div>
          ) : agents.length === 0 ? (
            <div className="text-center py-8">
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                No agents available
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? "text-gray-300" : "text-gray-700"
                }`}>
                  Select Agent *
                </label>
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                    isDark
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                >
                  <option value="">Choose an agent...</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name} (ID: {agent.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className={`p-3 rounded-lg border ${
                isDark ? "border-gray-700 bg-gray-700/30" : "border-gray-200 bg-gray-50"
              }`}>
                <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  <span className="font-medium">Application:</span> #{applicationId}
                </p>
                {userId && (
                  <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    <span className="font-medium">User ID:</span> {userId}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`flex justify-end gap-3 p-6 border-t ${
          isDark ? "border-gray-700" : "border-gray-200"
        }`}>
          <button
            onClick={onClose}
            disabled={submitting}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              isDark
                ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={loading || submitting || !selectedAgentId}
            className={`px-6 py-2 rounded-lg font-medium text-white transition-all flex items-center gap-2 ${
              isDark
                ? "bg-indigo-600 hover:bg-indigo-700"
                : "bg-indigo-500 hover:bg-indigo-600"
            } ${(loading || submitting || !selectedAgentId) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Assign
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignAgentModal;