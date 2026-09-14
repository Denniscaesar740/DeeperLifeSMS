import React from 'react';
import {
    LayoutDashboard,
    Users,
    GraduationCap,
    FileCheck,
    Calendar,
    BookOpen,
    Receipt,
    UsersRound,
    Library,
    Boxes,
    Home,
    Building2,
    UserPlus,
    ShieldAlert,
    Sparkles,
    ChevronRight,
    FileText,
    Award,
    Printer,
    CheckCircle2,
    Bell,
    User,
    CreditCard,
    BarChart3,
    ClipboardList,
    Settings,
    Eye,
    Shield,
    Heart,
    Send,
    MessageSquare,
    ChevronLeft,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react';

export type NavTab =
    | 'dashboard'
    | 'branches'
    | 'admissions'
    | 'admission_portal'
    | 'students'
    | 'teachers'
    | 'examinations'
    | 'timetable'
    | 'finance'
    | 'hr_payroll'
    | 'procurement'
    | 'communication'
    | 'operations'
    | 'audit_settings'
    | 'student_subjects'
    | 'student_timetable'
    | 'student_assignments'
    | 'student_results'
    | 'student_reportcard'
    | 'student_attendance'
    | 'student_library'
    | 'student_announcements'
    | 'student_profile'
    | 'leave_attendance';

interface NavGroup {
    title: string;
    items: { id: NavTab; label: string; icon: React.ElementType }[];
}

interface SidebarProps {
    activeTab: NavTab;
    onSelectTab: (tab: NavTab) => void;
    isOpen: boolean;
    onClose: () => void;
    isCollapsed?: boolean;
    onToggleCollapse?: () => void;
    userRole: string;
}

/**
 * Returns the portal subtitle label shown under the brand logo.
 */
function getPortalLabel(role: string): string {
    switch (role) {
        case 'SUPER_ADMIN': return 'Super Admin Console';
        case 'BRANCH_ADMIN': return 'Branch Admin Portal';
        case 'HEADTEACHER': return 'Headteacher Portal';
        case 'TEACHER': return 'Teacher Portal';
        case 'ACCOUNTANT': return 'Finance Portal';
        case 'CASHIER': return 'Cashier Till';
        case 'ADMISSIONS_OFFICER': return 'Admissions Portal';
        case 'PARENT': return 'Parent Portal';
        case 'STUDENT': return 'Student Portal';
        case 'AUDITOR': return 'Audit Portal';
        default: return 'DL Schools Ghana';
    }
}

/**
 * Returns role-specific sidebar navigation groups.
 * Each role gets its OWN unique set of navigation items — not a shared list filtered by RBAC.
 */
function getMenuGroupsForRole(role: string): NavGroup[] {
    switch (role) {
        // ─── SUPER ADMIN ──────────────────────────
        case 'SUPER_ADMIN':
            return [
                {
                    title: 'COMMAND CENTER',
                    items: [
                        { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
                    ],
                },
                {
                    title: 'INSTITUTION',
                    items: [
                        { id: 'admissions', label: 'Admissions Pipeline', icon: UserPlus },
                        { id: 'students', label: 'Student Records (SIS)', icon: Users },
                        { id: 'teachers', label: 'Staff & Teachers', icon: GraduationCap },
                        { id: 'leave_attendance', label: 'Leave & Attendance', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'ACADEMICS',
                    items: [
                        { id: 'examinations', label: 'Exams & Report Cards', icon: FileCheck },
                        { id: 'timetable', label: 'Timetable & Lessons', icon: Calendar },
                    ],
                },
                {
                    title: 'FINANCE & HR',
                    items: [
                        { id: 'finance', label: 'Fees & Revenue', icon: Receipt },
                        { id: 'hr_payroll', label: 'Payroll & HR (GRA)', icon: UsersRound },
                        { id: 'procurement', label: 'Procurement & GL', icon: Boxes },
                    ],
                },
                {
                    title: 'OPERATIONS',
                    items: [
                        { id: 'communication', label: 'Broadcast Hub', icon: Sparkles },
                        { id: 'operations', label: 'Facilities & Ops', icon: Home },
                    ],
                },
                {
                    title: 'GOVERNANCE',
                    items: [
                        { id: 'audit_settings', label: 'Audit & Settings', icon: ShieldAlert },
                    ],
                },
            ];

        // ─── BRANCH ADMIN ─────────────────────────
        case 'BRANCH_ADMIN':
            return [
                {
                    title: 'MY CAMPUS',
                    items: [
                        { id: 'dashboard', label: 'Campus Dashboard', icon: LayoutDashboard },
                        { id: 'branches', label: 'Branch Info', icon: Building2 },
                    ],
                },
                {
                    title: 'PEOPLE',
                    items: [
                        { id: 'admissions', label: 'Admissions Desk', icon: UserPlus },
                        { id: 'students', label: 'Student Register', icon: Users },
                        { id: 'teachers', label: 'Teaching Staff', icon: GraduationCap },
                        { id: 'leave_attendance', label: 'Leave & Attendance', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'ACADEMICS',
                    items: [
                        { id: 'examinations', label: 'Exams & Results', icon: FileCheck },
                        { id: 'timetable', label: 'Timetable', icon: Calendar },
                    ],
                },
                {
                    title: 'ADMISSIONS PORTAL',
                    items: [
                        { id: 'admission_portal', label: 'Online Admission Portal', icon: ClipboardList },
                    ],
                },
                {
                    title: 'CAMPUS OPS',
                    items: [
                        { id: 'finance', label: 'Branch Finance', icon: Receipt },
                        { id: 'communication', label: 'Announcements', icon: Sparkles },
                        { id: 'operations', label: 'Facilities', icon: Home },
                    ],
                },
            ];

        // ─── HEADTEACHER ──────────────────────────
        case 'HEADTEACHER':
            return [
                {
                    title: 'SUPERVISION',
                    items: [
                        { id: 'dashboard', label: 'Academic Overview', icon: LayoutDashboard },
                    ],
                },
                {
                    title: 'SCHOOL MANAGEMENT',
                    items: [
                        { id: 'students', label: 'Student Body', icon: Users },
                        { id: 'teachers', label: 'Teaching Staff', icon: GraduationCap },
                        { id: 'leave_attendance', label: 'Leave & Attendance', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'CURRICULUM',
                    items: [
                        { id: 'examinations', label: 'Results & Report Cards', icon: FileCheck },
                        { id: 'timetable', label: 'Timetable & Lessons', icon: Calendar },
                    ],
                },
                {
                    title: 'COMMUNICATION',
                    items: [
                        { id: 'communication', label: 'School Notices', icon: MessageSquare },
                    ],
                },
            ];

        // ─── TEACHER ──────────────────────────────
        case 'TEACHER':
            return [
                {
                    title: 'MY CLASSROOM',
                    items: [
                        { id: 'dashboard', label: 'Teacher Dashboard', icon: LayoutDashboard },
                    ],
                },
                {
                    title: 'TEACHING',
                    items: [
                        { id: 'students', label: 'My Students', icon: Users },
                        { id: 'teachers', label: 'Class Resources', icon: BookOpen },
                        { id: 'timetable', label: 'My Timetable', icon: Calendar },
                        { id: 'leave_attendance', label: 'Leave & Attendance', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'ASSESSMENTS',
                    items: [
                        { id: 'examinations', label: 'Score Entry & Grading', icon: FileCheck },
                    ],
                },
                {
                    title: 'COMMS',
                    items: [
                        { id: 'communication', label: 'Messages & Notices', icon: MessageSquare },
                    ],
                },
            ];

        // ─── ACCOUNTANT ───────────────────────────
        case 'ACCOUNTANT':
            return [
                {
                    title: 'FINANCE CENTER',
                    items: [
                        { id: 'dashboard', label: 'Finance Dashboard', icon: LayoutDashboard },
                    ],
                },
                {
                    title: 'REVENUE',
                    items: [
                        { id: 'finance', label: 'Fees & Billing', icon: Receipt },
                    ],
                },
                {
                    title: 'PAYROLL & BOOKS',
                    items: [
                        { id: 'hr_payroll', label: 'GRA Payroll Engine', icon: UsersRound },
                        { id: 'procurement', label: 'Ledger & Procurement', icon: Boxes },
                        { id: 'leave_attendance', label: 'My Leave & Attendance', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'COMMS',
                    items: [
                        { id: 'communication', label: 'Fee Reminders', icon: Send },
                    ],
                },
            ];

        // ─── CASHIER ──────────────────────────────
        // Real-world cashiers have ONE screen: the payment till.
        // No sub-pages needed — the CashierDashboard IS the entire workspace.
        case 'CASHIER':
            return [
                {
                    title: 'CASHIER TILL',
                    items: [
                        { id: 'dashboard', label: 'Fee Collection Till', icon: CreditCard },
                    ],
                },
            ];

        // ─── ADMISSIONS OFFICER ───────────────────
        case 'ADMISSIONS_OFFICER':
            return [
                {
                    title: 'ADMISSIONS',
                    items: [
                        { id: 'dashboard', label: 'Pipeline Overview', icon: LayoutDashboard },
                    ],
                },
                {
                    title: 'APPLICANTS',
                    items: [
                        { id: 'admissions', label: 'Applications Desk', icon: ClipboardList },
                        { id: 'students', label: 'Enrolled Students', icon: Users },
                        { id: 'leave_attendance', label: 'My Leave & Attendance', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'ONLINE PORTAL',
                    items: [
                        { id: 'admission_portal', label: 'Admission Portal', icon: GraduationCap },
                    ],
                },
                {
                    title: 'OUTREACH',
                    items: [
                        { id: 'communication', label: 'Admission Letters', icon: Send },
                    ],
                },
            ];

        // ─── PARENT ───────────────────────────────
        case 'PARENT':
            return [
                {
                    title: 'MY CHILDREN',
                    items: [
                        { id: 'dashboard', label: 'Family Dashboard', icon: LayoutDashboard },
                    ],
                },
                {
                    title: 'ACADEMIC PROGRESS',
                    items: [
                        { id: 'student_subjects', label: 'Subjects', icon: BookOpen },
                        { id: 'student_timetable', label: 'Timetable', icon: Calendar },
                        { id: 'student_assignments', label: 'Homework', icon: FileText },
                        { id: 'student_results', label: 'Term Results', icon: Award },
                        { id: 'student_reportcard', label: 'Report Card', icon: Printer },
                        { id: 'leave_attendance', label: 'Leave & Attendance Desk', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'FEES & COMMS',
                    items: [
                        { id: 'finance', label: 'Fee Payments', icon: CreditCard },
                        { id: 'communication', label: 'School Updates', icon: Bell },
                    ],
                },
            ];

        // ─── STUDENT ──────────────────────────────
        case 'STUDENT':
            return [
                {
                    title: 'OVERVIEW',
                    items: [
                        { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
                    ],
                },
                {
                    title: 'ACADEMIC HUB',
                    items: [
                        { id: 'student_subjects', label: 'Subjects', icon: BookOpen },
                        { id: 'student_timetable', label: 'Timetable', icon: Calendar },
                        { id: 'student_assignments', label: 'Assignments', icon: FileText },
                    ],
                },
                {
                    title: 'ASSESSMENTS & REPORTS',
                    items: [
                        { id: 'student_results', label: 'Term Results', icon: Award },
                        { id: 'student_reportcard', label: 'Report Card', icon: Printer },
                        { id: 'leave_attendance', label: 'My Attendance & Absence', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'CAMPUS LIFE',
                    items: [
                        { id: 'student_library', label: 'Library Books', icon: Library },
                        { id: 'student_announcements', label: 'Announcements', icon: Bell },
                        { id: 'student_profile', label: 'My Profile', icon: User },
                    ],
                },
            ];

        // ─── AUDITOR ──────────────────────────────
        case 'AUDITOR':
            return [
                {
                    title: 'AUDIT CENTER',
                    items: [
                        { id: 'dashboard', label: 'Audit Dashboard', icon: LayoutDashboard },
                    ],
                },
                {
                    title: 'REVIEW',
                    items: [
                        { id: 'finance', label: 'Financial Records', icon: Receipt },
                        { id: 'examinations', label: 'Academic Records', icon: FileCheck },
                        { id: 'students', label: 'Student Records', icon: Users },
                        { id: 'procurement', label: 'Procurement Audit', icon: Boxes },
                        { id: 'leave_attendance', label: 'Leave & Attendance Audit', icon: CheckCircle2 },
                    ],
                },
                {
                    title: 'GOVERNANCE',
                    items: [
                        { id: 'audit_settings', label: 'Audit Logs & Trail', icon: ShieldAlert },
                    ],
                },
            ];

        default:
            return [
                {
                    title: 'NAVIGATION',
                    items: [
                        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                    ],
                },
            ];
    }
}

export const Sidebar: React.FC<SidebarProps> = ({
    activeTab,
    onSelectTab,
    isOpen,
    onClose,
    isCollapsed = false,
    onToggleCollapse,
    userRole,
}) => {
    const menuGroups = getMenuGroupsForRole(userRole);
    const portalLabel = getPortalLabel(userRole);

    return (
        <>
            {/* Mobile backdrop */}
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
                ></div>
            )}

            <aside
                className={`fixed lg:static top-0 left-0 z-50 h-screen bg-slate-900 text-slate-100 flex flex-col justify-between transition-all duration-300 ease-in-out border-r border-slate-800 shrink-0 ${isCollapsed ? 'lg:w-20 w-64' : 'w-64'
                    } ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                    }`}
            >
                <div>
                    {/* Brand Header */}
                    <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60 overflow-hidden">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-white p-0.5 shadow-md flex items-center justify-center border border-pink-500/40 shrink-0">
                                <img src="/logo.png" alt="DLS Logo" className="w-full h-full object-contain" />
                            </div>
                            <div className={`transition-opacity duration-200 min-w-0 ${isCollapsed ? 'lg:hidden' : 'block'}`}>
                                <h2 className="text-xs font-serif font-black tracking-wider text-white leading-tight truncate">
                                    DEEPER LIFE SCHOOLS
                                </h2>
                                <span className="text-[10px] text-sky-400 font-bold block mt-0.5 uppercase tracking-wider truncate">
                                    {portalLabel}
                                </span>
                            </div>
                        </div>

                        {/* Desktop Collapse Toggle Button */}
                        {onToggleCollapse && (
                            <button
                                onClick={onToggleCollapse}
                                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
                                title={isCollapsed ? "Expand Navigation (Slide Out)" : "Collapse Navigation (Slide In)"}
                            >
                                {isCollapsed ? <PanelLeftOpen className="w-4 h-4 text-sky-400" /> : <PanelLeftClose className="w-4 h-4 text-slate-400" />}
                            </button>
                        )}
                    </div>

                    {/* Navigation Links */}
                    <nav className="p-2.5 space-y-4 overflow-y-auto max-h-[calc(100vh-130px)] font-sans text-xs">
                        {menuGroups.map((group, gIdx) => (
                            <div key={gIdx} className="space-y-1">
                                <span
                                    className={`text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-3 block transition-all ${isCollapsed ? 'lg:hidden' : 'block'
                                        }`}
                                >
                                    {group.title}
                                </span>
                                {isCollapsed && (
                                    <div className="hidden lg:block border-t border-slate-800/60 my-2" />
                                )}

                                {group.items.map((item) => {
                                    const IconNode = item.icon;
                                    const isActive = activeTab === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            title={item.label}
                                            onClick={() => {
                                                onSelectTab(item.id);
                                                onClose();
                                            }}
                                            className={`w-full flex items-center ${isCollapsed ? 'lg:justify-center lg:px-2' : 'justify-between px-3'
                                                } py-2 rounded-xl font-medium transition-all text-left cursor-pointer ${isActive
                                                    ? 'bg-gradient-to-r from-sky-600 to-sky-700 text-white shadow-md font-bold border-l-4 border-pink-500'
                                                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                                                }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <IconNode className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                                <span className={`truncate ${isCollapsed ? 'lg:hidden' : 'inline'}`}>
                                                    {item.label}
                                                </span>
                                            </div>
                                            {isActive && !isCollapsed && (
                                                <ChevronRight className="w-3.5 h-3.5 text-pink-300 shrink-0 lg:block hidden" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                    </nav>
                </div>

                {/* Footer Branch Context Badge */}
                <div className="p-3 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-400 overflow-hidden">
                    <div className={`flex items-center ${isCollapsed ? 'lg:justify-center' : 'justify-between'}`}>
                        <span className={`font-medium text-slate-300 ${isCollapsed ? 'lg:hidden' : 'block'}`}>Campus Network</span>
                        <span
                            title="Accra • Kumasi • Takoradi • Cape Coast"
                            className="text-[10px] bg-sky-950 text-sky-400 font-bold px-2 py-0.5 rounded border border-sky-800/50 cursor-help"
                        >
                            {isCollapsed ? '4' : '4 Campuses'}
                        </span>
                    </div>
                    {!isCollapsed && (
                        <span className="text-[11px] text-slate-500 block mt-1 truncate">
                            Accra • Kumasi • Takoradi • Cape Coast
                        </span>
                    )}
                </div>
            </aside>
        </>
    );
};
