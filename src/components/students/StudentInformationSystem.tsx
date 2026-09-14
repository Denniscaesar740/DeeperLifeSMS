import React, { useState } from 'react';
import {
    Users, Search, Plus, Filter, QrCode, CreditCard, Edit, Eye,
    Phone, Mail, ShieldAlert, Award, FileText, ArrowRight, X, CheckCircle2,
    LayoutGrid, List
} from 'lucide-react';
import { Student, Branch, EducationLevel } from '../../types';
import { useModal } from '../../context/ModalContext';
import { ImageUploader } from '../common/ImageUploader';

import { ValidatedInput } from '../common/ValidatedInput';
import { validateName, validateGhanaPhone } from '../../utils/validation';

interface SISProps {
    students: Student[];
    branches: Branch[];
    onAddStudent: (newStudent: Student) => void;
    onUpdateStudent: (updated: Student) => void;
}

export const StudentInformationSystem: React.FC<SISProps> = ({
    students,
    branches,
    onAddStudent,
    onUpdateStudent,
}) => {
    const { showAlert } = useModal();
    const [searchTerm, setSearchTerm] = useState('');
    const [branchFilter, setBranchFilter] = useState('ALL');
    const [levelFilter, setLevelFilter] = useState('ALL');
    const [viewMode, setViewMode] = useState<'LIST' | 'GRID'>('LIST');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showIdCardModal, setShowIdCardModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [createdSuccessStudent, setCreatedSuccessStudent] = useState<Student | null>(null);

    // New Student Form State
    const [fullName, setFullName] = useState('');
    const [gender, setGender] = useState<'Male' | 'Female'>('Male');
    const [dob, setDob] = useState('2014-06-15');
    const [level, setLevel] = useState<EducationLevel>('Primary 4');
    const [classStream, setClassStream] = useState('Primary 4 Gold');
    const [branchId, setBranchId] = useState(branches[0]?.id || 'br-accra');
    const [parentName, setParentName] = useState('');
    const [parentPhone, setParentPhone] = useState('');
    const [photoUrl, setPhotoUrl] = useState('');

    const filtered = students.filter((s) => {
        const nameStr = s.fullName || (s as any).name || '';
        const rollStr = s.admissionNo || (s as any).rollNo || '';
        const parentStr = s.parentName || (s as any).guardianName || '';

        const matchesSearch =
            nameStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rollStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
            parentStr.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesBranch = branchFilter === 'ALL' || s.branchId === branchFilter;
        const matchesLevel = levelFilter === 'ALL' || s.level === levelFilter;
        return matchesSearch && matchesBranch && matchesLevel;
    });

    const handleEnrollStudent = (e: React.FormEvent) => {
        e.preventDefault();

        const nameValidation = validateName(fullName, 'Student Full Name');
        if (!nameValidation.isValid) {
            showAlert({
                title: 'Validation Error',
                message: nameValidation.error || 'Student Full Name is invalid.',
                variant: 'error'
            });
            return;
        }

        const parentNameValidation = validateName(parentName, 'Parent Full Name');
        if (!parentNameValidation.isValid) {
            showAlert({
                title: 'Validation Error',
                message: parentNameValidation.error || 'Parent Full Name is invalid.',
                variant: 'error'
            });
            return;
        }

        const phoneValidation = validateGhanaPhone(parentPhone);
        if (!phoneValidation.isValid) {
            showAlert({
                title: 'Validation Error',
                message: phoneValidation.error || 'Parent Phone is invalid.',
                variant: 'error'
            });
            return;
        }

        const branchObj = branches.find((b) => b.id === branchId) || branches[0] || { id: 'br-accra', name: 'Accra Central Campus (Dansoman)' };
        const birthYear = new Date(dob).getFullYear();
        const calculatedAge = !isNaN(birthYear) ? Math.max(1, new Date().getFullYear() - birthYear) : 10;

        const newStudent: Student = {
            id: `std-${Date.now()}`,
            admissionNo: `DLS-2026-${Math.floor(100 + Math.random() * 900)}`,
            fullName,
            gender,
            dateOfBirth: dob,
            age: calculatedAge,
            level,
            classStream,
            branchId: branchObj.id,
            branchName: branchObj.name,
            photoUrl: photoUrl || '',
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

        onAddStudent(newStudent);
        setShowAddModal(false);
        setCreatedSuccessStudent(newStudent);
        setFullName('');
        setParentName('');
        setParentPhone('');
    };

    return (
        <div className="space-y-4 animate-in fade-in duration-300 font-sans text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="font-serif text-lg md:text-xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <Users className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                        Student Information System (SIS) Directory
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Centralized student registry, digital profile drawer, and QR-coded ID Card generator
                    </p>
                </div>

                <button
                    onClick={() => setShowAddModal(true)}
                    className="px-3.5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold shadow transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto border-b-2 border-pink-700"
                >
                    <Plus className="w-3.5 h-3.5" /> Enroll New Student
                </button>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search by student name, roll number, or parent..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                        <button
                            onClick={() => setViewMode('LIST')}
                            className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${viewMode === 'LIST'
                                ? 'bg-sky-800 text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                        >
                            <List className="w-3.5 h-3.5" /> List
                        </button>
                        <button
                            onClick={() => setViewMode('GRID')}
                            className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${viewMode === 'GRID'
                                ? 'bg-sky-800 text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                        >
                            <LayoutGrid className="w-3.5 h-3.5" /> Grid
                        </button>
                    </div>

                    <select
                        value={branchFilter}
                        onChange={(e) => setBranchFilter(e.target.value)}
                        className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold"
                    >
                        <option value="ALL">All DL Campuses</option>
                        {branches.map((b, idx) => (
                            <option key={b.id || (b as any)._id || `sis-br-${idx}`} value={b.id || (b as any)._id}>
                                {b.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={levelFilter}
                        onChange={(e) => setLevelFilter(e.target.value)}
                        className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold"
                    >
                        <option value="ALL">All Education Levels</option>
                        <option value="Creche">Creche</option>
                        <option value="Nursery 1">Nursery 1</option>
                        <option value="Kindergarten 2">Kindergarten 2</option>
                        <option value="Primary 3">Primary 3</option>
                        <option value="Primary 4">Primary 4</option>
                        <option value="Primary 5">Primary 5</option>
                        <option value="JHS 1">JHS 1</option>
                    </select>
                </div>
            </div>

            {/* Students Directory Content */}
            {filtered.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-100 dark:border-slate-800 shadow-sm space-y-3">
                    <Users className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                    <h3 className="font-serif text-lg font-bold text-slate-800 dark:text-slate-200">No Student Records Found</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        No active student profiles match your selected search terms or campus filters.
                    </p>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition shadow inline-flex items-center gap-1.5"
                    >
                        <Plus className="w-4 h-4" /> Enroll First Student
                    </button>
                </div>
            ) : viewMode === 'LIST' ? (
                /* DEFAULT LIST VIEW TABLE */
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Student Name</th>
                                    <th className="p-3">Admission No</th>
                                    <th className="p-3">Class / Stream</th>
                                    <th className="p-3">Campus Branch</th>
                                    <th className="p-3">Parent / Phone</th>
                                    <th className="p-3 text-right">Fee Balance</th>
                                    <th className="p-3 text-center">Attendance</th>
                                    <th className="p-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filtered.map((s, idx) => {
                                    const sName = s.fullName || (s as any).name || 'Student';
                                    const sRoll = s.admissionNo || (s as any).rollNo || 'N/A';
                                    const sParent = s.parentName || (s as any).guardianName || 'N/A';
                                    const sPhone = s.parentPhone || (s as any).phone || 'N/A';
                                    const sBalance = s.feesBalance ?? (s as any).balanceGHS ?? 0;
                                    const sAttendance = s.attendancePercent ?? 100;
                                    const sPhoto = s.photoUrl || '';

                                    return (
                                        <tr key={s.id || (s as any)._id || `std-list-${idx}`} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="p-3">
                                                <div className="flex items-center gap-2.5">
                                                    {sPhoto ? (
                                                        <img src={sPhoto} alt={sName} className="w-8 h-8 rounded-xl object-cover border border-sky-600 shrink-0" />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-xl bg-sky-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                                                            {sName.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <span className="font-bold text-slate-900 dark:text-slate-100">{sName}</span>
                                                </div>
                                            </td>
                                            <td className="p-3 font-mono font-bold text-sky-800 dark:text-sky-400">{sRoll}</td>
                                            <td className="p-3 font-medium text-slate-700 dark:text-slate-300">{s.level} ({s.classStream})</td>
                                            <td className="p-3 text-slate-500">{s.branchName}</td>
                                            <td className="p-3">
                                                <div className="font-semibold text-slate-800 dark:text-slate-200">{sParent}</div>
                                                <div className="text-[10px] text-sky-700 dark:text-sky-400 font-mono">{sPhone}</div>
                                            </td>
                                            <td className="p-3 text-right font-mono font-bold">
                                                <span className={sBalance > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-sky-700 dark:text-sky-400'}>
                                                    GHS {sBalance.toLocaleString()}
                                                </span>
                                            </td>
                                            <td className="p-3 text-center font-mono font-bold text-slate-800 dark:text-slate-200">{sAttendance}%</td>
                                            <td className="p-3 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedStudent(s);
                                                            setShowIdCardModal(true);
                                                        }}
                                                        className="px-2.5 py-1 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 border border-amber-200 dark:border-amber-900/40 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap flex items-center gap-1"
                                                    >
                                                        <CreditCard className="w-3 h-3" /> ID Card
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedStudent(s);
                                                            setShowProfileModal(true);
                                                        }}
                                                        className="px-2.5 py-1 bg-sky-800 hover:bg-sky-900 text-white rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap flex items-center gap-1"
                                                    >
                                                        <Eye className="w-3 h-3" /> Profile
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* GRID VIEW CARDS */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map((s, idx) => {
                        const sName = s.fullName || (s as any).name || 'Student';
                        const sRoll = s.admissionNo || (s as any).rollNo || 'N/A';
                        const sParent = s.parentName || (s as any).guardianName || 'N/A';
                        const sPhone = s.parentPhone || (s as any).phone || 'N/A';
                        const sBalance = s.feesBalance ?? (s as any).balanceGHS ?? 0;
                        const sAttendance = s.attendancePercent ?? 100;
                        const sPhoto = s.photoUrl || '';

                        return (
                            <div
                                key={s.id || (s as any)._id || `std-card-${idx}`}
                                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-4 relative"
                            >
                                <div className="flex items-start gap-4">
                                    {sPhoto ? (
                                        <img
                                            src={sPhoto}
                                            alt={sName}
                                            className="w-14 h-14 rounded-2xl object-cover border-2 border-sky-800 dark:border-sky-500 shadow"
                                        />
                                    ) : (
                                        <div className="w-14 h-14 rounded-2xl bg-sky-900 text-white flex items-center justify-center text-lg font-bold border-2 border-sky-700 shadow shrink-0">
                                            {sName.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-[10px] font-mono font-bold bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-300 px-2 py-0.5 rounded uppercase">
                                            {sRoll}
                                        </span>
                                        <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
                                            {sName}
                                        </h3>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block">
                                            {s.level} ({s.classStream})
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl text-xs font-sans border border-slate-100 dark:border-slate-800">
                                    <div>
                                        <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-semibold uppercase">Fee Balance</span>
                                        <strong className={sBalance > 0 ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-sky-700 dark:text-sky-400 font-bold'}>
                                            GHS {sBalance.toLocaleString()}
                                        </strong>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-semibold uppercase">Attendance</span>
                                        <strong className="text-slate-800 dark:text-slate-100 font-bold">{sAttendance}%</strong>
                                    </div>
                                </div>

                                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400 dark:text-slate-500">Parent / Guardian:</span>
                                        <span className="font-bold text-slate-800 dark:text-slate-200">{sParent}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400 dark:text-slate-500">Parent Phone:</span>
                                        <span className="font-semibold text-sky-800 dark:text-sky-400">{sPhone}</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                                    <button
                                        onClick={() => {
                                            setSelectedStudent(s);
                                            setShowIdCardModal(true);
                                        }}
                                        className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-900/40 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                                    >
                                        <CreditCard className="w-3.5 h-3.5" /> ID Card
                                    </button>

                                    <button
                                        onClick={() => {
                                            setSelectedStudent(s);
                                            setShowProfileModal(true);
                                        }}
                                        className="px-3 py-1.5 bg-sky-800 dark:bg-sky-700 hover:bg-sky-900 dark:hover:bg-sky-600 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                                    >
                                        <Eye className="w-3.5 h-3.5" /> View Profile
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Student Full Profile Modal */}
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
                                        className="w-16 h-16 rounded-2xl object-cover border-2 border-pink-400 shadow-md"
                                    />
                                ) : (
                                    <div className="w-16 h-16 rounded-2xl bg-sky-900 text-white flex items-center justify-center text-xl font-bold border-2 border-pink-400 shadow-md shrink-0">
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
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Gender</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.gender || 'Male'}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Campus Branch</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.branchName}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Date of Birth</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.dateOfBirth || '2014-06-15'}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Attendance Rate</span>
                                    <span className="font-bold text-sky-700 dark:text-sky-400">{selectedStudent.attendancePercent ?? 100}%</span>
                                </div>
                            </div>

                            <div className="space-y-2 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs">Parent & Emergency Contact</h4>
                                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                                    <span className="text-slate-400 font-medium">Guardian Name</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.parentName}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-700">
                                    <span className="text-slate-400 font-medium">Contact Phone</span>
                                    <span className="font-mono font-bold text-sky-700 dark:text-sky-400">{selectedStudent.parentPhone}</span>
                                </div>
                                <div className="flex justify-between py-1">
                                    <span className="text-slate-400 font-medium">Emergency Line</span>
                                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{selectedStudent.emergencyPhone || selectedStudent.parentPhone}</span>
                                </div>
                            </div>

                            <div className="p-4 bg-sky-50 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-800/50 flex justify-between items-center">
                                <div>
                                    <span className="text-[10px] text-sky-800 dark:text-sky-400 uppercase font-bold block">Outstanding Tuition Balance</span>
                                    <span className="text-base font-black text-sky-900 dark:text-sky-300 font-mono">
                                        GHS {(selectedStudent.feesBalance ?? 0).toLocaleString()}
                                    </span>
                                </div>
                                <span className={`px-3 py-1 rounded-xl text-xs font-bold ${selectedStudent.feesBalance === 0 ? 'bg-sky-200 text-sky-900' : 'bg-amber-100 text-amber-800'}`}>
                                    {selectedStudent.feesBalance === 0 ? 'Clear Balance' : 'Payment Due'}
                                </span>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <button
                                onClick={() => {
                                    setShowProfileModal(false);
                                    setShowIdCardModal(true);
                                }}
                                className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 border-b-2 border-pink-700"
                            >
                                <CreditCard className="w-4 h-4" /> View Digital ID
                            </button>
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

            {/* QR Code Digital Student ID Card Modal */}
            {showIdCardModal && selectedStudent && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full shadow-2xl p-6 space-y-4 font-sans text-center border-4 border-sky-900 dark:border-sky-700 relative">
                        <div className="bg-sky-950 dark:bg-sky-950 -mx-6 -mt-6 p-4 text-white rounded-t-2xl">
                            <h4 className="font-serif font-extrabold text-sm tracking-wide">DL SCHOOLS GHANA</h4>
                            <span className="text-[9px] uppercase tracking-widest text-pink-400 block font-bold">Official Student ID Pass</span>
                        </div>

                        <div className="relative mx-auto w-24 h-24 rounded-2xl overflow-hidden border-2 border-pink-400 shadow-md flex items-center justify-center bg-sky-950">
                            {selectedStudent.photoUrl ? (
                                <img src={selectedStudent.photoUrl} alt={selectedStudent.fullName} className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-white text-3xl font-extrabold">{selectedStudent.fullName?.charAt(0)?.toUpperCase()}</div>
                            )}
                        </div>

                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-slate-100">{selectedStudent.fullName}</h3>
                            <span className="text-xs font-mono font-bold text-sky-800 dark:text-sky-400 block">{selectedStudent.admissionNo}</span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{selectedStudent.level} • {selectedStudent.branchName}</span>
                        </div>

                        {/* Simulated QR Code SVG */}
                        <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 inline-block mx-auto">
                            <div className="w-28 h-28 bg-slate-900 p-2 rounded-xl flex flex-col items-center justify-center text-white text-[8px] font-mono">
                                <QrCode className="w-20 h-20 text-amber-400" />
                                <span>SCAN VERIFY</span>
                            </div>
                        </div>

                        <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">
                            Emergency Contact: {selectedStudent.emergencyPhone || selectedStudent.parentPhone}
                        </p>

                        <button
                            onClick={() => setShowIdCardModal(false)}
                            className="w-full py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-xl font-bold text-xs hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                        >
                            Close ID Badge
                        </button>
                    </div>
                </div>
            )}

            {/* Add Student Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form
                        onSubmit={handleEnrollStudent}
                        className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden font-sans border border-slate-100 dark:border-slate-800"
                    >
                        <div className="bg-sky-950 text-white p-6">
                            <h3 className="font-serif text-lg font-bold">Enroll New Student into SIS</h3>
                            <p className="text-xs text-sky-300 mt-0.5">
                                Register student records and auto-generate roll number
                            </p>
                        </div>

                        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs text-slate-800 dark:text-slate-200">
                            <ImageUploader
                                value={photoUrl}
                                onChange={(url) => setPhotoUrl(url)}
                                type="passport"
                                label="Student Passport Photo"
                                description="Upload passport photo (automatically saved directly to Cloudinary cloud storage)"
                            />

                            <ValidatedInput
                                label="Student Full Name"
                                required
                                value={fullName}
                                onValueChange={setFullName}
                                validator={(val) => validateName(val, 'Student Full Name')}
                                placeholder="e.g. Ezekiel Amankwah Owusu"
                            />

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
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Campus Branch</label>
                                <select
                                    value={branchId}
                                    onChange={(e) => setBranchId(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                >
                                    {branches.map((b, idx) => (
                                        <option key={b.id || (b as any)._id || `sis-form-br-${idx}`} value={b.id || (b as any)._id}>
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <ValidatedInput
                                label="Parent Full Name"
                                required
                                value={parentName}
                                onValueChange={setParentName}
                                validator={(val) => validateName(val, 'Parent Full Name')}
                                placeholder="e.g. Mr. Kojo Owusu"
                            />

                            <ValidatedInput
                                label="Parent Phone Number"
                                required
                                value={parentPhone}
                                onValueChange={setParentPhone}
                                validator={validateGhanaPhone}
                                placeholder="0244123456 or +233244123456"
                            />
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
                                className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold transition-colors shadow border-b-2 border-pink-700"
                            >
                                Complete Enrollment
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Success & Confirmation Modal Card */}
            {createdSuccessStudent && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-sky-500/30 font-sans space-y-5 animate-in fade-in zoom-in-95">
                        <div className="w-14 h-14 bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>

                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Student Enrolled Successfully!</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Student record persisted to database and roll number generated.
                            </p>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                                <span className="text-slate-400 font-medium">Roll / Admission No</span>
                                <span className="font-mono font-bold text-sky-700 dark:text-sky-400 px-2 py-0.5 bg-sky-50 dark:bg-sky-950 rounded">{createdSuccessStudent.admissionNo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Full Name</span>
                                <span className="font-semibold text-slate-900 dark:text-white">{createdSuccessStudent.fullName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Class & Stream</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStudent.level} ({createdSuccessStudent.classStream})</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Campus</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStudent.branchName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Guardian Phone</span>
                                <span className="font-mono text-slate-700 dark:text-slate-300">{createdSuccessStudent.parentPhone}</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCreatedSuccessStudent(null)}
                                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                            >
                                Dismiss
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedStudent(createdSuccessStudent);
                                    setCreatedSuccessStudent(null);
                                    setShowProfileModal(true);
                                }}
                                className="flex-1 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold transition shadow-md cursor-pointer border-b-2 border-pink-700"
                            >
                                View Student Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
