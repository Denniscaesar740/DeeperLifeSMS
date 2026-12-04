// DL Schools Management System — Enterprise Data Export Engine
// Handles export of tabular data to formatted CSV, Excel-compatible CSV, and structured data files.

/**
 * Low-level CSV builder that formats headers and data rows.
 * Adds UTF-8 BOM (\uFEFF) to ensure Microsoft Excel and Google Sheets render UTF-8 characters correctly.
 */
export function exportToCSV(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]): void {
    const sanitizeCell = (cell: string | number | boolean | null | undefined): string => {
        if (cell === null || cell === undefined) return '""';
        const str = String(cell);
        // Escape internal quotes by doubling them, wrap string in double quotes if it contains commas, quotes or newlines
        if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return `"${str}"`;
    };

    const headerLine = headers.map(sanitizeCell).join(',');
    const dataLines = rows.map(row => row.map(sanitizeCell).join(','));
    const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    // Ensure .csv extension
    const cleanFilename = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    link.setAttribute('download', cleanFilename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Exports an array of objects to CSV using a column mapping dictionary.
 */
export function exportObjectsToCSV<T extends Record<string, any>>(
    filename: string,
    data: T[],
    columnMap: { [key in keyof T]?: string } | { [key: string]: string }
): void {
    if (!data || data.length === 0) {
        alert('No data available to export.');
        return;
    }

    const keys = Object.keys(columnMap);
    const headers = keys.map(k => columnMap[k] || k);
    const rows = data.map(item => keys.map(k => item[k]));

    exportToCSV(filename, headers, rows);
}

/**
 * Domain Exporter: Student Census Register
 */
export function exportStudentsCSV(students: any[], filename = 'DL_Schools_Student_Census'): void {
    const timestamp = new Date().toISOString().slice(0, 10);
    const headers = ['Admission No', 'Full Name', 'Class Level', 'Stream', 'Gender', 'Guardian Name', 'Guardian Phone', 'Campus Branch', 'Enrollment Date', 'Status'];
    const rows = students.map(s => [
        s.admissionNo || '',
        s.fullName || '',
        s.level || '',
        s.classStream || s.section || '',
        s.gender || '',
        s.guardianName || s.parentName || '',
        s.guardianPhone || s.parentPhone || '',
        s.branchName || 'Main Campus',
        s.enrollmentDate || s.createdAt || '',
        s.status || 'ACTIVE'
    ]);
    exportToCSV(`${filename}_${timestamp}`, headers, rows);
}

/**
 * Domain Exporter: Academic Broadsheet Overview
 */
export function exportBroadsheetCSV(className: string, broadsheetRows: any[], filename?: string): void {
    const timestamp = new Date().toISOString().slice(0, 10);
    const name = filename || `Broadsheet_${className.replace(/\s+/g, '_')}_${timestamp}`;
    const headers = ['Rank', 'Student Name', 'Admission No', 'Mathematics', 'Integrated Science', 'English Language', 'Social Studies', 'ICT / Computing', 'Total Score', 'Max Score', 'Average (%)', 'Promotion Status'];
    const rows = broadsheetRows.map((b, idx) => [
        `#${idx + 1}`,
        b.student?.fullName || b.studentName || '',
        b.student?.admissionNo || b.admissionNo || '',
        b.math?.text || b.math || '-',
        b.science?.text || b.science || '-',
        b.english?.text || b.english || '-',
        b.social?.text || b.social || '-',
        b.ict?.text || b.ict || '-',
        b.totalRaw ?? b.totalScore ?? 0,
        b.maxPossible ?? 500,
        `${b.avg ?? b.numericAvg ?? 0}%`,
        b.isPromoted ? 'PROMOTED' : 'REPEAT / REMEDIAL'
    ]);
    exportToCSV(name, headers, rows);
}

/**
 * Domain Exporter: Staff Payroll & Tax Advice
 */
export function exportPayrollCSV(records: any[], monthYear = 'Current_Period'): void {
    const timestamp = new Date().toISOString().slice(0, 10);
    const headers = ['Payroll No', 'Staff Name', 'Department', 'Bank Name', 'Account Number', 'Basic Salary (GHS)', 'Allowances (GHS)', 'Gross Salary (GHS)', 'SSNIT 5.5% (GHS)', 'GRA PAYE Tax (GHS)', 'Total Deductions (GHS)', 'Net Salary (GHS)', 'Payment Status'];
    const rows = records.map(p => [
        p.payrollNo || '',
        p.staffName || p.fullName || '',
        p.department || 'Academic Staff',
        p.bankName || '',
        p.accountNumber || '',
        p.basicSalaryGHS || 0,
        typeof p.allowancesGHS === 'number' ? p.allowancesGHS : 250,
        p.grossSalaryGHS || 0,
        p.ssnitEmployeeGHS || 0,
        p.graTaxPayeGHS || 0,
        p.totalDeductionsGHS || 0,
        p.netSalaryGHS || 0,
        p.status || 'PAID'
    ]);
    exportToCSV(`Staff_Payroll_Register_${monthYear.replace(/\s+/g, '_')}_${timestamp}`, headers, rows);
}

/**
 * Domain Exporter: Fee Invoices & Payments Ledger
 */
export function exportInvoicesCSV(invoices: any[], filename = 'Financial_Invoices_Ledger'): void {
    const timestamp = new Date().toISOString().slice(0, 10);
    const headers = ['Invoice No', 'Student Name', 'Class Level', 'Billed Amount (GHS)', 'Paid Amount (GHS)', 'Balance Due (GHS)', 'Payment Status', 'Issue Date'];
    const rows = invoices.map(inv => [
        inv.invoiceNo || '',
        inv.studentName || '',
        inv.level || '',
        inv.billedAmountGHS || 0,
        inv.paidAmountGHS || 0,
        inv.balanceGHS || 0,
        inv.status || '',
        inv.issueDate || inv.date || ''
    ]);
    exportToCSV(`${filename}_${timestamp}`, headers, rows);
}

/**
 * Domain Exporter: System Audit Logs
 */
export function exportAuditLogsCSV(auditLogs: any[], filename = 'Institutional_Audit_Log'): void {
    const timestamp = new Date().toISOString().slice(0, 10);
    const headers = ['Log ID', 'Timestamp', 'User Name', 'User Role', 'Action / Event', 'Module Category', 'IP Address', 'Details'];
    const rows = auditLogs.map(log => [
        log.id || '',
        log.timestamp || log.date || '',
        log.user || log.userName || '',
        log.role || '',
        log.action || '',
        log.category || log.module || '',
        log.ipAddress || '192.168.1.1',
        log.details || log.description || ''
    ]);
    exportToCSV(`${filename}_${timestamp}`, headers, rows);
}

/**
 * Domain Exporter: Class / Teacher Timetable
 */
export function exportTimetableCSV(title: string, schedule: any[]): void {
    const timestamp = new Date().toISOString().slice(0, 10);
    const headers = ['Day', 'Period / Time', 'Subject', 'Class Stream', 'Assigned Teacher', 'Room / Venue'];
    const rows = schedule.map(slot => [
        slot.day || '',
        slot.time || slot.period || '',
        slot.subject || '',
        slot.classStream || slot.level || '',
        slot.teacher || slot.teacherName || '',
        slot.room || 'Classroom'
    ]);
    exportToCSV(`Timetable_${title.replace(/\s+/g, '_')}_${timestamp}`, headers, rows);
}

/**
 * Domain Exporter: Procurement Orders & Vouchers
 */
export function exportProcurementCSV(orders: any[], filename = 'Procurement_Orders_Ledger'): void {
    const timestamp = new Date().toISOString().slice(0, 10);
    const headers = ['PO Number', 'Supplier / Vendor', 'Item Description', 'Quantity', 'Unit Cost (GHS)', 'Total Amount (GHS)', 'Approval Status', 'Delivery Date'];
    const rows = orders.map(o => [
        o.poNumber || o.id || '',
        o.supplier || o.vendor || '',
        o.description || o.item || '',
        o.quantity || 1,
        o.unitCostGHS || 0,
        o.totalAmountGHS || (o.quantity * o.unitCostGHS) || 0,
        o.status || 'APPROVED',
        o.date || ''
    ]);
    exportToCSV(`${filename}_${timestamp}`, headers, rows);
}

/**
 * Domain Exporter: Individual Student Academic Transcript
 */
export function exportAcademicTranscriptCSV(student: any, assessments: any[], filename?: string): void {
    const timestamp = new Date().toISOString().slice(0, 10);
    const name = filename || `Academic_Transcript_${student?.fullName?.replace(/\s+/g, '_') || 'Student'}_${timestamp}`;
    const headers = ['Subject Code & Name', 'Class Work (10%)', 'Homework (10%)', 'Project (10%)', 'Mid-Term (10%)', 'Exam (60%)', 'Total Score (100)', 'Grade', 'Teacher Remarks'];
    const rows = assessments.map(a => [
        a.subject || '',
        a.classWorkScore || 0,
        a.homeworkScore || 0,
        a.projectScore || 0,
        a.midTermScore || 0,
        a.examScore || 0,
        a.totalScore || 0,
        a.grade || 'N/A',
        a.remarks || ''
    ]);
    exportToCSV(name, headers, rows);
}

/**
 * Generic CSV / Tabular file parser for CSV and TSV/Excel exported files.
 * Parses raw string content into structured JSON rows.
 */
export function parseCSVContent(csvText: string): { headers: string[]; data: Record<string, string>[] } {
    // Strip BOM character if present
    const cleanText = csvText.replace(/^\uFEFF/, '');
    const lines = cleanText.split(/\r\n|\n|\r/).filter(line => line.trim() !== '');

    if (lines.length === 0) {
        return { headers: [], data: [] };
    }

    const parseLine = (line: string): string[] => {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;
        
        // Detect delimiter: tab or comma
        const isTabDelimited = line.includes('\t') && !line.includes(',');
        const delimiter = isTabDelimited ? '\t' : ',';

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            const nextChar = line[i + 1];

            if (char === '"') {
                if (inQuotes && nextChar === '"') {
                    current += '"';
                    i++; // skip escaped quote
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === delimiter && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current.trim());
        return result;
    };

    const headers = parseLine(lines[0]);
    const data: Record<string, string>[] = [];

    for (let i = 1; i < lines.length; i++) {
        const values = parseLine(lines[i]);
        if (values.length === 0 || (values.length === 1 && !values[0])) continue;

        const row: Record<string, string> = {};
        headers.forEach((header, idx) => {
            row[header] = values[idx] || '';
        });
        data.push(row);
    }

    return { headers, data };
}

/**
 * Reads a File object (CSV/TSV/Excel plain text download) from an input element.
 */
export function readCSVFile(file: File): Promise<{ headers: string[]; data: Record<string, string>[] }> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result as string;
                const parsed = parseCSVContent(text);
                resolve(parsed);
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsText(file);
    });
}


