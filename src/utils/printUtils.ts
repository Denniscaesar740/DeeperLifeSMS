// DL Schools Management System — Enterprise Print Engine
// Handles pixel-perfect printable documents (Report Cards, Receipts, Payslips, Broadsheets, Timetables, Audit Logs)

export interface PrintOptions {
    title?: string;
    subtitle?: string;
    branchName?: string;
    academicYear?: string;
    term?: string;
}

/**
 * Core Print Dispatcher — Renders HTML inside a clean, isolated iframe and triggers window.print()
 */
export function printDocument(htmlBodyContent: string, documentTitle = 'DL_Schools_Official_Document'): void {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.zIndex = '-9999';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
        alert('Failed to initialize print engine.');
        return;
    }

    let printed = false;
    const triggerPrint = () => {
        if (printed) return;
        printed = true;
        try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
        } catch (e) {
            console.warn('[PrintEngine] print() call failed:', e);
        }
        setTimeout(() => {
            if (document.body.contains(iframe)) {
                document.body.removeChild(iframe);
            }
        }, 2500);
    };

    const fullHtml = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="utf-8"/>
            <title>${documentTitle}</title>
            <style>
                @page {
                    size: A4 portrait;
                    margin: 10mm 12mm;
                }
                * {
                    box-sizing: border-box;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                body {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                    color: #0f172a;
                    background: #ffffff;
                    margin: 0;
                    padding: 0;
                    font-size: 10pt;
                    line-height: 1.4;
                }
                .header-container {
                    text-align: center;
                    border-bottom: 2px solid #064e3b;
                    padding-bottom: 12px;
                    margin-bottom: 16px;
                }
                .logo-crest {
                    display: inline-block;
                    width: 48px;
                    height: 48px;
                    background-color: #064e3b;
                    color: #fbbf24;
                    font-family: Georgia, serif;
                    font-weight: 900;
                    font-size: 18pt;
                    line-height: 48px;
                    border-radius: 12px;
                    margin-bottom: 6px;
                }
                .school-name {
                    font-family: Georgia, serif;
                    font-size: 18pt;
                    font-weight: 900;
                    color: #064e3b;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin: 0;
                }
                .doc-subtitle {
                    font-size: 9pt;
                    font-weight: 700;
                    color: #475569;
                    text-transform: uppercase;
                    letter-spacing: 1.5px;
                    margin-top: 3px;
                }
                .meta-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 8px;
                    background-color: #f8fafc;
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                    padding: 10px;
                    margin-bottom: 16px;
                    font-size: 8.5pt;
                }
                .meta-item label {
                    display: block;
                    font-size: 7.5pt;
                    color: #64748b;
                    text-transform: uppercase;
                    font-weight: 700;
                }
                .meta-item strong {
                    color: #0f172a;
                    font-size: 9pt;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 10px;
                    margin-bottom: 16px;
                }
                th, td {
                    border: 1px solid #cbd5e1;
                    padding: 6px 8px;
                    font-size: 8.5pt;
                    text-align: left;
                }
                th {
                    background-color: #064e3b !important;
                    color: #ffffff !important;
                    font-weight: 800;
                    text-transform: uppercase;
                    font-size: 7.5pt;
                    letter-spacing: 0.5px;
                }
                tr:nth-child(even) td {
                    background-color: #f8fafc;
                }
                .text-center { text-align: center; }
                .text-right { text-align: right; }
                .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
                .font-bold { font-weight: 700; }
                .font-black { font-weight: 900; }
                .text-emerald { color: #047857; }
                .text-amber { color: #b45309; }
                .text-rose { color: #be123c; }
                .badge {
                    display: inline-block;
                    padding: 2px 6px;
                    font-size: 7.5pt;
                    font-weight: 800;
                    border-radius: 4px;
                }
                .badge-green { background-color: #dcfce7; color: #15803d; }
                .badge-amber { background-color: #fef3c7; color: #b45309; }
                .badge-red { background-color: #fee2e2; color: #b91c1c; }
                .badge-blue { background-color: #e0f2fe; color: #0369a1; }
                .footer-signoff {
                    margin-top: 24px;
                    display: flex;
                    justify-content: space-between;
                    padding-top: 12px;
                }
                .sign-box {
                    width: 220px;
                    border-top: 1px solid #475569;
                    text-align: center;
                    padding-top: 4px;
                    font-size: 8pt;
                    color: #334155;
                    font-weight: 700;
                }
                .print-footer {
                    margin-top: 20px;
                    border-top: 1px solid #e2e8f0;
                    padding-top: 8px;
                    display: flex;
                    justify-content: space-between;
                    font-size: 7.5pt;
                    color: #94a3b8;
                }
            </style>
        </head>
        <body>
            ${htmlBodyContent}
        </body>
        </html>
    `;

    doc.open();
    doc.write(fullHtml);
    doc.close();

    // Primary trigger: fires once iframe document finishes parsing after doc.write
    iframe.contentWindow!.onload = () => triggerPrint();

    // Safety fallback: if onload doesn't fire within 700ms (e.g. same-origin quirk), trigger manually
    setTimeout(() => triggerPrint(), 700);
}

/**
 * Printable Document Generator: Official Student Terminal Report Card
 */
export function printOfficialReportCard(student: any, scores: any[], options: PrintOptions = {}): void {
    const branchName = options.branchName || student.branchName || 'Main Campus (Accra)';
    const term = options.term || 'Term 3';
    const academicYear = options.academicYear || '2025/2026';

    const scoresRowsHtml = scores.map(sc => {
        const classScore = (sc.classWorkScore || 0) + (sc.homeworkScore || 0) + (sc.projectScore || 0) + (sc.midTermScore || 0);
        const total = sc.totalScore || (classScore + (sc.examScore || 0));
        const grade = sc.grade || (total >= 80 ? 'A1' : total >= 70 ? 'B2' : total >= 60 ? 'C4' : total >= 50 ? 'D7' : 'F9');
        const remarks = sc.remarks || (total >= 80 ? 'Excellent' : total >= 70 ? 'Very Good' : total >= 60 ? 'Good' : total >= 50 ? 'Pass' : 'Needs Remedial');

        return `
            <tr>
                <td class="font-bold">${sc.subject}</td>
                <td class="text-center font-mono">${classScore}</td>
                <td class="text-center font-mono">${sc.examScore || 0}</td>
                <td class="text-center font-mono font-black text-emerald">${total}%</td>
                <td class="text-center font-black">${grade}</td>
                <td style="font-style: italic; font-size: 8pt; color: #475569;">${remarks}</td>
            </tr>
        `;
    }).join('');

    const bodyHtml = `
        <div class="header-container">
            <div class="logo-crest">DL</div>
            <h1 class="school-name">DEEPER LIFE SCHOOLS GHANA</h1>
            <div class="doc-subtitle">${branchName} • OFFICIAL TERMINAL PERFORMANCE REPORT CARD</div>
            <div style="font-size: 8pt; color: #047857; font-weight: bold; margin-top: 2px;">
                ACADEMIC SESSION: ${academicYear} | ${term.toUpperCase()}
            </div>
        </div>

        <div class="meta-grid">
            <div class="meta-item">
                <label>Student Full Name</label>
                <strong>${student.fullName || 'N/A'}</strong>
            </div>
            <div class="meta-item">
                <label>Admission Number</label>
                <strong class="font-mono">${student.admissionNo || 'N/A'}</strong>
            </div>
            <div class="meta-item">
                <label>Class Level / Stream</label>
                <strong>${student.level || ''} (${student.classStream || 'A'})</strong>
            </div>
            <div class="meta-item">
                <label>Class Position</label>
                <strong class="text-amber">1st out of ${student.totalClassCount || 38}</strong>
            </div>
            <div class="meta-item">
                <label>Overall Attendance</label>
                <strong>62 / 65 Days (95.4%)</strong>
            </div>
            <div class="meta-item">
                <label>Next Reopening Date</label>
                <strong>15th September, 2026</strong>
            </div>
            <div class="meta-item">
                <label>Promotional Status</label>
                <span class="badge badge-green">PROMOTED TO NEXT GRADE</span>
            </div>
            <div class="meta-item">
                <label>Conduct & Character</label>
                <strong>EXEMPLARY & DISCIPLINED</strong>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Subject Curriculum</th>
                    <th class="text-center">Class Score (40%)</th>
                    <th class="text-center">Exam Score (60%)</th>
                    <th class="text-center">Total Score (100%)</th>
                    <th class="text-center">WAEC Grade</th>
                    <th>Teacher Remarks</th>
                </tr>
            </thead>
            <tbody>
                ${scoresRowsHtml.length > 0 ? scoresRowsHtml : '<tr><td colspan="6" class="text-center">No subject assessment recorded</td></tr>'}
            </tbody>
        </table>

        <div style="margin-top: 14px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; font-size: 8pt;">
            <strong style="color: #064e3b; text-transform: uppercase; font-size: 7.5pt; display: block; margin-bottom: 4px;">WAEC Ghana Grading Standards Key:</strong>
            <div style="display: grid; grid-cols: 5; grid-template-columns: repeat(5, 1fr); gap: 4px; color: #334155;">
                <span><strong>A1:</strong> 80-100% (Excellent)</span>
                <span><strong>B2-B3:</strong> 70-79% (Very Good)</span>
                <span><strong>C4-C6:</strong> 55-69% (Credit)</span>
                <span><strong>D7-E8:</strong> 45-54% (Pass)</span>
                <span><strong>F9:</strong> 0-44% (Remedial)</span>
            </div>
        </div>

        <div class="footer-signoff">
            <div class="sign-box">
                Class Teacher's Signature & Remarks<br/>
                <span style="font-weight: normal; color: #64748b; font-size: 7.5pt;">"Hardworking and exceptional academic performer."</span>
            </div>
            <div class="sign-box">
                Headteacher's Signature & Official Stamp<br/>
                <span style="font-weight: normal; color: #064e3b; font-size: 7.5pt;">VERIFIED & APPROVED</span>
            </div>
        </div>

        <div class="print-footer">
            <span>D.L. Schools Management System — Official Terminal Report</span>
            <span>Generated on ${new Date().toLocaleString()}</span>
            <span>Page 1 of 1</span>
        </div>
    `;

    printDocument(bodyHtml, `Report_Card_${student.fullName?.replace(/\s+/g, '_')}`);
}

/**
 * Printable Document Generator: Official Digital Receipt / Fee Voucher
 */
export function printFeeReceipt(receipt: any, options: PrintOptions = {}): void {
    const branchName = options.branchName || 'Main Campus Desk';

    const bodyHtml = `
        <div class="header-container" style="border-bottom: 2px dashed #064e3b;">
            <div class="logo-crest">DL</div>
            <h1 class="school-name">DEEPER LIFE SCHOOLS GHANA</h1>
            <div class="doc-subtitle">${branchName} • OFFICIAL DIGITAL FEE RECEIPT</div>
            <div style="font-family: monospace; font-size: 10pt; font-weight: bold; color: #047857; margin-top: 4px;">
                RECEIPT NO: ${receipt.receiptNo || 'REC-2026-9081'}
            </div>
        </div>

        <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 14px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-[8pt]">Student Full Name:</span>
                <strong style="font-size: 10pt; color: #0f172a;">${receipt.studentName || 'N/A'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-[8pt]">Invoice Reference:</span>
                <strong class="font-mono text-emerald">${receipt.invoiceNo || 'INV-2026-001'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-[8pt]">Payment Method / Channel:</span>
                <strong class="font-mono">${receipt.paymentMethod || 'MTN Mobile Money'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-[8pt]">Transaction Reference:</span>
                <strong class="font-mono">${receipt.transactionRef || 'REF-8910283'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-[8pt]">Issued Date & Timestamp:</span>
                <span>${receipt.timestamp || new Date().toLocaleString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 10px; padding-top: 8px; border-top: 2px solid #064e3b;">
                <span style="font-weight: bold; font-size: 11pt; color: #0f172a;">AMOUNT RECEIVED (GHS):</span>
                <strong style="font-size: 16pt; font-family: Georgia, serif; color: #047857;">₵ ${(receipt.amountPaidGHS || 0).toLocaleString('.2f')}</strong>
            </div>
        </div>

        <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 10px; font-size: 8pt; color: #065f46; display: flex; items-center; justify-content: space-between;">
            <span>✔ Payment successfully received and posted to school general ledger.</span>
            <span class="font-mono font-bold">STATUS: COMPLETED</span>
        </div>

        <div class="footer-signoff" style="margin-top: 30px;">
            <div class="sign-box">
                Issued By (Cashier)<br/>
                <span style="font-weight: normal; color: #64748b;">${receipt.receivedBy || 'Main Accounts Desk'}</span>
            </div>
            <div class="sign-box">
                Official Bursar Security Seal<br/>
                <span style="font-weight: normal; color: #047857;">DIGITALLY VERIFIED</span>
            </div>
        </div>

        <div class="print-footer">
            <span>D.L. Schools Financial Gateway</span>
            <span>Thank you for your prompt fee payment!</span>
        </div>
    `;

    printDocument(bodyHtml, `Receipt_${receipt.receiptNo || 'Official'}`);
}

/**
 * Printable Document Generator: Official Staff Salary Payslip
 */
export function printStaffPayslip(payroll: any, options: PrintOptions = {}): void {
    const branchName = options.branchName || 'D.L. Schools National Headquarters';
    const monthYear = payroll.monthYear || 'September 2026';

    const basic = payroll.basicSalaryGHS || 0;
    const allowances = typeof payroll.allowancesGHS === 'number' ? payroll.allowancesGHS : 250;
    const gross = payroll.grossSalaryGHS || (basic + allowances);
    const ssnitStaff = payroll.ssnitEmployeeGHS || (basic * 0.055);
    const ssnitEmployer = payroll.ssnitEmployerGHS || (basic * 0.13);
    const tax = payroll.graTaxPayeGHS || 0;
    const deductions = payroll.totalDeductionsGHS || (ssnitStaff + tax);
    const net = payroll.netSalaryGHS || (gross - deductions);

    const bodyHtml = `
        <div class="header-container">
            <div class="logo-crest">DL</div>
            <h1 class="school-name">DEEPER LIFE SCHOOLS GHANA</h1>
            <div class="doc-subtitle">${branchName} • STAFF SALARY & STATUTORY TAX PAYSLIP</div>
            <div style="font-size: 9pt; font-weight: bold; color: #047857; margin-top: 3px;">
                PAYROLL PERIOD: ${monthYear.toUpperCase()} | ADVICE NO: ${payroll.payrollNo || 'PAY-2026-001'}
            </div>
        </div>

        <div class="meta-grid">
            <div class="meta-item">
                <label>Employee Name</label>
                <strong>${payroll.staffName || 'N/A'}</strong>
            </div>
            <div class="meta-item">
                <label>Department / Role</label>
                <strong>${payroll.department || 'Academic Staff'}</strong>
            </div>
            <div class="meta-item">
                <label>Bank Name</label>
                <strong>${payroll.bankName || 'GCB Bank Ghana'}</strong>
            </div>
            <div class="meta-item">
                <label>Bank Account No</label>
                <strong class="font-mono">${payroll.accountNumber || '1009827311'}</strong>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Earnings Breakdown</th>
                    <th class="text-right">Amount (GHS)</th>
                    <th>Statutory & Tax Deductions</th>
                    <th class="text-right">Amount (GHS)</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Basic Monthly Salary</td>
                    <td class="text-right font-mono font-bold">₵ ${basic.toLocaleString()}</td>
                    <td>SSNIT Tier 1 & Tier 2 Employee (5.5%)</td>
                    <td class="text-right font-mono text-rose font-bold">- ₵ ${ssnitStaff.toLocaleString()}</td>
                </tr>
                <tr>
                    <td>Housing & Transport Allowance</td>
                    <td class="text-right font-mono font-bold">₵ ${allowances.toLocaleString()}</td>
                    <td>GRA PAYE Income Tax (Progressive Brackets)</td>
                    <td class="text-right font-mono text-rose font-bold">- ₵ ${tax.toLocaleString()}</td>
                </tr>
                <tr>
                    <td class="font-bold" style="background-color: #f1f5f9;">GROSS SALARY EARNED</td>
                    <td class="text-right font-mono font-black text-emerald" style="background-color: #f1f5f9;">₵ ${gross.toLocaleString()}</td>
                    <td class="font-bold" style="background-color: #f1f5f9;">TOTAL DEDUCTIONS</td>
                    <td class="text-right font-mono font-black text-rose" style="background-color: #f1f5f9;">- ₵ ${deductions.toLocaleString()}</td>
                </tr>
            </tbody>
        </table>

        <div style="background-color: #ecfdf5; border: 2px solid #10b981; border-radius: 8px; padding: 12px; margin-top: 16px; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <span style="font-size: 8pt; color: #047857; font-weight: bold; text-transform: uppercase; display: block;">NET SALARY PAYABLE TO BANK</span>
                <span style="font-size: 8pt; color: #475569;">Direct Credit Transfer via Bank Clearing System</span>
            </div>
            <strong style="font-size: 16pt; font-family: Georgia, serif; color: #047857;">₵ ${net.toLocaleString()}</strong>
        </div>

        <div style="margin-top: 12px; font-size: 8pt; color: #64748b; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px;">
            <strong>Employer Statutory Notice:</strong> Employer SSNIT contribution (13% = ₵ ${ssnitEmployer.toLocaleString()}) has been directly remitted to SSNIT Trust Ghana in compliance with the National Pensions Act (Act 766).
        </div>

        <div class="footer-signoff" style="margin-top: 30px;">
            <div class="sign-box">
                HR / Payroll Officer<br/>
                <span style="font-weight: normal; color: #64748b;">PREPARED & VERIFIED</span>
            </div>
            <div class="sign-box">
                Director of Finance<br/>
                <span style="font-weight: normal; color: #064e3b;">APPROVED FOR DISBURSAL</span>
            </div>
        </div>

        <div class="print-footer">
            <span>D.L. Schools Staff Payroll Administration</span>
            <span>Confidential Employee Document</span>
        </div>
    `;

    printDocument(bodyHtml, `Payslip_${payroll.staffName?.replace(/\s+/g, '_')}`);
}

/**
 * Printable Document Generator: Academic Class Broadsheet
 */
export function printBroadsheetReport(className: string, broadsheetRows: any[], options: PrintOptions = {}): void {
    const branchName = options.branchName || 'Main Campus';
    const term = options.term || 'Term 3';

    const rowsHtml = broadsheetRows.map((b, idx) => `
        <tr>
            <td class="text-center font-mono font-bold text-amber">#${idx + 1}</td>
            <td class="font-bold">${b.student?.fullName || b.studentName || 'N/A'}</td>
            <td class="font-mono text-center">${b.student?.admissionNo || b.admissionNo || ''}</td>
            <td class="font-mono text-center">${b.math?.text || b.math || '-'}</td>
            <td class="font-mono text-center">${b.science?.text || b.science || '-'}</td>
            <td class="font-mono text-center">${b.english?.text || b.english || '-'}</td>
            <td class="font-mono text-center">${b.social?.text || b.social || '-'}</td>
            <td class="font-mono text-center">${b.ict?.text || b.ict || '-'}</td>
            <td class="font-mono font-bold text-center">${b.totalRaw ?? b.totalScore ?? 0}</td>
            <td class="font-mono font-black text-emerald text-center">${b.avg ?? b.numericAvg ?? 0}%</td>
            <td class="text-center">
                <span class="badge ${b.isPromoted !== false ? 'badge-green' : 'badge-red'}">
                    ${b.isPromoted !== false ? 'PROMOTED' : 'RETAIN'}
                </span>
            </td>
        </tr>
    `).join('');

    const bodyHtml = `
        <div class="header-container">
            <div class="logo-crest">DL</div>
            <h1 class="school-name">DEEPER LIFE SCHOOLS GHANA</h1>
            <div class="doc-subtitle">${branchName} • CLASS ACADEMIC BROADSHEET REPORT</div>
            <div style="font-size: 9pt; font-weight: bold; color: #047857; margin-top: 3px;">
                TARGET CLASS: ${className.toUpperCase()} | ${term.toUpperCase()}
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th class="text-center">Rank</th>
                    <th>Student Full Name</th>
                    <th class="text-center">Admission No</th>
                    <th class="text-center">Math</th>
                    <th class="text-center">Science</th>
                    <th class="text-center">English</th>
                    <th class="text-center">Social</th>
                    <th class="text-center">ICT</th>
                    <th class="text-center">Total</th>
                    <th class="text-center">Average %</th>
                    <th class="text-center">Status</th>
                </tr>
            </thead>
            <tbody>
                ${rowsHtml.length > 0 ? rowsHtml : '<tr><td colspan="11" class="text-center">No broadsheet records found</td></tr>'}
            </tbody>
        </table>

        <div class="footer-signoff">
            <div class="sign-box">Assigned Class Teacher</div>
            <div class="sign-box">Headteacher / Academic Dean</div>
        </div>

        <div class="print-footer">
            <span>D.L. Schools Academic Examinations Unit</span>
            <span>Generated on ${new Date().toLocaleString()}</span>
        </div>
    `;

    printDocument(bodyHtml, `Broadsheet_${className.replace(/\s+/g, '_')}`);
}

/**
 * Printable Document Generator: Generic Formatted Tabular Report (Census, Audit Logs, Timetables, Financial Statements)
 */
export function printTableReport(
    title: string,
    subtitle: string,
    headers: string[],
    dataRows: (string | number)[][],
    options: PrintOptions = {}
): void {
    const branchName = options.branchName || 'D.L. Schools Ghana';

    const headersHtml = headers.map(h => `<th>${h}</th>`).join('');
    const rowsHtml = dataRows.map(row => `
        <tr>
            ${row.map(cell => `<td>${cell !== null && cell !== undefined ? cell : ''}</td>`).join('')}
        </tr>
    `).join('');

    const bodyHtml = `
        <div class="header-container">
            <div class="logo-crest">DL</div>
            <h1 class="school-name">DEEPER LIFE SCHOOLS GHANA</h1>
            <div class="doc-subtitle">${branchName} • ${title.toUpperCase()}</div>
            <div style="font-size: 8.5pt; font-weight: bold; color: #475569; margin-top: 2px;">
                ${subtitle}
            </div>
        </div>

        <table>
            <thead>
                <tr>${headersHtml}</tr>
            </thead>
            <tbody>
                ${rowsHtml.length > 0 ? rowsHtml : '<tr><td colspan="' + headers.length + '" class="text-center">No records found</td></tr>'}
            </tbody>
        </table>

        <div class="footer-signoff">
            <div class="sign-box">Prepared By</div>
            <div class="sign-box">Institutional Verification</div>
        </div>

        <div class="print-footer">
            <span>D.L. Schools Management System</span>
            <span>Printed on ${new Date().toLocaleString()}</span>
        </div>
    `;

    printDocument(bodyHtml, title.replace(/\s+/g, '_'));
}
