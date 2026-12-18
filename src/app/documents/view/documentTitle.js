export const getDocumentDisplayName = (type) => {
  const displayNames = {
    photo: 'Photo',
    selfie: 'Photo',
    pan_proof: 'PAN',
    address_proof: 'Address',
    id_proof: 'ID',
    aadhar_proof: 'Aadhar',
    video: 'Video KYC',
    video_kyc: 'Video KYC',
    first_month_salary_slip: 'Salary Slip 1',
    second_month_salary_slip: 'Salary Slip 2',
    third_month_salary_slip: 'Salary Slip 3',
    salary_slip: 'Salary Slip 1',
    second_salary_slip: 'Salary Slip 2',
    third_salary_slip: 'Salary Slip 3',
    bank_statement: 'Bank Statement',
    second_bank_statement: 'Bank Statement 2',
    banking_verification_report: 'Bank Verification',
    bank_fraud_analysis_report: 'Fraud Analysis',
    cam_sheet: 'CAM Sheet',
    social_score_report: 'Social Score',
    cibil_score_report: 'CIBIL Score',
    bank_verif_report: 'Bank Verification',
    bank_fraud_report: 'Fraud Analysis',
    nach_form: 'NACH',
    pdc: 'PDC',
    agreement: 'Agreement',
    sanction_letter: 'Sanction Letter',
  };

  return (
    displayNames[type] ||
    type?.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) ||
    'Document'
  );
};

