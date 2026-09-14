import React, { useState } from 'react';
import {
    ShieldCheck,
    Users,
    Search,
    Lock,
    Printer,
    CheckCircle2
} from 'lucide-react';
import { Student, Branch } from '../../types';

import { exportStudentsCSV } from '../../utils/exportUtils';
import { printTableReport } from '../../utils/printUtils';
import { ExportPrintButton } from '../common/ExportPrintButton';

interface AuditorStudentProps {
    students?: Student[];
    branches?: Branch[];
}

export const AuditorStudentRegister: React.FC<AuditorStudentProps> = ({
    students = [],
    branches = []
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredStudents = students.filter((s) =>
        s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.admissionNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 rounded-3xl border border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Read-Only Audit Governance
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-300">Institutional Student Census</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-white mt-1 flex items-center gap-2">
                        <ShieldCheck className="w-6 h-6 text-amber-400" />
                        Student Enrollment & Demographic Census Inspection
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                        Audit active student headcounts, campus distribution, and admission records in read-only mode.
                    </p>
                </div>

                <ExportPrintButton
                    label="Export Student Census Report"
                    variant="amber"
                    onExportCSV={() => exportStudentsCSV(students)}
                    onPrintPDF={() => {
                        const headers = ['Admission No', 'Student Full Name', 'Class Level', 'Campus Branch', 'Status'];
                        const rows = students.map(s => [
                            s.admissionNo || '',
                            s.fullName || '',
                            s.level || '',
                            s.branchName || 'Main Campus',
                            s.status || 'ACTIVE'
                        ]);
                        printTableReport('Institutional Student Enrollment Census', 'Official Read-Only Student Register Inspection', headers, rows);
                    }}
                />
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Total Enrolled Students</span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1 font-mono">
                        {students.length}
                    </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-emerald-600">Active Students</span>
                    <h3 className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                        {students.filter(s => s.status === 'ACTIVE').length}
                    </h3>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-bold uppercase text-amber-600">Total Campuses</span>
                    <h3 className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1 font-mono">
                        {branches.length || 1}
                    </h3>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="relative w-full max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        placeholder="Search by student name or admission number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 pl-9 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">Admission No</th>
                                <th className="p-3">Student Name</th>
                                <th className="p-3">Class Level</th>
                                <th className="p-3">Campus Branch</th>
                                <th className="p-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredStudents.map((s) => (
                                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-mono font-bold text-slate-600 dark:text-slate-400">{s.admissionNo}</td>
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{s.fullName}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{s.level} {s.classStream || ''}</td>
                                    <td className="p-3 font-semibold">{s.branchName || 'Main Campus'}</td>
                                    <td className="p-3 text-center">
                                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-emerald-100 text-emerald-800">
                                            {s.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
