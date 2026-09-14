import React, { useState } from 'react';
import {
    Users, UserPlus, Search, CheckCircle2, Clock,
    AlertCircle, Calendar, FileText, TrendingUp
} from 'lucide-react';
import { Student, Branch } from '../../types';

interface AdmissionsEnrolledStudentsPageProps {
    students: Student[];
    branches: Branch[];
}

export function AdmissionsEnrolledStudentsPage({ students, branches }: AdmissionsEnrolledStudentsPageProps) {
    const [searchTerm, setSearchTerm] = useState('');

    const filtered = students.filter(s =>
        s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.admissionNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const recentAdmissions = students.filter(s => {
        const admDate = new Date(s.admissionDate);
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        return admDate >= threeMonthsAgo;
    });

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-sky-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-pink-400 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <UserPlus className="w-3.5 h-3.5" /> Enrolled Student Records
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            Admissions — Enrolled Student Tracker
                        </h1>
                        <p className="text-[11px] text-sky-200 mt-0.5">
                            View successfully enrolled students, track recent admissions, and monitor enrollment trends
                        </p>
                    </div>
                </div>
            </div>

            {/* Enrollment Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Total Enrolled</span>
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{students.length}</span>
                    <span className="text-[10px] text-sky-600 font-semibold block mt-1">All campuses</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Recent Admissions</span>
                    <span className="text-2xl font-extrabold text-pink-600">{recentAdmissions.length}</span>
                    <span className="text-[10px] text-pink-600 font-semibold block mt-1">Last 3 months</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Active Students</span>
                    <span className="text-2xl font-extrabold text-sky-600">{students.filter(s => s.status === 'ACTIVE').length}</span>
                    <span className="text-[10px] text-sky-600 font-semibold block mt-1">Currently attending</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Campuses</span>
                    <span className="text-2xl font-extrabold text-indigo-600">{new Set(students.map(s => s.branchId)).size}</span>
                    <span className="text-[10px] text-indigo-600 font-semibold block mt-1">Receiving students</span>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" placeholder="Search enrolled student by name or admission no..."
                        value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
            </div>

            {/* Student Cards */}
            <div className="space-y-3">
                {filtered.map(student => (
                    <div key={student.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all">
                        <div className="flex items-center gap-4">
                            <img src={student.photoUrl} alt="" className="w-12 h-12 rounded-xl object-cover ring-2 ring-slate-100" />
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{student.fullName}</h3>
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${student.status === 'ACTIVE' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'
                                        }`}>{student.status}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-3 mt-1">
                                    <span className="text-[10px] text-slate-500 font-semibold">{student.admissionNo}</span>
                                    <span className="text-[10px] text-slate-500">{student.level} • {student.classStream}</span>
                                    <span className="text-[10px] text-slate-500">{student.branchName}</span>
                                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                        <Calendar className="w-3 h-3" /> Admitted: {student.admissionDate}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 mt-1.5">
                                    <span className="text-[10px] text-slate-500">Parent: {student.parentName} ({student.parentPhone})</span>
                                </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                                <span className="text-[10px] text-slate-500 block">Fee Status</span>
                                {student.feesBalance === 0 ? (
                                    <span className="text-xs font-bold text-sky-600 flex items-center gap-1 justify-end">
                                        <CheckCircle2 className="w-3 h-3" /> Paid
                                    </span>
                                ) : (
                                    <span className="text-xs font-bold text-red-600">
                                        GHS {student.feesBalance} owing
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
