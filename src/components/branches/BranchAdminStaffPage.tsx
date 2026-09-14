import React, { useState, useEffect } from 'react';
import {
    Users, GraduationCap, CheckCircle2, Clock, AlertCircle,
    Calendar, BookOpen, Phone, Mail, Building2, Award, Star, Loader2, Plus, Search, Eye, X, UserPlus
} from 'lucide-react';
import { api } from '../../lib/api';

import { useModal } from '../../context/ModalContext';

interface BranchAdminStaffPageProps {
    onNavigateTab: (tab: string) => void;
}

export function BranchAdminStaffPage({ onNavigateTab }: BranchAdminStaffPageProps) {
    const { showAlert } = useModal();
    const [staffMembers, setStaffMembers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
    const [showOnboardModal, setShowOnboardModal] = useState(false);
    const [createdSuccessStaff, setCreatedSuccessStaff] = useState<any | null>(null);
    const [errorMsg, setErrorMsg] = useState('');

    // Form fields for branch onboarding
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [jobTitle, setJobTitle] = useState('Subject Teacher');
    const [department, setDepartment] = useState('Mathematics & STEM');
    const [salaryGHS, setSalaryGHS] = useState(3800);

    useEffect(() => {
        let isMounted = true;
        async function loadStaff() {
            setIsLoading(true);
            try {
                const res = await api.hr.getStaff();
                if (isMounted && res && res.staff) {
                    setStaffMembers(res.staff);
                }
            } catch (err) {
                console.error('Failed to load campus staff list:', err);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        }
        loadStaff();
        return () => { isMounted = false; };
    }, []);

    const filteredStaff = staffMembers.filter(s => {
        const name = s.fullName || s.name || '';
        const title = s.jobTitle || s.title || '';
        const staffNo = s.staffNo || '';
        return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            staffNo.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const activeCount = staffMembers.filter(s => s.status === 'ACTIVE').length;
    const onLeaveCount = staffMembers.filter(s => s.status === 'ON_LEAVE' || s.status === 'LEAVE').length;
    const totalPayroll = staffMembers.reduce((sum, s) => sum + (s.salaryGHS || s.salary || 0), 0);

    const handleOnboardSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        if (!fullName || !phone || !email) {
            showAlert({
                title: 'Validation Error',
                message: 'Full Name, Phone, and Email are required fields.',
                variant: 'warning'
            });
            return;
        }

        setIsSaving(true);
        try {
            const payload = {
                fullName,
                phone,
                email,
                jobTitle,
                department,
                branchId: 'br-accra',
                branchName: 'Accra Central Campus (Dansoman)',
                employmentType: 'Full-Time',
                salaryGHS: Number(salaryGHS),
                classesAssigned: ['JHS 1 Gold'],
                subjectsAssigned: ['Integrated Science'],
                status: 'ACTIVE',
            };

            const res = await api.hr.createStaff(payload);
            const created = res.staff || res;
            setStaffMembers([created, ...staffMembers]);
            setShowOnboardModal(false);
            setCreatedSuccessStaff(created);
            setFullName('');
            setPhone('');
            setEmail('');
        } catch (err: any) {
            console.error('Failed to onboard staff:', err);
            setErrorMsg(err.message || 'Failed to save staff member.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-sky-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-pink-400 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <Building2 className="w-3.5 h-3.5" /> Campus Staff Directory
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            Teaching & Support Staff — Branch Register
                        </h1>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                            Accra Central Campus (Dansoman) • Staff Deployment, Schedules & Contact Directory
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowOnboardModal(true)}
                            className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs rounded-xl shadow transition-all cursor-pointer flex items-center gap-1.5 border-b-2 border-pink-700"
                        >
                            <UserPlus className="w-3.5 h-3.5" /> Onboard Staff
                        </button>
                        <button
                            onClick={() => onNavigateTab('hr_payroll')}
                            className="px-3 py-1.5 bg-sky-800 hover:bg-sky-700 text-white font-extrabold text-xs rounded-xl shadow transition-all cursor-pointer flex items-center gap-1.5"
                        >
                            <Calendar className="w-3.5 h-3.5" /> Campus Timetable
                        </button>
                    </div>
                </div>
            </div>

            {/* Campus Staff Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Total Staff</span>
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{staffMembers.length}</span>
                    <span className="text-[10px] text-slate-500 font-semibold block mt-1">On this campus</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Active / On Duty</span>
                    <span className="text-2xl font-extrabold text-sky-600">{activeCount}</span>
                    <span className="text-[10px] text-sky-600 font-semibold block mt-1">Currently teaching</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">On Leave</span>
                    <span className="text-2xl font-extrabold text-amber-600">{onLeaveCount}</span>
                    <span className="text-[10px] text-amber-600 font-semibold block mt-1">Approved absence</span>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 block">Monthly Payroll</span>
                    <span className="text-2xl font-extrabold text-indigo-600">GHS {totalPayroll.toLocaleString()}</span>
                    <span className="text-[10px] text-indigo-600 font-semibold block mt-1">Campus allocation</span>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search staff by name, title, or staff ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                </div>
            </div>

            {/* Staff List */}
            {isLoading ? (
                <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
                    <span>Loading campus staff members...</span>
                </div>
            ) : filteredStaff.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800">
                    <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No staff members found matching criteria.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredStaff.map((staff, idx) => {
                        const name = staff.fullName || staff.name || 'Staff Member';
                        const title = staff.jobTitle || staff.title || 'Teacher';
                        const salary = staff.salaryGHS || staff.salary || 0;
                        const classes: string[] = staff.classesAssigned || staff.classes || [];
                        const statusStr = staff.status || 'ACTIVE';

                        return (
                            <div key={staff.id || staff._id || staff.staffNo || idx} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all">
                                <div className="flex flex-col lg:flex-row justify-between gap-4">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-600 to-sky-900 text-white flex items-center justify-center font-bold text-sm font-serif flex-shrink-0">
                                            {name.split(' ').slice(0, 2).map((w: string) => w[0]).join('')}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{name}</h3>
                                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">{staff.staffNo}</span>
                                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${statusStr === 'ACTIVE' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'
                                                    }`}>{statusStr.replace('_', ' ')}</span>
                                                <span className="text-[9px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{staff.employmentType || 'Full-Time'}</span>
                                            </div>
                                            <p className="text-[11px] text-slate-500 mt-0.5">{title} • {staff.department || 'Academic Division'}</p>
                                            <div className="flex items-center gap-4 mt-2">
                                                <span className="text-xs text-slate-600 flex items-center gap-1">
                                                    <Phone className="w-3 h-3 text-slate-400" /> {staff.phone || '+233 24 000 0000'}
                                                </span>
                                                <span className="text-xs text-slate-600 flex items-center gap-1">
                                                    <Mail className="w-3 h-3 text-slate-400" /> {staff.email || 'staff@dlschools.edu.gh'}
                                                </span>
                                            </div>
                                            {classes.length > 0 && (
                                                <div className="flex flex-wrap gap-1.5 mt-2">
                                                    {classes.map((cls: string) => (
                                                        <span key={cls} className="text-[10px] font-semibold bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-400 px-2 py-0.5 rounded-full border border-sky-100 dark:border-sky-800">{cls}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right flex-shrink-0 flex lg:flex-col justify-between items-end gap-2">
                                        <div>
                                            <span className="text-[10px] text-slate-500 block">Monthly Salary</span>
                                            <span className="text-sm font-extrabold text-slate-900 dark:text-white">GHS {Number(salary).toLocaleString()}</span>
                                        </div>
                                        <button
                                            onClick={() => setSelectedStaff(staff)}
                                            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1"
                                        >
                                            <Eye className="w-3.5 h-3.5 text-sky-600" /> View Profile
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Staff Profile Modal */}
            {selectedStaff && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden font-sans border border-slate-100 dark:border-slate-800">
                        <div className="bg-slate-900 text-white p-6 relative">
                            <button
                                onClick={() => setSelectedStaff(null)}
                                className="absolute right-4 top-4 p-1 hover:bg-white/10 rounded-lg text-slate-400"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <span className="text-[10px] font-mono font-bold bg-slate-800 text-pink-400 px-2 py-0.5 rounded">
                                {selectedStaff.staffNo}
                            </span>
                            <h3 className="font-serif text-xl font-bold text-white mt-1">{selectedStaff.fullName || selectedStaff.name}</h3>
                            <p className="text-xs text-slate-300 mt-0.5">{selectedStaff.jobTitle || selectedStaff.title}</p>
                        </div>

                        <div className="p-6 space-y-4 text-xs text-slate-800 dark:text-slate-200">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Department</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStaff.department || 'Academic'}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Campus</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStaff.branchName || 'Accra Central'}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Phone</span>
                                    <span className="font-mono font-bold text-sky-700 dark:text-sky-400">{selectedStaff.phone}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Monthly Salary</span>
                                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">GHS {Number(selectedStaff.salaryGHS || selectedStaff.salary || 0).toLocaleString()}</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                                onClick={() => setSelectedStaff(null)}
                                className="px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
                            >
                                Close Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Onboard Staff Modal */}
            {showOnboardModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form
                        onSubmit={handleOnboardSubmit}
                        className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden font-sans border border-slate-100 dark:border-slate-800"
                    >
                        <div className="bg-slate-900 text-white p-6">
                            <h3 className="font-serif text-lg font-bold">Onboard Campus Staff</h3>
                            <p className="text-xs text-slate-400 mt-0.5">
                                Add teacher or support staff record to campus database
                            </p>
                        </div>

                        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs text-slate-800 dark:text-slate-200">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Mr. Samuel Adjei"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="+233 24 000 0000"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="staff@dlschools.edu.gh"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Job Title</label>
                                    <input
                                        type="text"
                                        value={jobTitle}
                                        onChange={(e) => setJobTitle(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Department</label>
                                    <select
                                        value={department}
                                        onChange={(e) => setDepartment(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl"
                                    >
                                        <option value="Mathematics & STEM">Mathematics & STEM</option>
                                        <option value="Languages & Science">Languages & Science</option>
                                        <option value="Humanities & Social Studies">Humanities</option>
                                        <option value="Primary Division">Primary Division</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Monthly Salary (GHS)</label>
                                <input
                                    type="number"
                                    value={salaryGHS}
                                    onChange={(e) => setSalaryGHS(Number(e.target.value))}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl font-mono"
                                />
                            </div>
                        </div>

                        {errorMsg && (
                            <div className="mx-6 my-2 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl text-red-600 text-xs">
                                {errorMsg}
                            </div>
                        )}

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowOnboardModal(false)}
                                disabled={isSaving}
                                className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-xl font-bold transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold transition-colors shadow flex items-center gap-2 cursor-pointer border-b-2 border-pink-700"
                            >
                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Complete Onboarding'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Success Confirmation Modal */}
            {createdSuccessStaff && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-sky-500/30 font-sans space-y-5">
                        <div className="w-14 h-14 bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>

                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Staff Member Onboarded!</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Staff record created and saved to MongoDB backend.
                            </p>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                                <span className="text-slate-400 font-medium">Staff ID</span>
                                <span className="font-mono font-bold text-sky-700 dark:text-sky-400 px-2 py-0.5 bg-sky-50 dark:bg-sky-950 rounded">{createdSuccessStaff.staffNo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Full Name</span>
                                <span className="font-semibold text-slate-900 dark:text-white">{createdSuccessStaff.fullName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Job Title</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStaff.jobTitle}</span>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                onClick={() => setCreatedSuccessStaff(null)}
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
