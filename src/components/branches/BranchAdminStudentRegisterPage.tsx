import React, { useState } from 'react';
import {
    Users, GraduationCap, Search, Filter, Building2,
    CheckCircle2, AlertCircle, Phone, TrendingUp, Plus, Download, Eye, X, CreditCard
} from 'lucide-react';
import { Student, Branch, EducationLevel } from '../../types';

import { useModal } from '../../context/ModalContext';

interface BranchAdminStudentRegisterPageProps {
    students: Student[];
    branches: Branch[];
    onAddStudent?: (newStudent: Student) => void;
}

export function BranchAdminStudentRegisterPage({ students, branches, onAddStudent }: BranchAdminStudentRegisterPageProps) {
    const { showAlert } = useModal();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [createdSuccessStudent, setCreatedSuccessStudent] = useState<Student | null>(null);

    // New Student Form State
    const [fullName, setFullName] = useState('');
    const [gender, setGender] = useState<'Male' | 'Female'>('Male');
    const [dob, setDob] = useState('2014-06-15');
    const [level, setLevel] = useState<EducationLevel>('Primary 4');
    const [classStream, setClassStream] = useState('Primary 4 Gold');
    const [parentName, setParentName] = useState('');
    const [parentPhone, setParentPhone] = useState('');

    const campusName = branches[0]?.name || 'Accra Central Campus';
    const filtered = students.filter(s => {
        const nameStr = s.fullName || (s as any).name || '';
        const rollStr = s.admissionNo || (s as any).rollNo || '';
        const matchesSearch = nameStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rollStr.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.status === 'ACTIVE').length;
    const totalFeesBilled = students.reduce((sum, s) => sum + (s.feesBilled ?? 2150), 0);
    const totalFeesPaid = students.reduce((sum, s) => sum + (s.feesPaid ?? 0), 0);

    const handleRegisterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!fullName || !parentPhone) {
            showAlert({
                title: 'Validation Error',
                message: 'Full Name and Parent Phone Number are required fields.',
                variant: 'warning'
            });
            return;
        }

        const currentBranch = branches[0] || { id: 'br-accra', name: campusName };
        const newStudent: Student = {
            id: `std-${Date.now()}`,
            admissionNo: `DLS-2026-${Math.floor(100 + Math.random() * 900)}`,
            fullName,
            gender,
            dateOfBirth: dob,
            age: 10,
            level,
            classStream,
            branchId: currentBranch.id,
            branchName: currentBranch.name,
            photoUrl: '',
            status: 'ACTIVE',
            admissionDate: new Date().toISOString().split('T')[0],
            parentName,
            parentPhone,
            parentEmail: 'parent@gmail.com',
            emergencyPhone: parentPhone,
            feesBilled: 2150,
            feesPaid: 0,
            feesBalance: 2150,
            attendancePercent: 100,
        };

        if (onAddStudent) {
            onAddStudent(newStudent);
        }
        setShowAddModal(false);
        setCreatedSuccessStudent(newStudent);
        setFullName('');
        setParentName('');
        setParentPhone('');
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Campus Header */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-sky-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-pink-400 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <Building2 className="w-3.5 h-3.5" /> Campus Student Register
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            {campusName} — Student Directory
                        </h1>
                        <p className="text-[11px] text-sky-200 mt-0.5">
                            Branch Administrator View • Enrolment, Fee Tracking & Status Monitoring
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer border-b-2 border-pink-700"
                        >
                            <Plus className="w-3.5 h-3.5" /> Register New Student
                        </button>
                    </div>
                </div>
            </div>

            {/* Campus Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Campus Total</span>
                            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalStudents}</span>
                            <span className="text-[10px] text-sky-600 font-semibold block mt-1">Registered students</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                            <Users className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Active</span>
                            <span className="text-2xl font-extrabold text-sky-600">{activeStudents}</span>
                            <span className="text-[10px] text-sky-600 font-semibold block mt-1">{totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0}% of register</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Fees Billed</span>
                            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">GHS {(totalFeesBilled / 1000).toFixed(1)}k</span>
                            <span className="text-[10px] text-slate-500 font-semibold block mt-1">This campus</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Collection Rate</span>
                            <span className="text-2xl font-extrabold text-sky-600">
                                {totalFeesBilled > 0 ? Math.round((totalFeesPaid / totalFeesBilled) * 100) : 0}%
                            </span>
                            <span className="text-[10px] text-sky-600 font-semibold block mt-1">GHS {(totalFeesPaid / 1000).toFixed(1)}k collected</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" placeholder="Search students on this campus..."
                        value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 font-semibold">
                    <option value="all">All Status</option>
                    <option value="ACTIVE">Active</option>
                    <option value="SUSPENDED">Suspended</option>
                    <option value="WITHDRAWN">Withdrawn</option>
                </select>
            </div>

            {/* Student Cards */}
            {filtered.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <Users className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                    <h3 className="font-serif text-lg font-bold text-slate-800 dark:text-slate-200">No Registered Students Found</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        No student records registered for this campus match your filter criteria.
                    </p>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition shadow inline-flex items-center gap-1.5 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" /> Register New Student
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {filtered.map((student, idx) => {
                        const sName = student.fullName || (student as any).name || 'Student';
                        const sRoll = student.admissionNo || (student as any).rollNo || 'N/A';
                        const sParent = student.parentName || (student as any).guardianName || 'N/A';
                        const sPhone = student.parentPhone || (student as any).phone || 'N/A';
                        const sBalance = student.feesBalance ?? (student as any).balanceGHS ?? 0;
                        const sAttendance = student.attendancePercent ?? 100;
                        const sPhoto = student.photoUrl || '';

                        return (
                            <div key={student.id || (student as any)._id || idx} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-start gap-4">
                                    {sPhoto ? (
                                        <img src={sPhoto} alt={sName} className="w-14 h-14 rounded-xl object-cover ring-2 ring-slate-100 dark:ring-slate-800" />
                                    ) : (
                                        <div className="w-14 h-14 rounded-xl bg-sky-900 text-white flex items-center justify-center text-lg font-bold border-2 border-sky-700 shadow shrink-0">
                                            {sName.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{sName}</h3>
                                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${student.status === 'ACTIVE' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'
                                                    }`}>{student.status || 'ACTIVE'}</span>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setSelectedStudent(student);
                                                    setShowProfileModal(true);
                                                }}
                                                className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1"
                                            >
                                                <Eye className="w-3.5 h-3.5 text-sky-600" /> Profile
                                            </button>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                            {sRoll} • {student.level} • {student.classStream} • {student.gender || 'Male'}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-3 mt-2">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sAttendance >= 95 ? 'bg-sky-50 text-sky-700' :
                                                sAttendance >= 85 ? 'bg-amber-50 text-amber-700' :
                                                    'bg-red-50 text-red-700'
                                                }`}>📊 {sAttendance}% Attendance</span>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sBalance === 0 ? 'bg-sky-50 text-sky-700' : 'bg-red-50 text-red-700'
                                                }`}>
                                                {sBalance === 0 ? '✅ Fully Paid' : `⚠️ GHS ${sBalance.toLocaleString()} Owing`}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                                            <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {sPhone}</span>
                                            <span>Parent: {sParent}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Student Profile Modal */}
            {showProfileModal && selectedStudent && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden font-sans border border-slate-100 dark:border-slate-800">
                        <div className="bg-sky-950 text-white p-6 relative">
                            <button
                                onClick={() => setShowProfileModal(false)}
                                className="absolute right-4 top-4 p-1 hover:bg-white/10 rounded-lg text-sky-300"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <div className="flex items-center gap-4">
                                {selectedStudent.photoUrl ? (
                                    <img
                                        src={selectedStudent.photoUrl}
                                        alt={selectedStudent.fullName}
                                        className="w-16 h-16 rounded-2xl object-cover border-2 border-sky-400 shadow-md"
                                    />
                                ) : (
                                    <div className="w-16 h-16 rounded-2xl bg-sky-900 text-white flex items-center justify-center text-xl font-bold border-2 border-sky-400 shadow-md shrink-0">
                                        {selectedStudent.fullName?.charAt(0)?.toUpperCase()}
                                    </div>
                                )}
                                <div>
                                    <span className="text-[10px] font-mono font-bold bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded">
                                        {selectedStudent.admissionNo}
                                    </span>
                                    <h3 className="font-serif text-xl font-bold text-white mt-1">{selectedStudent.fullName}</h3>
                                    <span className="text-xs text-sky-300 font-semibold">{selectedStudent.level} • {selectedStudent.classStream}</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 space-y-4 text-xs text-slate-800 dark:text-slate-200">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Campus</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.branchName || campusName}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Attendance</span>
                                    <span className="font-bold text-sky-700 dark:text-sky-400">{selectedStudent.attendancePercent ?? 100}%</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Parent / Guardian</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.parentName}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Phone Contact</span>
                                    <span className="font-bold text-sky-700 dark:text-sky-400">{selectedStudent.parentPhone}</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                                onClick={() => setShowProfileModal(false)}
                                className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
                            >
                                Close Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Register Student Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form
                        onSubmit={handleRegisterSubmit}
                        className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden font-sans border border-slate-100 dark:border-slate-800"
                    >
                        <div className="bg-sky-950 text-white p-6">
                            <h3 className="font-serif text-lg font-bold">Register Student — {campusName}</h3>
                            <p className="text-xs text-sky-300 mt-0.5">
                                Add student record to campus register & database
                            </p>
                        </div>

                        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs text-slate-800 dark:text-slate-200">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Student Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Kwaku Bonsu Adjei"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Gender</label>
                                    <select
                                        value={gender}
                                        onChange={(e) => setGender(e.target.value as any)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        value={dob}
                                        onChange={(e) => setDob(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Grade Level</label>
                                    <select
                                        value={level}
                                        onChange={(e) => setLevel(e.target.value as any)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                    >
                                        <option value="Primary 1">Primary 1</option>
                                        <option value="Primary 3">Primary 3</option>
                                        <option value="Primary 4">Primary 4</option>
                                        <option value="Primary 5">Primary 5</option>
                                        <option value="JHS 1">JHS 1</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Class Stream</label>
                                    <input
                                        type="text"
                                        value={classStream}
                                        onChange={(e) => setClassStream(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Parent Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Mrs. Adjei"
                                    value={parentName}
                                    onChange={(e) => setParentName(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Parent Phone Number *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="+233 24 000 0000"
                                    value={parentPhone}
                                    onChange={(e) => setParentPhone(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                />
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowAddModal(false)}
                                className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl font-bold transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold transition-colors shadow cursor-pointer border-b-2 border-pink-700"
                            >
                                Complete Registration
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Registration Success Confirmation Modal */}
            {createdSuccessStudent && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-sky-500/30 font-sans space-y-5">
                        <div className="w-14 h-14 bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>

                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Student Registered!</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Campus student record created and saved to MongoDB.
                            </p>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                                <span className="text-slate-400 font-medium">Roll No</span>
                                <span className="font-mono font-bold text-sky-700 dark:text-sky-400 px-2 py-0.5 bg-sky-50 dark:bg-sky-950 rounded">{createdSuccessStudent.admissionNo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Full Name</span>
                                <span className="font-semibold text-slate-900 dark:text-white">{createdSuccessStudent.fullName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Class Stream</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStudent.level} ({createdSuccessStudent.classStream})</span>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                onClick={() => setCreatedSuccessStudent(null)}
                                className="w-full py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold transition shadow-md cursor-pointer border-b-2 border-pink-700"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

