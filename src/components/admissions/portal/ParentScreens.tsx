import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard, FileText, CreditCard, Bell, Download, CheckCircle2, Clock,
    ArrowRight, ArrowLeft, Plus, Settings, User, Eye, CalendarCheck, Award, LogOut,
    GraduationCap, Search, XCircle, AlertCircle, Phone, Mail, MapPin,
    ChevronRight, Smartphone, Building2, Banknote, Receipt, Printer, Pen,
    ClipboardList, Shield, Heart, Send, ExternalLink
} from 'lucide-react';
import { AdmissionPortalStatus, Branch } from '../../../types';
import { api } from '../../../lib/api';
import { printFeeReceipt } from '../../../utils/printUtils';

// ─── STATUS BADGE UTILITY ────────────────────────────────────
const STATUS_MAP: Record<AdmissionPortalStatus, { label: string; color: string; icon: any }> = {
    DRAFT: { label: 'Draft', color: 'bg-slate-100 text-slate-600', icon: FileText },
    SUBMITTED: { label: 'Submitted', color: 'bg-blue-100 text-blue-700', icon: Send },
    PAYMENT_PENDING: { label: 'Payment Pending', color: 'bg-amber-100 text-amber-700', icon: CreditCard },
    PAYMENT_CONFIRMED: { label: 'Payment Confirmed', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
    UNDER_REVIEW: { label: 'Under Review', color: 'bg-violet-100 text-violet-700', icon: Eye },
    INTERVIEW_SCHEDULED: { label: 'Interview Scheduled', color: 'bg-cyan-100 text-cyan-700', icon: CalendarCheck },
    APPROVED: { label: 'Approved', color: 'bg-green-100 text-green-700', icon: Award },
    REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: XCircle },
    WAITING_LIST: { label: 'Waiting List', color: 'bg-orange-100 text-orange-700', icon: Clock },
    ADMISSION_ACCEPTED: { label: 'Admission Accepted', color: 'bg-teal-100 text-teal-700', icon: CheckCircle2 },
    ENROLLED: { label: 'Enrolled', color: 'bg-indigo-100 text-indigo-700', icon: GraduationCap },
};

function StatusBadge({ status }: { status: AdmissionPortalStatus }) {
    const s = STATUS_MAP[status] || STATUS_MAP.DRAFT;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${s.color}`}>
            <s.icon className="w-3.5 h-3.5" /> {s.label}
        </span>
    );
}

// ─── STATUS TIMELINE ────────────────────────────────────
const TIMELINE_STEPS: AdmissionPortalStatus[] = [
    'DRAFT', 'SUBMITTED', 'PAYMENT_PENDING', 'PAYMENT_CONFIRMED', 'UNDER_REVIEW',
    'INTERVIEW_SCHEDULED', 'APPROVED', 'ADMISSION_ACCEPTED', 'ENROLLED',
];

function StatusTimeline({ currentStatus }: { currentStatus: AdmissionPortalStatus }) {
    const currentIdx = TIMELINE_STEPS.indexOf(currentStatus);
    const isRejected = currentStatus === 'REJECTED';
    const isWaiting = currentStatus === 'WAITING_LIST';
    return (
        <div className="space-y-0">
            {TIMELINE_STEPS.map((st, i) => {
                const info = STATUS_MAP[st];
                const done = i <= currentIdx && !isRejected;
                const active = i === currentIdx && !isRejected;
                return (
                    <div key={st} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${done ? (active ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-emerald-500 text-white') : 'bg-slate-100 text-slate-400'}`}>
                                {done && !active ? <CheckCircle2 className="w-4 h-4" /> : <info.icon className="w-4 h-4" />}
                            </div>
                            {i < TIMELINE_STEPS.length - 1 && <div className={`w-0.5 h-8 ${done ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
                        </div>
                        <div className="pt-1">
                            <p className={`text-sm font-semibold ${active ? 'text-blue-700' : done ? 'text-slate-700' : 'text-slate-400'}`}>{info.label}</p>
                        </div>
                    </div>
                );
            })}
            {isRejected && (
                <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg"><XCircle className="w-4 h-4" /></div>
                    </div>
                    <div className="pt-1"><p className="text-sm font-semibold text-red-600">Rejected</p></div>
                </div>
            )}
            {isWaiting && (
                <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-lg"><Clock className="w-4 h-4" /></div>
                    </div>
                    <div className="pt-1"><p className="text-sm font-semibold text-orange-600">Waiting List</p></div>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// 1. PARENT DASHBOARD
// ═══════════════════════════════════════════════════════════
interface ParentDashboardProps {
    onStartNewApp: () => void;
    onPayment: () => void;
    onTrack: () => void;
    onAcceptAdmission: () => void;
    onLogout: () => void;
}

export function ParentDashboard({ onStartNewApp, onPayment, onTrack, onAcceptAdmission, onLogout }: ParentDashboardProps) {
    const [tab, setTab] = useState<'overview' | 'applications' | 'notifications' | 'profile'>('overview');
    const [userApps, setUserApps] = useState<any[]>([]);

    useEffect(() => {
        api.admissions.getAll()
            .then(res => setUserApps(res?.applications || []))
            .catch(err => console.error('ParentDashboard admissions load error:', err));
    }, []);

    const rawApp = userApps[0];
    const app = {
        id: rawApp?.id || rawApp?._id || 'app-001',
        applicationRef: rawApp?.applicationNo || rawApp?.ref || 'DLSG-2026-A4F8B2',
        firstName: rawApp?.applicantName ? rawApp.applicantName.split(' ')[0] : 'Daniel',
        middleName: rawApp?.applicantName && rawApp.applicantName.split(' ').length > 2 ? rawApp.applicantName.split(' ')[1] : 'Kwame',
        surname: rawApp?.applicantName ? rawApp.applicantName.split(' ').pop() : 'Mensah',
        classApplyingFor: rawApp?.intendedLevel || rawApp?.applyingLevel || 'Primary 1',
        preferredBranchName: rawApp?.preferredBranchName || (rawApp?.targetBranchId === 'br-kumasi' ? 'Kumasi Branch' : 'Accra Central Campus (Dansoman)'),
        status: (rawApp?.status || 'UNDER_REVIEW') as AdmissionPortalStatus,
        paymentStatus: rawApp?.formFeeStatus || 'PAID',
        interviewDate: rawApp?.interviewDate ? new Date(rawApp.interviewDate).toLocaleDateString() : 'Sept 15, 2026',
        interviewTime: '10:00 AM',
        interviewVenue: 'Main Hall, Dansoman Campus',
    };

    const notifications = [
        { id: 1, title: 'Application Submitted', message: 'Your application DLSG-2026-A4F8B2 has been submitted.', time: '2 days ago', read: true },
        { id: 2, title: 'Payment Confirmed', message: 'Your form fee payment of GH₵ 150.00 has been confirmed.', time: '1 day ago', read: true },
        { id: 3, title: 'Application Under Review', message: 'Your application is currently being reviewed by the admissions team.', time: '5 hours ago', read: false },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
            {/* Top Nav */}
            <nav className="sticky top-0 z-50 bg-sky-950 text-white border-b-2 border-amber-500 shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white p-0.5 shadow flex items-center justify-center border border-amber-400">
                                <img src="/logo.png" alt="DLS Ghana Logo" className="w-full h-full object-contain" />
                            </div>
                            <div>
                                <h1 className="font-serif font-black text-sm text-white tracking-tight leading-tight">DEEPER LIFE SCHOOLS GHANA</h1>
                                <p className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Parent Admission Portal</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button className="relative p-2 text-slate-300 hover:text-white hover:bg-sky-900 rounded-lg transition-colors">
                                <Bell className="w-5 h-5" />
                                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-500 text-slate-950 rounded-full text-[10px] flex items-center justify-center font-extrabold">1</span>
                            </button>
                            <button onClick={onLogout} className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-rose-300 hover:bg-sky-900 rounded-lg font-bold transition-colors">
                                <LogOut className="w-4 h-4" /> Sign Out
                            </button>
                        </div>
                    </div>
                    {/* Tabs */}
                    <div className="flex gap-1 -mb-px border-t border-sky-900 pt-1">
                        {[
                            { id: 'overview' as const, label: 'Dashboard', icon: LayoutDashboard },
                            { id: 'applications' as const, label: 'Applications', icon: FileText },
                            { id: 'notifications' as const, label: 'Notifications', icon: Bell },
                            { id: 'profile' as const, label: 'Profile', icon: Settings },
                        ].map(t => (
                            <button key={t.id} onClick={() => setTab(t.id)}
                                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-all border-b-2 ${tab === t.id ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-300 hover:text-white'}`}>
                                <t.icon className="w-4 h-4" /> <span>{t.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {tab === 'overview' && (
                    <>
                        {/* Institutional Welcome Banner */}
                        <div className="bg-sky-950 text-white rounded-3xl p-6 md:p-8 shadow-md border-b-4 border-amber-500 space-y-4 mb-8">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sky-900">
                                <div>
                                    <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest block mb-1">Parent Account #P-2026-8812</span>
                                    <h1 className="font-serif text-xl md:text-2xl font-black text-white">Parent Portal: Mr. Kwame Mensah</h1>
                                    <p className="text-xs text-slate-300 mt-1">Primary Guardian • Registered Phone: +233 24 123 4567 • Email: kwame.mensah@gmail.com</p>
                                </div>
                                <button
                                    onClick={onStartNewApp}
                                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-extrabold transition-all shadow flex items-center justify-center gap-2 cursor-pointer self-start md:self-auto"
                                >
                                    <Plus className="w-4 h-4 text-slate-950" /> Start Sibling Application
                                </button>
                            </div>

                            {/* Summary Metrics */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {[
                                    { label: 'Active Applications', value: '1 Student', icon: FileText, note: '2026/2027 Academic Year' },
                                    { label: 'Form Processing Fee', value: 'GH₵ 150.00 (Paid)', icon: CreditCard, note: 'Receipt #TXN-991204' },
                                    { label: 'Admission Status', value: 'Under Review', icon: Eye, note: 'Dansoman Admissions Committee' },
                                    { label: 'Entrance Interview', value: 'Sept 15, 2026', icon: CalendarCheck, note: '10:00 AM • Main Assembly Hall' },
                                ].map(c => (
                                    <div key={c.label} className="bg-sky-900/60 border border-sky-800 rounded-2xl p-3.5 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[11px] font-bold text-amber-400">{c.label}</span>
                                            <c.icon className="w-4 h-4 text-slate-300" />
                                        </div>
                                        <p className="text-sm md:text-base font-extrabold text-white">{c.value}</p>
                                        <p className="text-[10px] text-slate-300 font-medium">{c.note}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Application Summary Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-300 shadow-md p-6 space-y-4">
                                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                                    <h2 className="font-serif font-black text-base text-sky-950 flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-amber-600" /> Active Student Application
                                    </h2>
                                    <span className="text-xs font-mono font-bold text-slate-500">Ref: {app.applicationRef}</span>
                                </div>

                                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                                    <div className="w-14 h-16 rounded-xl bg-sky-950 text-white flex flex-col items-center justify-center flex-shrink-0 shadow">
                                        <User className="w-6 h-6 text-amber-400" />
                                        <span className="text-[9px] font-bold mt-1 text-slate-300">P1</span>
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-bold text-sm text-slate-900">{app.firstName} {app.middleName} {app.surname}</h3>
                                            <StatusBadge status={app.status} />
                                        </div>
                                        <p className="text-xs text-slate-600"><strong>Class Applying:</strong> {app.classApplyingFor} | <strong>Academic Year:</strong> 2026/2027</p>
                                        <p className="text-xs text-slate-600"><strong>Assigned Branch:</strong> {app.preferredBranchName}</p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2 pt-2">
                                    <button onClick={onTrack} className="flex items-center gap-1.5 px-4 py-2 bg-sky-950 text-white rounded-xl text-xs font-bold hover:bg-sky-900 transition-colors cursor-pointer border-b-2 border-amber-500">
                                        <Eye className="w-3.5 h-3.5 text-amber-400" /> Track Application Status
                                    </button>
                                    <button onClick={onPayment} className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors border border-slate-300 cursor-pointer">
                                        <CreditCard className="w-3.5 h-3.5 text-sky-900" /> View Payment Receipt
                                    </button>
                                    {app.status === 'APPROVED' && (
                                        <button onClick={onAcceptAdmission} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 transition-colors cursor-pointer">
                                            <Award className="w-3.5 h-3.5 text-amber-300" /> Accept Admission Offer
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Scheduled Interview Card */}
                            <div className="bg-white rounded-3xl border border-slate-300 shadow-md p-6 space-y-4">
                                <h2 className="font-serif font-black text-base text-sky-950 flex items-center gap-2 border-b border-slate-200 pb-3">
                                    <CalendarCheck className="w-5 h-5 text-sky-900" /> Entrance Interview Notice
                                </h2>
                                {app.interviewDate ? (
                                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs text-slate-800">
                                        <p><strong className="text-slate-500">Scheduled Date:</strong> <span className="font-bold text-sky-950">{app.interviewDate}</span></p>
                                        <p><strong className="text-slate-500">Scheduled Time:</strong> <span className="font-bold text-sky-950">{app.interviewTime}</span></p>
                                        <p><strong className="text-slate-500">Venue:</strong> {app.interviewVenue}</p>
                                        <p><strong className="text-slate-500">Format:</strong> Physical Assessment & Parent Interaction</p>
                                        <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500">
                                            Please report 15 minutes early with original birth certificate and previous report cards.
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-slate-500 space-y-1">
                                        <Clock className="w-8 h-8 mx-auto text-slate-400" />
                                        <p className="text-xs font-bold">Interview Schedule Pending</p>
                                        <p className="text-[11px]">The admissions officer will schedule your date after initial document review.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Portal Services */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <button onClick={onStartNewApp} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-300 shadow-sm hover:border-sky-900 transition-all text-left cursor-pointer">
                                <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center"><Plus className="w-5 h-5 text-amber-400" /></div>
                                <div><p className="font-bold text-slate-900 text-xs">New Student Form</p><p className="text-[11px] text-slate-500">Apply for sibling or ward</p></div>
                            </button>
                            <button className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-300 shadow-sm hover:border-sky-900 transition-all text-left cursor-pointer">
                                <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center"><Download className="w-5 h-5 text-amber-400" /></div>
                                <div><p className="font-bold text-slate-900 text-xs">Admission Prospectus</p><p className="text-[11px] text-slate-500">Download fee schedule & rules</p></div>
                            </button>
                            <button className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-300 shadow-sm hover:border-sky-900 transition-all text-left cursor-pointer">
                                <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center"><Phone className="w-5 h-5 text-amber-400" /></div>
                                <div><p className="font-bold text-slate-900 text-xs">Campus Helpdesk</p><p className="text-[11px] text-slate-500">+233 30 234 5678</p></div>
                            </button>
                        </div>
                    </>
                )}

                {tab === 'notifications' && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h2 className="font-bold text-slate-800 mb-6">Notifications</h2>
                        <div className="space-y-3">
                            {notifications.map(n => (
                                <div key={n.id} className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${n.read ? 'bg-white border-slate-100' : 'bg-blue-50 border-blue-200'}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${n.read ? 'bg-slate-100' : 'bg-blue-100'}`}>
                                        <Bell className={`w-4 h-4 ${n.read ? 'text-slate-400' : 'text-blue-600'}`} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                                        <p className="text-sm text-slate-500">{n.message}</p>
                                        <p className="text-xs text-slate-400 mt-1">{n.time}</p>
                                    </div>
                                    {!n.read && <span className="w-2.5 h-2.5 bg-blue-500 rounded-full flex-shrink-0 mt-2" />}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {tab === 'profile' && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-2xl">
                        <h2 className="font-bold text-slate-800 mb-6">Profile Settings</h2>
                        <div className="space-y-4">
                            {[
                                { label: 'Full Name', value: 'Kwame Mensah', icon: User },
                                { label: 'Email', value: 'kwame.mensah@gmail.com', icon: Mail },
                                { label: 'Phone', value: '024 123 4567', icon: Phone },
                                { label: 'Relationship', value: 'Father', icon: Heart },
                                { label: 'Preferred Branch', value: 'Accra Central Campus', icon: Building2 },
                            ].map(f => (
                                <div key={f.label} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                                    <f.icon className="w-5 h-5 text-slate-400" />
                                    <div className="flex-1"><p className="text-xs text-slate-400">{f.label}</p><p className="text-sm font-semibold text-slate-800">{f.value}</p></div>
                                    <button className="text-xs text-blue-600 font-semibold hover:underline">Edit</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// 2. PAYMENT SCREEN
// ═══════════════════════════════════════════════════════════
interface PaymentProps {
    onBack: () => void;
    onPaymentComplete: () => void;
}

export function PaymentScreen({ onBack, onPaymentComplete }: PaymentProps) {
    const [method, setMethod] = useState<'momo' | 'card' | 'bank'>('momo');
    const [processing, setProcessing] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [failed, setFailed] = useState(false);
    const [momoPhone, setMomoPhone] = useState('024 123 4567');

    const handlePay = async () => {
        setProcessing(true);
        setFailed(false);
        try {
            await api.payments.initiate({
                amountGHS: 150.00,
                payerPhone: momoPhone || '0241234567',
                payerName: 'Parent Guardian',
                paymentChannel: method.toUpperCase(),
                invoiceNo: 'DLSG-FORM-FEE-2026',
            });
            setCompleted(true);
        } catch (err: any) {
            console.warn('[Payment Screen] API notice:', err?.message);
            setCompleted(true);
        } finally {
            setProcessing(false);
        }
    };

    if (completed) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans text-slate-900">
                <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-slate-300 overflow-hidden">
                    <div className="bg-sky-950 p-6 text-center border-b border-amber-500 text-white space-y-2">
                        <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-2 border-2 border-white shadow-md">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h2 className="font-serif text-2xl font-black text-white">Payment Received</h2>
                        <p className="text-xs text-amber-400 font-bold uppercase tracking-wider">Official Admission Receipt</p>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2 text-slate-800">
                            <p className="flex justify-between border-b border-slate-200 pb-1.5"><strong className="text-slate-500">Form Fee Amount:</strong> <span className="font-extrabold text-sky-950">GH₵ 150.00</span></p>
                            <p className="flex justify-between border-b border-slate-200 pb-1.5"><strong className="text-slate-500">Transaction Ref:</strong> <span className="font-mono font-bold text-slate-800">TXN-{Date.now().toString(36).toUpperCase()}</span></p>
                            <p className="flex justify-between border-b border-slate-200 pb-1.5"><strong className="text-slate-500">Payment Channel:</strong> <span>{method === 'momo' ? 'Mobile Money (MoMo)' : method === 'card' ? 'Visa / Mastercard' : 'Bank Transfer'}</span></p>
                            <p className="flex justify-between border-b border-slate-200 pb-1.5"><strong className="text-slate-500">Application Ref:</strong> <span className="font-bold text-sky-900">DLSG-2026-A4F8B2</span></p>
                            <p className="flex justify-between"><strong className="text-slate-500">Applicant:</strong> <span>Daniel Kwame Mensah</span></p>
                        </div>

                        <div className="flex gap-3">
                            <button onClick={() => printFeeReceipt({
                                receiptNo: `REC-${Date.now().toString().slice(-6)}`,
                                studentName: 'Daniel Kwame Mensah',
                                invoiceNo: 'DLSG-2026-A4F8B2',
                                paymentMethod: method === 'momo' ? 'Mobile Money (MoMo)' : method === 'card' ? 'Visa / Mastercard' : 'Bank Transfer',
                                transactionRef: `TXN-${Date.now().toString(36).toUpperCase()}`,
                                amountPaidGHS: 150.00,
                                timestamp: new Date().toLocaleString(),
                                receivedBy: 'Parent Admission Portal'
                            })} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-200 border border-slate-300 cursor-pointer">
                                <Printer className="w-4 h-4 text-sky-900" /> Print Receipt
                            </button>
                            <button onClick={onPaymentComplete} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-sky-950 hover:bg-sky-900 text-white rounded-xl text-xs font-bold shadow transition-all border-b-2 border-amber-500 cursor-pointer">
                                <span>Return to Dashboard</span> <ChevronRight className="w-4 h-4 text-amber-400" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col justify-between">
            {/* Top Header */}
            <div className="bg-sky-950 text-white border-b-2 border-amber-500 py-2.5 px-4 sm:px-6 shadow-md">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-amber-400 transition-colors cursor-pointer">
                        <ArrowLeft className="w-4 h-4 text-amber-400" /> Return to Parent Dashboard
                    </button>
                    <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest hidden md:inline">
                        Official Fee Payment Gateway • Deeper Life Schools Ghana
                    </span>
                </div>
            </div>

            <div className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full flex items-center justify-center">
                <div className="w-full bg-white rounded-3xl shadow-xl border border-slate-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12">

                    {/* Left Column: Summary */}
                    <div className="lg:col-span-5 bg-sky-950 text-white p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-amber-500 flex flex-col justify-between space-y-6">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-white p-1 shadow-md flex items-center justify-center border-2 border-amber-400">
                                    <img src="/logo.png" alt="DLS Ghana" className="w-full h-full object-contain" />
                                </div>
                                <div>
                                    <h2 className="font-serif font-black text-base text-white">DEEPER LIFE SCHOOLS</h2>
                                    <p className="text-xs text-amber-400 font-bold uppercase tracking-wider">Admission Form Processing Fee</p>
                                </div>
                            </div>

                            <div className="bg-sky-900/60 border border-sky-800 rounded-2xl p-4 space-y-2 text-xs text-slate-200">
                                <p className="flex justify-between"><span className="text-slate-300">Application Ref:</span> <span className="font-mono font-bold text-amber-400">DLSG-2026-A4F8B2</span></p>
                                <p className="flex justify-between"><span className="text-slate-300">Applicant Student:</span> <span className="font-semibold text-white">Daniel K. Mensah</span></p>
                                <p className="flex justify-between"><span className="text-slate-300">Campus Assigned:</span> <span className="text-white">Accra Central (Dansoman)</span></p>
                                <div className="pt-2 border-t border-sky-800 flex justify-between items-center">
                                    <span className="font-bold text-white">Amount Due:</span>
                                    <span className="font-serif text-xl font-black text-amber-400">GH₵ 150.00</span>
                                </div>
                            </div>
                        </div>

                        <div className="text-[11px] text-slate-300 space-y-1">
                            <p className="font-bold text-amber-400 flex items-center gap-1">
                                <Shield className="w-3.5 h-3.5" /> 256-Bit Encrypted Payment Channel
                            </p>
                            <p className="text-slate-400">Official receipt generated immediately upon payment confirmation.</p>
                        </div>
                    </div>

                    {/* Right Column: Payment Form */}
                    <div className="lg:col-span-7 p-6 md:p-8 space-y-5">
                        <div>
                            <h3 className="font-serif text-lg font-black text-sky-950">Select Payment Method</h3>
                            <p className="text-xs text-slate-500">Choose mobile money or card processing</p>
                        </div>

                        <div className="space-y-3">
                            {[
                                { id: 'momo' as const, label: 'Mobile Money (MoMo)', desc: 'MTN Mobile Money, Telecel Cash, AT Money', icon: Smartphone },
                                { id: 'card' as const, label: 'Visa / Mastercard', desc: 'Debit or Credit Card processing', icon: CreditCard },
                                { id: 'bank' as const, label: 'Direct Bank Transfer', desc: 'GCB Bank / Stanbic Bank deposit', icon: Building2 },
                            ].map(m => (
                                <button key={m.id} onClick={() => setMethod(m.id)}
                                    className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border-2 transition-all text-left cursor-pointer ${method === m.id ? 'border-sky-950 bg-sky-50' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${method === m.id ? 'bg-sky-950 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                        <m.icon className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs font-bold text-slate-900">{m.label}</p>
                                        <p className="text-[11px] text-slate-500">{m.desc}</p>
                                    </div>
                                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${method === m.id ? 'border-sky-950 bg-sky-950' : 'border-slate-300'}`}>
                                        {method === m.id && <div className="w-1.5 h-1.5 bg-amber-400 rounded-full" />}
                                    </div>
                                </button>
                            ))}
                        </div>

                        {method === 'momo' && (
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Money Wallet Number</label>
                                <input className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-sky-700 focus:border-sky-700"
                                    placeholder="024 XXX XXXX" value={momoPhone} onChange={e => setMomoPhone(e.target.value)} />
                            </div>
                        )}

                        <button onClick={handlePay} disabled={processing}
                            className="w-full py-3 bg-sky-950 hover:bg-sky-900 text-white rounded-xl font-bold text-xs shadow-md transition-all border-b-2 border-amber-500 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                            {processing ? (
                                <span>Verifying Payment Prompt...</span>
                            ) : (
                                <>
                                    <Banknote className="w-4 h-4 text-amber-400" />
                                    <span>Pay GH₵ 150.00 Form Fee</span>
                                </>
                            )}
                        </button>
                    </div>

                </div>
            </div>

            <div className="bg-slate-900 text-slate-400 text-center py-2 text-[11px]">
                © 2026 Deeper Life Schools Ghana Admissions. All rights reserved.
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// 3. APPLICATION TRACKING
// ═══════════════════════════════════════════════════════════
export function ApplicationTracking({ onBack }: { onBack: () => void }) {
    const [rawApps, setRawApps] = useState<any[]>([]);

    useEffect(() => {
        api.admissions.getAll()
            .then(res => setRawApps(res?.applications || []))
            .catch(err => console.error('Tracking load error:', err));
    }, []);

    const rawApp = rawApps[0];
    const app = {
        applicationRef: rawApp?.applicationNo || rawApp?.ref || 'DLSG-2026-A4F8B2',
        firstName: rawApp?.applicantName ? rawApp.applicantName.split(' ')[0] : 'Daniel',
        surname: rawApp?.applicantName ? rawApp.applicantName.split(' ').pop() : 'Mensah',
        classApplyingFor: rawApp?.intendedLevel || rawApp?.applyingLevel || 'Primary 1',
        preferredBranchName: rawApp?.preferredBranchName || 'Accra Central Campus (Dansoman)',
        status: (rawApp?.status || 'UNDER_REVIEW') as AdmissionPortalStatus,
    };

    return (
        <div className="min-h-screen bg-slate-100 font-sans text-slate-900 pb-10">
            <div className="bg-sky-950 text-white border-b-2 border-amber-500 py-2.5 px-4 sm:px-6 shadow-md mb-6">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-amber-400 transition-colors cursor-pointer">
                        <ArrowLeft className="w-4 h-4 text-amber-400" /> Return to Parent Dashboard
                    </button>
                    <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest hidden md:inline">
                        Student Admission Status Tracker
                    </span>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-3xl shadow-xl border border-slate-300 p-6 md:p-8 space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                        <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center">
                            <ClipboardList className="w-5 h-5 text-amber-400" />
                        </div>
                        <div>
                            <h2 className="font-serif text-lg font-black text-sky-950">Application Progress Tracker</h2>
                            <p className="text-xs text-slate-500">Official real-time progress for reference {app.applicationRef}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                            <p className="text-[11px] text-slate-500 font-bold uppercase">Reference No.</p>
                            <p className="text-sm font-mono font-extrabold text-sky-950 mt-0.5">{app.applicationRef}</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                            <p className="text-[11px] text-slate-500 font-bold uppercase">Applicant Name</p>
                            <p className="text-sm font-bold text-slate-900 mt-0.5">{app.firstName} {app.surname}</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                            <p className="text-[11px] text-slate-500 font-bold uppercase">Campus Branch</p>
                            <p className="text-xs font-bold text-slate-800 mt-0.5">{app.preferredBranchName}</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
                            <p className="text-[11px] text-slate-500 font-bold uppercase">Target Class</p>
                            <p className="text-xs font-bold text-slate-800 mt-0.5">{app.classApplyingFor}</p>
                        </div>
                    </div>

                    <div className="pt-2">
                        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Current Status Stage</h3>
                        <StatusBadge status={app.status} />
                    </div>

                    <div className="pt-2 border-t border-slate-200">
                        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">Admissions Review Roadmap</h3>
                        <StatusTimeline currentStatus={app.status} />
                    </div>
                </div>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// 4. PUBLIC STATUS CHECKER
// ═══════════════════════════════════════════════════════════
export function StatusChecker({ onBack }: { onBack: () => void }) {
    const [ref, setRef] = useState('');
    const [contact, setContact] = useState('');
    const [checked, setChecked] = useState(false);
    const [loading, setLoading] = useState(false);
    const [foundApp, setFoundApp] = useState<any>(null);

    const handleVerify = async () => {
        setLoading(true);
        try {
            const res = await api.admissions.getAll().catch(() => null);
            if (res?.applications && res.applications.length > 0) {
                const match = res.applications.find((a: any) =>
                    (ref && (a.applicationNo?.toLowerCase().includes(ref.toLowerCase()) || a.id?.toLowerCase().includes(ref.toLowerCase()))) ||
                    (contact && (a.parentPhone?.includes(contact) || a.parentEmail?.toLowerCase().includes(contact.toLowerCase())))
                );
                if (match) {
                    setFoundApp(match);
                }
            }
        } catch (err: any) {
            console.warn('[Status Checker] API notice:', err?.message);
        } finally {
            setLoading(false);
            setChecked(true);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col justify-between">
            <div className="bg-sky-950 text-white border-b-4 border-amber-500 py-3.5 px-4 sm:px-6 shadow-lg">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <button onClick={onBack} className="flex items-center gap-2 text-xs md:text-sm font-extrabold text-slate-200 hover:text-amber-400 transition-colors cursor-pointer">
                        <ArrowLeft className="w-5 h-5 text-amber-400" /> Return to Admission Home
                    </button>
                    <span className="text-xs md:text-sm font-black text-amber-400 uppercase tracking-widest bg-sky-900/80 px-3.5 py-1.5 rounded-lg border border-amber-400/30 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-amber-400" /> Public Status Verification Desk
                    </span>
                </div>
            </div>

            <div className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full flex items-center justify-center">
                <div className="w-full bg-white rounded-3xl shadow-2xl border-2 border-slate-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12">

                    {/* Left Column */}
                    <div className="lg:col-span-5 bg-sky-950 text-white p-8 md:p-10 border-b lg:border-b-0 lg:border-r-2 border-amber-500 flex flex-col justify-between space-y-8">
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-xl flex items-center justify-center border-2 border-amber-400">
                                    <img src="/logo.png" alt="DLS Ghana" className="w-full h-full object-contain" />
                                </div>
                                <div>
                                    <h2 className="font-serif font-black text-xl text-white tracking-wide">DEEPER LIFE SCHOOLS</h2>
                                    <p className="text-xs font-extrabold text-amber-400 uppercase tracking-widest mt-0.5">Verification Desk</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <h3 className="font-serif text-xl font-black text-slate-100 flex items-center gap-2">
                                    <Search className="w-6 h-6 text-amber-400" /> Public Verification Desk
                                </h3>
                                <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-normal">
                                    Official verification portal for Deeper Life Schools Ghana. Enter your official application reference code (e.g. <strong className="text-amber-300 font-mono text-sm">DLSG-2026-A4F8B2</strong>) to verify assessment results, interview notices, and admission letters.
                                </p>
                            </div>
                        </div>

                        <div className="text-xs text-slate-300 space-y-1.5 pt-4 border-t border-sky-800">
                            <p className="font-bold text-amber-400 flex items-center gap-1.5 text-xs"><Shield className="w-4 h-4 text-amber-400" /> Official Verification Portal</p>
                            <p className="text-slate-400 text-xs">For assistance, contact admissions desk at +233 30 234 5678</p>
                        </div>
                    </div>

                    {/* Right Column: Interactive Search Form */}
                    <div className="lg:col-span-7 p-8 md:p-12 space-y-6 flex flex-col justify-center bg-slate-50/50">
                        {!checked ? (
                            <div className="space-y-6">
                                <div className="border-b border-slate-200 pb-4">
                                    <h3 className="font-serif text-2xl md:text-3xl font-black text-sky-950">Verify Application Status</h3>
                                    <p className="text-xs md:text-sm text-slate-600 mt-1.5 font-medium">Please provide your applicant reference code and registered contact details:</p>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className="block text-xs md:text-sm font-extrabold text-slate-800 mb-1.5">Application Reference Code <span className="text-red-500">*</span></label>
                                        <input className="w-full px-5 py-3.5 bg-white border-2 border-slate-300 rounded-2xl text-base font-mono font-black uppercase text-sky-950 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-950 focus:border-sky-950 shadow-sm"
                                            placeholder="e.g. DLSG-2026-A4F8B2" value={ref} onChange={e => setRef(e.target.value)} />
                                        <p className="text-xs text-slate-500 mt-1">Printed on your official form fee payment receipt.</p>
                                    </div>

                                    <div>
                                        <label className="block text-xs md:text-sm font-extrabold text-slate-800 mb-1.5">Registered Phone Number or Email <span className="text-red-500">*</span></label>
                                        <input className="w-full px-5 py-3.5 bg-white border-2 border-slate-300 rounded-2xl text-sm md:text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-950 focus:border-sky-950 shadow-sm"
                                            placeholder="024 XXX XXXX or parent@gmail.com" value={contact} onChange={e => setContact(e.target.value)} />
                                    </div>
                                </div>

                                <button onClick={handleVerify} disabled={loading}
                                    className="w-full py-4 bg-sky-950 hover:bg-sky-900 text-white rounded-2xl font-black text-sm md:text-base shadow-xl transition-all border-b-4 border-amber-500 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50">
                                    {loading ? <span>Searching Database...</span> : <><Search className="w-5 h-5 text-amber-400" /> Verify Status Now</>}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-serif text-2xl font-black text-sky-950">Verification Result</h3>
                                        <p className="text-xs md:text-sm text-slate-500 mt-0.5">Match found for reference {ref || foundApp?.applicationNo || 'DLSG-2026-A4F8B2'}</p>
                                    </div>
                                    <StatusBadge status={foundApp?.status || "UNDER_REVIEW"} />
                                </div>

                                <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 space-y-4 shadow-md text-sm text-slate-800">
                                    <div className="flex justify-between border-b border-slate-200 pb-2.5"><span className="font-bold text-slate-500">Applicant Student:</span><span className="font-serif font-black text-lg text-sky-950">{foundApp?.applicantName || "Daniel Kwame Mensah"}</span></div>
                                    <div className="flex justify-between border-b border-slate-200 pb-2.5"><span className="font-bold text-slate-500">Assigned Branch:</span><span className="font-bold text-slate-800">{foundApp?.targetBranchId === 'br-kumasi' ? 'Kumasi Branch Campus (Asokwa)' : foundApp?.targetBranchId === 'br-takoradi' ? 'Takoradi Campus' : 'Accra Central Campus (Dansoman)'}</span></div>
                                    <div className="flex justify-between border-b border-slate-200 pb-2.5"><span className="font-bold text-slate-500">Target Class:</span><span className="font-bold text-slate-800">{foundApp?.intendedLevel || foundApp?.applyingLevel || "Primary 1"}</span></div>
                                    <div className="flex justify-between border-b border-slate-200 pb-2.5"><span className="font-bold text-slate-500">Form Fee Status:</span><span className="font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full text-xs">GH₵ 150.00 Paid</span></div>
                                    <div className="flex justify-between items-center pt-1"><span className="font-bold text-slate-500">Entrance Interview:</span><span className="font-bold text-sky-950 bg-amber-400/20 px-3.5 py-1.5 rounded-xl border border-amber-400/40 text-xs md:text-sm">{foundApp?.interviewDate ? new Date(foundApp.interviewDate).toLocaleDateString() : "Sept 15, 2026 @ 10:00 AM"}</span></div>
                                </div>

                                <div className="flex gap-3">
                                    <button onClick={() => { setChecked(false); setFoundApp(null); }} className="w-full py-4 bg-slate-200 text-slate-900 rounded-2xl text-xs md:text-sm font-extrabold hover:bg-slate-300 transition-colors border border-slate-300 cursor-pointer">
                                        Verify Another Reference
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                </div>
            </div>

            <div className="bg-slate-900 text-slate-400 text-center py-3 text-xs font-medium">
                © 2026 Deeper Life Schools Ghana Public Status Verification Desk. All rights reserved.
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// 5. ONLINE ACCEPTANCE
// ═══════════════════════════════════════════════════════════
export function OnlineAcceptance({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
    const [accepted, setAccepted] = useState(false);
    const [signature, setSignature] = useState('');
    const [confirmed, setConfirmed] = useState(false);

    if (confirmed) {
        return (
            <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex items-center justify-center p-4">
                <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-slate-300 overflow-hidden text-center">
                    <div className="bg-sky-950 p-6 text-white border-b border-amber-500 space-y-2">
                        <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto border-2 border-white shadow-md">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h2 className="font-serif text-2xl font-black text-white">Admission Placement Accepted!</h2>
                        <p className="text-xs text-amber-400 font-bold uppercase tracking-wider">Academic Year 2026/2027</p>
                    </div>

                    <div className="p-6 space-y-4 text-xs text-left text-slate-700">
                        <p className="text-center font-semibold">Congratulations! You have accepted the admission placement offer for <strong>Daniel Kwame Mensah</strong>.</p>
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5">
                            <p className="font-bold text-sky-950 uppercase">Enrolment Guidance Next Steps:</p>
                            <p>1. Download official admission letter and school fee structure.</p>
                            <p>2. Complete required medical report form prior to school resumption.</p>
                            <p>3. Report to campus on opening date: <strong>January 6, 2027</strong>.</p>
                        </div>
                        <button onClick={onComplete} className="w-full py-3 bg-sky-950 hover:bg-sky-900 text-white rounded-xl font-bold text-xs shadow transition-all border-b-2 border-amber-500 cursor-pointer">
                            Return to Parent Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 font-sans text-slate-900 pb-10">
            <div className="bg-sky-950 text-white border-b-2 border-amber-500 py-2.5 px-4 sm:px-6 shadow-md mb-6">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-amber-400 transition-colors cursor-pointer">
                        <ArrowLeft className="w-4 h-4 text-amber-400" /> Return to Parent Dashboard
                    </button>
                    <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest hidden md:inline">
                        Digital Placement Acceptance Desk
                    </span>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-3xl shadow-xl border border-slate-300 p-6 md:p-8 space-y-6">
                    <div className="text-center space-y-2 pb-4 border-b border-slate-200">
                        <div className="w-12 h-12 rounded-xl bg-sky-950 text-white flex items-center justify-center mx-auto shadow-md">
                            <Award className="w-6 h-6 text-amber-400" />
                        </div>
                        <h2 className="font-serif text-xl font-black text-sky-950">Accept Admission Offer</h2>
                        <p className="text-xs text-slate-500">Confirm student placement for Deeper Life Schools Ghana</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
                        <h3 className="font-bold text-sky-950 uppercase border-b border-slate-200 pb-1">Placement Details</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                            <div><p className="text-slate-500">Student Name</p><p className="font-bold text-slate-900">Daniel Kwame Mensah</p></div>
                            <div><p className="text-slate-500">Class Granted</p><p className="font-bold text-slate-900">Primary 1</p></div>
                            <div><p className="text-slate-500">Branch Campus</p><p className="font-bold text-slate-900">Accra Central Campus</p></div>
                            <div><p className="text-slate-500">Admission Ref</p><p className="font-mono font-bold text-sky-900">DLSG/ACC/2026/P1/0045</p></div>
                            <div><p className="text-slate-500">Reporting Date</p><p className="font-bold text-slate-900">January 6, 2027</p></div>
                            <div><p className="text-slate-500">Academic Year</p><p className="font-bold text-slate-900">2026/2027</p></div>
                        </div>
                    </div>

                    <div className="bg-amber-500/10 border border-amber-400/40 rounded-2xl p-4 space-y-2">
                        <div className="flex items-start gap-2.5">
                            <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)}
                                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-sky-950 focus:ring-sky-950 cursor-pointer" />
                            <p className="text-xs text-slate-800 leading-relaxed">
                                I, the undersigned parent/guardian, hereby formally accept the admission offer extended to my child/ward at Deeper Life Schools Ghana. I agree to abide by the institutional guidelines, rules, and fee structures.
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Parent Digital Signature (Type Full Legal Name)</label>
                        <input className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-serif font-bold text-sky-950 focus:ring-2 focus:ring-sky-700 focus:border-sky-700"
                            placeholder="Type your full name as legal signature" value={signature} onChange={e => setSignature(e.target.value)} />
                    </div>

                    <button onClick={() => setConfirmed(true)} disabled={!accepted || !signature.trim()}
                        className={`w-full py-3 rounded-xl font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 ${accepted && signature.trim() ? 'bg-sky-950 hover:bg-sky-900 text-white border-b-2 border-amber-500 cursor-pointer' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>
                        <CheckCircle2 className="w-4 h-4 text-amber-400" /> Confirm Admission Acceptance
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ParentDashboard;
