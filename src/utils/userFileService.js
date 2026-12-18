import { UI_TO_DB_MAPPING, FIREBASE_FOLDERS } from '@/lib/documentMappings';

const BUCKET_NAME = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

if (!BUCKET_NAME) {
  throw new Error('NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET is not configured');
}

const getFolderForDocumentType = (documentType) => {
  const dbType = UI_TO_DB_MAPPING[documentType] || documentType;
  return FIREBASE_FOLDERS[dbType] || 'reports';
};

export const getUserFileUrl = (fileName, documentType = 'cibilScoreReport') => {
  if (!fileName) throw new Error('No file available');
  
  const folder = getFolderForDocumentType(documentType);
  const filePath = `${folder}/${fileName}`;
  const encodedFilePath = encodeURIComponent(filePath);
  
  return `https://firebasestorage.googleapis.com/v0/b/${BUCKET_NAME}/o/${encodedFilePath}?alt=media`;
};

/**
 * Specifically for CIBIL reports
 */
export const getCibilReportUrl = (fileName) => {
  return getUserFileUrl(fileName, 'cibilScoreReport');
};

export default {
  getUserFileUrl,
  getCibilReportUrl
};