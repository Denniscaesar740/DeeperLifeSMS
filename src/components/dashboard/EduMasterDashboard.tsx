import React, { useState } from 'react';
import {
    Users,
    UserCheck,
    DollarSign,
    Activity,
    BookOpen,
    Zap,
    Plus,
    ArrowUpRight,
    ArrowDownRight,
    Bell,
    MessageSquare,
    Sparkles,
    ChevronRight,
    TrendingUp,
    Download,
    Filter
} from 'lucide-react';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { User, Student, Branch, FeeInvoice, AssessmentRecord, AdmissionApplication } from '../../types';
import { useModal } from '../../context/ModalContext';
import { AiAnalysisPanel } from './AiAnalysisPanel';

interface DashboardProps {
    currentUser: User;
    students: Student[];
    branches: Branch[];
    onQuickAction: (action: string) => void;
    invoices?: FeeInvoice[];
    assessments?: AssessmentRecord[];
    admissions?: AdmissionApplication[];
}

export const EduMasterDashboard: React.FC<DashboardProps> = ({
    currentUser,
    students,
    branches,
    onQuickAction,
    invoices,
    assessments = [],
    admissions = [],
}) => {
    const { showAlert } = useModal();
    const [timeRange, setTimeRange] = useState<'week' | 'month' | 'term'>('month');
    const [showQuickMenu, setShowQuickMenu] = useState(false);

    // Dynamic Analytics Computation from Live App States
    const totalStudents = students.length;

    // Gender Breakdown Computation
    const girlsCount = students.filter(s => ['female', 'f', 'girl'].includes((s.gender || '').toLowerCase())).length;
    const boysCount = students.filter(s => ['male', 'm', 'boy'].includes((s.gender || '').toLowerCase())).length;
    const girlsPercent = totalStudents > 0 ? Math.round((girlsCount / totalStudents) * 100) : 0;
    const boysPercent = totalStudents > 0 ? Math.round((boysCount / totalStudents) * 100) : 0;

    const dynamicGenderData = [
        { name: 'Girls', value: girlsCount, color: '#f59e0b' },
        { name: 'Boys', value: boysCount, color: '#0284c7' },
    ];

    // Staff count from cached directory (if loaded)
    let staffCount = 0;
    try {
        const raw = sessionStorage.getItem('dl_staff_directory_cache');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) staffCount = parsed.length;
        }
    } catch { }

    // Attendance Average from Live Student Records
    const avgAttendance = students.length > 0
        ? (students.reduce((sum, s) => sum + (Number(s.attendancePercent) || 0), 0) / students.length).toFixed(1)
        : '0.0';

    // Distinct assessed subjects count
    const activeSubjectsCount = new Set(assessments.map(a => a.subject).filter(Boolean)).size;

    // Finance KPI Computation from Live Invoices
    const totalPaidGHS = invoices && invoices.length > 0
        ? invoices.reduce((sum, inv) => sum + (inv.paidAmountGHS || 0), 0)
        : 0;
    const totalBilledGHS = invoices && invoices.length > 0
        ? invoices.reduce((sum, inv) => sum + (inv.billedAmountGHS || 0), 0)
        : 0;
    const totalOutstandingGHS = invoices && invoices.length > 0
        ? invoices.reduce((sum, inv) => sum + (inv.balanceGHS || 0), 0)
        : 0;
    const collectionRatePercent = totalBilledGHS > 0 ? Math.round((totalPaidGHS / totalBilledGHS) * 100) : 0;

    const formattedFeesCollected = totalPaidGHS >= 1000000
        ? `GHS ${(totalPaidGHS / 1000000).toFixed(1)}M`
        : totalPaidGHS >= 1000
            ? `GHS ${(totalPaidGHS / 1000).toFixed(1)}k`
            : `GHS ${totalPaidGHS.toLocaleString()}`;

    // Real Monthly Fee Trend grouped from live invoice dates (zero when empty)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    const dynamicFeeTrend = months.map((m) => ({
        month: m,
        collected: 0,
        outstanding: 0,
    }));
    if (invoices && invoices.length > 0) {
        invoices.forEach((inv) => {
            const rawDate = (inv as any).createdAt || (inv as any).dueDate;
            const monthIdx = rawDate ? new Date(rawDate).getMonth() : -1;
            const targetIdx = monthIdx >= 0 && monthIdx < dynamicFeeTrend.length ? monthIdx : dynamicFeeTrend.length - 1;
            dynamicFeeTrend[targetIdx].collected = Number((dynamicFeeTrend[targetIdx].collected + ((inv.paidAmountGHS || 0) / 1000000)).toFixed(3));
            dynamicFeeTrend[targetIdx].outstanding = Number((dynamicFeeTrend[targetIdx].outstanding + ((inv.balanceGHS || 0) / 1000000)).toFixed(3));
        });
    }

    return (
        <div className="space-y-4 animate-in fade-in duration-300 font-sans text-xs">
            {/* Top Header & Greeting Row */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                    <h2 className="font-serif text-xl md:text-2xl font-extrabold text-sky-950 dark:text-sky-400 flex items-center gap-2">
                        Good morning, {currentUser.fullName.split(' ')[0]} 👋
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        {currentUser.branchName} • Term 3, 2026 • Wednesday, July 29
                    </p>
                </div>

                {/* Time Period Selectors Pill */}
                <div className="flex items-center gap-2.5 self-start md:self-auto">
                    <div className="bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-full flex gap-1 text-[11px] font-bold border border-transparent dark:border-slate-700">
                        <button
                            onClick={() => setTimeRange('week')}
                            className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${timeRange === 'week' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                        >
                            Week
                        </button>
                        <button
                            onClick={() => setTimeRange('month')}
                            className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${timeRange === 'month' ? 'bg-sky-700 dark:bg-sky-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                        >
                            Month
                        </button>
                        <button
                            onClick={() => setTimeRange('term')}
                            className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${timeRange === 'term' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                        >
                            Term
                        </button>
                    </div>

                    <button
                        onClick={() => showAlert({
                            title: 'Notification Summary',
                            message: 'Notification Center: 3 pending result approvals & 2 fee payment confirmations.',
                            variant: 'info'
                        })}
                        className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm cursor-pointer"
                    >
                        <Bell className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* 5 Metric KPI Cards Row */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                {/* Card 1: Total Students */}
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-2">
                    <div className="flex justify-between items-center">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                            <Users className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
                            Live
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            {totalStudents}
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Total Students <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(enrolled)</span>
                        </span>
                    </div>
                </div>

                {/* Card 2: Teaching Staff */}
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-2">
                    <div className="flex justify-between items-center">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                            <UserCheck className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
                            Live
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            {staffCount}
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Teaching Staff <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(directory)</span>
                        </span>
                    </div>
                </div>

                {/* Card 3: Fees Collected */}
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-2">
                    <div className="flex justify-between items-center">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold font-serif text-base">
                            ₵
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                            <ArrowUpRight className="w-2.5 h-2.5" /> {collectionRatePercent}%
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            {formattedFeesCollected}
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Fees Collected <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(collection rate)</span>
                        </span>
                    </div>
                </div>

                {/* Card 4: Avg Attendance */}
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-2">
                    <div className="flex justify-between items-center">
                        <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                            <Activity className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
                            Live
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            {avgAttendance}%
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Avg Attendance <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(recorded)</span>
                        </span>
                    </div>
                </div>

                {/* Card 5: Assessed Subjects */}
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-2 col-span-2 lg:col-span-1">
                    <div className="flex justify-between items-center">
                        <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                            <BookOpen className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
                            Live
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            {activeSubjectsCount}
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Assessed Subjects <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(recorded)</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Analytics Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Left 2 Cols: Fee Collection Line Chart */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
                                Fee Collection Overview
                            </h3>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                Collected vs Outstanding (GHS Millions)
                            </p>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-bold text-slate-700 dark:text-slate-300">
                            <span className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#0284c7] dark:bg-sky-500"></span> Collected
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span> Outstanding
                            </span>
                        </div>
                    </div>

                    <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dynamicFeeTrend}>
                                <defs>
                                    <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorOutstanding" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} unit="M" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                                />
                                <Area type="monotone" dataKey="collected" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCollected)" />
                                <Area type="monotone" dataKey="outstanding" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#colorOutstanding)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Right 1 Col: Enrollment Donut Chart */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 flex flex-col justify-between">
                    <div>
                        <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
                            Enrollment Distribution
                        </h3>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                            By gender • {totalStudents} total students
                        </p>
                    </div>

                    <div className="h-44 w-full flex items-center justify-center relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={dynamicGenderData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={48}
                                    outerRadius={68}
                                    paddingAngle={4}
                                    dataKey="value"
                                >
                                    {dynamicGenderData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                            <span className="text-xl font-serif font-black text-slate-900 dark:text-slate-100">{totalStudents}</span>
                            <span className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold">Total</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 font-sans text-xs">
                        <div className="flex items-center gap-2 p-1.5 bg-amber-50 dark:bg-amber-950/40 rounded-lg border border-amber-100 dark:border-amber-900/40">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span>
                            <div>
                                <strong className="block text-slate-900 dark:text-slate-100 text-xs">Girls</strong>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400">{girlsCount} ({girlsPercent}%)</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 p-1.5 bg-sky-50 dark:bg-sky-950/40 rounded-lg border border-sky-100 dark:border-sky-900/40">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#0284c7] dark:bg-sky-500"></span>
                            <div>
                                <strong className="block text-slate-900 dark:text-slate-100 text-xs">Boys</strong>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400">{boysCount} ({boysPercent}%)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Advanced Live AI Analysis Panel */}
            <AiAnalysisPanel
                students={students}
                branches={branches}
                invoices={invoices || []}
                assessments={assessments}
                admissions={admissions}
                onNavigateTab={onQuickAction}
            />

            {/* Floating Action Button (+) */}
            <div className="fixed bottom-6 right-6 z-40">
                {showQuickMenu && (
                    <div className="mb-3 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-2 space-y-1 w-48 font-sans text-xs animate-in slide-in-from-bottom-2">
                        <button
                            onClick={() => { onQuickAction('students'); setShowQuickMenu(false); }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold transition-colors"
                        >
                            + Enroll New Student
                        </button>
                        <button
                            onClick={() => { onQuickAction('finance'); setShowQuickMenu(false); }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold transition-colors"
                        >
                            + Record Fee Payment
                        </button>
                        <button
                            onClick={() => { onQuickAction('examinations'); setShowQuickMenu(false); }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold transition-colors"
                        >
                            + Enter Exam Marks
                        </button>
                        <button
                            onClick={() => { onQuickAction('communication'); setShowQuickMenu(false); }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold transition-colors"
                        >
                            + Post Announcement
                        </button>
                    </div>
                )}
                <button
                    onClick={() => setShowQuickMenu(!showQuickMenu)}
                    className="w-14 h-14 rounded-full bg-pink-600 hover:bg-pink-700 text-white shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer ring-4 ring-pink-300/40"
                    title="Quick Action Menu"
                >
                    <Plus className={`w-8 h-8 transition-transform ${showQuickMenu ? 'rotate-45' : ''}`} />
                </button>
            </div>

        </div>
    );
};
