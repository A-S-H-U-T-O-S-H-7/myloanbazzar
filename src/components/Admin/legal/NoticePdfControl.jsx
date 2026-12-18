"use client";

import { useEffect, useState } from "react";
import { getDownloadURL, getMetadata, ref, uploadBytes } from "firebase/storage";
import { Check, ExternalLink, FileText, Plus, RefreshCw, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import { storage } from "@/lib/firebase";

const fileLabel = (file, type) => file.label || (file.ref.name === `${type}.pdf` ? `PDF ${type}` : file.ref.name);

export default function NoticePdfControl({ chequeId, type, isDark }) {
  const [files, setFiles] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [replacingPath, setReplacingPath] = useState(null);
  const folder = chequeId ? ref(storage, `legal/notice-pdf/${chequeId}`) : null;

  const readFile = async (fileRef, label) => {
    try {
      await getDownloadURL(fileRef);
      const metadata = await getMetadata(fileRef).catch(() => null);
      return { ref: fileRef, label: metadata?.customMetadata?.originalName || label };
    } catch (error) {
      if (error?.code === "storage/object-not-found") return null;
      throw error;
    }
  };

  useEffect(() => {
    if (!folder) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setLoadError(false);
    const loadFiles = async () => {
      const found = [];
      const legacy = await readFile(ref(folder, `${type}.pdf`), `PDF ${type}`);
      if (legacy) found.push(legacy);
      for (let number = 1; number <= 100; number += 1) {
        const file = await readFile(ref(folder, `${type}-${number}.pdf`), `PDF ${type} #${number}`);
        if (!file) break;
        found.push(file);
      }
      if (active) setFiles(found);
    };
    loadFiles().catch((error) => {
      console.error("Notice PDF lookup failed:", error);
      if (active) setLoadError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [chequeId, type]);

  const addInput = () => setPending((current) => [...current, { id: `${Date.now()}-${Math.random()}`, file: null }]);

  const handleUpload = async ({ id, file }) => {
    if (!file || !folder) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Choose a PDF file");
      return;
    }
    setUploadingId(id);
    try {
      let number = files.filter((entry) => entry.ref.name !== `${type}.pdf`).length + 1;
      let fileRef = ref(folder, `${type}-${number}.pdf`);
      while (await readFile(fileRef, "")) {
        number += 1;
        fileRef = ref(folder, `${type}-${number}.pdf`);
      }
      await uploadBytes(fileRef, file, { contentType: "application/pdf", customMetadata: { originalName: file.name } });
      setFiles((current) => [...current, { ref: fileRef, label: file.name }]);
      setPending((current) => current.filter((item) => item.id !== id));
      toast.success(`${type} PDF uploaded`);
    } catch (error) {
      console.error("Notice PDF upload failed:", error);
      toast.error("Failed to upload PDF");
    } finally {
      setUploadingId(null);
    }
  };

  const handleView = async (fileRef) => {
    const tab = window.open("", "_blank");
    try {
      const url = await getDownloadURL(fileRef);
      if (tab) tab.location.href = url;
      else window.location.href = url;
    } catch (error) {
      tab?.close();
      console.error("Notice PDF view failed:", error);
      toast.error("Failed to open PDF");
    }
  };

  const handleReplace = async (fileRef, selectedFile) => {
    if (!selectedFile) return;
    if (selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Choose a PDF file");
      return;
    }
    setReplacingPath(fileRef.fullPath);
    try {
      await uploadBytes(fileRef, selectedFile, {
        contentType: "application/pdf",
        customMetadata: { originalName: selectedFile.name },
      });
      setFiles((current) => current.map((entry) => entry.ref.fullPath === fileRef.fullPath
        ? { ref: fileRef, label: selectedFile.name }
        : entry));
      toast.success("PDF replaced");
    } catch (error) {
      console.error("Notice PDF replacement failed:", error);
      toast.error("Failed to replace PDF");
    } finally {
      setReplacingPath(null);
    }
  };

  return (
    <div className={`w-full min-w-0 rounded-lg border p-2 ${isDark ? "bg-gray-800/60 border-amber-800/60" : "bg-amber-50/60 border-amber-200"}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-semibold ${isDark ? "text-amber-200" : "text-amber-800"}`}>PDF {type}</span>
        <button type="button" onClick={addInput} disabled={!folder || uploadingId !== null || replacingPath !== null} aria-label={`Add PDF ${type}`} title="Add another PDF" className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium disabled:opacity-50 ${isDark ? "bg-amber-900/60 text-amber-200 hover:bg-amber-800" : "bg-amber-100 text-amber-800 hover:bg-amber-200"}`}>
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
      <div className="mt-2 space-y-1.5">
        {loading && <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>Loading PDFs...</p>}
        {loadError && <p className="text-xs text-red-500">Could not load uploaded PDFs</p>}
        {!loading && !loadError && files.length === 0 && pending.length === 0 && <p className={`text-xs ${isDark ? "text-gray-400" : "text-gray-500"}`}>No PDFs uploaded</p>}
        {files.map((file) => (
          <div key={file.ref.fullPath} className={`flex min-w-0 items-center gap-1.5 rounded-md px-2 py-1.5 ${isDark ? "bg-gray-900/50" : "bg-white"}`}>
            <Check className="h-4 w-4 shrink-0 text-green-500" aria-label="Uploaded" />
            <FileText className={`h-4 w-4 shrink-0 ${isDark ? "text-gray-400" : "text-gray-500"}`} />
            <span className={`min-w-0 flex-1 truncate text-xs ${isDark ? "text-gray-200" : "text-gray-700"}`} title={fileLabel(file, type)}>{fileLabel(file, type)}</span>
            <label className={`inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-medium ${replacingPath ? "pointer-events-none opacity-50" : ""} ${isDark ? "text-emerald-300 hover:text-emerald-200" : "text-emerald-700 hover:text-emerald-900"}`}>
              <RefreshCw className={`h-3.5 w-3.5 ${replacingPath === file.ref.fullPath ? "animate-spin" : ""}`} />
              {replacingPath === file.ref.fullPath ? "Replacing" : "Replace"}
              <input type="file" accept="application/pdf,.pdf" aria-label={`Replace ${fileLabel(file, type)}`} disabled={uploadingId !== null || replacingPath !== null} onChange={(event) => { const selectedFile = event.target.files?.[0]; event.target.value = ""; handleReplace(file.ref, selectedFile); }} className="sr-only" />
            </label>
            <button type="button" onClick={() => handleView(file.ref)} className={`inline-flex shrink-0 items-center gap-1 text-xs font-medium ${isDark ? "text-amber-300 hover:text-amber-200" : "text-amber-700 hover:text-amber-900"}`}><ExternalLink className="h-3.5 w-3.5" /> View</button>
          </div>
        ))}
        {pending.map((item) => (
          <div key={item.id} className={`flex min-w-0 items-center gap-1 rounded-md px-2 py-1.5 ${isDark ? "bg-gray-900/50" : "bg-white"}`}>
            <label className={`flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-xs ${isDark ? "text-gray-200" : "text-gray-700"}`}>
              <span className={`shrink-0 rounded px-2 py-1 ${isDark ? "bg-gray-700" : "bg-amber-100"}`}>Choose</span>
              <span className="min-w-0 truncate" title={item.file?.name || "No file chosen"}>{item.file?.name || "No file chosen"}</span>
              <input type="file" accept="application/pdf,.pdf" aria-label={`Choose PDF ${type}`} onChange={(event) => setPending((current) => current.map((entry) => entry.id === item.id ? { ...entry, file: event.target.files?.[0] || null } : entry))} className="sr-only" />
            </label>
            <button type="button" onClick={() => handleUpload(item)} disabled={!item.file || uploadingId !== null || replacingPath !== null} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-medium text-white disabled:opacity-50"><Upload className="h-3.5 w-3.5" />{uploadingId === item.id ? "Uploading" : "Upload"}</button>
            <button type="button" onClick={() => setPending((current) => current.filter((entry) => entry.id !== item.id))} disabled={uploadingId === item.id} aria-label="Remove PDF input" className={`rounded p-1 ${isDark ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-900"}`}><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
