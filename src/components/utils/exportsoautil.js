export const exportSoaToExcel = (data, filename, customerInfo = {}, summaryInfo = null) => {
  if (!filename.toLowerCase().endsWith('.xls') && !filename.toLowerCase().endsWith('.xlsx')) {
    filename += '.xls';
  }

  const totalColumns = 15;
  const formatAmount = (value) => {
    const amount = parseFloat(value || 0);
    return amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const formatDateCellWithAdj = (value) => {
    const text = value !== null && value !== undefined ? String(value) : '';
    const match = text.match(/^(.*?)(\s*\(adj\))$/i);

    if (!match) {
      return escapeHtml(text);
    }

    const base = escapeHtml(match[1].trim());
    const suffix = escapeHtml(match[2].trim());
    return `${base} <span style="background-color:#FDE68A;color:#92400E;border:1px solid #F59E0B;border-radius:3px;padding:1px 4px;font-weight:700;">${suffix}</span>`;
  };
  
  let tableHTML = '<html xmlns:o="urn:schemas-microsoft-com:office:office" ';
  tableHTML += 'xmlns:x="urn:schemas-microsoft-com:office:excel" ';
  tableHTML += 'xmlns="http://www.w3.org/TR/REC-html40">';
  tableHTML += '<head>';
  tableHTML += '<meta charset="UTF-8">';
  tableHTML += '<meta name="ProgId" content="Excel.Sheet">';
  tableHTML += '<!--[if gte mso 9]>';
  tableHTML += '<xml>';
  tableHTML += '<x:ExcelWorkbook>';
  tableHTML += '<x:ExcelWorksheets>';
  tableHTML += '<x:ExcelWorksheet>';
  tableHTML += '<x:Name>Statement of Account</x:Name>';
  tableHTML += '<x:WorksheetOptions>';
  tableHTML += '<x:DisplayGridlines/>';
  tableHTML += '<x:Print>';
  tableHTML += '<x:ValidPrinterInfo/>';
  tableHTML += '</x:Print>';
  tableHTML += '</x:WorksheetOptions>';
  tableHTML += '</x:ExcelWorksheet>';
  tableHTML += '</x:ExcelWorksheets>';
  tableHTML += '</x:ExcelWorkbook>';
  tableHTML += '</xml>';
  tableHTML += '<![endif]-->';
  tableHTML += '<style>';
  tableHTML += 'td { font-family: Calibri, Arial, sans-serif; }';
  tableHTML += 'th { font-weight: bold; text-align: center; }';
  tableHTML += '.title { font-size: 16pt; font-weight: bold; text-align: center; }';
  tableHTML += '.customer-info { font-size: 10pt; }';
  tableHTML += '.header-section { background-color: #D9E1F2; font-weight: bold; }';
  tableHTML += '.table-header { background-color: #4472C4; color: white; font-weight: bold; text-align: center; }';
  tableHTML += '.charges-header { background-color: #F4B084; font-weight: bold; }';
  tableHTML += '.collection-received-header { background-color: #FFD966; font-weight: bold; }';
  tableHTML += '.adjusted-header { background-color: #C6E0B4; font-weight: bold; }';
  tableHTML += '.o/s-header { background-color: #B4C7E7; font-weight: bold; }';
  tableHTML += '.total-header { background-color: #BFBFBF; font-weight: bold; }';
  tableHTML += '.summary-title { background-color: #E2F0D9; font-weight: bold; text-align: center; font-size: 12pt; }';
  tableHTML += '.summary-section-head { font-size: 11pt; font-weight: bold; text-align: center; padding: 8px; }';
  tableHTML += '.summary-subhead { font-weight: bold; text-align: center; padding: 6px 4px; }';
  tableHTML += '.summary-data-cell { text-align: center; padding: 8px 6px; font-weight: bold; background-color: #FFFFFF; }';
  tableHTML += '</style>';
  tableHTML += '</head>';
  tableHTML += '<body>';
  tableHTML += '<table border="1" cellspacing="0" cellpadding="4" style="border-collapse: collapse;">';
  tableHTML += '<colgroup>';
  tableHTML += '<col style="width: 75pt; mso-width-source: userset;">';
  tableHTML += '<col>';
  tableHTML += '<col style="width: 110pt; mso-width-source: userset;">';
  tableHTML += '<col style="width: 72pt; mso-width-source: userset;">';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '<col>';
  tableHTML += '</colgroup>';
  
  tableHTML += '<tr>';
  tableHTML += `<td colspan="${totalColumns}" class="title" style="padding: 10px;">STATEMENT OF ACCOUNT</td>`;
  tableHTML += '</tr>';
  
  tableHTML += `<tr><td colspan="${totalColumns}" style="padding: 10px;"></td></tr>`;
  tableHTML += '<tr>';
  tableHTML += `<td colspan="4" class="customer-info"><strong>Customer Name:</strong> ${customerInfo.fullname || ''}</td>`;
  tableHTML += `<td colspan="5" class="customer-info"><strong>Loan No:</strong> ${customerInfo.loan_no || ''}</td>`;
  tableHTML += `<td colspan="5" class="customer-info"><strong>CRN No:</strong> ${customerInfo.crnno || ''}</td>`;
  tableHTML += '<td class="customer-info"></td>';
  tableHTML += '</tr>';
  
  tableHTML += '<tr>';
  tableHTML += `<td colspan="4" class="customer-info"><strong>Sanction Amount:</strong> ${customerInfo.sanction_amount || ''}</td>`;
  tableHTML += `<td colspan="5" class="customer-info"><strong>Disburse Amount:</strong> ${customerInfo.disburse_amount || ''}</td>`;
  tableHTML += `<td colspan="5" class="customer-info"><strong>Ledger Balance:</strong> ${customerInfo.ledger_balance || ''}</td>`;
  tableHTML += '<td class="customer-info"></td>';
  tableHTML += '</tr>';
  
  if (summaryInfo) {
    tableHTML += `<tr><td colspan="${totalColumns}" style="padding: 5px;"></td></tr>`;
    tableHTML += '<tr>';
    tableHTML += `<td colspan="${totalColumns}" class="summary-title" style="padding: 8px;">SUMMARY</td>`;
    tableHTML += '</tr>';

    tableHTML += '<tr>';
    tableHTML += '<td colspan="4" class="summary-section-head" style="background-color: #F6B26B; color: #1F2937;">CHARGES LEVIED</td>';
    tableHTML += '<td colspan="5" class="summary-section-head" style="background-color: #FFD966; color: #1F2937;">COLLECTION ADJUSTED WITH</td>';
    tableHTML += '<td colspan="6" class="summary-section-head" style="background-color: #93C47D; color: #1F2937;">O/S BALANCE AFTER COLLECTION ADJUSTMENT</td>';
    tableHTML += '</tr>';
    tableHTML += '<tr>';
    tableHTML += `<td class="summary-subhead" style="background-color: #F4CCCC;">Principal Amount</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #F4CCCC;">Normal Int Charged</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #F4CCCC;">Penal Int Charged</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #F4CCCC;">Penalty Charged</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #FFF2CC;">Collection Received</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #FFF2CC;">Principle</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #FFF2CC;">Normal Int</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #FFF2CC;">Penal Int</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #FFF2CC;">Penalty</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #CFE2F3;">Principle</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #CFE2F3;">Normal Int</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #CFE2F3;">Penal Int</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #CFE2F3;">Penalty</td>`;
    tableHTML += `<td class="summary-subhead" style="background-color: #CFE2F3;">Total O/S</td>`;
    tableHTML += '</tr>';

    tableHTML += '<tr>';
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.charges?.principal_amount)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.charges?.normal_interest_charged)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.charges?.penal_interest_charged)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.charges?.penality_charged)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.adjustments?.collection_received)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.adjustments?.principle_adjusted)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.adjustments?.normal_interest_adjusted)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.adjustments?.penal_interest_adjusted)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.adjustments?.penalty_adjusted)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.balance?.principle_after_adjusted)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.balance?.normal_interest_after_adjusted)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.balance?.penal_interest_after_adjusted)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.balance?.penalty_after_adjusted)}</td>`;
    tableHTML += `<td class="summary-data-cell">${formatAmount(summaryInfo.balance?.total_outstanding_amount)}</td>`;
    tableHTML += '</tr>';
  }

  tableHTML += `<tr><td colspan="${totalColumns}" style="padding: 5px;"></td></tr>`;
  
  tableHTML += '<tr>';
  
  tableHTML += '<th class="table-header" style="width: 75pt; mso-width-source: userset;">SN</th>';
  tableHTML += '<th class="table-header" style="width: 140px;">Date</th>';
  tableHTML += '<th colspan="3" class="charges-header">CHARGES LEVIED</th>';
  tableHTML += '<th class="collection-received-header">COLLECTION RECEIVED</th>';
  tableHTML += '<th colspan="4" class="adjusted-header">COLLECTION ADJUSTED WITH</th>';
  tableHTML += '<th colspan="4" class="o/s-header">O/s BALANCE AFTER COLLECTION ADJUSTMENT</th>';
  tableHTML += '<th class="total-header" style="width: 100px;">Total O/s</th>';
  
  tableHTML += '</tr>';
  
  tableHTML += '<tr>';
  tableHTML += '<td class="header-section"></td>';
  tableHTML += '<td class="header-section"></td>';
  
  tableHTML += '<td class="header-section">Normal Int Charged</td>';
  tableHTML += '<td class="header-section">Penal int Charged</td>';
  tableHTML += '<td class="header-section">Penalty Charged</td>';
  tableHTML += '<td class="header-section">Collection Received</td>';
  
  tableHTML += '<td class="header-section">Principle</td>';
  tableHTML += '<td class="header-section">Normal Int</td>';
  tableHTML += '<td class="header-section">Penal Int</td>';
  tableHTML += '<td class="header-section">Penalty</td>';
  
  tableHTML += '<td class="header-section">Principle</td>';
  tableHTML += '<td class="header-section">Normal Int</td>';
  tableHTML += '<td class="header-section">Penal Int</td>';
  tableHTML += '<td class="header-section">Penalty</td>';
  
  tableHTML += '<td class="header-section"></td>';
  
  tableHTML += '</tr>';
  
  data.forEach((row, index) => {
    tableHTML += '<tr>';
    
    row.forEach((cell, cellIndex) => {
      let cellContent = cell !== null && cell !== undefined ? String(cell) : '';
      
      if (cellIndex > 1) {
        if (cellContent && !isNaN(cellContent) && cellContent.trim() !== '') {
          cellContent = parseFloat(cellContent).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          });
        }
      }
      
      if (cellIndex === 1) {
        cellContent = formatDateCellWithAdj(cellContent);
      } else {
        cellContent = escapeHtml(cellContent);
      }
      
      let cellClass = '';
      if (cellIndex === 0 || cellIndex === 1) {
        cellClass = 'style="text-align: center;"';
      } else if (cellIndex >= 2 && cellIndex <= 4) {
        cellClass = 'style="text-align: right; background-color: #FCE4D6; mso-number-format:\\#\\,\\#\\#0\\.00;"';
      } else if (cellIndex === 5) {
        cellClass = 'style="text-align: right; background-color: #FFF2CC; mso-number-format:\\#\\,\\#\\#0\\.00;"';
      } else if (cellIndex >= 6 && cellIndex <= 9) {
        cellClass = 'style="text-align: right; background-color: #C6E0B4; mso-number-format:\\#\\,\\#\\#0\\.00;"';
      } else if (cellIndex >= 10 && cellIndex <= 13) {
        cellClass = 'style="text-align: right; background-color: #B4C7E7; mso-number-format:\\#\\,\\#\\#0\\.00;"';
      } else if (cellIndex === 14) {
        cellClass = 'style="text-align: right; font-weight: bold; background-color: #F2F2F2; mso-number-format:\\#\\,\\#\\#0\\.00;"';
      }
      
      tableHTML += `<td ${cellClass}>${cellContent}</td>`;
    });
    
    tableHTML += '</tr>';
  });
  
  tableHTML += `<tr><td colspan="${totalColumns}" style="padding: 10px;"></td></tr>`;
  tableHTML += '<tr>';
  tableHTML += `<td colspan="9" style="font-size: 9pt; font-style: italic;">Exported on: ${new Date().toLocaleDateString('en-IN')} ${new Date().toLocaleTimeString('en-IN')}</td>`;
  tableHTML += '<td colspan="5" style="text-align: right; font-size: 9pt; font-style: italic;">Generated by Loan Management System</td>';
  tableHTML += '<td></td>';
  tableHTML += '</tr>';
  
  tableHTML += '</table>';
  tableHTML += '</body>';
  tableHTML += '</html>';
  
  const blob = new Blob([tableHTML], { 
    type: 'application/vnd.ms-excel;charset=utf-8' 
  });
  
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  setTimeout(() => URL.revokeObjectURL(url), 100);
};
