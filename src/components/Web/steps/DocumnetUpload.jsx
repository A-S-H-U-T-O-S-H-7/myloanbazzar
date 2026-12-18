"use client";
import React, { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom';
import { Formik, Form, ErrorMessage } from "formik";
import { BeatLoader } from 'react-spinners';
import { DocumentUploadSchema } from '../validations/UserRegistrationValidations';
import { useUser } from '@/lib/UserRegistrationContext';
import { useAuth } from '@/lib/AuthContext';
import { Upload, FileText, ChevronLeft, ChevronRight, CheckCircle, X, AlertCircle, Zap, Clock } from 'lucide-react';
import imageCompression from 'browser-image-compression';

import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from '@/lib/firebase';

function DocumentUpload() {
    const {
        documentData,
        setDocumentData,
        step,
        setStep,
        loader,
        setLoader,
        errorMessage,
        setErrorMessage,
        token
    } = useUser();
    const { user } = useAuth();

    const [uploadStatus, setUploadStatus] = useState({});
    const [uploadQueue, setUploadQueue] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState(new Map());
    const [allFilesUploaded, setAllFilesUploaded] = useState(false);
    const [compressingFiles, setCompressingFiles] = useState(new Set());
    const [isOpeningAggregator, setIsOpeningAggregator] = useState(false);
    const [aggregatorUrl, setAggregatorUrl] = useState(null);
    const [aggregatorReturned, setAggregatorReturned] = useState(false);
    const aggregatorFrameRef = useRef(null);
    const aggregatorButtonRef = useRef(null);
    const aggregatorCloseRef = useRef(null);

    useEffect(() => {
        if (!aggregatorUrl) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        aggregatorCloseRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setAggregatorUrl(null);
                aggregatorButtonRef.current?.focus();
            }
        };
        const handleReturn = (event) => {
            if (event.origin !== window.location.origin ||
                event.source !== aggregatorFrameRef.current?.contentWindow ||
                event.data?.type !== 'atd:aggregator-return') return;

            setAggregatorUrl(null);
            setAggregatorReturned(event.data.success === true);
            aggregatorButtonRef.current?.focus();
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('message', handleReturn);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('message', handleReturn);
        };
    }, [aggregatorUrl]);

    // Document configuration with Firebase bucket mapping
    const documentConfig = {
        photo: { 
            label: 'Selfie', 
            accept: 'image/jpeg,image/jpg,image/png', 
            maxSize: 3, 
            apiValue: 'selfie',
            bucket: 'photo'
        },
        aadharFront: { 
            label: 'Aadhar Card (Front)', 
            accept: 'image/jpeg,image/jpg,image/png,application/pdf', 
            maxSize: 3, 
            apiValue: 'idproof',
            bucket: 'idproof'
        },
        aadharBack: { 
            label: 'Aadhar Card (Back)', 
            accept: 'image/jpeg,image/jpg,image/png,application/pdf', 
            maxSize: 3, 
            apiValue: 'addressproof',
            bucket: 'address'
        },
        panCard: { 
            label: 'PAN Card', 
            accept: 'image/jpeg,image/jpg,image/png,application/pdf', 
            maxSize: 3, 
            apiValue: 'pancard',
            bucket: 'pan'
        },
        salarySlip1: { 
            label: 'Latest Salary Slip', 
            accept: 'image/jpeg,image/jpg,image/png,application/pdf', 
            maxSize: 3, 
            apiValue: 'firstsalaryslip',
            bucket: 'first_salaryslip'
        },
        salarySlip2: { 
            label: '2nd Month Salary Slip', 
            accept: 'image/jpeg,image/jpg,image/png,application/pdf', 
            maxSize: 3, 
            apiValue: 'secondsalaryslip',
            bucket: 'second_salaryslip'
        },
        salarySlip3: { 
            label: '3rd Month Salary Slip', 
            accept: 'image/jpeg,image/jpg,image/png,application/pdf', 
            maxSize: 3, 
            apiValue: 'thirdsalaryslip',
            bucket: 'third_salaryslip'
        }
    };

    // Check if all required files are uploaded successfully
    useEffect(() => {
        const requiredFields = Object.keys(documentConfig);
        const allUploaded = requiredFields.every(field => 
            uploadStatus[field]?.status === 'success'
        );
        setAllFilesUploaded(allUploaded);
    }, [uploadStatus]);

    // Process uploads one at a time.
    useEffect(() => {
        if (uploadQueue.length > 0 && !isUploading) {
            processNextUpload();
        }
    }, [uploadQueue, isUploading]);

    const processNextUpload = async () => {
        if (uploadQueue.length === 0 || isUploading) return;

        const nextUpload = uploadQueue[0];
        setIsUploading(true);

        try {
            await handleSingleUpload(nextUpload.file, nextUpload.fieldName, nextUpload.setFieldValue, nextUpload.currentFile);
        } finally {
            // Remove the processed item from queue and allow next upload
            setUploadQueue(prev => prev.slice(1));
            setIsUploading(false);
        }
    };

    // Generate file hash for duplicate detection
    const generateFileHash = (file) => {
        return `${file.name}_${file.size}_${file.lastModified}`;
    };

    // Generate random filename for Firebase
    const generateRandomFileName = (originalName) => {
        const ext = originalName.split('.').pop(); 
        const randomString = Math.random().toString(36).substring(2, 15);
        const timestamp = Date.now();
        return `${timestamp}-${randomString}.${ext}`;
    };

    // Check if file is an image
    const isImageFile = (file) => {
        return file.type.startsWith('image/');
    };

    // Compress image file
    const compressImage = async (file, fieldName) => {
        try {
            setCompressingFiles(prev => new Set([...prev, fieldName]));
            
            const options = {
                maxSizeMB: 2.8,
                maxWidthOrHeight: 1920,
                useWebWorker: true,
                initialQuality: 0.8,
                alwaysKeepResolution: false,
            };

            
            const compressedFile = await imageCompression(file, options);
            
            
            const finalFile = new File([compressedFile], file.name, {
                type: compressedFile.type,
                lastModified: Date.now(),
            });

            return finalFile;
        } catch {
            throw new Error('Image compression failed. Please try with a different image.');
        } finally {
            setCompressingFiles(prev => {
                const newSet = new Set(prev);
                newSet.delete(fieldName);
                return newSet;
            });
        }
    };

    // Check for duplicate files
    const checkForDuplicateFile = (file, currentFieldName) => {
        const fileHash = generateFileHash(file);
        
        if (uploadedFiles.has(fileHash)) {
            const existingField = uploadedFiles.get(fileHash);
            if (existingField !== currentFieldName) {
                return {
                    isDuplicate: true,
                    existingField: existingField,
                    existingFieldLabel: documentConfig[existingField]?.label
                };
            }
        }
        
        return { isDuplicate: false };
    };

    // Validate file type and size
    const validateFile = (file, config) => {
        const allowedTypes = config.accept.split(',');
        
        if (!allowedTypes.includes(file.type)) {
            return { valid: false, error: `Invalid file type for ${config.label}. Please select a valid file.` };
        }

        const maxSizeBytes = isImageFile(file) ? 
            config.maxSize * 1024 * 1024 * 3 :
            config.maxSize * 1024 * 1024;

        if (file.size > maxSizeBytes) {
            const maxDisplaySize = isImageFile(file) ? 
                `${config.maxSize * 3}MB (will be compressed to ${config.maxSize}MB)` : 
                `${config.maxSize}MB`;
            return { 
                valid: false, 
                error: `File size exceeds ${maxDisplaySize} for ${config.label}` 
            };
        }

        return { valid: true };
    };

    // Upload file to Firebase Storage and then to API
    const uploadFileToAPI = async (file, fieldName) => {
        const config = documentConfig[fieldName];
        const randomFileName = generateRandomFileName(file.name);
        
        setUploadStatus(prev => ({
            ...prev,
            [fieldName]: { status: 'uploading' }
        }));
        
        try {
            // Step 1: Upload to Firebase Storage
            const storageRef = ref(storage, `${config.bucket}/${randomFileName}`);
            const uploadResult = await uploadBytes(storageRef, file);

            // Get download URL
            const downloadURL = await getDownloadURL(uploadResult.ref);
            
            // Step 2: Save filename to your API
            const response = await fetch(`${process.env.NEXT_PUBLIC_ATD_API}/api/user/form`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    step: 5,
                    upload: config.apiValue,
                    filename: randomFileName
                }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                setUploadStatus(prev => ({
                    ...prev,
                    [fieldName]: { 
                        status: 'success', 
                        filename: randomFileName,
                        downloadURL: downloadURL
                    }
                }));
                
                // Add to uploaded files tracking
                const fileHash = generateFileHash(file);
                setUploadedFiles(prev => new Map([...prev, [fileHash, fieldName]]));
                
                return { success: true, filename: randomFileName };
            } else {
                const errorMsg = result.message || result.error || 'API call failed';
                setUploadStatus(prev => ({
                    ...prev,
                    [fieldName]: { status: 'error', error: errorMsg }
                }));
                return { success: false, error: errorMsg };
            }
        } catch (error) {
            const errorMsg = error.message || 'Upload failed';
            setUploadStatus(prev => ({
                ...prev,
                [fieldName]: { status: 'error', error: errorMsg }
            }));
            return { success: false, error: errorMsg };
        }
    };

    // Handle single upload
    const handleSingleUpload = async (file, fieldName, setFieldValue, currentFile = null) => {
        if (!file) return;

        const config = documentConfig[fieldName];
        
        // Validate file
        const validation = validateFile(file, config);
        if (!validation.valid) {
            setErrorMessage(validation.error);
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }

        let processedFile = file;

        try {
            // Compress image if it's an image file and larger than max size
            if (isImageFile(file) && file.size > (config.maxSize * 1024 * 1024)) {
                processedFile = await compressImage(file, fieldName);
                
                // Final size check after compression
                if (processedFile.size > (config.maxSize * 1024 * 1024)) {
                    setErrorMessage(
                        `After compression, ${config.label} is still too large (${(processedFile.size / 1024 / 1024).toFixed(2)}MB). Please try with a smaller image.`
                    );
                    setTimeout(() => setErrorMessage(''), 5000);
                    return;
                }
            }

            // Check for duplicates (use original file for hash to detect same source)
            const duplicateCheck = checkForDuplicateFile(file, fieldName);
            if (duplicateCheck.isDuplicate) {
                setErrorMessage(
                    `This file "${file.name}" is already uploaded for ${duplicateCheck.existingFieldLabel}. Please select a different file.`
                );
                setTimeout(() => setErrorMessage(''), 5000);
                return;
            }

            // Remove old file from tracking if replacing
            if (currentFile) {
                const oldFileHash = generateFileHash(currentFile);
                setUploadedFiles(prev => {
                    const newMap = new Map(prev);
                    newMap.delete(oldFileHash);
                    return newMap;
                });
            }

            // Set the processed file in form
            setFieldValue(fieldName, processedFile);
            
            // Upload to Firebase and API
            const uploadResult = await uploadFileToAPI(processedFile, fieldName);
            
            if (!uploadResult.success) {
                setErrorMessage(`Failed to upload ${config.label}: ${uploadResult.error}`);
                setTimeout(() => setErrorMessage(''), 5000);
                
                // Remove from tracking on failure
                const fileHash = generateFileHash(processedFile);
                setUploadedFiles(prev => {
                    const newMap = new Map(prev);
                    newMap.delete(fileHash);
                    return newMap;
                });
            }

        } catch (error) {
            setErrorMessage(error.message || `Failed to process ${config.label}`);
            setTimeout(() => setErrorMessage(''), 5000);
        }
    };

    // Handle file change
    const handleFileChange = async (file, fieldName, setFieldValue, currentFile = null) => {
        if (!file) return;

        const config = documentConfig[fieldName];
        
        // Validate file immediately (before queueing)
        const validation = validateFile(file, config);
        if (!validation.valid) {
            setErrorMessage(validation.error);
            setTimeout(() => setErrorMessage(''), 3000);
            return;
        }

        // Check for duplicates immediately
        const duplicateCheck = checkForDuplicateFile(file, fieldName);
        if (duplicateCheck.isDuplicate) {
            setErrorMessage(
                `This file "${file.name}" is already uploaded for ${duplicateCheck.existingFieldLabel}. Please select a different file.`
            );
            setTimeout(() => setErrorMessage(''), 5000);
            return;
        }

        // Remove old file from tracking if replacing
        if (currentFile) {
            const oldFileHash = generateFileHash(currentFile);
            setUploadedFiles(prev => {
                const newMap = new Map(prev);
                newMap.delete(oldFileHash);
                return newMap;
            });
        }

        // Set the file in form immediately for better UX
        setFieldValue(fieldName, file);

        // Add to upload queue instead of uploading immediately
        setUploadQueue(prev => [...prev, {
            file,
            fieldName,
            setFieldValue,
            currentFile
        }]);

        // Show queue status message
        if (uploadQueue.length > 0 || isUploading) {
            setErrorMessage(`File added to upload queue. ${uploadQueue.length + 1} files waiting...`);
            setTimeout(() => setErrorMessage(''), 3000);
        }
    };

    // Format file size
    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // Handle form submission
    const handleSubmit = async (values) => {
        if (!aggregatorReturned) {
            setErrorMessage('Connect your salary bank account before continuing.');
            return;
        }
        setLoader(true);
        setErrorMessage("");
        
        // Check if there are pending uploads in queue
        if (uploadQueue.length > 0 || isUploading) {
            setErrorMessage("Please wait for all files to finish uploading before proceeding.");
            setLoader(false);
            return;
        }
        
        // Double check if all files are uploaded successfully
        if (!allFilesUploaded) {
            setErrorMessage("Please ensure all documents are uploaded successfully before proceeding.");
            setLoader(false);
            return;
        }
        
        setDocumentData({ ...values });
        setLoader(false);
        setStep(step + 1);
    };

    const handleOpenAggregator = async () => {
        if (!token || isOpeningAggregator) return;

        setIsOpeningAggregator(true);
        setErrorMessage('');
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);

        try {
            let applicationId = user?.application_id || user?.applicationId;

            if (!applicationId) {
                const userResponse = await fetch(`${process.env.NEXT_PUBLIC_ATD_API}/api/user/me`, {
                    signal: controller.signal,
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`
                    }
                });
                if (!userResponse.ok) throw new Error('Could not load your application ID. Please try again.');
                const userResult = await userResponse.json();
                const currentUser = userResult?.user || userResult?.data || userResult;
                applicationId = currentUser?.application_id || currentUser?.applicationId;
            }

            if (!applicationId || !Number.isSafeInteger(Number(applicationId)) || Number(applicationId) <= 0) {
                throw new Error('Application ID is not available yet. Please try again later.');
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_ATD_API}/api/user/aggregator`, {
                method: 'POST',
                signal: controller.signal,
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: Number(applicationId),
                    return_url: new URL('/aggregator?success=1', window.location.origin).href
                })
            });
            const result = await response.json().catch(() => null);
            if (!response.ok || !result?.success || !result?.onboard_url) {
                throw new Error(typeof result?.message === 'string' && result.message.trim()
                    ? result.message
                    : 'Could not open the bank aggregator. Please try again.');
            }

            const onboardUrl = new URL(result.onboard_url);
            if (onboardUrl.protocol !== 'https:' || onboardUrl.hostname !== 'consent.saafe.tech') {
                throw new Error('Invalid bank aggregator URL.');
            }
            setAggregatorUrl(onboardUrl.href);
        } catch (error) {
            setErrorMessage(error?.name === 'AbortError'
                ? 'The bank connection request timed out. Please try again.'
                : error?.message || 'Could not open the bank aggregator. Please try again.');
        } finally {
            clearTimeout(timeout);
            setIsOpeningAggregator(false);
        }
    };

    // File upload component
    const FileUploadField = ({ fieldName, setFieldValue, values }) => {
        const config = documentConfig[fieldName];
        const file = values[fieldName];
        const status = uploadStatus[fieldName];
        const isInQueue = uploadQueue.some(item => item.fieldName === fieldName);
        const isCompressing = compressingFiles.has(fieldName);
        const isCurrentlyUploading = isUploading && uploadQueue[0]?.fieldName === fieldName;

        return (
            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                    {config.label}
                    <span className="text-red-500 ml-1">*</span>
                </label>
                
                {!file ? (
                    <div className="relative">
                        <input
                            type="file"
                            id={fieldName}
                            accept={config.accept}
                            onChange={(e) => {
                                const selectedFile = e.target.files[0];
                                if (selectedFile) {
                                    handleFileChange(selectedFile, fieldName, setFieldValue);
                                }
                                e.target.value = null;
                            }}
                            className="hidden"
                        />
                        <label
                            htmlFor={fieldName}
                            className={`flex flex-col items-center justify-center w-full h-32 bg-white/50 backdrop-blur-sm border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer group ${
                                isUploading || uploadQueue.length > 0
                                    ? 'border-gray-200 bg-gray-100 cursor-not-allowed'
                                    : 'border-gray-300 hover:border-teal-400 hover:bg-teal-50/30'
                            }`}
                        >
                            <Upload className={`w-8 h-8 mb-2 ${
                                isUploading || uploadQueue.length > 0
                                    ? 'text-gray-300'
                                    : 'text-gray-400 group-hover:text-teal-500'
                            }`} />
                            <span className={`text-sm font-medium ${
                                isUploading || uploadQueue.length > 0
                                    ? 'text-gray-400'
                                    : 'text-gray-600 group-hover:text-teal-600'
                            }`}>
                                {isUploading || uploadQueue.length > 0 ? 'Upload in progress...' : `Choose ${config.label}`}
                            </span>
                            <span className="text-xs text-gray-500 mt-1">
                                Max {config.maxSize}MB • {
                                    fieldName === 'photo' ? 'Images only' : 
                                    'Images & PDF'
                                }
                            </span>
                        </label>
                    </div>
                ) : (
                    <div className="flex items-center justify-between w-full px-4 py-3 bg-white/50 backdrop-blur-sm border-2 border-gray-200 rounded-xl">
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                            {isCompressing ? (
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <Zap className="w-5 h-5 text-orange-500 animate-pulse" />
                                </div>
                            ) : isInQueue ? (
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <Clock className="w-5 h-5 text-blue-500" />
                                </div>
                            ) : isCurrentlyUploading ? (
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <BeatLoader color="#14b8a6" size={4} />
                                </div>
                            ) : status?.status === 'success' ? (
                                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                            ) : status?.status === 'error' ? (
                                <X className="w-5 h-5 text-red-500 flex-shrink-0" />
                            ) : (
                                <FileText className="w-5 h-5 text-gray-400 flex-shrink-0" />
                            )}
                            
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-800 truncate">
                                    {file.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {formatFileSize(file.size)}
                                    {isCompressing && (
                                        <span className="text-orange-600 ml-2">Compressing...</span>
                                    )}
                                    {isInQueue && (
                                        <span className="text-blue-600 ml-2">In queue...</span>
                                    )}
                                    {isCurrentlyUploading && (
                                        <span className="text-blue-600 ml-2">Uploading...</span>
                                    )}
                                    {status?.status === 'success' && !isInQueue && (
                                        <span className="text-green-600 ml-2">✓ Uploaded</span>
                                    )}
                                    {status?.status === 'error' && !isInQueue && (
                                        <span className="text-red-600 ml-2">✗ Failed</span>
                                    )}
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                            <input
                                type="file"
                                id={`${fieldName}_replace`}
                                accept={config.accept}
                                onChange={(e) => {
                                    const selectedFile = e.target.files[0];
                                    if (selectedFile) {
                                        handleFileChange(selectedFile, fieldName, setFieldValue, file);
                                    }
                                }}
                                className="hidden"
                                disabled={isCompressing || isUploading || isInQueue}
                            />
                            <label
                                htmlFor={`${fieldName}_replace`}
                                className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                                    isCompressing || isUploading || isInQueue
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                        : 'bg-teal-100 text-teal-700 hover:bg-teal-200 cursor-pointer'
                                }`}
                            >
                                Replace
                            </label>
                        </div>
                    </div>
                )}
                
                <ErrorMessage name={fieldName} component="p" className="text-red-500 text-sm" />
                
                {status?.status === 'error' && (
                    <p className="text-red-500 text-xs flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {status.error}
                    </p>
                )}
            </div>
        );
    };

    // Document sections
    const documentSections = [
        {
            title: "Identity Documents",
            fields: ['photo', 'aadharFront', 'aadharBack', 'panCard']
        },
        {
            title: "Financial Documents",
            fields: ['salarySlip1', 'salarySlip2', 'salarySlip3']
        }
    ];

    return (
        <div className='min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-50 p-4 md:p-6'>
          

            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full mb-4">
                        <Upload className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        Document Upload
                    </h1>
                    <p className="text-gray-600">
                        Upload your documents to complete the verification process
                    </p>
                </div>

                <Formik
                    initialValues={documentData}
                    validationSchema={DocumentUploadSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ setFieldValue, values }) => (
                        <Form className="space-y-6">
                            {/* REMOVED: The expanding queue status banner */}

                            {errorMessage && (
                                <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 rounded-xl p-4">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                                        <p className='text-red-600 font-medium'>{errorMessage}</p>
                                    </div>
                                </div>
                            )}

                            {/* Upload Progress Indicator - Always visible but static */}
                            <div className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-xl shadow-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">Upload Progress</span>
                                    <span className="text-sm text-gray-600">
                                        {Object.values(uploadStatus).filter(status => status?.status === 'success').length} / {Object.keys(documentConfig).length} completed
                                        {(uploadQueue.length > 0) && ` (${uploadQueue.length} in queue)`}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                        className="bg-gradient-to-r from-teal-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                                        style={{ 
                                            width: `${(Object.values(uploadStatus).filter(status => status?.status === 'success').length / Object.keys(documentConfig).length) * 100}%` 
                                        }}
                                    ></div>
                                </div>
                            </div>
                            
                            {documentSections.map((section, index) => (
                                <div key={index} className="bg-white/80 backdrop-blur-sm border border-white/20 rounded-xl shadow-lg p-6">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-lg flex items-center justify-center">
                                            {index === 0 ? (
                                                <FileText className="w-4 h-4 text-white" />
                                            ) : (
                                                <Upload className="w-4 h-4 text-white" />
                                            )}
                                        </div>
                                        <h2 className="text-xl font-semibold text-gray-800">{section.title}</h2>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {section.fields.map((fieldName) => (
                                            <FileUploadField
                                                key={fieldName}
                                                fieldName={fieldName}
                                                setFieldValue={setFieldValue}
                                                values={values}
                                            />
                                        ))}
                                        {index === 1 && (
                                            <div className="space-y-3">
                                                <p className="block text-sm font-medium text-gray-700">
                                                    Bank Aggregator <span className="text-orange-700">(Required)</span>
                                                </p>
                                                <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900">
                                                    <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">i</span>
                                                    <p>Please proceed with your <strong>salary bank account only</strong>.</p>
                                                </div>
                                                <div className="flex items-center justify-center w-full h-32 bg-white/50 backdrop-blur-sm border-2 border-dashed border-gray-300 rounded-xl">
                                                    <button
                                                        ref={aggregatorButtonRef}
                                                        type="button"
                                                        onClick={handleOpenAggregator}
                                                        disabled={isOpeningAggregator || !token || aggregatorReturned}
                                                        className={`inline-flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold rounded-xl shadow-md transition-all duration-200 disabled:cursor-not-allowed ${aggregatorReturned
                                                            ? 'bg-green-600'
                                                            : 'cursor-pointer bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 hover:shadow-lg disabled:opacity-50'}`}
                                                    >
                                                        {isOpeningAggregator
                                                            ? <BeatLoader color="#fff" size={6} />
                                                            : aggregatorReturned
                                                                ? <><CheckCircle className="w-4 h-4" /> Bank Account Connected</>
                                                                : <>Connect Bank Account <ChevronRight className="w-4 h-4" /></>}
                                                    </button>
                                                </div>
                                                {aggregatorReturned && (
                                                    <p role="status" className="text-sm text-teal-700">
                                                        Bank connection completed. You can continue your application.
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {/* Updated Guidelines */}
                            <div className="bg-blue-50/80 backdrop-blur-sm border border-blue-200 rounded-xl p-6">
                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <span className="text-blue-600 text-sm font-bold">i</span>
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-blue-800 mb-2">
                                            Important Guidelines
                                        </h3>
                                        <ul className="text-sm text-blue-700 space-y-1">
                                            <li>• Documents should be clear and readable</li>
                                            <li>• Accept both images (JPG, PNG) and PDF files</li>
                                            <li>• Salary slips must be from the last 3 consecutive months</li>
                                            <li>• Connect your bank account using the aggregator button above</li>
                                            <li>• Each document must be unique - same file cannot be used for multiple fields</li>
                                            <li>• Files are uploaded one by one automatically - please wait for each to complete</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            {/* Navigation */}
                            <div className="flex flex-col sm:flex-row justify-between gap-4 pt-4">
                                <button 
                                    type="button"
                                    onClick={() => setStep(step - 1)}
                                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors order-2 sm:order-1 duration-200"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                    Previous
                                </button>
                                
                                <button 
                                    disabled={loader || !allFilesUploaded || !aggregatorReturned || isUploading || uploadQueue.length > 0}
                                    type='submit' 
                                    className="inline-flex cursor-pointer items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 order-1 sm:order-2 disabled:cursor-not-allowed"
                                >
                                    {loader ? (
                                        <BeatLoader color="#fff" size={6} />
                                    ) : (
                                        <>
                                            Next
                                            <ChevronRight className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>

                {aggregatorUrl && createPortal(
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-2 sm:p-4" role="presentation">
                        <div role="dialog" aria-modal="true" aria-labelledby="aggregator-title" className="flex h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:h-[90dvh]">
                            <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-4 py-3">
                                <h2 id="aggregator-title" className="text-lg font-semibold text-gray-800">Connect Bank Account</h2>
                                <button ref={aggregatorCloseRef} type="button" onClick={() => { setAggregatorUrl(null); aggregatorButtonRef.current?.focus(); }} className="cursor-pointer rounded-lg p-2 text-gray-600 hover:bg-gray-100" aria-label="Close bank connection">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <iframe
                                ref={aggregatorFrameRef}
                                src={aggregatorUrl}
                                title="Bank account connection"
                                referrerPolicy="no-referrer"
                                className="min-h-0 w-full flex-1 border-0"
                            />
                        </div>
                    </div>,
                    document.body
                )}
            </div>
        </div>
    );
}

export default DocumentUpload;
