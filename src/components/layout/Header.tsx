import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Bell, Moon, Sun, ChevronDown, UserCheck, Shield, Camera, Cloud, Users, Receipt, UserPlus, Building2, GraduationCap, X } from 'lucide-react';
import { User, RoleType, Branch, Student, FeeInvoice, AdmissionApplication, Staff } from '../../types';
import { AuthStore } from '../../lib/authStore';
import { ImageUploader } from '../common/ImageUploader';
import { api } from '../../lib/api';

interface HeaderProps {
    currentUser: User;
    branches: Branch[];
    students?: Student[];
    invoices?: FeeInvoice[];
    admissions?: AdmissionApplication[];
    activeBranchId: string;
    onSelectBranch: (branchId: string) => void;
    onNavigateTab?: (tab: string) => void;
    onRoleChange: (role: RoleType) => void;
    onLogout: () => void;
    searchTerm: string;
    onSearchChange: (term: string) => void;
    onToggleSidebar: () => void;
    onOpenNotifications: () => void;
    isDarkMode: boolean;
    onToggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
    currentUser,
    branches,
    students = [],
    invoices = [],
    admissions = [],
    activeBranchId,
    onSelectBranch,
    onNavigateTab,
    onRoleChange,
    onLogout,
    searchTerm,
    onSearchChange,
    onToggleSidebar,
    onOpenNotifications,
    isDarkMode,
    onToggleDarkMode,
}) => {

    const [showRoleDropdown, setShowRoleDropdown] = useState(false);
    const [showAvatarModal, setShowAvatarModal] = useState(false);
    const [showSearchResults, setShowSearchResults] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');
    const [isSavingAvatar, setIsSavingAvatar] = useState(false);
    const searchContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
                setShowSearchResults(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const searchResults = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return { students: [] as Student[], invoices: [] as FeeInvoice[], admissions: [] as AdmissionApplication[], branches: [] as Branch[], staff: [] as Staff[], total: 0 };

        let cachedStaff: Staff[] = [];
        try {
            const raw = sessionStorage.getItem('dl_staff_directory_cache');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) cachedStaff = parsed;
            }
        } catch { }

        const matchedStudents = students
            .filter((s) =>
                (s.fullName || '').toLowerCase().includes(q) ||
                (s.admissionNo || '').toLowerCase().includes(q) ||
                (s.parentName || '').toLowerCase().includes(q) ||
                (s.parentPhone || '').toLowerCase().includes(q) ||
                (s.level || '').toLowerCase().includes(q)
            )
            .slice(0, 5);

        const matchedInvoices = invoices
            .filter((i) =>
                (i.invoiceNo || '').toLowerCase().includes(q) ||
                (i.studentName || '').toLowerCase().includes(q) ||
                (i.status || '').toLowerCase().includes(q)
            )
            .slice(0, 4);

        const matchedAdmissions = admissions
            .filter((a) =>
                (a.applicantName || '').toLowerCase().includes(q) ||
                (a.applicationNo || '').toLowerCase().includes(q) ||
                (a.parentName || '').toLowerCase().includes(q) ||
                (a.parentPhone || '').toLowerCase().includes(q)
            )
            .slice(0, 4);

        const matchedBranches = branches
            .filter((b) =>
                (b.name || '').toLowerCase().includes(q) ||
                (b.city || '').toLowerCase().includes(q) ||
                ((b as any).code || '').toLowerCase().includes(q)
            )
            .slice(0, 3);

        const matchedStaff = cachedStaff
            .filter((st) =>
                (st.fullName || '').toLowerCase().includes(q) ||
                (st.staffNo || '').toLowerCase().includes(q) ||
                (st.department || '').toLowerCase().includes(q) ||
                (st.jobTitle || '').toLowerCase().includes(q)
            )
            .slice(0, 4);

        return {
            students: matchedStudents,
            invoices: matchedInvoices,
            admissions: matchedAdmissions,
            branches: matchedBranches,
            staff: matchedStaff,
            total:
                matchedStudents.length +
                matchedInvoices.length +
                matchedAdmissions.length +
                matchedBranches.length +
                matchedStaff.length,
        };
    }, [searchTerm, students, invoices, admissions, branches]);

    const handleSearchSelect = (tab: string) => {
        if (onNavigateTab) onNavigateTab(tab);
        setShowSearchResults(false);
    };

    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Escape') {
            setShowSearchResults(false);
            return;
        }
        if (e.key === 'Enter' && searchTerm.trim()) {
            if (searchResults.students.length > 0) handleSearchSelect('students');
            else if (searchResults.staff.length > 0) handleSearchSelect('teachers');
            else if (searchResults.invoices.length > 0) handleSearchSelect('finance');
            else if (searchResults.admissions.length > 0) handleSearchSelect('admissions');
            else if (searchResults.branches.length > 0) handleSearchSelect('branches');
        }
    };

    const handleSaveAvatar = async () => {
        setIsSavingAvatar(true);
        try {
            await api.profile.update({ avatarUrl });
            AuthStore.updateAvatar(avatarUrl);
            setShowAvatarModal(false);
        } catch (err) {
            console.error('Failed to update avatar in database:', err);
            AuthStore.updateAvatar(avatarUrl);
            setShowAvatarModal(false);
        } finally {
            setIsSavingAvatar(false);
        }
    };

    const roles: { role: RoleType; label: string }[] = [
        { role: 'SUPER_ADMIN', label: 'Super Administrator' },
        { role: 'BRANCH_ADMIN', label: 'Branch Admin' },
        { role: 'HEADTEACHER', label: 'Headteacher' },
        { role: 'TEACHER', label: 'Teacher' },
        { role: 'ACCOUNTANT', label: 'Accountant' },
        { role: 'CASHIER', label: 'Cashier' },
        { role: 'ADMISSIONS_OFFICER', label: 'Admissions Officer' },
        { role: 'PARENT', label: 'Parent Portal' },
        { role: 'STUDENT', label: 'Student Portal' },
        { role: 'AUDITOR', label: 'System Auditor' },
    ];

    return (
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm transition-colors duration-200">
            {/* Left Title & Branch Context */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onToggleSidebar}
                    className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Toggle Navigation Menu"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                    </svg>
                </button>

                <div>
                    <h1 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        Portal Console
                        <span className="text-slate-300 dark:text-slate-700 font-light">|</span>
                        {(currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'AUDITOR') ? (
                            <select
                                value={activeBranchId}
                                onChange={(e) => onSelectBranch(e.target.value)}
                                className="text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-sky-600 cursor-pointer"
                            >
                                <option value="ALL">All DL Ghana Branches (National)</option>
                                {branches.map((b, idx) => (
                                    <option key={b.id || (b as any)._id || `hdr-br-${idx}`} value={b.id || (b as any)._id} className="dark:bg-slate-900 dark:text-slate-100">
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <span className="text-xs font-semibold text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 rounded-lg px-2.5 py-1 flex items-center gap-1.5">
                                🔒 {currentUser.branchName || branches.find(b => b.id === currentUser.branchId)?.name || 'Accra Central Campus (Dansoman)'}
                            </span>
                        )}
                    </h1>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium hidden sm:block">
                        Term 3 • DL Schools Ghana
                    </span>
                </div>
            </div>

            {/* Center Search Input */}
            <div ref={searchContainerRef} className="hidden md:flex items-center flex-1 max-w-md mx-6">
                <div className="relative w-full">
                    <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        placeholder="Search students, staff, invoices, admissions..."
                        value={searchTerm}
                        onFocus={() => setShowSearchResults(true)}
                        onKeyDown={handleSearchKeyDown}
                        onChange={(e) => {
                            onSearchChange(e.target.value);
                            setShowSearchResults(true);
                        }}
                        className="w-full pl-9 pr-8 py-2 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-sans text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-sky-600 focus:border-transparent transition-all shadow-inner"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => {
                                onSearchChange('');
                                setShowSearchResults(false);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                            title="Clear search"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}

                    {/* Global Search Results Dropdown */}
                    {showSearchResults && searchTerm.trim().length > 0 && (
                        <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 max-h-96 overflow-y-auto z-50 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                            {searchResults.total === 0 ? (
                                <div className="p-4 text-center text-slate-500 dark:text-slate-400">
                                    No results found for &ldquo;{searchTerm.trim()}&rdquo;
                                </div>
                            ) : (
                                <>
                                    {searchResults.students.length > 0 && (
                                        <div className="p-2">
                                            <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                                <Users className="w-3 h-3" /> Students
                                            </span>
                                            {searchResults.students.map((st) => (
                                                <button
                                                    key={st.id}
                                                    onClick={() => handleSearchSelect('students')}
                                                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-slate-900 dark:text-white truncate">{st.fullName}</div>
                                                        <div className="text-[10px] text-slate-500 truncate">{st.admissionNo} • {st.level}</div>
                                                    </div>
                                                    <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 shrink-0">View</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {searchResults.staff.length > 0 && (
                                        <div className="p-2">
                                            <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                                <GraduationCap className="w-3 h-3" /> Staff
                                            </span>
                                            {searchResults.staff.map((st) => (
                                                <button
                                                    key={st.id || st.staffNo}
                                                    onClick={() => handleSearchSelect('teachers')}
                                                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-slate-900 dark:text-white truncate">{st.fullName}</div>
                                                        <div className="text-[10px] text-slate-500 truncate">{st.jobTitle} • {st.department}</div>
                                                    </div>
                                                    <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 shrink-0">View</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {searchResults.invoices.length > 0 && (
                                        <div className="p-2">
                                            <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                                <Receipt className="w-3 h-3" /> Invoices
                                            </span>
                                            {searchResults.invoices.map((inv) => (
                                                <button
                                                    key={inv.id}
                                                    onClick={() => handleSearchSelect('finance')}
                                                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-slate-900 dark:text-white truncate">{inv.studentName}</div>
                                                        <div className="text-[10px] text-slate-500 truncate">{inv.invoiceNo} • GHS {inv.balanceGHS} due</div>
                                                    </div>
                                                    <span className={`text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded-full ${
                                                        inv.status === 'PAID'
                                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                                                            : inv.status === 'OVERDUE'
                                                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300'
                                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
                                                    }`}>
                                                        {inv.status}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {searchResults.admissions.length > 0 && (
                                        <div className="p-2">
                                            <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                                <UserPlus className="w-3 h-3" /> Admissions
                                            </span>
                                            {searchResults.admissions.map((adm) => (
                                                <button
                                                    key={adm.id}
                                                    onClick={() => handleSearchSelect('admissions')}
                                                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-slate-900 dark:text-white truncate">{adm.applicantName}</div>
                                                        <div className="text-[10px] text-slate-500 truncate">{adm.applicationNo} • {adm.status}</div>
                                                    </div>
                                                    <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 shrink-0">View</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {searchResults.branches.length > 0 && (
                                        <div className="p-2">
                                            <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                                <Building2 className="w-3 h-3" /> Branches
                                            </span>
                                            {searchResults.branches.map((br) => (
                                                <button
                                                    key={br.id}
                                                    onClick={() => handleSearchSelect('branches')}
                                                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-slate-900 dark:text-white truncate">{br.name}</div>
                                                        <div className="text-[10px] text-slate-500 truncate">{br.city}</div>
                                                    </div>
                                                    <span className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 shrink-0">View</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Right Tools & Active User Profile Pill */}
            <div className="flex items-center gap-2 md:gap-3">
                {/* Dark mode toggle button */}
                <button
                    onClick={onToggleDarkMode}
                    className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                    {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
                </button>

                {/* Notifications Button */}
                <button
                    onClick={onOpenNotifications}
                    className="relative p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="View System Notifications"
                >
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-pink-500 rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse"></span>
                </button>

                {/* Role Switcher Pill */}
                <div className="relative">
                    <button
                        onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                        className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                    >
                        <div className="w-8 h-8 rounded-full bg-sky-700 border border-pink-400 text-white flex items-center justify-center font-bold text-xs font-serif shadow">
                            {currentUser.avatarUrl ? (
                                <img src={currentUser.avatarUrl} alt={currentUser.fullName} className="w-full h-full rounded-full object-cover" />
                            ) : (
                                currentUser.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2)
                            )}
                        </div>
                        <div className="text-left hidden sm:block">
                            <span className="block text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                                {currentUser.fullName.split(' ')[0]} {currentUser.fullName.split(' ')[1] || ''}
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold block">
                                {currentUser.role.replace(/_/g, ' ')}
                            </span>
                        </div>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    </button>

                    {/* Switcher Modal Dropdown */}
                    {showRoleDropdown && (
                        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                                    Interactive Role Switcher
                                </span>
                                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">Test multi-role permissions live:</span>
                            </div>
                            <div className="max-h-64 overflow-y-auto py-1">
                                {roles.map((r) => (
                                    <button
                                        key={r.role}
                                        onClick={() => {
                                            onRoleChange(r.role);
                                            setShowRoleDropdown(false);
                                        }}
                                        className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-sky-50 dark:hover:bg-sky-950/50 transition-colors ${currentUser.role === r.role ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-900 dark:text-sky-300 font-extrabold' : 'text-slate-700 dark:text-slate-300'
                                            }`}
                                    >
                                        <span>{r.label}</span>
                                        {currentUser.role === r.role && <UserCheck className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />}
                                    </button>
                                ))}
                            </div>

                            <div className="pt-1 mt-1 border-t border-slate-100 dark:border-slate-800 px-2 space-y-1">
                                <button
                                    onClick={() => {
                                        setShowRoleDropdown(false);
                                        setAvatarUrl(currentUser.avatarUrl || '');
                                        setShowAvatarModal(true);
                                    }}
                                    className="w-full text-left px-3 py-2 text-xs font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-xl flex items-center justify-between transition-colors cursor-pointer"
                                >
                                    <span className="flex items-center gap-1.5">
                                        <Camera className="w-3.5 h-3.5" /> Change Profile Avatar
                                    </span>
                                    <span className="text-[9px] bg-sky-100 dark:bg-sky-900 px-1.5 py-0.5 rounded font-mono">Cloudinary</span>
                                </button>

                                <button
                                    onClick={() => {
                                        setShowRoleDropdown(false);
                                        onLogout();
                                    }}
                                    className="w-full text-left px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl flex items-center justify-between transition-colors cursor-pointer"
                                >
                                    <span>Log Out of Session</span>
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* Profile Avatar Upload Modal */}
            {showAvatarModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <Camera className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                                    Update Profile Avatar
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Upload headshot to Cloudinary online storage
                                </p>
                            </div>
                            <button
                                onClick={() => setShowAvatarModal(false)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>

                        <ImageUploader
                            value={avatarUrl}
                            onChange={(url) => setAvatarUrl(url)}
                            type="avatar"
                            label="User Profile Picture"
                            description="Select a square headshot image (JPEG or PNG). Automatically processed and saved to Cloudinary cloud storage."
                        />

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={() => setShowAvatarModal(false)}
                                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveAvatar}
                                disabled={isSavingAvatar}
                                className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-md transition-colors border-b-2 border-sky-700 cursor-pointer disabled:opacity-50"
                            >
                                {isSavingAvatar ? 'Saving Avatar...' : 'Save Avatar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
};
