const ExcelJS = require('exceljs');
const { sanitizeSpreadsheetCell } = require('../utils/normalizers');

const EXPORT_COLUMNS = [
  { header: 'Registration ID', key: 'registrationId', width: 18 },
  { header: 'Full Name', key: 'fullName', width: 24 },
  { header: 'Mobile Number', key: 'mobileNumber', width: 18 },
  { header: 'WhatsApp Number', key: 'whatsappNumber', width: 18 },
  { header: 'Email Address', key: 'email', width: 28 },
  { header: 'City', key: 'city', width: 16 },
  { header: 'State', key: 'state', width: 22 },
  { header: 'Business Name', key: 'businessName', width: 28 },
  { header: 'Designation', key: 'designation', width: 20 },
  { header: 'Business Category', key: 'businessCategory', width: 28 },
  { header: 'Company Website', key: 'companyWebsite', width: 28 },
  { header: 'Business Address', key: 'businessAddress', width: 38 },
  { header: 'Registration Date (IST)', key: 'registrationDateIst', width: 24 },
  { header: 'Registration Status', key: 'registrationStatus', width: 18 },
  { header: 'Attendance Status', key: 'attendanceStatus', width: 18 },
  { header: 'Future Communication Consent', key: 'futureCommunicationConsentLabel', width: 26 },
];

function formatDateIst(dateValue) {
  if (!dateValue) return '';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(dateValue));
}

function mapRegistrationRow(reg) {
  return {
    registrationId: sanitizeSpreadsheetCell(reg.registrationId),
    fullName: sanitizeSpreadsheetCell(reg.fullName),
    mobileNumber: sanitizeSpreadsheetCell(reg.mobileNumber),
    whatsappNumber: sanitizeSpreadsheetCell(reg.whatsappNumber),
    email: sanitizeSpreadsheetCell(reg.email),
    city: sanitizeSpreadsheetCell(reg.city),
    state: sanitizeSpreadsheetCell(reg.state),
    businessName: sanitizeSpreadsheetCell(reg.businessName),
    designation: sanitizeSpreadsheetCell(reg.designation),
    businessCategory: sanitizeSpreadsheetCell(reg.businessCategory),
    companyWebsite: sanitizeSpreadsheetCell(reg.companyWebsite || ''),
    businessAddress: sanitizeSpreadsheetCell(reg.businessAddress),
    registrationDateIst: sanitizeSpreadsheetCell(formatDateIst(reg.createdAt)),
    registrationStatus: sanitizeSpreadsheetCell(reg.registrationStatus),
    attendanceStatus: sanitizeSpreadsheetCell(reg.attendanceStatus),
    futureCommunicationConsentLabel: reg.futureCommunicationConsent ? 'Opted In' : 'Not Opted In',
  };
}

async function generateExcelBuffer(registrations) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'DYPCOEI Incubation Centre';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Registrations', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  worksheet.columns = EXPORT_COLUMNS;

  const headerRow = worksheet.getRow(1);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF062657' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FFD4A52F' } },
    };
  });

  for (const reg of registrations) {
    const mapped = mapRegistrationRow(reg);
    const row = worksheet.addRow(mapped);
    row.alignment = { vertical: 'middle', wrapText: true };
  }

  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, registrations.length + 1), column: EXPORT_COLUMNS.length },
  };

  return workbook.xlsx.writeBuffer();
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function generateCsvBuffer(registrations) {
  const headerLine = EXPORT_COLUMNS.map((c) => escapeCsvCell(c.header)).join(',');
  const dataLines = registrations.map((reg) => {
    const mapped = mapRegistrationRow(reg);
    return EXPORT_COLUMNS.map((col) => escapeCsvCell(mapped[col.key])).join(',');
  });

  const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
  return Buffer.from(csvContent, 'utf8');
}

module.exports = {
  generateExcelBuffer,
  generateCsvBuffer,
  mapRegistrationRow,
};
