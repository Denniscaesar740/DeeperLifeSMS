import React, { useState } from 'react';
import {
    UploadCloud,
    FileSpreadsheet,
    CheckCircle2,
    AlertCircle,
    X,
    Download,
    FileText,
    ArrowRight
} from 'lucide-react';

interface BulkDataImporterModalProps {
    isOpen: boolean;
    onClose: () => void;
    dataType: 'Students' | 'Staff' | 'Fees' | 'Scores';
    onImportSuccess: (count: number) => void;
}

interface ParsedRow {
    lineNumber: number;
    data: Record<string, string>;
    isValid: boolean;
    errors: string[];
}

export function BulkDataImporterModal({
    isOpen,
    onClose,
    dataType,
    onImportSuccess,
}: BulkDataImporterModalProps) {
    const [fileName, setFileName] = useState<string | null>(null);
    const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [importValidOnly, setImportValidOnly] = useState(true);

    if (!isOpen) return null;

    // Handle File Drop or Upload
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setFileName(file.name);
        setIsProcessing(true);

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            parseAndValidateCsv(text);
            setIsProcessing(false);
        };
        reader.readAsText(file);
    };

    // Client-side CSV Parser & Validation Rules
    const parseAndValidateCsv = (csvText: string) => {
        const lines = csvText.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length === 0) return;

        const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
        const rows: ParsedRow[] = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
            const rowData: Record<string, string> = {};
            const errors: string[] = [];

            headers.forEach((h, index) => {
                rowData[h] = values[index] || '';
            });

            // Validation rules based on dataType
            if (dataType === 'Students') {
                if (!rowData['FullName'] && !rowData['fullName']) errors.push('Missing Student Full Name');
                if (!rowData['Level'] && !rowData['level']) errors.push('Missing Grade Level');
            } else if (dataType === 'Fees') {
                if (!rowData['InvoiceNo'] && !rowData['invoiceNo']) errors.push('Missing Invoice Number');
                if (!rowData['AmountGHS'] && !rowData['amountGHS']) errors.push('Missing Amount in GHS');
            } else if (dataType === 'Scores') {
                if (!rowData['Subject'] && !rowData['subject']) errors.push('Missing Subject name');
                if (!rowData['TotalScore'] && !rowData['totalScore']) errors.push('Missing Total Score');
            }

            rows.push({
                lineNumber: i + 1,
                data: rowData,
                isValid: errors.length === 0,
                errors,
            });
        }

        setParsedRows(rows);
    };

    const validCount = parsedRows.filter((r) => r.isValid).length;
    const invalidCount = parsedRows.filter((r) => !r.isValid).length;

    // Generate & Download Sample CSV Template
    const handleDownloadTemplate = () => {
        let templateContent = '';
        if (dataType === 'Students') {
            templateContent = 'AdmissionNo,FullName,Gender,Level,ClassStream,ParentPhone,ParentEmail\n' +
                'DLS-2026-901,Kofi Mensah,Male,JHS 1,JHS 1 Gold,+233244112233,kofi.parent@gmail.com\n' +
                'DLS-2026-902,Ama Serwaa,Female,Primary 4,Primary 4 Grace,+233208889900,ama.serwaa@yahoo.com';
        } else if (dataType === 'Fees') {
            templateContent = 'InvoiceNo,StudentName,Level,BilledAmountGHS,PaidAmountGHS,DueDate\n' +
                'INV-2026-T3-901,Kofi Mensah,JHS 1,2450,2450,2026-08-15\n' +
                'INV-2026-T3-902,Ama Serwaa,Primary 4,1950,1000,2026-08-15';
        } else {
            templateContent = 'StudentAdmissionNo,StudentName,Subject,Term,ExamScore,Grade\n' +
                'DLS-2026-901,Kofi Mensah,Mathematics,Term 3,58,A+\n' +
                'DLS-2026-902,Ama Serwaa,English Language,Term 3,52,A';
        }

        const blob = new Blob([templateContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `DL_Schools_${dataType}_Sample_Template.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleConfirmImport = () => {
        const imported = importValidOnly ? validCount : parsedRows.length;
        onImportSuccess(imported);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-700 space-y-6 my-8">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold">
                            <FileSpreadsheet className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                                Bulk Data Importer: {dataType}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Upload Excel or CSV spreadsheet for validation and instant system intake.
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Upload Zone */}
                {parsedRows.length === 0 ? (
                    <div className="space-y-4">
                        <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 rounded-2xl p-8 text-center bg-slate-50/50 dark:bg-slate-900/50 transition">
                            <UploadCloud className="h-12 w-12 text-indigo-600 dark:text-indigo-400 mx-auto mb-3" />
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                                Drag and drop your .CSV spreadsheet file here
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
                                Supports UTF-8 formatted CSV files with header row.
                            </p>

                            <label className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs cursor-pointer inline-flex items-center gap-2 shadow-sm transition">
                                <FileText className="h-4 w-4" /> Browse CSV File
                                <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-slate-100 dark:bg-slate-700/40 rounded-xl text-xs">
                            <span className="text-slate-600 dark:text-slate-300">
                                Need a starting template formatted for DL Schools?
                            </span>
                            <button
                                onClick={handleDownloadTemplate}
                                className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline inline-flex items-center gap-1"
                            >
                                <Download className="h-3.5 w-3.5" /> Download Sample CSV
                            </button>
                        </div>
                    </div>
                ) : (
                    /* Preview & Validation Report */
                    <div className="space-y-4">
                        <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl">
                            <div>
                                <span className="text-xs text-slate-400">File Selected:</span>
                                <p className="font-bold text-slate-900 dark:text-white text-sm">{fileName}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full flex items-center gap-1">
                                    <CheckCircle2 className="h-3.5 w-3.5" /> {validCount} Valid Rows
                                </span>
                                {invalidCount > 0 && (
                                    <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-bold rounded-full flex items-center gap-1">
                                        <AlertCircle className="h-3.5 w-3.5" /> {invalidCount} Invalid Rows
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Error Warning */}
                        {invalidCount > 0 && (
                            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-300 space-y-1">
                                <p className="font-bold">Validation Warning:</p>
                                <p>
                                    Some rows contain missing required fields. You can choose to import only valid records or cancel to fix your file.
                                </p>
                            </div>
                        )}

                        {/* Preview Table */}
                        <div className="max-h-60 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-100 dark:bg-slate-900 font-semibold uppercase text-slate-500">
                                    <tr>
                                        <th className="p-3">Line #</th>
                                        <th className="p-3">Data Preview</th>
                                        <th className="p-3">Status / Errors</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                    {parsedRows.map((r) => (
                                        <tr key={r.lineNumber} className={r.isValid ? '' : 'bg-red-50/50 dark:bg-red-950/20'}>
                                            <td className="p-3 font-mono text-slate-500">{r.lineNumber}</td>
                                            <td className="p-3 text-slate-800 dark:text-slate-200 font-mono text-[11px]">
                                                {Object.entries(r.data)
                                                    .slice(0, 3)
                                                    .map(([k, v]) => `${k}: ${v}`)
                                                    .join(' | ')}
                                            </td>
                                            <td className="p-3">
                                                {r.isValid ? (
                                                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                                                        <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                                                    </span>
                                                ) : (
                                                    <span className="text-red-600 font-bold flex items-center gap-1">
                                                        <AlertCircle className="h-3.5 w-3.5" /> {r.errors.join(', ')}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Action Bar */}
                        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-4">
                            <button
                                onClick={() => {
                                    setParsedRows([]);
                                    setFileName(null);
                                }}
                                className="text-xs text-slate-500 hover:text-slate-800 font-bold"
                            >
                                Upload Different File
                            </button>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={onClose}
                                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleConfirmImport}
                                    disabled={validCount === 0}
                                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-2 shadow-sm disabled:opacity-50"
                                >
                                    Confirm Import ({validCount} Records) <ArrowRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
