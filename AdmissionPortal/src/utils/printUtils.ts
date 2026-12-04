// DL Schools Standalone Admission Portal — Print Engine (Receipt Printing)

export interface PrintOptions {
    title?: string;
    subtitle?: string;
    branchName?: string;
    academicYear?: string;
    term?: string;
}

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
                }
                body {
                    font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    color: #0f172a;
                    background: #ffffff;
                    margin: 0;
                    padding: 0;
                }
                .header-container {
                    text-align: center;
                    border-bottom: 2px solid #064e3b;
                    padding-bottom: 12px;
                    margin-bottom: 16px;
                }
                .logo-crest {
                    width: 48px;
                    height: 48px;
                    background: #047857;
                    color: #ffffff;
                    border-radius: 12px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 900;
                    font-size: 16pt;
                    margin-bottom: 4px;
                }
                .school-name {
                    font-family: Georgia, serif;
                    font-size: 16pt;
                    font-weight: 900;
                    color: #064e3b;
                    margin: 0;
                }
                .doc-subtitle {
                    font-size: 9pt;
                    font-weight: 700;
                    color: #64748b;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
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

    iframe.contentWindow!.onload = () => triggerPrint();
    setTimeout(() => triggerPrint(), 700);
}

export function printFeeReceipt(receipt: any, options: PrintOptions = {}): void {
    const branchName = options.branchName || 'Main Campus Desk';

    const bodyHtml = `
        <div class="header-container" style="border-bottom: 2px dashed #064e3b;">
            <div class="logo-crest">DL</div>
            <h1 class="school-name">DEEPER LIFE SCHOOLS GHANA</h1>
            <div class="doc-subtitle">${branchName} • OFFICIAL DIGITAL ADMISSION FEE RECEIPT</div>
            <div style="font-family: monospace; font-size: 10pt; font-weight: bold; color: #047857; margin-top: 4px;">
                RECEIPT NO: ${receipt.receiptNo || 'REC-2026-9081'}
            </div>
        </div>

        <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 14px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-size: 8pt">Student Full Name:</span>
                <strong style="font-size: 10pt; color: #0f172a;">${receipt.studentName || 'N/A'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-size: 8pt">Invoice Reference:</span>
                <strong style="font-family: monospace; color: #047857;">${receipt.invoiceNo || 'INV-2026-001'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-size: 8pt">Payment Method / Channel:</span>
                <strong style="font-family: monospace;">${receipt.paymentMethod || 'MTN Mobile Money'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-size: 8pt">Transaction Reference:</span>
                <strong style="font-family: monospace;">${receipt.transactionRef || 'REF-8910283'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <span style="color: #64748b; font-size: 8pt">Issued Date & Timestamp:</span>
                <span>${receipt.timestamp || new Date().toLocaleString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 10px; padding-top: 8px; border-top: 2px solid #064e3b;">
                <span style="font-weight: bold; font-size: 11pt; color: #0f172a;">AMOUNT RECEIVED (GHS):</span>
                <strong style="font-size: 16pt; font-family: Georgia, serif; color: #047857;">₵ ${(receipt.amountPaidGHS || 150).toLocaleString('.2f')}</strong>
            </div>
        </div>

        <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 10px; font-size: 8pt; color: #065f46; display: flex; align-items: center; justify-content: space-between;">
            <span>✔ Payment successfully received and posted to school general ledger.</span>
            <span style="font-family: monospace; font-weight: bold;">STATUS: COMPLETED</span>
        </div>

        <div class="footer-signoff" style="margin-top: 30px; display: flex; justify-content: space-between;">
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
            <span>D.L. Schools Admission Portal</span>
            <span>Thank you for your prompt fee payment!</span>
        </div>
    `;

    printDocument(bodyHtml, `Receipt_${receipt.receiptNo || 'Official'}`);
}
