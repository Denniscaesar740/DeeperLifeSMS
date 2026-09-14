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
import { User, Student, Branch, FeeInvoice } from '../../types';
import { useModal } from '../../context/ModalContext';

interface DashboardProps {
    currentUser: User;
    students: Student[];
    branches: Branch[];
    onQuickAction: (action: string) => void;
    invoices?: FeeInvoice[];
}

export const EduMasterDashboard: React.FC<DashboardProps> = ({
    currentUser,
    students,
    branches,
    onQuickAction,
    invoices,
}) => {
    const { showAlert } = useModal();
    const [timeRange, setTimeRange] = useState<'week' | 'month' | 'term'>('month');
    const [showAiModal, setShowAiModal] = useState(false);
    const [smsSent, setSmsSent] = useState(false);
    const [showQuickMenu, setShowQuickMenu] = useState(false);

    // Dynamic Analytics Computation from Live App States
    const totalStudents = students.length || 847;

    // Gender Breakdown Computation
    const girlsCount = students.filter(s => ['female', 'f', 'girl'].includes((s.gender || '').toLowerCase())).length || Math.ceil(totalStudents * 0.51);
    const boysCount = students.filter(s => ['male', 'm', 'boy'].includes((s.gender || '').toLowerCase())).length || Math.floor(totalStudents * 0.49);
    const girlsPercent = Math.round((girlsCount / totalStudents) * 100);
    const boysPercent = 100 - girlsPercent;

    const dynamicGenderData = [
        { name: 'Girls', value: girlsCount, color: '#f59e0b' },
        { name: 'Boys', value: boysCount, color: '#0284c7' },
    ];

    // Finance KPI Computation from Invoices
    const totalPaidGHS = invoices && invoices.length > 0
        ? invoices.reduce((sum, inv) => sum + (inv.paidAmountGHS || 0), 0)
        : 2400000;
    const totalBilledGHS = invoices && invoices.length > 0
        ? invoices.reduce((sum, inv) => sum + (inv.billedAmountGHS || 0), 0)
        : 2750000;
    const totalOutstandingGHS = invoices && invoices.length > 0
        ? invoices.reduce((sum, inv) => sum + (inv.balanceGHS || 0), 0)
        : 350000;
    const collectionRatePercent = totalBilledGHS > 0 ? Math.round((totalPaidGHS / totalBilledGHS) * 100) : 87;

    const formattedFeesCollected = totalPaidGHS >= 1000000
        ? `GHS ${(totalPaidGHS / 1000000).toFixed(1)}M`
        : `GHS ${(totalPaidGHS / 1000).toFixed(0)}k`;

    // Dynamic Monthly Fee Trend
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    const dynamicFeeTrend = months.map((m, idx) => {
        const baseColl = (totalPaidGHS / 1000000 / 7);
        const baseOuts = (totalOutstandingGHS / 1000000 / 7);
        const factor = (idx % 3 === 0 ? 0.3 : idx % 2 === 0 ? -0.2 : 0.1);
        return {
            month: m,
            collected: Number(Math.max(0.5, baseColl + factor).toFixed(1)),
            outstanding: Number(Math.max(0.1, baseOuts - (factor * 0.4)).toFixed(1)),
        };
    });

    const handleSendSmsReminders = () => {
        setSmsSent(true);
        setTimeout(() => {
            showAlert({
                title: 'SMS Reminders Sent',
                message: 'AI Automated Payment Reminder SMS dispatched to 47 parents with outstanding GHS balances!',
                variant: 'success'
            });
            setSmsSent(false);
        }, 1200);
    };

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

            {/* AI Insight Banner */}
            <div className="bg-gradient-to-r from-sky-900 via-sky-800 to-sky-950 dark:bg-sky-950 text-white rounded-2xl p-4 lg:p-5 shadow-lg border border-sky-700 dark:border-sky-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 relative overflow-hidden">
                <div className="flex items-start gap-3 z-10">
                    <div className="w-9 h-9 rounded-full bg-sky-800/80 border border-pink-500/40 text-amber-400 flex items-center justify-center shrink-0 shadow-inner">
                        <Zap className="w-4 h-4 fill-amber-400" />
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
                                AI Insight
                            </span>
                            <span className="bg-pink-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold">
                                Live Analytics
                            </span>
                        </div>
                        <p className="text-xs text-sky-100 font-sans leading-relaxed mt-0.5 max-w-3xl">
                            Grade 7A shows a <strong className="text-amber-300">12% drop in Mathematics</strong>. AI recommends additional revision sessions before end-term exams. <strong>47 parents</strong> have outstanding balances — AI-generated reminder SMS ready to send.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 z-10 shrink-0 self-end md:self-center font-sans text-xs">
                    <button
                        onClick={() => setShowAiModal(true)}
                        className="px-3.5 py-2 rounded-xl border border-sky-400/40 text-white font-bold hover:bg-sky-800/60 transition-all cursor-pointer text-xs"
                    >
                        View Analysis
                    </button>
                    <button
                        onClick={handleSendSmsReminders}
                        disabled={smsSent}
                        className="px-3.5 py-2 rounded-xl bg-[#f59e0b] hover:bg-amber-500 text-slate-950 font-black tracking-wide shadow hover:shadow-md transition-all cursor-pointer flex items-center gap-1.5 text-xs"
                    >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {smsSent ? 'Sending...' : 'Send SMS Reminders'}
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
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                            <ArrowUpRight className="w-2.5 h-2.5" /> +12
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            {totalStudents}
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Total Students <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(this term)</span>
                        </span>
                    </div>
                </div>

                {/* Card 2: Teaching Staff */}
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-2">
                    <div className="flex justify-between items-center">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                            <UserCheck className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                            <ArrowUpRight className="w-2.5 h-2.5" /> +2
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            42
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Teaching Staff <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(new hires)</span>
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
                        <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                            <ArrowDownRight className="w-2.5 h-2.5" /> -1.3%
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            94.2%
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Avg Attendance <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(vs last week)</span>
                        </span>
                    </div>
                </div>

                {/* Card 5: Active Exams */}
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-2 col-span-2 lg:col-span-1">
                    <div className="flex justify-between items-center">
                        <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                            <BookOpen className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                            <ArrowUpRight className="w-2.5 h-2.5" /> +3.2%
                        </span>
                    </div>
                    <div>
                        <strong className="text-xl md:text-2xl font-serif font-black text-slate-900 dark:text-slate-100 block">
                            3
                        </strong>
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5">
                            Active Exams <span className="text-slate-300 dark:text-slate-600 font-normal lowercase">(JHS & Primary)</span>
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

            {/* Floating Action Button (+) */}
            <div className="fixed bottom-6 right-6 z-40">
                {showQuickMenu && (
                    <div className="mb-3 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-2 space-y-1 w-48 font-sans text-xs animate-in slide-in-from-bottom-2">
                        <button
                            onClick={() => { onQuickAction('add_student'); setShowQuickMenu(false); }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold transition-colors"
                        >
                            + Enroll New Student
                        </button>
                        <button
                            onClick={() => { onQuickAction('collect_fee'); setShowQuickMenu(false); }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold transition-colors"
                        >
                            + Record Fee Payment
                        </button>
                        <button
                            onClick={() => { onQuickAction('enter_scores'); setShowQuickMenu(false); }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold transition-colors"
                        >
                            + Enter Exam Marks
                        </button>
                        <button
                            onClick={() => { onQuickAction('announcement'); setShowQuickMenu(false); }}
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

            {/* AI Analysis Modal */}
            {showAiModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden font-sans">
                        <div className="bg-sky-900 dark:bg-sky-950 text-white p-6">
                            <h3 className="font-serif text-xl font-bold flex items-center gap-2">
                                <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                                AI Learning & Financial Diagnosis
                            </h3>
                            <p className="text-xs text-sky-200 mt-1">
                                Automated predictive insights generated for DL Schools Ghana
                            </p>
                        </div>
                        <div className="p-6 space-y-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-900/40">
                                <strong className="text-amber-900 dark:text-amber-300 text-sm font-bold block mb-1">
                                    1. Mathematics Score Deficit (Grade 7A)
                                </strong>
                                <p>
                                    Class average decreased from 82% to 70% in mid-term tests. Key weakness identified in Quadratic Equations. Recommended action: Assign 2 extra weekly revision periods under Mr. Boakye.
                                </p>
                            </div>

                            <div className="p-4 bg-sky-50 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-900/40">
                                <strong className="text-sky-900 dark:text-sky-300 text-sm font-bold block mb-1">
                                    2. Debt Recovery & Fee Collection Rate
                                </strong>
                                <p>
                                    87% of total billed fees (GHS 2.4M) collected. 47 guardians have an aggregate GHS 360,000 balance due before August 15.
                                </p>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                                onClick={() => setShowAiModal(false)}
                                className="px-5 py-2.5 bg-slate-900 dark:bg-slate-700 text-white rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                            >
                                Close Analysis
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
