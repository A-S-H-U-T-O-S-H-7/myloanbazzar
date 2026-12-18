export const exportToExcel = (data, filename, options = {}) => {
  if (!filename.toLowerCase().endsWith('.xls') && !filename.toLowerCase().endsWith('.xlsx')) {
    filename += '.xls';
  }

  const parseDate = (value) => {
    if (!value) return null;
    if (value instanceof Date) return isNaN(value.getTime()) ? null : value;

    const str = String(value).trim();
    if (!str) return null;

    // DD-MM-YYYY or DD/MM/YYYY
    const dmyMatch = str.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
    if (dmyMatch) {
      const date = new Date(Number(dmyMatch[3]), Number(dmyMatch[2]) - 1, Number(dmyMatch[1]));
      return isNaN(date.getTime()) ? null : date;
    }

    // YYYY-MM-DD or YYYY/MM/DD (with optional time portion)
    const ymdMatch = str.match(/^(\d{4})[\/\-](\d{2})[\/\-](\d{2})/);
    if (ymdMatch) {
      const date = new Date(Number(ymdMatch[1]), Number(ymdMatch[2]) - 1, Number(ymdMatch[3]));
      return isNaN(date.getTime()) ? null : date;
    }

    // Last resort — native parse
    const parsed = new Date(str);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const toExcelSerial = (date) => {
    const excelEpoch = new Date(1899, 11, 31);
    const msPerDay = 24 * 60 * 60 * 1000;
    // Use local midnight to avoid DST shifts
    const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    let serial = Math.round((local - excelEpoch) / msPerDay);
    // Compensate for Excel's 1900 leap-year bug
    if (serial >= 60) serial += 1;
    return serial;
  };

  const {
    headerBgColor = '#4472C4',
    headerTextColor = '#FFFFFF',
    boldHeaders = true,
    forceText = false,
  } = options;

  const dateCellStyle = ' style="mso-number-format:\'DD\\-MM\\-YYYY\'; text-align: left;"';
  const textCellStyle = ' style="mso-number-format:\\@; text-align: left;"';
  const numberCellStyle = ' style="mso-number-format:0; text-align: right;"';

  let tableHTML = '<html xmlns:o="urn:schemas-microsoft-com:office:office" ';
  tableHTML += 'xmlns:x="urn:schemas-microsoft-com:office:excel" ';
  tableHTML += 'xmlns="http://www.w3.org/TR/REC-html40">';
  tableHTML += '<head>';
  tableHTML += '<meta charset="UTF-8">';
  tableHTML += '<!--[if gte mso 9]>';
  tableHTML += '<xml>';
  tableHTML += '<x:ExcelWorkbook>';
  tableHTML += '<x:ExcelWorksheets>';
  tableHTML += '<x:ExcelWorksheet>';
  tableHTML += '<x:Name>Sheet1</x:Name>';
  tableHTML += '<x:WorksheetOptions>';
  tableHTML += '<x:DisplayGridlines/>';
  tableHTML += '</x:WorksheetOptions>';
  tableHTML += '</x:ExcelWorksheet>';
  tableHTML += '</x:ExcelWorksheets>';
  tableHTML += '</x:ExcelWorkbook>';
  tableHTML += '</xml>';
  tableHTML += '<![endif]-->';
  tableHTML += '</head>';
  tableHTML += '<body>';
  tableHTML += '<table border="1">';

  // ── Header row ───────────────────────────────────────────────────────────────
  const headers = data[0] || [];
  tableHTML += '<thead><tr>';
  headers.forEach((cell) => {
    const cellContent =
      cell !== null && cell !== undefined
        ? String(cell).trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        : '';
    const weight = boldHeaders ? 'bold' : 'normal';
    tableHTML += `<th bgcolor="${headerBgColor}" style="color:${headerTextColor};font-weight:${weight};text-align:center;">${cellContent}</th>`;
  });
  tableHTML += '</tr></thead>';

  // ── Detect date columns by header keyword ────────────────────────────────────
  // IMPORTANT: Use word-boundary regex instead of .includes() to prevent false
  // positives — e.g. "due" must NOT match "Overdue Amount" or "Days Overdue",
  // and "collection" must NOT match "Total Collection" (a currency column).
  const DATE_KEYWORDS = [
    'date', 'disbursed', 'closed', 'dob', 'birth',
    'renewal', 'maturity', 'expiry',
  ];

  const isDateColumn = headers.map((h) => {
    const label = String(h || '').toLowerCase();
    return DATE_KEYWORDS.some((kw) =>
      new RegExp(`(?<![a-z])${kw}(?![a-z])`).test(label)
    );
  });

  // ── Data rows ────────────────────────────────────────────────────────────────
  tableHTML += '<tbody>';
  data.slice(1).forEach((row) => {
    tableHTML += '<tr>';
    row.forEach((cell, colIdx) => {
      const rawStr = cell !== null && cell !== undefined ? String(cell).trim() : '';

      // ── Date column handling ─────────────────────────────────────────────────
      if (isDateColumn[colIdx] && !forceText) {
        if (!rawStr) {
          tableHTML += `<td${textCellStyle}></td>`;
          return;
        }

        const dateObj = parseDate(rawStr);
        if (dateObj) {
          const serial = toExcelSerial(dateObj);
          tableHTML += `<td${dateCellStyle}>${serial}</td>`;
        } else {
          // Not parseable — fall back to plain text so nothing is lost
          const safe = rawStr.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          tableHTML += `<td${textCellStyle}>${safe}</td>`;
        }
        return;
      }

      // ── Non-date columns ─────────────────────────────────────────────────────
      const cellContent = rawStr
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      let style = '';
      if (forceText) {
        style = textCellStyle;
      } else {
        const hasLeadingZero = typeof cell === 'string' && /^0\d+/.test(cell.trim());
        const hasLeadingApostrophe = typeof cell === 'string' && cell.trim().startsWith("'");

        if (hasLeadingZero || hasLeadingApostrophe) {
          style = textCellStyle;
        } else {
          const isNumber =
            cell !== null && cell !== undefined && cell !== '' && !isNaN(Number(cell));
          style = isNumber ? numberCellStyle : '';
        }
      }

      tableHTML += `<td${style}>${cellContent}</td>`;
    });
    tableHTML += '</tr>';
  });
  tableHTML += '</tbody>';

  tableHTML += '</table></body></html>';

  const blob = new Blob([tableHTML], { type: 'application/vnd.ms-excel' });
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