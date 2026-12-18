// lib/utils/exportMIS.js

export const exportMIS = (data, filename, options = {}) => {
  if (!filename.toLowerCase().endsWith('.xls') && !filename.toLowerCase().endsWith('.xlsx')) {
    filename += '.xls';
  }

  const { title = '', subtitle = '' } = options;

  let htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${title || 'MIS Report'}</title>
  <style>
    body { font-family: Calibri, Arial, sans-serif; margin: 20px; background-color: white; }
    table { border-collapse: collapse; width: 100%; }
    th { background-color: #4472C4; color: #FFFFFF; font-weight: bold; text-align: center;
         padding: 6px 8px; border: 1px solid #4472C4; font-size: 10pt; }
    td { padding: 5px 8px; font-size: 10pt; color: #000; }
    .number-cell { text-align: right; }
    .text-cell { text-align: left; }
    .summary-table { width: auto; min-width: 400px; }
    .gap-row td { border: none; padding: 6px 0; background: white; }
  </style>
</head>
<body>`;

  // Main title row
  if (title) {
    htmlContent += `
<table>
  <tr>
    <td colspan="2" style="background-color:#4472C4;color:#FFFFFF;font-size:12pt;
        font-weight:bold;text-align:center;padding:7px 10px;border:1px solid #4472C4;">
      ${escapeHtml(title)}
    </td>
  </tr>`;
    if (subtitle) {
      htmlContent += `
  <tr>
    <td colspan="2" style="font-size:10pt;font-weight:bold;text-align:center;
        padding:5px 10px;border:1px solid #ccc;color:#333;">
      ${escapeHtml(subtitle)}
    </td>
  </tr>`;
    }
    htmlContent += `</table>`;
  }

  let i = 0;
  while (i < data.length) {
    const row = data[i];

    if (!row || row.length === 0) {
      i++;
      continue;
    }

    // Section title
    if (
      row.length === 1 &&
      typeof row[0] === 'string' &&
      (row[0].toUpperCase() === row[0] ||
        row[0].includes('SUMMARY') ||
        row[0].includes('REPORT'))
    ) {
      // Peek ahead: collect the key-value rows that follow this section title
      let j = i + 1;
      // skip any empty rows immediately after title
      while (j < data.length && (!data[j] || data[j].length === 0)) j++;

      const summaryRows = [];
      while (j < data.length && data[j] && data[j].length === 2) {
        if (data[j][0] !== '' && data[j][1] !== '') {
          summaryRows.push([data[j][0], data[j][1]]);
        }
        j++;
      }

      if (summaryRows.length > 0) {
        // Render section title + its rows as ONE table, with a gap row at the end
        htmlContent += `\n<table class="summary-table" border="0" cellspacing="0" cellpadding="0">`;

        // Section header row
        htmlContent += `
  <tr>
    <td colspan="2" style="background-color:#4472C4;color:#FFFFFF;font-size:10pt;font-weight:bold;
        padding:6px 12px;border:1px solid #4472C4;">
      ${escapeHtml(row[0])}
    </td>
  </tr>`;

        // Data rows with light borders
        summaryRows.forEach(sr => {
          const valueStr = String(sr[1] !== undefined && sr[1] !== null ? sr[1] : '');
          const isNum =
            !isNaN(parseFloat(valueStr)) &&
            isFinite(valueStr) &&
            valueStr.trim() !== '';
          htmlContent += `
  <tr>
    <td class="text-cell" style="width:250px;border:1px solid #d0d0d0;">${escapeHtml(String(sr[0]))}</td>
    <td class="${isNum ? 'number-cell' : 'text-cell'}" style="width:200px;border:1px solid #d0d0d0;">${escapeHtml(valueStr)}</td>
  </tr>`;
        });

        // Gap row at the bottom of the block
        htmlContent += `
  <tr class="gap-row"><td colspan="2" style="border:none;padding:8px 0;background:white;">&nbsp;</td></tr>`;

        htmlContent += `\n</table>`;

        // Advance i past title + the consumed rows
        i = j;
      } else {
        // Section title with no immediate key-value rows — render standalone
        htmlContent += `
<table style="margin-top:4px;">
  <tr>
    <td style="background-color:#4472C4;color:#FFFFFF;font-size:10pt;font-weight:bold;
        padding:6px 12px;border:1px solid #4472C4;">
      ${escapeHtml(row[0])}
    </td>
  </tr>
</table>`;
        i++;
      }
      continue;
    }

    // Detailed-report headers row
    if (row.length > 5 && (row[0] === 'Loan No' || row[0] === 'Metric')) {
      const headers = row;
      const rows = [];
      i++;

      while (
        i < data.length &&
        data[i] &&
        data[i].length > 1 &&
        !(
          data[i].length === 1 &&
          typeof data[i][0] === 'string' &&
          (data[i][0].toUpperCase() === data[i][0] ||
            data[i][0].includes('SUMMARY'))
        )
      ) {
        if (data[i].length > 0) rows.push(data[i]);
        i++;
      }

      htmlContent += `<table border="0" cellspacing="0" cellpadding="0"><thead><tr>`;
      headers.forEach(h => {
        htmlContent += `<th style="border:1px solid #4472C4;">${escapeHtml(h)}</th>`;
      });
      htmlContent += `</tr></thead><tbody>`;

      rows.forEach(dataRow => {
        htmlContent += `<tr>`;
        dataRow.forEach(cell => {
          const cellStr = String(cell !== undefined && cell !== null ? cell : '');
          const isNum =
            !isNaN(parseFloat(cellStr)) &&
            isFinite(cellStr) &&
            cellStr.trim() !== '' &&
            cellStr !== 'N/A';
          htmlContent += `<td class="${isNum ? 'number-cell' : 'text-cell'}" style="border:1px solid #d0d0d0;">${escapeHtml(cellStr)}</td>`;
        });
        htmlContent += `</tr>`;
      });

      htmlContent += `</tbody></table>`;
      continue;
    }

    // Fallback: orphan 2-column rows not preceded by a section title
    if (row.length === 2) {
      const summaryRows = [];
      let j = i;
      while (j < data.length && data[j] && data[j].length === 2) {
        if (data[j][0] !== '' && data[j][1] !== '') summaryRows.push([data[j][0], data[j][1]]);
        j++;
      }
      if (summaryRows.length > 0) {
        htmlContent += `\n<table class="summary-table" border="0" cellspacing="0" cellpadding="0">`;
        summaryRows.forEach(sr => {
          const valueStr = String(sr[1] !== undefined && sr[1] !== null ? sr[1] : '');
          const isNum = !isNaN(parseFloat(valueStr)) && isFinite(valueStr) && valueStr.trim() !== '';
          htmlContent += `
  <tr>
    <td class="text-cell" style="width:250px;border:1px solid #d0d0d0;">${escapeHtml(String(sr[0]))}</td>
    <td class="${isNum ? 'number-cell' : 'text-cell'}" style="width:200px;border:1px solid #d0d0d0;">${escapeHtml(valueStr)}</td>
  </tr>`;
        });
        htmlContent += `\n</table>`;
      }
      i = j;
      continue;
    }

    i++;
  }

  htmlContent += `</body></html>`;

  const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 100);
};

const escapeHtml = str => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};