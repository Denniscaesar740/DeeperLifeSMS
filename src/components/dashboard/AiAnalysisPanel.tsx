import React, { useMemo, useState } from 'react';
import {
    Sparkles,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    CheckCircle2,
    BookOpen,
    Receipt,
    Users,
    Building2,
    ChevronRight,
    Copy,
    Check,
    BarChart3,
    BrainCircuit,
    Target,
    UserPlus,
} from 'lucide-react';
import {
    Student,
    Branch,
    FeeInvoice,
    AssessmentRecord,
    AdmissionApplication,
} from '../../types';

interface AiAnalysisPanelProps {
    students: Student[];
    branches: Branch[];
    invoices: FeeInvoice[];
    assessments: AssessmentRecord[];
    admissions: AdmissionApplication[];
    onNavigateTab: (tab: string) => void;
}

type AnalysisTab = 'overview' | 'finance' | 'academics' | 'attendance' | 'actions';

interface InsightItem {
    id: string;
    severity: 'critical' | 'warning' | 'positive' | 'info';
    category: string;
    title: string;
    detail: string;
    metric?: string;
    actionLabel: string;
    targetTab: string;
}

const fmtGHS = (val: number) => {
    if (val >= 1_000_000) return `GHS ${(val / 1_000_000).toFixed(2)}M`;
    if (val >= 1_000) return `GHS ${(val / 1_000).toFixed(1)}k`;
    return `GHS ${Math.round(val).toLocaleString()}`;
};

export const AiAnalysisPanel: React.FC<AiAnalysisPanelProps> = ({
    students,
    branches,
    invoices,
    assessments,
    admissions,
    onNavigateTab,
}) => {
    const [activeTab, setActiveTab] = useState<AnalysisTab>('overview');
    const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const analysis = useMemo(() => {
        // ── Finance Analysis ──────────────────────────────────
        const totalBilled = invoices.reduce((s, i) => s + (Number(i.billedAmountGHS) || 0), 0);
        const totalPaid = invoices.reduce((s, i) => s + (Number(i.paidAmountGHS) || 0), 0);
        const totalOutstanding = invoices.reduce((s, i) => s + (Number(i.balanceGHS) || 0), 0);
        const collectionRate = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0;
        const overdueInvoices = invoices.filter((i) => i.status === 'OVERDUE');
        const partialInvoices = invoices.filter((i) => i.status === 'PARTIAL');
        const paidInvoices = invoices.filter((i) => i.status === 'PAID');
        const overdueTotal = overdueInvoices.reduce((s, i) => s + (Number(i.balanceGHS) || 0), 0);
        const recoveryTarget70 = totalOutstanding * 0.7;

        // ── Attendance Analysis ───────────────────────────────
        const studentsWithAttendance = students.filter((s) => typeof s.attendancePercent === 'number');
        const avgAttendance = studentsWithAttendance.length > 0
            ? Math.round((studentsWithAttendance.reduce((s, st) => s + (st.attendancePercent || 0), 0) / studentsWithAttendance.length) * 10) / 10
            : 0;
        const atRiskAttendance = students
            .filter((s) => typeof s.attendancePercent === 'number' && (s.attendancePercent || 0) < 85)
            .sort((a, b) => (a.attendancePercent || 0) - (b.attendancePercent || 0));
        const activeStudents = students.filter((s) => s.status === 'ACTIVE');

        // ── Academics Analysis ────────────────────────────────
        const getTotalScore = (a: AssessmentRecord): number => {
            const anyA = a as any;
            if (typeof anyA.totalScore === 'number') return anyA.totalScore;
            if (typeof anyA.total === 'number') return anyA.total;
            const cls = Number(anyA.classScore || 0);
            const exm = Number(anyA.examScore || 0);
            return cls + exm;
        };

        const validAssessments = assessments.filter((a) => getTotalScore(a) > 0);
        const avgScore = validAssessments.length > 0
            ? Math.round((validAssessments.reduce((s, a) => s + getTotalScore(a), 0) / validAssessments.length) * 10) / 10
            : 0;
        const passCount = validAssessments.filter((a) => getTotalScore(a) >= 50).length;
        const passRate = validAssessments.length > 0 ? Math.round((passCount / validAssessments.length) * 100) : 0;

        // Subject breakdown
        const subjectMap = new Map<string, { sum: number; count: number; fails: number }>();
        validAssessments.forEach((a) => {
            const subj = a.subject || 'Unknown';
            const score = getTotalScore(a);
            const curr = subjectMap.get(subj) || { sum: 0, count: 0, fails: 0 };
            curr.sum += score;
            curr.count += 1;
            if (score < 50) curr.fails += 1;
            subjectMap.set(subj, curr);
        });
        const subjectStats = Array.from(subjectMap.entries())
            .map(([subject, stat]) => ({
                subject,
                avg: Math.round((stat.sum / stat.count) * 10) / 10,
                count: stat.count,
                failRate: Math.round((stat.fails / stat.count) * 100),
            }))
            .sort((a, b) => a.avg - b.avg);

        const weakestSubject = subjectStats[0] || null;
        const strongestSubject = subjectStats.length > 0 ? subjectStats[subjectStats.length - 1] : null;

        // Per-student academic risk
        const studentScoreMap = new Map<string, { name: string; sum: number; count: number }>();
        validAssessments.forEach((a) => {
            const id = a.studentId || a.studentName || 'unknown';
            const curr = studentScoreMap.get(id) || {
                name: a.studentName || students.find((s) => s.id === a.studentId)?.fullName || id,
                sum: 0,
                count: 0,
            };
            curr.sum += getTotalScore(a);
            curr.count += 1;
            studentScoreMap.set(id, curr);
        });
        const atRiskAcademics = Array.from(studentScoreMap.entries())
            .map(([id, st]) => ({ id, name: st.name, avg: Math.round((st.sum / st.count) * 10) / 10, count: st.count }))
            .filter((st) => st.avg < 50)
            .sort((a, b) => a.avg - b.avg);

        // ── Admissions Funnel ─────────────────────────────────
        const pendingAdmissions = admissions.filter((a) => a.status === 'SUBMITTED' || (a.status as string) === 'PENDING' || (a.status as string) === 'UNDER_REVIEW');
        const interviewAdmissions = admissions.filter((a) => a.status === 'INTERVIEW_SCHEDULED');
        const approvedAdmissions = admissions.filter((a) => a.status === 'APPROVED');
        const rejectedAdmissions = admissions.filter((a) => a.status === 'REJECTED');
        const decidedCount = approvedAdmissions.length + rejectedAdmissions.length;
        const conversionRate = decidedCount > 0 ? Math.round((approvedAdmissions.length / decidedCount) * 100) : 0;

        // ── Branch Benchmark ──────────────────────────────────
        const branchBenchmarks = branches.map((b) => {
            const bStudents = students.filter((s) => s.branchId === b.id);
            const bInvoices = invoices.filter((i) => i.branchId === b.id || bStudents.some((s) => s.id === i.studentId));
            const bBilled = bInvoices.reduce((s, i) => s + (Number(i.billedAmountGHS) || 0), 0);
            const bPaid = bInvoices.reduce((s, i) => s + (Number(i.paidAmountGHS) || 0), 0);
            const bOutstanding = bInvoices.reduce((s, i) => s + (Number(i.balanceGHS) || 0), 0);
            const bCollRate = bBilled > 0 ? Math.round((bPaid / bBilled) * 100) : 0;
            const bAtt = bStudents.length > 0
                ? Math.round((bStudents.reduce((s, st) => s + (st.attendancePercent || 0), 0) / bStudents.length) * 10) / 10
                : 0;
            return {
                id: b.id,
                name: b.name,
                studentCount: bStudents.length,
                collectionRate: bCollRate,
                outstanding: bOutstanding,
                avgAttendance: bAtt,
            };
        }).sort((a, b) => b.outstanding - a.outstanding);

        // ── Composite Health Score (weighted only across available data) ──
        const scoreParts: { value: number; weight: number }[] = [];
        if (invoices.length > 0) scoreParts.push({ value: collectionRate, weight: 0.35 });
        if (studentsWithAttendance.length > 0) scoreParts.push({ value: avgAttendance, weight: 0.25 });
        if (validAssessments.length > 0) scoreParts.push({ value: passRate, weight: 0.30 });
        if (decidedCount > 0) scoreParts.push({ value: conversionRate, weight: 0.10 });
        const totalWeight = scoreParts.reduce((s, p) => s + p.weight, 0);
        const healthScore = totalWeight > 0
            ? Math.round(scoreParts.reduce((s, p) => s + p.value * p.weight, 0) / totalWeight)
            : null;

        // ── Prioritized Insights & Recommendations ────────────
        const insights: InsightItem[] = [];

        if (overdueInvoices.length > 0) {
            insights.push({
                id: 'fin-overdue',
                severity: collectionRate < 70 ? 'critical' : 'warning',
                category: 'Finance',
                title: `${overdueInvoices.length} Overdue Fee Invoice${overdueInvoices.length > 1 ? 's' : ''}`,
                detail: `${fmtGHS(overdueTotal)} is overdue across ${overdueInvoices.length} accounts. Clearing 70% of total outstanding balances would recover ${fmtGHS(recoveryTarget70)}.`,
                metric: `${collectionRate}% collected`,
                actionLabel: 'Open Finance',
                targetTab: 'finance',
            });
        } else if (invoices.length > 0 && collectionRate >= 85) {
            insights.push({
                id: 'fin-healthy',
                severity: 'positive',
                category: 'Finance',
                title: 'Strong Fee Collection Velocity',
                detail: `${collectionRate}% of total billed revenue (${fmtGHS(totalPaid)} of ${fmtGHS(totalBilled)}) has been collected with no overdue invoices.`,
                metric: `${paidInvoices.length} paid`,
                actionLabel: 'View Ledger',
                targetTab: 'finance',
            });
        }

        if (weakestSubject && weakestSubject.avg < 60) {
            insights.push({
                id: 'acad-weak',
                severity: weakestSubject.avg < 50 ? 'critical' : 'warning',
                category: 'Academics',
                title: `Attention Needed in ${weakestSubject.subject}`,
                detail: `Average score is ${weakestSubject.avg}% across ${weakestSubject.count} records (${weakestSubject.failRate}% below pass mark). Schedule targeted revision clinics.`,
                metric: `${weakestSubject.avg}% avg`,
                actionLabel: 'Review Exams',
                targetTab: 'examinations',
            });
        }

        if (atRiskAcademics.length > 0) {
            insights.push({
                id: 'acad-students',
                severity: 'critical',
                category: 'Academics',
                title: `${atRiskAcademics.length} Student${atRiskAcademics.length > 1 ? 's' : ''} Below 50% Average`,
                detail: `Lowest average: ${atRiskAcademics[0].name} (${atRiskAcademics[0].avg}%). Early academic intervention and parent consultation recommended.`,
                metric: `${passRate}% pass rate`,
                actionLabel: 'View Results',
                targetTab: 'examinations',
            });
        }

        if (atRiskAttendance.length > 0) {
            insights.push({
                id: 'att-risk',
                severity: atRiskAttendance.length >= 5 ? 'critical' : 'warning',
                category: 'Attendance',
                title: `${atRiskAttendance.length} Student${atRiskAttendance.length > 1 ? 's' : ''} Below 85% Attendance`,
                detail: `${atRiskAttendance[0].fullName} has the lowest attendance (${atRiskAttendance[0].attendancePercent}%). Trigger attendance follow-up via the Leave & Attendance desk.`,
                metric: `${avgAttendance}% avg`,
                actionLabel: 'Open Attendance',
                targetTab: 'leave_attendance',
            });
        }

        if (pendingAdmissions.length > 0) {
            insights.push({
                id: 'adm-pending',
                severity: 'info',
                category: 'Admissions',
                title: `${pendingAdmissions.length} Pending Admission Application${pendingAdmissions.length > 1 ? 's' : ''}`,
                detail: `${interviewAdmissions.length} scheduled for interview, ${approvedAdmissions.length} approved. Reviewing pending files accelerates enrollment.`,
                metric: decidedCount > 0 ? `${conversionRate}% conversion` : `${admissions.length} total`,
                actionLabel: 'Open Pipeline',
                targetTab: 'admissions',
            });
        }

        if (strongestSubject && strongestSubject.avg >= 75 && subjectStats.length > 1) {
            insights.push({
                id: 'acad-strong',
                severity: 'positive',
                category: 'Academics',
                title: `Top Performing Subject: ${strongestSubject.subject}`,
                detail: `Leading all subjects with a ${strongestSubject.avg}% mean score across ${strongestSubject.count} assessments.`,
                metric: `${strongestSubject.avg}% avg`,
                actionLabel: 'View Exams',
                targetTab: 'examinations',
            });
        }

        if (insights.length === 0) {
            insights.push({
                id: 'no-data',
                severity: 'info',
                category: 'System',
                title: 'Ready for Live Data Analysis',
                detail: 'As student records, fee invoices, assessments, and admissions sync from the database, this engine automatically flags risks, trends, and recommended actions.',
                actionLabel: 'View Students',
                targetTab: 'students',
            });
        }

        return {
            totalBilled,
            totalPaid,
            totalOutstanding,
            collectionRate,
            overdueInvoices,
            partialInvoices,
            paidInvoices,
            overdueTotal,
            recoveryTarget70,
            avgAttendance,
            atRiskAttendance,
            activeStudents,
            avgScore,
            passRate,
            validAssessments,
            subjectStats,
            weakestSubject,
            strongestSubject,
            atRiskAcademics,
            pendingAdmissions,
            interviewAdmissions,
            approvedAdmissions,
            rejectedAdmissions,
            conversionRate,
            branchBenchmarks,
            healthScore,
            insights,
        };
    }, [students, branches, invoices, assessments, admissions]);

    const prompts = [
        {
            id: 'debt',
            label: 'Highest fee arrears?',
            answer: analysis.branchBenchmarks.length > 0 && analysis.branchBenchmarks[0].outstanding > 0
                ? `${analysis.branchBenchmarks[0].name} has the highest outstanding balance at ${fmtGHS(analysis.branchBenchmarks[0].outstanding)} (${analysis.branchBenchmarks[0].collectionRate}% collected). Total system arrears stand at ${fmtGHS(analysis.totalOutstanding)} across ${analysis.overdueInvoices.length} overdue and ${analysis.partialInvoices.length} partial invoices.`
                : analysis.totalOutstanding > 0
                    ? `Total outstanding balance is ${fmtGHS(analysis.totalOutstanding)} (${analysis.collectionRate}% collected) with ${analysis.overdueInvoices.length} overdue invoices.`
                    : 'No outstanding fee balances are currently recorded in the synced invoice dataset.',
        },
        {
            id: 'risk',
            label: 'Students at risk?',
            answer: `${analysis.atRiskAcademics.length} student(s) currently average below 50% in assessments, and ${analysis.atRiskAttendance.length} student(s) are below 85% attendance.` +
                (analysis.atRiskAcademics[0] ? ` Lowest academic avg: ${analysis.atRiskAcademics[0].name} (${analysis.atRiskAcademics[0].avg}%).` : '') +
                (analysis.atRiskAttendance[0] ? ` Lowest attendance: ${analysis.atRiskAttendance[0].fullName} (${analysis.atRiskAttendance[0].attendancePercent}%).` : ''),
        },
        {
            id: 'subjects',
            label: 'Subject performance?',
            answer: analysis.subjectStats.length > 0
                ? `Overall mean score is ${analysis.avgScore}% with a ${analysis.passRate}% pass rate across ${analysis.validAssessments.length} records. Strongest: ${analysis.strongestSubject?.subject} (${analysis.strongestSubject?.avg}%). Weakest: ${analysis.weakestSubject?.subject} (${analysis.weakestSubject?.avg}%).`
                : 'No graded assessment records are available yet to analyze subject performance.',
        },
        {
            id: 'admissions',
            label: 'Admissions summary?',
            answer: `There are ${admissions.length} total applications: ${analysis.pendingAdmissions.length} pending review, ${analysis.interviewAdmissions.length} interviews scheduled, ${analysis.approvedAdmissions.length} approved, and ${analysis.rejectedAdmissions.length} rejected` +
                (analysis.approvedAdmissions.length + analysis.rejectedAdmissions.length > 0 ? ` (${analysis.conversionRate}% approval rate).` : '.'),
        },
    ];

    const activePromptAnswer = prompts.find((p) => p.id === selectedPrompt);

    const handleCopyReport = () => {
        const lines = [
            'DL Schools Management System — AI Executive Analysis',
            `Health Score: ${analysis.healthScore !== null ? `${analysis.healthScore}/100` : 'N/A'}`,
            `Students: ${students.length} | Avg Attendance: ${analysis.avgAttendance}% | At-Risk (<85%): ${analysis.atRiskAttendance.length}`,
            `Finance: Collected ${fmtGHS(analysis.totalPaid)} / ${fmtGHS(analysis.totalBilled)} (${analysis.collectionRate}%) | Overdue: ${analysis.overdueInvoices.length} (${fmtGHS(analysis.overdueTotal)})`,
            `Academics: Avg Score ${analysis.avgScore}% | Pass Rate ${analysis.passRate}% | At-Risk (<50%): ${analysis.atRiskAcademics.length}`,
            `Admissions: ${admissions.length} total (${analysis.pendingAdmissions.length} pending, ${analysis.approvedAdmissions.length} approved)`,
            '',
            'Key Findings:',
            ...analysis.insights.map((i) => `- [${i.severity.toUpperCase()}] ${i.title}: ${i.detail}`),
        ];
        navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const severityStyle = (sev: InsightItem['severity']) => {
        switch (sev) {
            case 'critical':
                return {
                    card: 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/50',
                    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300',
                    icon: <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />,
                };
            case 'warning':
                return {
                    card: 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50',
                    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300',
                    icon: <TrendingDown className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />,
                };
            case 'positive':
                return {
                    card: 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50',
                    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300',
                    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
                };
            default:
                return {
                    card: 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900/50',
                    badge: 'bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-300',
                    icon: <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />,
                };
        }
    };

    const scoreColor = (score: number | null) => {
        if (score === null) return 'text-slate-400';
        if (score >= 80) return 'text-emerald-500';
        if (score >= 60) return 'text-amber-500';
        return 'text-rose-500';
    };

    const tabs: { id: AnalysisTab; label: string; icon: React.ElementType }[] = [
        { id: 'overview', label: 'Overview', icon: BrainCircuit },
        { id: 'finance', label: 'Finance Risk', icon: Receipt },
        { id: 'academics', label: 'Academics', icon: BookOpen },
        { id: 'attendance', label: 'Attendance & Branches', icon: Users },
        { id: 'actions', label: 'Recommendations', icon: Target },
    ];

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden font-sans text-xs">
            {/* Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-gradient-to-r from-slate-950 via-sky-950 to-slate-900 text-white">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center shrink-0">
                        <BrainCircuit className="w-5 h-5 text-sky-300" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-serif text-base font-bold tracking-tight">
                                AI Predictive Analysis Engine
                            </h3>
                            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                                Live Data
                            </span>
                        </div>
                        <p className="text-[11px] text-sky-200/80 mt-0.5">
                            Real-time diagnostics computed across {students.length} students, {invoices.length} invoices, {assessments.length} assessments &amp; {admissions.length} applications
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 self-start lg:self-auto">
                    <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 flex items-center gap-2">
                        <span className="text-[10px] text-sky-200 uppercase font-bold tracking-wider">Health Score</span>
                        <span className={`text-lg font-serif font-black ${scoreColor(analysis.healthScore)}`}>
                            {analysis.healthScore !== null ? `${analysis.healthScore}` : '—'}
                            {analysis.healthScore !== null && <span className="text-[10px] text-slate-300 font-sans">/100</span>}
                        </span>
                    </div>
                    <button
                        onClick={handleCopyReport}
                        className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Copy analysis summary"
                    >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Copied' : 'Copy Summary'}
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="px-4 pt-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto bg-slate-50/70 dark:bg-slate-900/60">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                                active
                                    ? 'border-sky-600 text-sky-700 dark:text-sky-400 bg-white dark:bg-slate-900'
                                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                            }`}
                        >
                            <Icon className="w-3.5 h-3.5" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Body */}
            <div className="p-4 space-y-4">
                {/* Interactive Quick-Query Bar */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-sky-500" /> Quick Query:
                    </span>
                    {prompts.map((p) => (
                        <button
                            key={p.id}
                            onClick={() => setSelectedPrompt(selectedPrompt === p.id ? null : p.id)}
                            className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all cursor-pointer ${
                                selectedPrompt === p.id
                                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                {activePromptAnswer && (
                    <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900/60 text-slate-700 dark:text-sky-100 leading-relaxed flex items-start gap-2.5">
                        <BrainCircuit className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                        <p>{activePromptAnswer.answer}</p>
                    </div>
                )}

                {/* ── OVERVIEW TAB ────────────────────────────── */}
                {activeTab === 'overview' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                                <span className="text-[10px] font-bold uppercase text-slate-400">Fee Recovery Rate</span>
                                <div className="text-xl font-serif font-black text-slate-900 dark:text-white mt-0.5">
                                    {invoices.length > 0 ? `${analysis.collectionRate}%` : '—'}
                                </div>
                                <span className="text-[10px] text-slate-500">{analysis.overdueInvoices.length} overdue accounts</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                                <span className="text-[10px] font-bold uppercase text-slate-400">Academic Pass Rate</span>
                                <div className="text-xl font-serif font-black text-slate-900 dark:text-white mt-0.5">
                                    {analysis.validAssessments.length > 0 ? `${analysis.passRate}%` : '—'}
                                </div>
                                <span className="text-[10px] text-slate-500">{analysis.atRiskAcademics.length} students below 50%</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                                <span className="text-[10px] font-bold uppercase text-slate-400">Attendance Health</span>
                                <div className="text-xl font-serif font-black text-slate-900 dark:text-white mt-0.5">
                                    {students.length > 0 ? `${analysis.avgAttendance}%` : '—'}
                                </div>
                                <span className="text-[10px] text-slate-500">{analysis.atRiskAttendance.length} below 85% threshold</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                                <span className="text-[10px] font-bold uppercase text-slate-400">Pending Admissions</span>
                                <div className="text-xl font-serif font-black text-slate-900 dark:text-white mt-0.5">
                                    {analysis.pendingAdmissions.length}
                                </div>
                                <span className="text-[10px] text-slate-500">{analysis.approvedAdmissions.length} approved so far</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {analysis.insights.slice(0, 4).map((item) => {
                                const style = severityStyle(item.severity);
                                return (
                                    <div key={item.id} className={`p-3.5 rounded-xl border ${style.card} flex flex-col justify-between gap-2.5`}>
                                        <div className="flex items-start gap-2.5">
                                            {style.icon}
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${style.badge}`}>
                                                        {item.category}
                                                    </span>
                                                    {item.metric && (
                                                        <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                                            {item.metric}
                                                        </span>
                                                    )}
                                                </div>
                                                <h4 className="font-bold text-slate-900 dark:text-white mt-1.5">{item.title}</h4>
                                                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">{item.detail}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => onNavigateTab(item.targetTab)}
                                            className="self-end text-[11px] font-bold text-sky-700 dark:text-sky-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                                        >
                                            {item.actionLabel} <ChevronRight className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ── FINANCE TAB ─────────────────────────────── */}
                {activeTab === 'finance' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50">
                                <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">Collected Revenue</span>
                                <div className="text-xl font-serif font-black text-emerald-900 dark:text-emerald-200 mt-1">{fmtGHS(analysis.totalPaid)}</div>
                                <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80">{analysis.paidInvoices.length} fully paid invoices</span>
                            </div>
                            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50">
                                <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-400">Overdue Exposure</span>
                                <div className="text-xl font-serif font-black text-rose-900 dark:text-rose-200 mt-1">{fmtGHS(analysis.overdueTotal)}</div>
                                <span className="text-[10px] text-rose-700/80 dark:text-rose-300/80">{analysis.overdueInvoices.length} overdue / {analysis.partialInvoices.length} partial</span>
                            </div>
                            <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50">
                                <span className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">Projected 70% Recovery</span>
                                <div className="text-xl font-serif font-black text-sky-900 dark:text-sky-200 mt-1">{fmtGHS(analysis.recoveryTarget70)}</div>
                                <span className="text-[10px] text-sky-700/80 dark:text-sky-300/80">Out of {fmtGHS(analysis.totalOutstanding)} outstanding</span>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-bold text-slate-800 dark:text-slate-100">Overall Collection Progress</span>
                                <span className="font-bold text-sky-600 dark:text-sky-400">{analysis.collectionRate}%</span>
                            </div>
                            <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-500"
                                    style={{ width: `${Math.min(100, analysis.collectionRate)}%` }}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                onClick={() => onNavigateTab('finance')}
                                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                                Go to Fees &amp; Revenue <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                )}

                {/* ── ACADEMICS TAB ───────────────────────────── */}
                {activeTab === 'academics' && (
                    <div className="space-y-4">
                        {analysis.subjectStats.length === 0 ? (
                            <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700 text-slate-500">
                                <BarChart3 className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                                No graded assessments found yet. Enter scores in Exams &amp; Report Cards to unlock subject diagnostics.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                                    <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                        <TrendingUp className="w-4 h-4 text-sky-500" /> Subject Performance Ranking
                                    </h4>
                                    {analysis.subjectStats.slice(0, 6).map((s) => (
                                        <div key={s.subject} className="space-y-1">
                                            <div className="flex justify-between text-[11px]">
                                                <span className="font-semibold text-slate-700 dark:text-slate-200">{s.subject}</span>
                                                <span className="font-bold text-slate-600 dark:text-slate-300">
                                                    {s.avg}% avg ({s.failRate}% fail)
                                                </span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${s.avg >= 70 ? 'bg-emerald-500' : s.avg >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                                    style={{ width: `${Math.min(100, s.avg)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                                    <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                        <AlertTriangle className="w-4 h-4 text-rose-500" /> At-Risk Students (&lt;50% avg)
                                    </h4>
                                    {analysis.atRiskAcademics.length === 0 ? (
                                        <p className="text-emerald-600 dark:text-emerald-400 font-semibold py-4">
                                            All assessed students are currently averaging 50% or above.
                                        </p>
                                    ) : (
                                        <div className="space-y-1.5 max-h-48 overflow-y-auto">
                                            {analysis.atRiskAcademics.slice(0, 8).map((st) => (
                                                <div key={st.id} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/40">
                                                    <span className="font-semibold text-slate-800 dark:text-slate-100">{st.name}</span>
                                                    <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 font-bold text-[10px]">
                                                        {st.avg}% ({st.count} subj)
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ── ATTENDANCE & BRANCHES TAB ───────────────── */}
                {activeTab === 'attendance' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <Building2 className="w-4 h-4 text-sky-500" /> Branch Performance Benchmark
                            </h4>
                            {analysis.branchBenchmarks.length === 0 ? (
                                <p className="text-slate-500 py-4">No branches synced yet.</p>
                            ) : (
                                <div className="space-y-2">
                                    {analysis.branchBenchmarks.map((b) => (
                                        <div key={b.id} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <div className="font-bold text-slate-900 dark:text-white truncate">{b.name}</div>
                                                <div className="text-[10px] text-slate-500">
                                                    {b.studentCount} students • {b.avgAttendance}% attendance
                                                </div>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <div className="font-bold text-sky-600 dark:text-sky-400">{b.collectionRate}% paid</div>
                                                <div className="text-[10px] text-rose-500">{fmtGHS(b.outstanding)} due</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <UserPlus className="w-4 h-4 text-amber-500" /> Attendance Watchlist (&lt;85%)
                            </h4>
                            {analysis.atRiskAttendance.length === 0 ? (
                                <p className="text-emerald-600 dark:text-emerald-400 font-semibold py-4">
                                    No students flagged below the 85% attendance threshold.
                                </p>
                            ) : (
                                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                                    {analysis.atRiskAttendance.slice(0, 8).map((st) => (
                                        <div key={st.id} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-100 dark:border-amber-900/40">
                                            <div>
                                                <span className="font-semibold text-slate-800 dark:text-slate-100 block">{st.fullName}</span>
                                                <span className="text-[10px] text-slate-500">{st.level} • {st.branchName}</span>
                                            </div>
                                            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-bold text-[10px]">
                                                {st.attendancePercent}%
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ── RECOMMENDATIONS TAB ─────────────────────── */}
                {activeTab === 'actions' && (
                    <div className="space-y-2.5">
                        {analysis.insights.map((item) => {
                            const style = severityStyle(item.severity);
                            return (
                                <div key={item.id} className={`p-3.5 rounded-xl border ${style.card} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                                    <div className="flex items-start gap-2.5">
                                        {style.icon}
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${style.badge}`}>
                                                    {item.severity}
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-500 uppercase">{item.category}</span>
                                            </div>
                                            <h4 className="font-bold text-slate-900 dark:text-white mt-1">{item.title}</h4>
                                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{item.detail}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => onNavigateTab(item.targetTab)}
                                        className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white font-bold shrink-0 self-end sm:self-center flex items-center gap-1 cursor-pointer"
                                    >
                                        {item.actionLabel} <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
