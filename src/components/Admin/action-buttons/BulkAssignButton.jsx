// components/action-buttons/BulkAssignButton.jsx
"use client";
import React, { useState } from "react";
import { Users, CheckSquare, Square } from "lucide-react";
import BulkAssignModal from "../application-modals/BulkAssignModal";

const BulkAssignButton = ({
  selectedApplications = [],
  isDark,
  onAssignSuccess,
  variant = "default",
  size = "small"
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpen = () => setIsModalOpen(true);
  const handleClose = () => setIsModalOpen(false);

  const handleSuccess = () => {
    setIsModalOpen(false);
    if (onAssignSuccess) {
      onAssignSuccess();
    }
  };

  // Don't render if no applications selected
  if (selectedApplications.length === 0) return null;

  const buttonStyles = {
    default: {
      base: isDark
        ? "bg-indigo-600 hover:bg-indigo-700 text-white"
        : "bg-indigo-500 hover:bg-indigo-600 text-white",
      small: "px-3 py-1.5 text-xs rounded-md",
      medium: "px-4 py-2 text-sm rounded-lg"
    },
    outline: {
      base: isDark
        ? "border border-indigo-600 text-indigo-400 hover:bg-indigo-900/30"
        : "border border-indigo-500 text-indigo-600 hover:bg-indigo-50",
      small: "px-3 py-1.5 text-xs rounded-md",
      medium: "px-4 py-2 text-sm rounded-lg"
    }
  };

  const style = buttonStyles[variant] || buttonStyles.default;
  const sizeClass = style[size] || style.medium;

  return (
    <>
      <button
        onClick={handleOpen}
        className={`flex items-center gap-2 font-medium transition-all duration-200 hover:scale-105 ${style.base} ${sizeClass}`}
        title="Bulk Assign Agent"
      >
        <Users className="w-4 h-4" />
        <span>Assign Selected ({selectedApplications.length})</span>
      </button>

      <BulkAssignModal
        isOpen={isModalOpen}
        onClose={handleClose}
        selectedApplications={selectedApplications}
        isDark={isDark}
        onSuccess={handleSuccess}
      />
    </>
  );
};

export default BulkAssignButton;