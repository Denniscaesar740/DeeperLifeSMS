import React, { useState, useEffect } from 'react';
import {
    Users,
    Search,
    Plus,
    Building2,
    Mail,
    Phone,
    DollarSign,
    CheckCircle2,
    Eye,
    X,
    UserPlus,
    Briefcase,
    BookOpen,
    Loader2
} from 'lucide-react';
import { Staff, Branch } from '../../types';
import { api } from '../../lib/api';
import { useModal } from '../../context/ModalContext';

interface SuperAdminStaffDirectoryPageProps {
    branches?: Branch[];
}

const STAFF_CACHE_KEY = 'dl_staff_directory_cache';

function readCachedStaff(): Staff[] {
    try {
        const raw = sessionStorage.getItem(STAFF_CACHE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch { }
    return [];
}

function writeCachedStaff(list: Staff[]) {
    try {
        sessionStorage.setItem(STAFF_CACHE_KEY, JSON.stringify(list));
    } catch { }
}

export function SuperAdminStaffDirectoryPage({ branches = [] }: SuperAdminStaffDirectoryPageProps) {
    const { showAlert } = useModal();
    const initialCached = readCachedStaff();
    const [staffList, setStaffList] = useState<Staff[]>(initialCached);
    const [isLoading, setIsLoading] = useState(initialCached.length === 0);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedBranch, setSelectedBranch] = useState('ALL');
    const [selectedDepartment, setSelectedDepartment] = useState('ALL');
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

    // Modals
    const [showOnboardModal, setShowOnboardModal] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [createdSuccessStaff, setCreatedSuccessStaff] = useState<Staff | null>(null);

    // Form State for New Staff
    const [fullName, setFullName] = useState('');
    const [gender, setGender] = useState<'Male' | 'Female'>('Male');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [jobTitle, setJobTitle] = useState('Senior Subject Teacher');
    const [department, setDepartment] = useState('Mathematics & STEM');
    const [branchId, setBranchId] = useState(branches[0]?.id || 'br-accra');
    const [employmentType, setEmploymentType] = useState<'Full-Time' | 'Part-Time' | 'Contract'>('Full-Time');
    const [salaryGHS, setSalaryGHS] = useState(3800);
    const [classesAssigned, setClassesAssigned] = useState('JHS 1 Gold, JHS 2 Grace');
    const [subjectsAssigned, setSubjectsAssigned] = useState('Mathematics, Integrated Science');

    const safeBranches = branches || [];

    // Fetch Staff from API on mount (stale-while-revalidate using session cache)
    useEffect(() => {
        let isMounted = true;
        async function loadStaff() {
            if (staffList.length === 0) setIsLoading(true);
            try {
                const res = await api.hr.getStaff();
                if (isMounted && res && Array.isArray(res.staff)) {
                    setStaffList(res.staff);
                    writeCachedStaff(res.staff);
                    setErrorMsg('');
                }
            } catch (err: any) {
                console.error('Failed to load staff list from server:', err);
                if (isMounted && staffList.length === 0) {
                    setErrorMsg(err.message || 'Failed to load staff directory from server.');
                }
            } finally {
                if (isMounted) setIsLoading(false);
            }
        }
        loadStaff();
        return () => { isMounted = false; };
    }, []);

    // Filtering logic with safe property fallbacks
    const filteredStaff = staffList.filter(s => {
        const sName = s.fullName || (s as any).name || '';
        const sNo = s.staffNo || (s as any).id || '';
        const sTitle = s.jobTitle || (s as any).title || '';
        const sDept = s.department || '';

        const matchesSearch =
            sName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            sNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            sTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
            sDept.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesBranch = selectedBranch === 'ALL' || s.branchId === selectedBranch;
        const matchesDepartment = selectedDepartment === 'ALL' || s.department === selectedDepartment;
        return matchesSearch && matchesBranch && matchesDepartment;
    });

    // Metrics
    const totalStaff = staffList.length;
    const activeStaff = staffList.filter(s => s.status === 'ACTIVE' || !s.status).length;
    const totalMonthlyPayroll = staffList.reduce((acc, s) => acc + (s.salaryGHS ?? (s as any).salary ?? 0), 0);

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
            const branchObj = safeBranches.find(b => b.id === branchId) || safeBranches[0] || { id: 'br-accra', name: 'Accra Central Campus (Dansoman)' };

            const payload = {
                fullName,
                gender,
                phone,
                email,
                jobTitle,
                department,
                branchId: branchObj.id,
                branchName: branchObj.name,
                employmentType,
                salaryGHS: Number(salaryGHS),
                classesAssigned: classesAssigned.split(',').map(c => c.trim()),
                subjectsAssigned: subjectsAssigned.split(',').map(s => s.trim()),
                status: 'ACTIVE',
            };

            const res = await api.hr.createStaff(payload);
            const created = res.staff || res;
            const nextList = [created, ...staffList];
            setStaffList(nextList);
            writeCachedStaff(nextList);
            setShowOnboardModal(false);
            setCreatedSuccessStaff(created);
            setFullName('');
            setPhone('');
            setEmail('');
        } catch (err: any) {
            console.error('Failed to save staff:', err);
            setErrorMsg(err.message || 'Failed to save staff member to server.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Header Section */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 lg:p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                    <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                        Staff & Faculty Directory
                    </h1>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Manage teaching staff, administrative personnel, campus deployments, and basic payroll allocations.
                    </p>
                </div>

                <button
                    onClick={() => setShowOnboardModal(true)}
                    className="px-3.5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-extrabold text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer border-b-2 border-pink-700"
                >
                    <UserPlus className="w-4 h-4" /> Onboard New Staff
                </button>
            </div>

            {/* KPI Metric Tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block">Total Staff Members</span>
                    <span className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 block">{totalStaff}</span>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">Across {safeBranches.length} campus branches</span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block">Active Status</span>
                    <span className="text-xl font-bold text-sky-700 dark:text-sky-400 mt-0.5 block">{activeStaff} / {totalStaff}</span>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">Currently on active duty</span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block">Monthly Basic Payroll</span>
                    <span className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 block">GHS {totalMonthlyPayroll.toLocaleString()}</span>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">Base salary allocation pool</span>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 block">Campus Branches</span>
                    <span className="text-xl font-bold text-slate-900 dark:text-white mt-0.5 block">{safeBranches.length}</span>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">National school network</span>
                </div>
            </div>

            {/* Filter & Toolbar */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between text-xs">
                <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Filter staff by name, ID, title, or subject..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={selectedBranch}
                        onChange={(e) => setSelectedBranch(e.target.value)}
                        className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-medium focus:outline-none"
                    >
                        <option value="ALL">All Branches</option>
                        {safeBranches.map(b => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </select>

                    <select
                        value={selectedDepartment}
                        onChange={(e) => setSelectedDepartment(e.target.value)}
                        className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-medium focus:outline-none"
                    >
                        <option value="ALL">All Departments</option>
                        <option value="Mathematics & STEM">Mathematics & STEM</option>
                        <option value="Languages & Science">Languages & Science</option>
                        <option value="Humanities & Social Studies">Humanities</option>
                        <option value="Primary Division">Primary Division</option>
                        <option value="Administration">Administration</option>
                    </select>

                    <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`px-3 py-1 rounded font-medium transition ${viewMode === 'grid' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
                        >
                            Grid
                        </button>
                        <button
                            onClick={() => setViewMode('table')}
                            className={`px-3 py-1 rounded font-medium transition ${viewMode === 'table' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
                        >
                            Table
                        </button>
                    </div>
                </div>
            </div>

            {/* Loading State */}
            {isLoading ? (
                <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
                    <span>Fetching staff directory from database...</span>
                </div>
            ) : filteredStaff.length === 0 ? (
                <div className="text-center py-12 text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p className="font-semibold text-slate-700 dark:text-slate-300">No staff members found matching criteria</p>
                    <p className="text-xs mt-0.5">Try clearing or adjusting search filters.</p>
                </div>
            ) : viewMode === 'grid' ? (
                /* Grid View Redesign */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredStaff.map((stf, idx) => {
                        const sName = stf.fullName || (stf as any).name || 'Staff Member';
                        const sNo = stf.staffNo || (stf as any).id || `STF-${idx + 1}`;
                        const sTitle = stf.jobTitle || (stf as any).title || 'Teacher';
                        const sDept = stf.department || 'Academic';
                        const sBranch = stf.branchName || 'Accra Central';
                        const sEmp = stf.employmentType || 'Full-Time';
                        const sSalary = stf.salaryGHS ?? (stf as any).salary ?? 0;
                        const classes = Array.isArray(stf.classesAssigned) ? stf.classesAssigned : (Array.isArray((stf as any).classes) ? (stf as any).classes : []);
                        const subjects = Array.isArray(stf.subjectsAssigned) ? stf.subjectsAssigned : (Array.isArray((stf as any).subjects) ? (stf as any).subjects : []);

                        const initials = sName.trim().split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
                        const colorBgs = ['bg-sky-600', 'bg-indigo-600', 'bg-pink-600', 'bg-emerald-600', 'bg-purple-600', 'bg-teal-600'];
                        const avatarBg = colorBgs[idx % colorBgs.length];

                        return (
                            <div
                                key={stf.id || (stf as any)._id || idx}
                                className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-3.5 group"
                            >
                                <div className="space-y-3">
                                    {/* Card Top: Avatar + Status + ID */}
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full ${avatarBg} text-white font-extrabold flex items-center justify-center text-xs shadow-sm ring-2 ring-white dark:ring-slate-800`}>
                                                {initials}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-tight group-hover:text-sky-600 transition-colors">
                                                    {sName}
                                                </h3>
                                                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                    {sTitle}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold">
                                            {sNo}
                                        </span>
                                    </div>

                                    {/* Dept & Branch Box */}
                                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                        <div>
                                            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Department</span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">{sDept}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Campus</span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">{sBranch}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Type</span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200 block">{sEmp}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Salary</span>
                                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 block">GHS {Number(sSalary).toLocaleString()}</span>
                                        </div>
                                    </div>

                                    {/* Classes & Subjects */}
                                    {(classes.length > 0 || subjects.length > 0) && (
                                        <div className="space-y-1">
                                            <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                                Assigned Duties
                                            </span>
                                            <div className="flex flex-wrap gap-1">
                                                {classes.map((c: string, i: number) => (
                                                    <span key={i} className="bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 text-[10px] px-2 py-0.5 rounded-md font-semibold border border-sky-200/60 dark:border-sky-800/60">
                                                        {c}
                                                    </span>
                                                ))}
                                                {subjects.map((s: string, i: number) => (
                                                    <span key={i} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] px-2 py-0.5 rounded-md font-medium">
                                                        {s}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Footer Action Links */}
                                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                                    <button
                                        onClick={() => setSelectedStaff(stf)}
                                        className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                                    >
                                        <Eye className="w-3.5 h-3.5" /> View Dossier
                                    </button>
                                    {stf.phone && (
                                        <a
                                            href={`tel:${stf.phone}`}
                                            className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 transition"
                                            title={`Call ${stf.phone}`}
                                        >
                                            <Phone className="w-3.5 h-3.5" />
                                        </a>
                                    )}
                                    {stf.email && (
                                        <a
                                            href={`mailto:${stf.email}`}
                                            className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 transition"
                                            title={`Email ${stf.email}`}
                                        >
                                            <Mail className="w-3.5 h-3.5" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* Table View Redesign */
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
                                <tr>
                                    <th className="p-3">Staff ID</th>
                                    <th className="p-3">Faculty / Staff Member</th>
                                    <th className="p-3">Role & Department</th>
                                    <th className="p-3">Campus Branch</th>
                                    <th className="p-3 text-right">Basic Salary</th>
                                    <th className="p-3 text-center">Status</th>
                                    <th className="p-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredStaff.map((stf, idx) => {
                                    const sName = stf.fullName || (stf as any).name || 'Staff Member';
                                    const sNo = stf.staffNo || (stf as any).id || `STF-${idx + 1}`;
                                    const sTitle = stf.jobTitle || (stf as any).title || 'Teacher';
                                    const sDept = stf.department || 'Academic';
                                    const sBranch = stf.branchName || 'Accra Central';
                                    const sSalary = stf.salaryGHS ?? (stf as any).salary ?? 0;

                                    const initials = sName.trim().split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
                                    const colorBgs = ['bg-sky-600', 'bg-indigo-600', 'bg-pink-600', 'bg-emerald-600', 'bg-purple-600', 'bg-teal-600'];
                                    const avatarBg = colorBgs[idx % colorBgs.length];

                                    return (
                                        <tr key={stf.id || (stf as any)._id || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                                            <td className="p-3 font-mono font-bold text-sky-700 dark:text-sky-400 whitespace-nowrap">{sNo}</td>
                                            <td className="p-3">
                                                <div className="flex items-center gap-2.5">
                                                    <div className={`w-8 h-8 rounded-full ${avatarBg} text-white font-bold flex items-center justify-center text-[11px] shrink-0`}>
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-slate-900 dark:text-white block">{sName}</span>
                                                        <span className="text-[11px] text-slate-400 font-normal block">{stf.email || 'No email registered'}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-3">
                                                <span className="font-bold text-slate-800 dark:text-slate-200 block">{sTitle}</span>
                                                <span className="text-[10px] text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-medium inline-block mt-0.5">{sDept}</span>
                                            </td>
                                            <td className="p-3 text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">{sBranch}</td>
                                            <td className="p-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                                GHS {Number(sSalary).toLocaleString()}
                                            </td>
                                            <td className="p-3 text-center whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                    Active
                                                </span>
                                            </td>
                                            <td className="p-3 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        onClick={() => setSelectedStaff(stf)}
                                                        className="px-3 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:hover:bg-sky-900 dark:text-sky-300 rounded-lg text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 border border-sky-200/80 dark:border-sky-800"
                                                    >
                                                        <Eye className="w-3.5 h-3.5" /> View Details
                                                    </button>
                                                    {stf.phone && (
                                                        <a
                                                            href={`tel:${stf.phone}`}
                                                            className="p-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 rounded-lg transition"
                                                            title={`Call ${stf.phone}`}
                                                        >
                                                            <Phone className="w-3 h-3" />
                                                        </a>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal: Onboard New Staff */}
            {showOnboardModal && (
                <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleOnboardSubmit}
                        className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden font-sans border border-slate-200 dark:border-slate-800"
                    >
                        <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
                            <div>
                                <h3 className="text-base font-semibold">Onboard New Faculty & Staff</h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Add staff member record to national database
                                </p>
                            </div>
                            <button type="button" onClick={() => setShowOnboardModal(false)} className="p-1 hover:bg-white/10 rounded">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>

                        <div className="p-5 space-y-3.5 text-xs text-slate-800 dark:text-slate-200 max-h-[75vh] overflow-y-auto">
                            <div>
                                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Mr. Samuel Adjei"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Gender</label>
                                    <select
                                        value={gender}
                                        onChange={(e) => setGender(e.target.value as any)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Employment Type</label>
                                    <select
                                        value={employmentType}
                                        onChange={(e) => setEmploymentType(e.target.value as any)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg"
                                    >
                                        <option value="Full-Time">Full-Time</option>
                                        <option value="Part-Time">Part-Time</option>
                                        <option value="Contract">Contract</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Phone Number *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="+233 24 000 0000"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="s.adjei@dlschools.edu.gh"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Job Title</label>
                                    <input
                                        type="text"
                                        value={jobTitle}
                                        onChange={(e) => setJobTitle(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                                    <select
                                        value={department}
                                        onChange={(e) => setDepartment(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg"
                                    >
                                        <option value="Mathematics & STEM">Mathematics & STEM</option>
                                        <option value="Languages & Science">Languages & Science</option>
                                        <option value="Humanities & Social Studies">Humanities</option>
                                        <option value="Primary Division">Primary Division</option>
                                        <option value="Administration">Administration</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Campus Branch</label>
                                    <select
                                        value={branchId}
                                        onChange={(e) => setBranchId(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg"
                                    >
                                        {safeBranches.map(b => (
                                            <option key={b.id} value={b.id}>{b.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Monthly Basic Salary (GHS)</label>
                                    <input
                                        type="number"
                                        value={salaryGHS}
                                        onChange={(e) => setSalaryGHS(Number(e.target.value))}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg font-mono"
                                    />
                                </div>
                            </div>
                        </div>

                        {errorMsg && (
                            <div className="mx-5 my-2 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-xs">
                                {errorMsg}
                            </div>
                        )}

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowOnboardModal(false)}
                                disabled={isSaving}
                                className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg font-medium transition disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-extrabold transition flex items-center gap-2 disabled:opacity-50 cursor-pointer border-b-2 border-pink-700"
                            >
                                {isSaving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Saving Staff...
                                    </>
                                ) : (
                                    'Complete Onboarding'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Staff Profile Drawer */}
            {selectedStaff && (
                <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden font-sans border border-slate-200 dark:border-slate-800">
                        <div className="bg-slate-900 text-white p-5 relative">
                            <button
                                onClick={() => setSelectedStaff(null)}
                                className="absolute right-4 top-4 p-1 hover:bg-white/10 rounded text-slate-400"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <div>
                                <span className="text-[11px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                    {selectedStaff.staffNo || (selectedStaff as any).id || 'STF'}
                                </span>
                                <h3 className="text-lg font-semibold text-white mt-1">{selectedStaff.fullName || (selectedStaff as any).name}</h3>
                                <p className="text-xs text-slate-400 mt-0.5">{selectedStaff.jobTitle || (selectedStaff as any).title}</p>
                            </div>
                        </div>

                        <div className="p-5 space-y-4 text-xs text-slate-700 dark:text-slate-300">
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                                <div>
                                    <span className="text-slate-400 block text-[11px]">Department</span>
                                    <span className="font-medium text-slate-900 dark:text-white">{selectedStaff.department || 'Academic'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block text-[11px]">Campus Branch</span>
                                    <span className="font-medium text-slate-900 dark:text-white">{selectedStaff.branchName || 'Accra Central'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block text-[11px]">Employment</span>
                                    <span className="font-medium text-slate-800 dark:text-slate-200">{selectedStaff.employmentType || 'Full-Time'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block text-[11px]">Basic Salary</span>
                                    <span className="font-semibold text-sky-700 dark:text-sky-400">GHS {Number(selectedStaff.salaryGHS ?? (selectedStaff as any).salary ?? 0).toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <h4 className="font-semibold text-slate-900 dark:text-white text-xs">Contact Details</h4>
                                <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg flex items-center gap-2">
                                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                                    <span className="font-mono">{selectedStaff.phone || 'N/A'}</span>
                                </div>
                                <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-lg flex items-center gap-2">
                                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                                    <span className="font-mono">{selectedStaff.email || 'N/A'}</span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <h4 className="font-semibold text-slate-900 dark:text-white text-xs">Academic Load</h4>
                                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg space-y-1">
                                    <p><strong className="text-slate-500 font-normal">Classes:</strong> {(Array.isArray(selectedStaff.classesAssigned) ? selectedStaff.classesAssigned : (Array.isArray((selectedStaff as any).classes) ? (selectedStaff as any).classes : [])).join(', ') || 'None assigned'}</p>
                                    <p><strong className="text-slate-500 font-normal">Subjects:</strong> {(Array.isArray(selectedStaff.subjectsAssigned) ? selectedStaff.subjectsAssigned : (Array.isArray((selectedStaff as any).subjects) ? (selectedStaff as any).subjects : [])).join(', ') || 'None assigned'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                                onClick={() => setSelectedStaff(null)}
                                className="px-4 py-2 bg-slate-800 text-white rounded-lg font-medium text-xs hover:bg-slate-700 transition cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success & Confirmation Modal Card */}
            {createdSuccessStaff && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-sky-500/30 font-sans space-y-5 animate-in fade-in zoom-in-95">
                        <div className="w-14 h-14 bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>

                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Staff Member Onboarded!</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Record successfully created and saved to MongoDB database.
                            </p>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                                <span className="text-slate-400 font-medium">Staff ID</span>
                                <span className="font-mono font-bold text-sky-700 dark:text-sky-400 px-2 py-0.5 bg-sky-50 dark:bg-sky-950 rounded">{createdSuccessStaff.staffNo || (createdSuccessStaff as any).id}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Full Name</span>
                                <span className="font-semibold text-slate-900 dark:text-white">{createdSuccessStaff.fullName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Job Title</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStaff.jobTitle}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Department</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStaff.department}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400 font-medium">Campus</span>
                                <span className="text-slate-700 dark:text-slate-300">{createdSuccessStaff.branchName}</span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCreatedSuccessStaff(null)}
                                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                            >
                                Dismiss
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedStaff(createdSuccessStaff);
                                    setCreatedSuccessStaff(null);
                                }}
                                className="flex-1 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold transition shadow-md cursor-pointer border-b-2 border-pink-700"
                            >
                                View Full Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
