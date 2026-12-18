"use client";
import React, { useEffect, useState } from "react";
import { User } from "lucide-react";
import { ref, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";

const isAbsoluteUrl = (value) => /^(https?:\/\/|data:|blob:)/i.test(value);

const ReviewCustomerAvatar = ({
  selfie,
  photo,
  name = "Customer",
  sizeClass = "w-12 h-12",
  iconClass = "w-5 h-5",
  className = "",
}) => {
  const [imageError, setImageError] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState(null);
  const [loadingImage, setLoadingImage] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [selfie, photo]);

  useEffect(() => {
    const fetchProfileImage = async () => {
      const candidate = selfie || photo || null;

      if (!candidate || imageError) {
        setProfileImageUrl(null);
        return;
      }

      const trimmedValue = String(candidate).trim();
      if (!trimmedValue) {
        setProfileImageUrl(null);
        return;
      }

      if (isAbsoluteUrl(trimmedValue) || trimmedValue.startsWith("/")) {
        setProfileImageUrl(trimmedValue);
        return;
      }

      setLoadingImage(true);
      try {
        const fileRef = ref(storage, `photo/${trimmedValue}`);
        const url = await getDownloadURL(fileRef);
        setProfileImageUrl(url);
      } catch (error) {
        console.error("Failed to get review image URL:", error);
        setImageError(true);
        setProfileImageUrl(null);
      } finally {
        setLoadingImage(false);
      }
    };

    fetchProfileImage();
  }, [selfie, photo, imageError]);

  return (
    <div className={`${sizeClass} rounded-full overflow-hidden bg-gray-100 flex items-center justify-center ${className}`}>
      {loadingImage ? (
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-400 border-t-transparent" />
      ) : profileImageUrl && !imageError ? (
        <img
          src={profileImageUrl}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <User className={`${iconClass} text-slate-500`} />
      )}
    </div>
  );
};

export default ReviewCustomerAvatar;

