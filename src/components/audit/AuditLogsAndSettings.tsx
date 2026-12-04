import React, { useState } from 'react';
import {
    ShieldAlert,
    Lock,
    Settings,
    UserCheck,
    Search,
    Key,
    Database,
    Globe,
    Building2,
    Calendar,
    Receipt,
    FileText,
    Printer,
    Mail,
    MessageSquare,
    Save,
    CheckCircle,
    Sliders,
    Award,
    Shield,
    HardDrive,
    CreditCard,
    Check,
    Bell,
    Users,
    Plus,
    Trash2,
    Edit3,
    X,
    Layers,
    BookOpen,
    Clock,
    Unlock
} from 'lucide-react';
import { AuditLogItem } from '../../types';
import { useModal } from '../../context/ModalContext';
import { exportAuditLogsCSV } from '../../utils/exportUtils';
import { printTableReport } from '../../utils/printUtils';
import { ExportPrintButton } from '../common/ExportPrintButton';

interface AuditProps {
    auditLogs: AuditLogItem[];
}

export const AuditLogsAndSettings: React.FC<AuditProps> = ({ auditLogs }) => {
    const { showAlert } = useModal();
    const [activeTab, setActiveTab] = useState<
        | 'audit_logs'
        | 'rbac_matrix'
        | 'school_profile'
        | 'academic_terms'
        | 'grading_policy'
        | 'finance_templates'
        | 'id_formats'
        | 'communication_gateways'
        | 'backup_security'
    >('school_profile');

    const [searchTerm, setSearchTerm] = useState('');
    const [savedBanner, setSavedBanner] = useState<string | null>(null);

    // 1. School Identity State
    const [schoolName, setSchoolName] = useState('Deeper Life Schools Ghana');
    const [schoolTagline, setSchoolTagline] = useState('Excellence in Christian Education & Academic Distinction');
    const [contactEmail, setContactEmail] = useState('admin@dlschools.edu.gh');
    const [contactPhone, setContactPhone] = useState('+233 24 123 4567 / +233 30 298 7654');
    const [digitalAddress, setDigitalAddress] = useState('GA-182-9021, Kumasi Main Campus');

    // 2. Localization & Formats
    const [currency, setCurrency] = useState('GHS (Ghana Cedi ₵)');
    const [timeZone, setTimeZone] = useState('GMT+0 (Accra / Kumasi)');
    const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
    const [language, setLanguage] = useState('English (UK / Ghana)');

    // 3. ID Formats State
    const [admissionFormat, setAdmissionFormat] = useState('DLS-[YEAR]-[BRANCH]-[SEQ4]');
    const [studentIDFormat, setStudentIDFormat] = useState('STD-2026-[SEQ4]');
    const [staffIDFormat, setStaffIDFormat] = useState('STAFF-[BRANCH]-[SEQ3]');

    // 4. API & Communication Credentials
    const [paystackKey, setPaystackKey] = useState('sk_live_98412849128491824x7a');
    const [hubtelToken, setHubtelToken] = useState('hubtel_live_891247192m3k');
    const [smtpHost, setSmtpHost] = useState('mail.dlschools.edu.gh');
    const [smtpPort, setSmtpPort] = useState('587');

    // 5. Security Policies State
    const [minPasswordLength, setMinPasswordLength] = useState('8');
    const [requireSpecialChar, setRequireSpecialChar] = useState(true);
    const [requireMFA, setRequireMFA] = useState(true);
    const [sessionTimeoutMins, setSessionTimeoutMins] = useState('30');
    const [feeWaiverApprovalRule, setFeeWaiverApprovalRule] = useState('Super Admin & Headteacher Approval Required');

    // 6. Dynamic Academic Years Configurator State
    const [academicYears, setAcademicYears] = useState([
        { id: 'ay-1', name: '2024/2025', startDate: '2024-09-09', endDate: '2025-07-31', isActive: false, status: 'COMPLETED' },
        { id: 'ay-2', name: '2025/2026', startDate: '2025-09-08', endDate: '2026-07-31', isActive: true, status: 'IN_PROGRESS' },
        { id: 'ay-3', name: '2026/2027', startDate: '2026-09-07', endDate: '2027-07-30', isActive: false, status: 'UPCOMING' },
    ]);

    // 7. Dynamic Term Schedules State
    const [termSchedules, setTermSchedules] = useState([
        { id: 'ts-1', academicYear: '2025/2026', termName: 'Term 1', openingDate: '2025-09-08', closingDate: '2025-12-18', examStart: '2025-12-01', examEnd: '2025-12-12', feeDeadline: '2025-09-22', status: 'COMPLETED', isLocked: true },
        { id: 'ts-2', academicYear: '2025/2026', termName: 'Term 2', openingDate: '2026-01-12', closingDate: '2026-04-16', examStart: '2026-04-01', examEnd: '2026-04-10', feeDeadline: '2026-01-26', status: 'COMPLETED', isLocked: true },
        { id: 'ts-3', academicYear: '2025/2026', termName: 'Term 3', openingDate: '2026-05-04', closingDate: '2026-07-31', examStart: '2026-07-15', examEnd: '2026-07-24', feeDeadline: '2026-05-18', status: 'IN_PROGRESS', isLocked: false },
    ]);

    // 8. Dynamic Class Streams State
    const [classStreamsList, setClassStreamsList] = useState([
        { id: 'cs-1', level: 'Creche', section: 'Pre-School', streams: ['Gold'], capacity: 25, classroom: 'Block A - Room 01', classTeacher: 'Mrs. Janet Osei' },
        { id: 'cs-2', level: 'Nursery 1', section: 'Pre-School', streams: ['Gold', 'Blue'], capacity: 30, classroom: 'Block A - Room 02', classTeacher: 'Ms. Sarah Mensah' },
        { id: 'cs-3', level: 'Nursery 2', section: 'Pre-School', streams: ['Gold', 'Blue'], capacity: 30, classroom: 'Block A - Room 03', classTeacher: 'Mrs. Abena Poku' },
        { id: 'cs-4', level: 'Kindergarten 1', section: 'KG', streams: ['Gold', 'Blue'], capacity: 35, classroom: 'Block A - Room 04', classTeacher: 'Mr. David Boateng' },
        { id: 'cs-5', level: 'Kindergarten 2', section: 'KG', streams: ['Gold', 'Blue'], capacity: 35, classroom: 'Block A - Room 05', classTeacher: 'Mrs. Evelyn Arthur' },
        { id: 'cs-6', level: 'Primary 1', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 101', classTeacher: 'Mr. Frank Appiah' },
        { id: 'cs-7', level: 'Primary 2', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 102', classTeacher: 'Mrs. Rebecca Darko' },
        { id: 'cs-8', level: 'Primary 3', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 103', classTeacher: 'Mr. Samuel Kwarteng' },
        { id: 'cs-9', level: 'Primary 4', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 201', classTeacher: 'Mrs. Linda Owusu' },
        { id: 'cs-10', level: 'Primary 5', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 202', classTeacher: 'Mr. Isaac Donkor' },
        { id: 'cs-11', level: 'Primary 6', section: 'Primary', streams: ['Gold', 'Blue'], capacity: 40, classroom: 'Block B - Room 203', classTeacher: 'Mrs. Patricia Addo' },
        { id: 'cs-12', level: 'JHS 1', section: 'Junior High', streams: ['Gold', 'Blue', 'Emerald'], capacity: 45, classroom: 'Block C - Room 301', classTeacher: 'Mr. Emmanuel Boakye' },
        { id: 'cs-13', level: 'JHS 2', section: 'Junior High', streams: ['Gold', 'Blue', 'Emerald'], capacity: 45, classroom: 'Block C - Room 302', classTeacher: 'Mrs. Grace Hanson' },
        { id: 'cs-14', level: 'JHS 3', section: 'Junior High', streams: ['Gold', 'Blue', 'Emerald'], capacity: 45, classroom: 'Block C - Room 303', classTeacher: 'Mr. Francis Quaye' },
    ]);

    // Modals & Form States
    const [showAddYearModal, setShowAddYearModal] = useState(false);
    const [newYearForm, setNewYearForm] = useState({ name: '', startDate: '', endDate: '' });

    const [showAddTermModal, setShowAddTermModal] = useState(false);
    const [newTermForm, setNewTermForm] = useState({ academicYear: '2025/2026', termName: 'Term 1', openingDate: '', closingDate: '', examStart: '', examEnd: '', feeDeadline: '' });

    const [showAddClassStreamModal, setShowAddClassStreamModal] = useState(false);
    const [newClassStreamForm, setNewClassStreamForm] = useState({ level: '', section: 'Primary', streams: 'Gold, Blue', capacity: 40, classroom: '', classTeacher: '' });

    const triggerSaveSuccess = (message: string) => {
        setSavedBanner(message);
        setTimeout(() => setSavedBanner(null), 4000);
    };

    const filteredLogs = auditLogs.filter((log) =>
        log.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.module.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-4 font-sans text-xs animate-in fade-in duration-300">
            {/* Header Title */}
            <div className="bg-white dark:bg-slate-900 p-4 lg:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div>
                    <h2 className="font-serif text-lg md:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-emerald-600" /> System Settings & Security Control Center
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Configure institutional identity, academic parameters, WAEC grading rules, payment gateways, and security policies
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 font-extrabold text-[11px] rounded-xl border border-emerald-300 dark:border-emerald-800">
                        System Version v2.4 (Enterprise)
                    </span>
                </div>
            </div>

            {savedBanner && (
                <div className="p-4 bg-emerald-600 text-white rounded-2xl text-xs font-bold shadow-lg flex items-center gap-2 animate-in slide-in-from-top-2">
                    <CheckCircle className="w-5 h-5 text-amber-300" />
                    {savedBanner}
                </div>
            )}

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {[
                    { id: 'school_profile', label: 'School Identity & Branding', icon: Building2, desc: 'Name, Crest & Contacts' },
                    { id: 'academic_terms', label: 'Academic Years & Terms', icon: Calendar, desc: 'Session Dates & Deadlines' },
                    { id: 'grading_policy', label: 'Grading & Assessment Weights', icon: Award, desc: 'CA Rules & WAEC Grading' },
                    { id: 'finance_templates', label: 'Fee Structures & Templates', icon: Receipt, desc: 'Billing Blueprints & Terms' },
                    { id: 'id_formats', label: 'ID & Numbering Formats', icon: FileText, desc: 'Staff, Student & Receipt IDs' },
                    { id: 'communication_gateways', label: 'SMS & Payment Gateways', icon: MessageSquare, desc: 'MoMo & SMS Hub' },
                    { id: 'backup_security', label: 'Security & Backup Policies', icon: HardDrive, desc: 'Database Backups & SSL' },
                    { id: 'rbac_matrix', label: 'RBAC Roles Matrix', icon: Shield, desc: 'Role Permissions & Access' },
                    { id: 'audit_logs', label: 'Security Audit Logs', icon: ShieldAlert, desc: 'Real-time System Trail' },
                ].map((item) => {
                    const isActive = activeTab === item.id;
                    const IconNode = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as any)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-emerald-950 to-slate-900 border-emerald-500 shadow-md text-white ring-2 ring-emerald-500/20'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-1.5">
                                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 group-hover:scale-110'} transition-transform`}>
                                    <IconNode className="w-4 h-4" />
                                </div>
                            </div>
                            <h4 className={`font-bold text-xs truncate ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {item.label}
                            </h4>
                            <p className={`text-[9px] truncate mt-0.5 ${isActive ? 'text-emerald-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                {item.desc}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* SECTION 1: SCHOOL IDENTITY & BRANDING */}
            {activeTab === 'school_profile' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs max-w-4xl">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-emerald-600" /> Institutional Profile & Branding
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Official School Name *</label>
                            <input
                                type="text"
                                value={schoolName}
                                onChange={(e) => setSchoolName(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">School Tagline / Motto</label>
                            <input
                                type="text"
                                value={schoolTagline}
                                onChange={(e) => setSchoolTagline(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Official Contact Email</label>
                            <input
                                type="email"
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-mono"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Phone Numbers</label>
                            <input
                                type="text"
                                value={contactPhone}
                                onChange={(e) => setContactPhone(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Ghana Digital Address & Physical Location</label>
                            <input
                                type="text"
                                value={digitalAddress}
                                onChange={(e) => setDigitalAddress(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">System Currency</label>
                            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-bold">
                                <option value="GHS (Ghana Cedi ₵)">GHS (Ghana Cedi ₵)</option>
                                <option value="USD ($)">USD ($)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Time Zone</label>
                            <select value={timeZone} onChange={(e) => setTimeZone(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white">
                                <option value="GMT+0 (Accra / Kumasi)">GMT+0 (Accra / Kumasi)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Date Format</label>
                            <select value={dateFormat} onChange={(e) => setDateFormat(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-mono">
                                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                            </select>
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Language</label>
                            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white">
                                <option value="English (UK / Ghana)">English (UK / Ghana)</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={() => triggerSaveSuccess('Institutional profile & localization settings updated successfully!')}
                        className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-2xl shadow flex items-center gap-2 cursor-pointer transition-all"
                    >
                        <Save className="w-4 h-4" /> Save Identity Settings
                    </button>
                </div>
            )}

            {/* SECTION 2: ACADEMIC YEARS, TERMLY SCHEDULES & CLASS STREAMS CONFIGURATOR */}
            {activeTab === 'academic_terms' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs max-w-5xl">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-emerald-600" /> Academic Years, Term Schedules & Class Streams Configurator
                            </h3>
                            <p className="text-slate-500">Configure sessions, termly schedules, exam windows, and class level streams dynamically</p>
                        </div>
                    </div>

                    {/* 1. Academic Years Management */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-emerald-600" /> 1. Academic Years & Sessions
                            </h4>
                            <button
                                onClick={() => setShowAddYearModal(true)}
                                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                            >
                                <Plus className="w-3.5 h-3.5" /> Add Academic Year
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {academicYears.map((ay) => (
                                <div
                                    key={ay.id}
                                    className={`p-4 rounded-2xl border transition-all ${ay.isActive
                                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 ring-2 ring-emerald-500/20'
                                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <strong className="text-base font-serif font-black text-slate-900 dark:text-white block">{ay.name}</strong>
                                            <span className="text-[10px] text-slate-500 font-mono">{ay.startDate} to {ay.endDate}</span>
                                        </div>
                                        {ay.isActive ? (
                                            <span className="px-2.5 py-0.5 bg-emerald-600 text-white font-black text-[9px] uppercase rounded-full">Active Session</span>
                                        ) : (
                                            <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 font-bold text-[9px] uppercase rounded-md">{ay.status}</span>
                                        )}
                                    </div>

                                    <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-700 flex justify-between items-center">
                                        {!ay.isActive && (
                                            <button
                                                onClick={() => {
                                                    setAcademicYears(prev => prev.map(y => ({ ...y, isActive: y.id === ay.id })));
                                                    triggerSaveSuccess(`Active academic year changed to ${ay.name}!`);
                                                }}
                                                className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1"
                                            >
                                                <Check className="w-3.5 h-3.5" /> Make Active
                                            </button>
                                        )}
                                        <button
                                            onClick={() => {
                                                if (academicYears.length <= 1) return;
                                                setAcademicYears(prev => prev.filter(y => y.id !== ay.id));
                                                triggerSaveSuccess(`Academic year ${ay.name} removed.`);
                                            }}
                                            className="text-[11px] text-rose-500 hover:text-rose-700 font-medium cursor-pointer ml-auto"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 2. Term Schedules Setup */}
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <Clock className="w-4 h-4 text-sky-600" /> 2. Term Schedules & Deadlines (2025/2026 Active Session)
                            </h4>
                            <button
                                onClick={() => setShowAddTermModal(true)}
                                className="px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                            >
                                <Plus className="w-3.5 h-3.5" /> Add Term Schedule
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-sans">
                                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                                    <tr>
                                        <th className="p-3">Academic Session</th>
                                        <th className="p-3">Term Name</th>
                                        <th className="p-3">Opening Date</th>
                                        <th className="p-3">Closing Date</th>
                                        <th className="p-3">Exam Window</th>
                                        <th className="p-3">Fee Deadline</th>
                                        <th className="p-3 text-center">Term Lock Status</th>
                                        <th className="p-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {termSchedules.map((ts) => (
                                        <tr key={ts.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                            <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">{ts.academicYear}</td>
                                            <td className="p-3 font-serif font-extrabold text-sky-700 dark:text-sky-400">{ts.termName}</td>
                                            <td className="p-3 font-mono">{ts.openingDate}</td>
                                            <td className="p-3 font-mono">{ts.closingDate}</td>
                                            <td className="p-3 font-mono text-slate-600 dark:text-slate-400">{ts.examStart} - {ts.examEnd}</td>
                                            <td className="p-3 font-mono text-emerald-600 font-bold">{ts.feeDeadline}</td>
                                            <td className="p-3 text-center">
                                                <button
                                                    onClick={() => {
                                                        setTermSchedules(prev => prev.map(t => t.id === ts.id ? { ...t, isLocked: !t.isLocked } : t));
                                                        triggerSaveSuccess(`${ts.termName} lock status toggled.`);
                                                    }}
                                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${ts.isLocked ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'}`}
                                                >
                                                    {ts.isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                                                    {ts.isLocked ? 'Locked' : 'Open for Marks'}
                                                </button>
                                            </td>
                                            <td className="p-3 text-right">
                                                <button
                                                    onClick={() => {
                                                        setTermSchedules(prev => prev.filter(t => t.id !== ts.id));
                                                        triggerSaveSuccess(`Term schedule ${ts.termName} deleted.`);
                                                    }}
                                                    className="p-1.5 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* 3. Class Streams & Levels Setup */}
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <Layers className="w-4 h-4 text-emerald-600" /> 3. Class Levels & Class Streams Configuration
                            </h4>
                            <button
                                onClick={() => setShowAddClassStreamModal(true)}
                                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                            >
                                <Plus className="w-3.5 h-3.5" /> Add Class Level / Streams
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {classStreamsList.map((cs) => (
                                <div key={cs.id} className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <strong className="text-sm font-bold text-slate-900 dark:text-white">{cs.level}</strong>
                                            <span className="text-[10px] text-slate-500 block uppercase font-mono">{cs.section} Section</span>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setClassStreamsList(prev => prev.filter(c => c.id !== cs.id));
                                                triggerSaveSuccess(`Class level ${cs.level} removed.`);
                                            }}
                                            className="text-slate-400 hover:text-rose-600 cursor-pointer p-1"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1">
                                        <span className="text-[10px] text-slate-400 font-semibold mr-1">Active Streams:</span>
                                        {cs.streams.map((st, sIdx) => (
                                            <span key={sIdx} className="bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 text-[10px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1">
                                                {st}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-700 flex justify-between">
                                        <span>Capacity: <strong>{cs.capacity} Students</strong></span>
                                        <span>Teacher: <strong>{cs.classTeacher}</strong></span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={() => triggerSaveSuccess('Academic years, terms & class streams saved to database!')}
                        className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-2xl shadow flex items-center gap-2 cursor-pointer mt-4"
                    >
                        <Save className="w-4 h-4" /> Save System Academic Configurations
                    </button>
                </div>
            )}

            {/* SECTION 3: GRADING POLICY & ASSESSMENT WEIGHTS */}
            {activeTab === 'grading_policy' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs max-w-4xl">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Award className="w-5 h-5 text-emerald-600" /> Continuous Assessment Weights & WAEC Grade Scale
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-3">
                            <h4 className="font-serif font-bold text-slate-900 dark:text-white text-sm">Assessment Percentage Ratios</h4>
                            <div className="space-y-2">
                                <div className="flex justify-between"><span>Classwork Ratio:</span><strong className="font-mono">10%</strong></div>
                                <div className="flex justify-between"><span>Homework Ratio:</span><strong className="font-mono">10%</strong></div>
                                <div className="flex justify-between"><span>Project Ratio:</span><strong className="font-mono">10%</strong></div>
                                <div className="flex justify-between"><span>Mid-Term Exam Ratio:</span><strong className="font-mono">10%</strong></div>
                                <div className="flex justify-between border-t pt-2 text-emerald-700 dark:text-emerald-400 font-bold"><span>Terminal Exam Ratio:</span><strong className="font-mono">60%</strong></div>
                            </div>
                        </div>

                        <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-3">
                            <h4 className="font-serif font-bold text-slate-900 dark:text-white text-sm">BECE Pass Rules</h4>
                            <p className="text-slate-500">Minimum 6 credit passes including Core Mathematics and English Language required for BECE graduation certificate.</p>
                        </div>
                    </div>

                    <button
                        onClick={() => triggerSaveSuccess('Grading scale & assessment weights updated!')}
                        className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-2xl shadow flex items-center gap-2 cursor-pointer"
                    >
                        <Save className="w-4 h-4" /> Update Assessment Weights
                    </button>
                </div>
            )}

            {/* SECTION 4: FINANCE & TEMPLATES */}
            {activeTab === 'finance_templates' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs max-w-4xl">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-emerald-600" /> Fee Structures, Invoice & Receipt Print Templates
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2">
                            <strong className="block text-slate-900 dark:text-white font-bold text-sm">Receipt Template</strong>
                            <p className="text-slate-500 text-[11px]">80mm Thermal Slip / A4 Official Cashier Receipt</p>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2">
                            <strong className="block text-slate-900 dark:text-white font-bold text-sm">Invoice Template</strong>
                            <p className="text-slate-500 text-[11px]">Termly Itemized Fee Invoice with Paystack QR</p>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2">
                            <strong className="block text-slate-900 dark:text-white font-bold text-sm">Report Card Template</strong>
                            <p className="text-slate-500 text-[11px]">Deeper Life Official GES Terminal Performance Sheet</p>
                        </div>
                    </div>

                    <button
                        onClick={() => triggerSaveSuccess('Invoice and receipt templates configured!')}
                        className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-2xl shadow flex items-center gap-2 cursor-pointer"
                    >
                        <Save className="w-4 h-4" /> Save Financial Templates
                    </button>
                </div>
            )}

            {/* SECTION 5: ID & NUMBERING FORMATS */}
            {activeTab === 'id_formats' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs max-w-4xl">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <FileText className="w-5 h-5 text-emerald-600" /> Automated Numbering & Code Formats
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Admission Number Format</label>
                            <input
                                type="text"
                                value={admissionFormat}
                                onChange={(e) => setAdmissionFormat(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Student-ID Card Format</label>
                            <input
                                type="text"
                                value={studentIDFormat}
                                onChange={(e) => setStudentIDFormat(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Staff-ID Employee Code</label>
                            <input
                                type="text"
                                value={staffIDFormat}
                                onChange={(e) => setStaffIDFormat(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold dark:text-white"
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => triggerSaveSuccess('Numbering formats saved successfully!')}
                        className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-2xl shadow flex items-center gap-2 cursor-pointer"
                    >
                        <Save className="w-4 h-4" /> Save Formats
                    </button>
                </div>
            )}

            {/* SECTION 6: SMS & PAYMENT GATEWAYS */}
            {activeTab === 'communication_gateways' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs max-w-4xl">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-emerald-600" /> Integration API Credentials & SMS Alerts
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Paystack MoMo Secret Key</label>
                            <input
                                type="password"
                                value={paystackKey}
                                onChange={(e) => setPaystackKey(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Hubtel SMS API Auth Token</label>
                            <input
                                type="password"
                                value={hubtelToken}
                                onChange={(e) => setHubtelToken(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SMTP Email Gateway Host</label>
                            <input
                                type="text"
                                value={smtpHost}
                                onChange={(e) => setSmtpHost(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SMTP Port</label>
                            <input
                                type="text"
                                value={smtpPort}
                                onChange={(e) => setSmtpPort(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white"
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => triggerSaveSuccess('Gateway API keys updated!')}
                        className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-2xl shadow flex items-center gap-2 cursor-pointer"
                    >
                        <Save className="w-4 h-4" /> Save Gateways
                    </button>
                </div>
            )}

            {/* SECTION 7: SECURITY & BACKUP POLICIES */}
            {activeTab === 'backup_security' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-xs max-w-4xl">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Lock className="w-5 h-5 text-emerald-600" /> Password Governance, MFA & Disaster Backup Policies
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Min Password Length</label>
                            <input
                                type="number"
                                value={minPasswordLength}
                                onChange={(e) => setMinPasswordLength(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Session Inactivity Timeout (Mins)</label>
                            <input
                                type="number"
                                value={sessionTimeoutMins}
                                onChange={(e) => setSessionTimeoutMins(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Fee Waiver Approval Rules</label>
                            <input
                                type="text"
                                value={feeWaiverApprovalRule}
                                onChange={(e) => setFeeWaiverApprovalRule(e.target.value)}
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl border border-emerald-200 flex justify-between items-center">
                        <div>
                            <strong className="block text-slate-900 dark:text-white font-bold">Nightly Cloud Backup Sync</strong>
                            <span className="text-slate-500 text-[11px]">Automated database snapshot backup scheduled daily at 02:00 UTC</span>
                        </div>
                        <button onClick={() => showAlert({
                            title: 'Backup Triggered',
                            message: 'Triggering instant database backup snapshot...',
                            variant: 'info'
                        })} className="px-4 py-2 bg-emerald-800 text-white rounded-xl font-bold cursor-pointer">
                            Trigger Backup Now
                        </button>
                    </div>

                    <button
                        onClick={() => triggerSaveSuccess('Security governance rules saved!')}
                        className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-2xl shadow flex items-center gap-2 cursor-pointer"
                    >
                        <Save className="w-4 h-4" /> Save Security Policies
                    </button>
                </div>
            )}

            {/* SECTION 8: RBAC MATRIX */}
            {activeTab === 'rbac_matrix' && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 text-xs">
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">Fine-Grained Role & Permission Hierarchy</h3>
                    <p className="text-slate-500">24 distinct roles configured with branch isolation boundaries.</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { role: 'SUPER_ADMIN', permissions: 'Full Access across all 4 Campuses, Audit Logs, Security' },
                            { role: 'BRANCH_ADMIN', permissions: 'Full Management of local branch, staff, and students' },
                            { role: 'TEACHER', permissions: 'Attendance roll call, Continuous Assessment score entry' },
                            { role: 'CASHIER', permissions: 'Fee payment recording, digital receipt issuance' },
                            { role: 'PARENT', permissions: 'Child profile, terminal grades, MoMo fee payment' },
                            { role: 'STUDENT', permissions: 'Personal dashboard, homework submission, digital report card' },
                        ].map((item, idx) => (
                            <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-1">
                                <span className="font-mono font-bold text-emerald-800 dark:text-emerald-400 block text-xs">{item.role}</span>
                                <p className="text-slate-600 dark:text-slate-300 text-[11px]">{item.permissions}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* SECTION 9: AUDIT LOGS */}
            {activeTab === 'audit_logs' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden space-y-4 p-6 text-xs">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                        <div className="relative w-full max-w-md">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search audit logs by user, action, or module..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                            />
                        </div>
                        <ExportPrintButton
                            label="Export Audit Trail"
                            variant="emerald"
                            onExportCSV={() => exportAuditLogsCSV(filteredLogs)}
                            onPrintPDF={() => {
                                const headers = ['Timestamp', 'User Email', 'Role', 'Action', 'Module', 'IP Address'];
                                const rows = filteredLogs.map(l => [
                                    l.timestamp || '',
                                    l.userEmail || '',
                                    l.userRole || '',
                                    l.action || '',
                                    l.module || '',
                                    l.ipAddress || ''
                                ]);
                                printTableReport('System Security Audit Trail & Access Log', 'Official Institutional System Activity Audit Register', headers, rows);
                            }}
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="p-3">Timestamp</th>
                                    <th className="p-3">User & Role</th>
                                    <th className="p-3">Action Code</th>
                                    <th className="p-3">Module</th>
                                    <th className="p-3">Audit Details</th>
                                    <th className="p-3 font-mono">IP Address</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                                        <td className="p-3 font-mono text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                                        <td className="p-3">
                                            <strong className="block text-slate-900 dark:text-white font-bold">{log.userEmail}</strong>
                                            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold uppercase">{log.userRole}</span>
                                        </td>
                                        <td className="p-3 font-mono font-bold text-amber-600">{log.action}</td>
                                        <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">{log.module}</td>
                                        <td className="p-3 text-slate-600 dark:text-slate-400 max-w-xs">{log.details}</td>
                                        <td className="p-3 font-mono text-slate-400">{log.ipAddress}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal: Add Academic Year */}
            {showAddYearModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-emerald-600" /> Create Academic Session / Year
                            </h3>
                            <button onClick={() => setShowAddYearModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Academic Year Name *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 2027/2028"
                                    value={newYearForm.name}
                                    onChange={(e) => setNewYearForm({ ...newYearForm, name: e.target.value })}
                                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-bold"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={newYearForm.startDate}
                                        onChange={(e) => setNewYearForm({ ...newYearForm, startDate: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">End Date</label>
                                    <input
                                        type="date"
                                        value={newYearForm.endDate}
                                        onChange={(e) => setNewYearForm({ ...newYearForm, endDate: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white font-mono"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button onClick={() => setShowAddYearModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold">
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    if (!newYearForm.name.trim()) return;
                                    setAcademicYears(prev => [
                                        ...prev,
                                        {
                                            id: `ay-${Date.now()}`,
                                            name: newYearForm.name,
                                            startDate: newYearForm.startDate || '2027-09-01',
                                            endDate: newYearForm.endDate || '2028-07-31',
                                            isActive: false,
                                            status: 'UPCOMING'
                                        }
                                    ]);
                                    setShowAddYearModal(false);
                                    setNewYearForm({ name: '', startDate: '', endDate: '' });
                                    triggerSaveSuccess(`Academic session ${newYearForm.name} configured successfully!`);
                                }}
                                className="px-5 py-2 bg-emerald-800 text-white font-bold rounded-xl shadow cursor-pointer"
                            >
                                Add Academic Session
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Add Term Schedule */}
            {showAddTermModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                                <Clock className="w-5 h-5 text-sky-600" /> Create Term Schedule
                            </h3>
                            <button onClick={() => setShowAddTermModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Academic Session</label>
                                <select
                                    value={newTermForm.academicYear}
                                    onChange={(e) => setNewTermForm({ ...newTermForm, academicYear: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-bold"
                                >
                                    {academicYears.map(y => (
                                        <option key={y.id} value={y.name}>{y.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Term / Semester Name *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Term 1 or Semester 1"
                                    value={newTermForm.termName}
                                    onChange={(e) => setNewTermForm({ ...newTermForm, termName: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-bold"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Opening Date</label>
                                    <input
                                        type="date"
                                        value={newTermForm.openingDate}
                                        onChange={(e) => setNewTermForm({ ...newTermForm, openingDate: e.target.value })}
                                        className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Closing Date</label>
                                    <input
                                        type="date"
                                        value={newTermForm.closingDate}
                                        onChange={(e) => setNewTermForm({ ...newTermForm, closingDate: e.target.value })}
                                        className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Fee Payment Deadline</label>
                                <input
                                    type="date"
                                    value={newTermForm.feeDeadline}
                                    onChange={(e) => setNewTermForm({ ...newTermForm, feeDeadline: e.target.value })}
                                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button onClick={() => setShowAddTermModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold">
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    if (!newTermForm.termName.trim()) return;
                                    setTermSchedules(prev => [
                                        ...prev,
                                        {
                                            id: `ts-${Date.now()}`,
                                            academicYear: newTermForm.academicYear,
                                            termName: newTermForm.termName,
                                            openingDate: newTermForm.openingDate || '2026-09-08',
                                            closingDate: newTermForm.closingDate || '2026-12-18',
                                            examStart: newTermForm.examStart || '2026-12-01',
                                            examEnd: newTermForm.examEnd || '2026-12-12',
                                            feeDeadline: newTermForm.feeDeadline || '2026-09-22',
                                            status: 'UPCOMING',
                                            isLocked: false
                                        }
                                    ]);
                                    setShowAddTermModal(false);
                                    setNewTermForm({ academicYear: '2025/2026', termName: 'Term 1', openingDate: '', closingDate: '', examStart: '', examEnd: '', feeDeadline: '' });
                                    triggerSaveSuccess(`Term schedule ${newTermForm.termName} created.`);
                                }}
                                className="px-5 py-2 bg-sky-800 text-white font-bold rounded-xl shadow cursor-pointer"
                            >
                                Create Term Schedule
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal: Add Class Stream / Level */}
            {showAddClassStreamModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
                        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                                <Layers className="w-5 h-5 text-emerald-600" /> Create Class Level & Streams
                            </h3>
                            <button onClick={() => setShowAddClassStreamModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Class Level Name *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Primary 7 or JHS 4 STEM"
                                    value={newClassStreamForm.level}
                                    onChange={(e) => setNewClassStreamForm({ ...newClassStreamForm, level: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-bold"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Section</label>
                                    <select
                                        value={newClassStreamForm.section}
                                        onChange={(e) => setNewClassStreamForm({ ...newClassStreamForm, section: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-bold"
                                    >
                                        <option value="Pre-School">Pre-School</option>
                                        <option value="KG">KG</option>
                                        <option value="Primary">Primary</option>
                                        <option value="Junior High">Junior High</option>
                                        <option value="Senior High">Senior High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Class Capacity</label>
                                    <input
                                        type="number"
                                        value={newClassStreamForm.capacity}
                                        onChange={(e) => setNewClassStreamForm({ ...newClassStreamForm, capacity: parseInt(e.target.value) || 40 })}
                                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white font-mono"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Active Streams (Comma Separated)</label>
                                <input
                                    type="text"
                                    placeholder="Gold, Blue, Emerald, Platinum"
                                    value={newClassStreamForm.streams}
                                    onChange={(e) => setNewClassStreamForm({ ...newClassStreamForm, streams: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Assigned Class Teacher</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Mr. Dennis Asare"
                                    value={newClassStreamForm.classTeacher}
                                    onChange={(e) => setNewClassStreamForm({ ...newClassStreamForm, classTeacher: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border rounded-xl dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button onClick={() => setShowAddClassStreamModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold">
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    if (!newClassStreamForm.level.trim()) return;
                                    const parsedStreams = newClassStreamForm.streams.split(',').map(s => s.trim()).filter(Boolean);
                                    setClassStreamsList(prev => [
                                        ...prev,
                                        {
                                            id: `cs-${Date.now()}`,
                                            level: newClassStreamForm.level,
                                            section: newClassStreamForm.section,
                                            streams: parsedStreams.length > 0 ? parsedStreams : ['Gold'],
                                            capacity: newClassStreamForm.capacity,
                                            classroom: newClassStreamForm.classroom || 'Block A - Room 10',
                                            classTeacher: newClassStreamForm.classTeacher || 'Unassigned'
                                        }
                                    ]);
                                    setShowAddClassStreamModal(false);
                                    setNewClassStreamForm({ level: '', section: 'Primary', streams: 'Gold, Blue', capacity: 40, classroom: '', classTeacher: '' });
                                    triggerSaveSuccess(`Class level ${newClassStreamForm.level} created.`);
                                }}
                                className="px-5 py-2 bg-emerald-800 text-white font-bold rounded-xl shadow cursor-pointer"
                            >
                                Create Class Level
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
