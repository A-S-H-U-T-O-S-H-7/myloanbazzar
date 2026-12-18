// components/voice-call-logs/VoiceCallLogViewModal.jsx
"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  X,
  User,
  Phone,
  Calendar,
  Clock,
  FileText,
  Copy,
  PhoneIncoming,
  PhoneOutgoing,
  Play,
  Pause,
  Volume2,
  Download,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { voiceCallLogAPI } from "@/lib/services/voiceCallLogService";

const STATUS_STYLES = {
  Contacted: { light: "bg-green-100 text-green-700", dark: "bg-green-900/50 text-green-300" },
  "Not Contacted": { light: "bg-yellow-100 text-yellow-700", dark: "bg-yellow-900/50 text-yellow-300" },
  Failed: { light: "bg-red-100 text-red-700", dark: "bg-red-900/50 text-red-300" },
  "In Progress": { light: "bg-blue-100 text-blue-700", dark: "bg-blue-900/50 text-blue-300" },
  Completed: { light: "bg-purple-100 text-purple-700", dark: "bg-purple-900/50 text-purple-300" },
};

const StatusBadge = ({ status, isDark }) => {
  const config = STATUS_STYLES[status] || STATUS_STYLES["Not Contacted"];
  return (
    <span
      className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${
        isDark ? config.dark : config.light
      }`}
    >
      {status || "N/A"}
    </span>
  );
};

const formatDuration = (seconds) => {
  const total = Number(seconds) || 0;
  if (total <= 0) return "0 seconds";
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
};

const formatTime = (seconds) => {
  if (!seconds || Number.isNaN(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

/** A single label + value pair used throughout the detail sections. */
const Field = ({ label, isDark, children }) => (
  <div>
    <p className={`text-xs font-medium mb-0.5 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{label}</p>
    <div className={`text-sm font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>{children}</div>
  </div>
);

// Tailwind needs full, static class names to pick them up at build time —
// these maps avoid constructing class names like `border-${accent}-200`.
const ACCENT_STYLES = {
  blue: { border: "border-blue-200", bg: "bg-blue-50/50", icon: "text-blue-600" },
  purple: { border: "border-purple-200", bg: "bg-purple-50/50", icon: "text-purple-600" },
  orange: { border: "border-orange-200", bg: "bg-orange-50/50", icon: "text-orange-600" },
  green: { border: "border-green-200", bg: "bg-green-50/50", icon: "text-green-600" },
};

/** A titled card section used to group related fields. */
const Section = ({ icon: Icon, title, accent, isDark, children }) => {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.blue;
  return (
    <div
      className={`rounded-xl border p-4 ${
        isDark ? "border-gray-700 bg-gray-800/50" : `${styles.border} ${styles.bg}`
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <Icon className={`w-4 h-4 ${isDark ? "text-gray-300" : styles.icon}`} />
        <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>{title}</h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{children}</div>
    </div>
  );
};

const VoiceCallLogViewModal = ({ isOpen, onClose, call, isDark, loading }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState(null);
  const [audioDuration, setAudioDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const audioRef = useRef(null);
  const audioUrlRef = useRef(null); // mirrors audioUrl for cleanup without re-triggering effects
  const abortRef = useRef(null);

  const revokeCurrentUrl = useCallback(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }, []);

  const fetchAudio = useCallback(async () => {
    if (!call?.recordingId) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAudioLoading(true);
    setAudioError(null);
    revokeCurrentUrl();
    setAudioUrl(null);

    try {
      const blob = await voiceCallLogAPI.getCallRecording(call.recordingId, {
        signal: controller.signal,
      });
      const objectUrl = URL.createObjectURL(blob);
      audioUrlRef.current = objectUrl;
      setAudioUrl(objectUrl);
    } catch (error) {
      if (error?.name === "CanceledError" || error?.name === "AbortError") return;
      console.error("Error fetching recording:", error);
      setAudioError(error?.message || "Failed to load recording");
      toast.error("Failed to load recording");
    } finally {
      setAudioLoading(false);
    }
  }, [call?.recordingId, revokeCurrentUrl]);

  // Reset state and fetch audio whenever the modal opens for a new call
  useEffect(() => {
    if (!isOpen) return;

    setIsPlaying(false);
    setCurrentTime(0);
    setAudioDuration(0);
    setAudioError(null);

    if (call?.recordingId) {
      fetchAudio();
    } else {
      revokeCurrentUrl();
      setAudioUrl(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, call?.recordingId]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      revokeCurrentUrl();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlayPause = () => {
    if (audioError) {
      fetchAudio();
      return;
    }
    if (!audioUrl) {
      if (call?.recordingId) fetchAudio();
      return;
    }
    const audioEl = audioRef.current;
    if (!audioEl) return;

    if (isPlaying) {
      audioEl.pause();
    } else {
      audioEl.play().catch((err) => {
        console.error("Playback error:", err);
        setAudioError("Cannot play recording. The file may not be available.");
        toast.error("Cannot play recording");
      });
    }
  };

  const handleSeek = (e) => {
    const audioEl = audioRef.current;
    if (!audioEl || !audioDuration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    audioEl.currentTime = ratio * audioDuration;
    setCurrentTime(audioEl.currentTime);
  };

  const handleDownload = () => {
    if (!audioUrl) return;
    const link = document.createElement("a");
    link.href = audioUrl;
    link.download = `recording_${call?.recordingId || call?.id}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopySummary = () => {
    if (!call?.summary) return;
    navigator.clipboard.writeText(call.summary);
    toast.success("Summary copied to clipboard");
  };

  if (!isOpen) return null;

  const hasRecording = Boolean(call?.recordingId);
  const progressPct = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-details-heading"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div
        className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border z-10 ${
          isDark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`sticky top-0 z-10 flex items-center justify-between p-4 border-b ${
            isDark ? "border-gray-700 bg-gray-900" : "border-gray-200 bg-white"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isDark ? "bg-blue-900/30" : "bg-blue-100"}`}>
              <Phone className={`w-5 h-5 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
            </div>
            <div>
              <h3 id="call-details-heading" className={`text-lg font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
                Call Details
              </h3>
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                {call?.name || "Call information"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`p-2 rounded-full transition-colors ${
              isDark ? "hover:bg-gray-700 text-gray-400 hover:text-white" : "hover:bg-red-100 text-gray-500 hover:text-red-600"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500 mx-auto mb-4" />
              <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>Loading call details...</p>
            </div>
          </div>
        ) : call ? (
          <div className="p-6 space-y-5">
            {/* Recording player */}
            <div className={`rounded-xl border p-4 ${isDark ? "border-gray-700 bg-gray-800/50" : "border-blue-200 bg-blue-50/50"}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Volume2 className={`w-4 h-4 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                  <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                    Call Recording
                  </h4>
                  {hasRecording && (
                    <span className={`text-xs px-2 py-0.5 rounded font-mono ${isDark ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-600"}`}>
                      {call.recordingId.substring(0, 8)}…
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={!audioUrl}
                    title="Download recording"
                    aria-label="Download recording"
                    className={`p-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-blue-200 text-gray-600"
                    }`}
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={fetchAudio}
                    disabled={!hasRecording || audioLoading}
                    title="Reload recording"
                    aria-label="Reload recording"
                    className={`p-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-blue-200 text-gray-600"
                    }`}
                  >
                    <RefreshCw className={`w-4 h-4 ${audioLoading ? "animate-spin" : ""}`} />
                  </button>
                </div>
              </div>

              {!hasRecording ? (
                <div className="flex flex-col items-center gap-2 p-4 text-center">
                  <AlertCircle className="w-6 h-6 text-yellow-500" />
                  <span className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    No recording available for this call
                  </span>
                </div>
              ) : audioError ? (
                <div className="flex flex-col items-center gap-2 p-4 text-center">
                  <AlertCircle className="w-6 h-6 text-red-500" />
                  <span className={`text-sm ${isDark ? "text-red-400" : "text-red-600"}`}>
                    Recording unavailable
                  </span>
                  <span className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>{audioError}</span>
                  <button
                    type="button"
                    onClick={fetchAudio}
                    className="mt-1 px-4 py-1.5 text-sm rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors"
                  >
                    Retry
                  </button>
                </div>
              ) : audioLoading ? (
                <div className="flex items-center justify-center gap-3 p-4">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-emerald-500 border-t-transparent" />
                  <span className={`text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>Loading recording...</span>
                </div>
              ) : (
                <div className={`flex items-center gap-4 p-3 rounded-lg ${isDark ? "bg-gray-900/40" : "bg-white"}`}>
                  <button
                    type="button"
                    onClick={handlePlayPause}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    className={`p-3 rounded-full flex-shrink-0 text-white transition-colors ${
                      isPlaying
                        ? isDark
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-red-500 hover:bg-red-600"
                        : isDark
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-emerald-500 hover:bg-emerald-600"
                    }`}
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <audio
                      ref={audioRef}
                      src={audioUrl}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => {
                        setIsPlaying(false);
                        setCurrentTime(0);
                      }}
                      onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                      onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
                      onError={() => {
                        setAudioError("Failed to play recording");
                        setIsPlaying(false);
                      }}
                      className="hidden"
                    />
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-mono tabular-nums ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                        {formatTime(currentTime)}
                      </span>
                      <div
                        role="slider"
                        aria-label="Seek"
                        aria-valuemin={0}
                        aria-valuemax={audioDuration}
                        aria-valuenow={currentTime}
                        tabIndex={0}
                        onClick={handleSeek}
                        className={`flex-1 h-1.5 rounded-full overflow-hidden cursor-pointer ${
                          isDark ? "bg-gray-700" : "bg-gray-200"
                        }`}
                      >
                        <div
                          className="h-full bg-emerald-500 transition-[width] duration-150"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className={`text-xs font-mono tabular-nums ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                        {formatTime(audioDuration)}
                      </span>
                    </div>
                  </div>

                  <span className={`text-sm font-medium flex-shrink-0 ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                    {formatDuration(call.duration)}
                  </span>
                </div>
              )}
            </div>

            {/* Customer Information */}
            <Section icon={User} title="Customer Information" accent="blue" isDark={isDark}>
              <Field label="Name" isDark={isDark}>{call.name || "N/A"}</Field>
              <Field label="Phone" isDark={isDark}>{call.phone || "N/A"}</Field>
              <Field label="Loan ID" isDark={isDark}>{call.loanId || "N/A"}</Field>
              <Field label="Language" isDark={isDark}>{call.language || "N/A"}</Field>
              <Field label="Campaign" isDark={isDark}>{call.campaignName || "N/A"}</Field>
              <Field label="Agent ID" isDark={isDark}>{call.agentId || "N/A"}</Field>
            </Section>

            {/* Call Details */}
            <Section icon={Phone} title="Call Details" accent="purple" isDark={isDark}>
              <Field label="Direction" isDark={isDark}>
                <span className="flex items-center gap-2 capitalize">
                  {call.direction === "outbound" ? (
                    <PhoneOutgoing className="w-4 h-4 text-blue-500" />
                  ) : (
                    <PhoneIncoming className="w-4 h-4 text-green-500" />
                  )}
                  {call.direction || "N/A"}
                </span>
              </Field>
              <Field label="Status" isDark={isDark}>
                <StatusBadge status={call.status} isDark={isDark} />
              </Field>
              <Field label="Duration" isDark={isDark}>
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  {formatDuration(call.duration)}
                </span>
              </Field>
              <Field label="From Phone" isDark={isDark}>{call.fromPhone || "N/A"}</Field>
              <Field label="Disposition" isDark={isDark}>{call.disposition || "N/A"}</Field>
              <Field label="Call ID" isDark={isDark}>
                <span className="font-mono text-xs font-normal">{call.callId || "N/A"}</span>
              </Field>
            </Section>

            {/* Timestamps */}
            <Section icon={Calendar} title="Timestamps" accent="orange" isDark={isDark}>
              <Field label="Start Time" isDark={isDark}>{formatDate(call.startTime)}</Field>
              <Field label="End Time" isDark={isDark}>{formatDate(call.endTime)}</Field>
              <Field label="Created At" isDark={isDark}>{formatDate(call.createdAt)}</Field>
              {call.recordingId && (
                <Field label="Recording ID" isDark={isDark}>
                  <span className="font-mono text-xs font-normal">{call.recordingId}</span>
                </Field>
              )}
            </Section>

            {/* Summary */}
            {call.summary && (
              <div className={`rounded-xl border p-4 ${isDark ? "border-gray-700 bg-gray-800/50" : "border-green-200 bg-green-50/50"}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className={`w-4 h-4 ${isDark ? "text-green-400" : "text-green-600"}`} />
                    <h4 className={`text-sm font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}>
                      Call Summary
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    aria-label="Copy summary"
                    title="Copy summary"
                    className={`p-1.5 rounded-lg transition-colors ${
                      isDark ? "hover:bg-gray-700 text-gray-400" : "hover:bg-green-200 text-gray-600"
                    }`}
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                  {call.summary}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>No call data available</p>
          </div>
        )}

        {/* Footer */}
        <div
          className={`sticky bottom-0 flex justify-end p-4 border-t ${
            isDark ? "border-gray-700 bg-gray-900" : "border-gray-200 bg-white"
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${
              isDark ? "bg-gray-700 hover:bg-gray-600 text-gray-300" : "bg-gray-200 hover:bg-gray-300 text-gray-700"
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceCallLogViewModal;