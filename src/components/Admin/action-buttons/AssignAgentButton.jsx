// components/action-buttons/AssignAgentButton.jsx
"use client";
import React, { useState } from "react";
import { UserPlus } from "lucide-react";
import AssignAgentModal from "../application-modals/AssignAgentModal";

const AssignAgentButton = ({
  applicationId,
  userId,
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
    },
    ghost: {
      base: isDark
        ? "text-indigo-400 hover:bg-indigo-900/30"
        : "text-indigo-600 hover:bg-indigo-50",
      small: "px-2 py-1 text-xs rounded-md",
      medium: "px-3 py-1.5 text-sm rounded-lg"
    }
  };

  const style = buttonStyles[variant] || buttonStyles.default;
  const sizeClass = style[size] || style.medium;

  return (
    <>
      <button
        onClick={handleOpen}
        className={`flex items-center gap-1.5 font-medium transition-all duration-200 hover:scale-105 ${style.base} ${sizeClass}`}
        title="Assign Agent"
      >
        <UserPlus className="w-3.5 h-3.5" />
        <span>Assign</span>
      </button>

      <AssignAgentModal
        isOpen={isModalOpen}
        onClose={handleClose}
        applicationId={applicationId}
        userId={userId}
        isDark={isDark}
        onSuccess={handleSuccess}
      />
    </>
  );
};

export default AssignAgentButton;