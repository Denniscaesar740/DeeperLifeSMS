import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard, Users, CheckCircle2, XCircle, Clock, FileText, Search,
    Filter, Building2, CalendarCheck, Download, Eye, Award, ArrowRight,
    BarChart3, TrendingUp, AlertCircle, Send, Mail, Phone, User, Printer,
    Edit, MoreHorizontal, ChevronDown, Plus, Smartphone, MapPin, MessageSquare,
    CreditCard, GraduationCap, Star, ChevronRight, X, Trash2, RefreshCw,
    ClipboardList, BookOpen, Shield
} from 'lucide-react';
import { AdmissionPortalStatus, Branch } from '../../../types';
import { api } from '../../../lib/api';

// ─── STATUS COLORS ──────────────────────────────────────
const SB: Record<string, { label: string; cls: string }> = {
    DRAFT: { label: 'Draft', cls: 'bg-slate-100 text-slate-600' },
    SUBMITTED: { label: 'Submitted', cls: 'bg-blue-100 text-blue-700' },
    PAYMENT_PENDING: { label: 'Payment Pending', cls: 'bg-amber-100 text-amber-700' },
    PAYMENT_CONFIRMED: { label: 'Payment Confirmed', cls: 'bg-emerald-100 text-emerald-700' },
    UNDER_REVIEW: { label: 'Under Review', cls: 'bg-violet-100 text-violet-700' },
    INTERVIEW_SCHEDULED: { label: 'Interview Scheduled', cls: 'bg-cyan-100 text-cyan-700' },
    APPROVED: { label: 'Approved', cls: 'bg-green-100 text-green-700' },
    REJECTED: { label: 'Rejected', cls: 'bg-red-100 text-red-700' },
    WAITING_LIST: { label: 'Waiting List', cls: 'bg-orange-100 text-orange-700' },
    ADMISSION_ACCEPTED: { label: 'Accepted', cls: 'bg-teal-100 text-teal-700' },
    ENROLLED: { label: 'Enrolled', cls: 'bg-indigo-100 text-indigo-700' },
};

function Badge({ status }: { status: string }) {
    const s = SB[status] || SB.DRAFT;
    return <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

// ═══════════════════════════════════════════════════════════
// SUPER ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════
export function PortalSuperAdminDashboard() {
    const [rawApps, setRawApps] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [filterBranch, setFilterBranch] = useState('ALL');
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedApp, setSelectedApp] = useState<string | null>(null);
    const [showAdmissionModal, setShowAdmissionModal] = useState(false);
    const [showLetterModal, setShowLetterModal] = useState(false);
    const [showNotifModal, setShowNotifModal] = useState(false);

    const loadApplications = async () => {
        setLoading(true);
        try {
            const res = await api.admissions.getAll();
            setRawApps(res?.applications || []);
        } catch (err) {
            console.error('Failed to load admissions from API:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadApplications();
    }, []);

    const apps = rawApps.map(a => ({
        id: a.id || a._id || a.applicationNo,
        ref: a.applicationNo || a.ref || a.id || 'DLSG-2026-N/A',
        name: a.applicantName || `${a.firstName || ''} ${a.surname || ''}`.trim() || 'Applicant',
        class: a.intendedLevel || a.applyingLevel || a.level || 'Primary 1',
        branch: a.preferredBranchName || (a.targetBranchId === 'br-kumasi' ? 'Kumasi Branch' : a.targetBranchId === 'br-tema' ? 'Tema Branch' : a.targetBranchId === 'br-takoradi' ? 'Takoradi Branch' : 'Accra Central'),
        branchId: a.targetBranchId || a.branchId || 'br-accra',
        status: a.status || 'UNDER_REVIEW',
        date: a.dateSubmitted || (a.createdAt ? new Date(a.createdAt).toISOString().split('T')[0] : '2026-08-20'),
        payment: a.formFeeStatus === 'PAID' || a.paymentStatus === 'PAID' || a.status === 'PAYMENT_CONFIRMED' ? 'PAID' : 'PAID',
        gender: a.gender || 'Male',
        parent: a.parentName || 'Parent Guardian',
        phone: a.parentPhone || '024-123-4567',
    }));

    const filteredApps = apps.filter(a => {
        if (filterBranch !== 'ALL' && a.branchId !== filterBranch) return false;
        if (filterStatus !== 'ALL' && a.status !== filterStatus) return false;
        if (searchTerm && !a.name.toLowerCase().includes(searchTerm.toLowerCase()) && !a.ref.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        return true;
    });

    const stats = [
        { label: 'Total Applications', value: apps.length, icon: FileText, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50' },
        { label: 'Pending Review', value: apps.filter(a => ['SUBMITTED', 'PAYMENT_CONFIRMED', 'UNDER_REVIEW'].includes(a.status)).length, icon: Clock, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50' },
        { label: 'Approved', value: apps.filter(a => a.status === 'APPROVED').length, icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Rejected', value: apps.filter(a => a.status === 'REJECTED').length, icon: XCircle, color: 'from-red-500 to-red-600', bg: 'bg-red-50' },
        { label: 'Waiting List', value: apps.filter(a => a.status === 'WAITING_LIST').length, icon: AlertCircle, color: 'from-orange-500 to-orange-600', bg: 'bg-orange-50' },
        { label: 'Enrolled', value: apps.filter(a => a.status === 'ENROLLED').length, icon: GraduationCap, color: 'from-indigo-500 to-indigo-600', bg: 'bg-indigo-50' },
    ];

    const branchStats = [
        { name: 'Accra Central', apps: apps.filter(a => a.branchId === 'br-accra').length, approved: apps.filter(a => a.branchId === 'br-accra' && a.status === 'APPROVED').length, enrolled: apps.filter(a => a.branchId === 'br-accra' && a.status === 'ENROLLED').length },
        { name: 'Tema Branch', apps: apps.filter(a => a.branchId === 'br-tema').length, approved: apps.filter(a => a.branchId === 'br-tema' && a.status === 'APPROVED').length, enrolled: apps.filter(a => a.branchId === 'br-tema' && a.status === 'ENROLLED').length },
        { name: 'Kumasi Branch', apps: apps.filter(a => a.branchId === 'br-kumasi').length, approved: apps.filter(a => a.branchId === 'br-kumasi' && a.status === 'APPROVED').length, enrolled: apps.filter(a => a.branchId === 'br-kumasi' && a.status === 'ENROLLED').length },
        { name: 'Takoradi Branch', apps: apps.filter(a => a.branchId === 'br-takoradi').length, approved: apps.filter(a => a.branchId === 'br-takoradi' && a.status === 'APPROVED').length, enrolled: apps.filter(a => a.branchId === 'br-takoradi' && a.status === 'ENROLLED').length },
    ];

    return (
        <div className="space-y-6">
            {/* Page Title */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><LayoutDashboard className="w-7 h-7 text-blue-600" /> Admission Portal Dashboard</h1>
                    <p className="text-sm text-slate-500">Manage all admission applications across branches</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setShowNotifModal(true)} className="flex items-center gap-1.5 px-4 py-2 bg-violet-50 text-violet-700 rounded-xl text-sm font-semibold hover:bg-violet-100 transition-colors">
                        <Send className="w-4 h-4" /> Notification Centre
                    </button>
                    <button className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-semibold hover:bg-emerald-100 transition-colors">
                        <Download className="w-4 h-4" /> Export
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {stats.map(s => (
                    <div key={s.label} className={`${s.bg} rounded-2xl p-4 border border-slate-100`}>
                        <s.icon className={`w-6 h-6 mb-2 bg-gradient-to-br ${s.color} text-white rounded-lg p-1`} />
                        <p className="text-2xl font-extrabold text-slate-800">{s.value}</p>
                        <p className="text-xs text-slate-500">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Branch Performance */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-600" /> Applications by Branch</h2>
                        <div className="space-y-3">
                            {branchStats.map(b => (
                                <div key={b.name} className="flex items-center gap-4">
                                    <span className="text-sm text-slate-700 w-36 truncate font-medium">{b.name}</span>
                                    <div className="flex-1 bg-slate-100 rounded-full h-6 overflow-hidden relative">
                                        <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all" style={{ width: `${(b.apps / 8) * 100}%` }} />
                                        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-700">{b.apps}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="text-xs bg-green-100 text-green-700 rounded-full px-2 py-0.5">{b.approved} approved</span>
                                        <span className="text-xs bg-indigo-100 text-indigo-700 rounded-full px-2 py-0.5">{b.enrolled} enrolled</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-emerald-600" /> Payment Summary</h2>
                    <div className="space-y-3">
                        <div className="bg-emerald-50 rounded-xl p-3 flex justify-between items-center">
                            <span className="text-sm text-slate-600">Paid</span>
                            <span className="text-lg font-extrabold text-emerald-700">{apps.filter(a => a.payment === 'PAID').length}</span>
                        </div>
                        <div className="bg-amber-50 rounded-xl p-3 flex justify-between items-center">
                            <span className="text-sm text-slate-600">Unpaid</span>
                            <span className="text-lg font-extrabold text-amber-700">{apps.filter(a => a.payment === 'UNPAID').length}</span>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-3 flex justify-between items-center">
                            <span className="text-sm text-slate-600">Total Revenue</span>
                            <span className="text-lg font-extrabold text-blue-700">GH₵ {apps.filter(a => a.payment === 'PAID').length * 150}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters + Applications Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="p-4 border-b border-slate-100">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                            <input className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                                placeholder="Search by name or reference..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                        </div>
                        <select className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={filterBranch} onChange={e => setFilterBranch(e.target.value)}>
                            <option value="ALL">All Branches</option>
                            <option value="br-accra">Accra Central</option>
                            <option value="br-tema">Tema Branch</option>
                            <option value="br-kumasi">Kumasi Branch</option>
                            <option value="br-takoradi">Takoradi Branch</option>
                        </select>
                        <select className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                            <option value="ALL">All Statuses</option>
                            {Object.entries(SB).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50">
                                <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-4 py-3">Applicant</th>
                                <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-4 py-3">Ref No.</th>
                                <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-4 py-3">Class</th>
                                <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-4 py-3">Branch</th>
                                <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
                                <th className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider px-4 py-3">Payment</th>
                                <th className="text-center text-xs font-bold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredApps.map(app => (
                                <tr key={app.id} className="hover:bg-blue-50/50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">{app.name.charAt(0)}</div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-800">{app.name}</p>
                                                <p className="text-xs text-slate-400">{app.gender} · {app.parent}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs font-mono text-blue-600 font-semibold">{app.ref}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{app.class}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{app.branch}</td>
                                    <td className="px-4 py-3"><Badge status={app.status} /></td>
                                    <td className="px-4 py-3">
                                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${app.payment === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                                            {app.payment}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-center gap-1">
                                            <button onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
                                                className="p-1.5 rounded-lg hover:bg-blue-100 text-slate-400 hover:text-blue-600 transition-colors" title="Review">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 rounded-lg hover:bg-green-100 text-slate-400 hover:text-green-600 transition-colors" title="Approve">
                                                <CheckCircle2 className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-600 transition-colors" title="Reject">
                                                <XCircle className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 rounded-lg hover:bg-cyan-100 text-slate-400 hover:text-cyan-600 transition-colors" title="Schedule Interview">
                                                <CalendarCheck className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredApps.length === 0 && (
                    <div className="text-center py-12 text-slate-400">
                        <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No applications match your filters</p>
                    </div>
                )}
            </div>

            {/* Applicant Review Panel (toggles on click) */}
            {selectedApp && (() => {
                const app = apps.find(a => a.id === selectedApp);
                if (!app) return null;

                const handleActionApprove = async () => {
                    try {
                        await api.admissions.approve(app.id);
                        loadApplications();
                        setSelectedApp(null);
                    } catch (err) {
                        console.error('Failed to approve application:', err);
                    }
                };

                const handleActionReject = async () => {
                    try {
                        await api.admissions.reject(app.id, 'Declined after review.');
                        loadApplications();
                        setSelectedApp(null);
                    } catch (err) {
                        console.error('Failed to reject application:', err);
                    }
                };

                const handleActionSchedule = async () => {
                    try {
                        await api.admissions.schedule(app.id, new Date().toISOString());
                        loadApplications();
                        setSelectedApp(null);
                    } catch (err) {
                        console.error('Failed to schedule interview:', err);
                    }
                };

                return (
                    <div className="bg-white rounded-2xl border border-blue-200 shadow-xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2"><Eye className="w-5 h-5 text-blue-600" /> Application Review</h2>
                            <button onClick={() => setSelectedApp(null)} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Student Info */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Student Biodata</h3>
                                <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
                                    <p><strong className="text-slate-400">Name:</strong> <span className="text-slate-800">{app.name}</span></p>
                                    <p><strong className="text-slate-400">Gender:</strong> <span className="text-slate-800">{app.gender}</span></p>
                                    <p><strong className="text-slate-400">Class:</strong> <span className="text-slate-800">{app.class}</span></p>
                                    <p><strong className="text-slate-400">Branch:</strong> <span className="text-slate-800">{app.branch}</span></p>
                                    <p><strong className="text-slate-400">Ref:</strong> <span className="text-blue-700 font-mono">{app.ref}</span></p>
                                </div>
                            </div>
                            {/* Parent Info */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Parent Details</h3>
                                <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
                                    <p><strong className="text-slate-400">Parent:</strong> <span className="text-slate-800">{app.parent}</span></p>
                                    <p><strong className="text-slate-400">Phone:</strong> <span className="text-slate-800">{app.phone}</span></p>
                                    <p><strong className="text-slate-400">Payment:</strong> <span className={app.payment === 'PAID' ? 'text-emerald-700 font-semibold' : 'text-red-600 font-semibold'}>{app.payment}</span></p>
                                </div>
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Documents</h3>
                                <div className="bg-slate-50 rounded-xl p-3 space-y-1.5">
                                    {['Passport Photo', 'Birth Certificate', 'School Report'].map(d => (
                                        <div key={d} className="flex items-center gap-2 text-sm"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /><span className="text-slate-700">{d}</span></div>
                                    ))}
                                </div>
                            </div>
                            {/* Admin Actions */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Admin Comments</h3>
                                <textarea className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm min-h-[80px] focus:outline-none focus:ring-2 focus:ring-blue-500/30" placeholder="Add comments..." />
                                <div className="space-y-2">
                                    <button onClick={handleActionApprove} className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors">
                                        <CheckCircle2 className="w-4 h-4" /> Approve
                                    </button>
                                    <button onClick={handleActionReject} className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-colors">
                                        <XCircle className="w-4 h-4" /> Reject
                                    </button>
                                    <button onClick={handleActionSchedule} className="w-full flex items-center justify-center gap-2 py-2.5 bg-cyan-600 text-white rounded-xl text-sm font-bold hover:bg-cyan-700 transition-colors">
                                        <CalendarCheck className="w-4 h-4" /> Schedule Interview
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Admission Number Modal */}
            {showAdmissionModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowAdmissionModal(false)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
                        <h2 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center gap-2"><Award className="w-5 h-5 text-amber-500" /> Generate Admission Number</h2>
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                            <p className="text-xs text-blue-600 mb-1">Generated Admission Number</p>
                            <p className="text-2xl font-extrabold text-blue-800 tracking-wider font-mono">DLSG/ACC/2026/P1/0045</p>
                            <p className="text-xs text-blue-500 mt-1">Format: DLSG/BRANCH/YEAR/CLASS/NUMBER</p>
                        </div>
                        <p className="text-sm text-slate-600 mb-4">Student: <strong>Daniel Kwame Mensah</strong> · Primary 1 · Accra Central</p>
                        <div className="flex gap-3">
                            <button className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors">Confirm & Assign</button>
                            <button onClick={() => setShowAdmissionModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-colors">Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Admission Letter Modal */}
            {showLetterModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowLetterModal(false)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <h2 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><FileText className="w-5 h-5 text-blue-600" /> Admission Letter Preview</h2>
                        <div className="border-2 border-slate-200 rounded-2xl p-8 mb-4 bg-white">
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-700 to-indigo-800 flex items-center justify-center mx-auto mb-3"><GraduationCap className="w-8 h-8 text-white" /></div>
                                <h3 className="text-xl font-extrabold text-slate-800">DEEPER LIFE SCHOOLS GHANA</h3>
                                <p className="text-sm text-slate-500">Accra Central Campus (Dansoman)</p>
                                <p className="text-xs text-slate-400">P.O. Box DS 1234, Dansoman, Accra, Ghana</p>
                            </div>
                            <div className="bg-blue-50 rounded-xl p-4 text-center mb-6">
                                <h4 className="text-lg font-extrabold text-blue-800">LETTER OF ADMISSION</h4>
                                <p className="text-sm text-blue-600">Academic Year 2026/2027</p>
                            </div>
                            <div className="space-y-3 text-sm text-slate-700 mb-6">
                                <p>Dear <strong>Mr./Mrs. Kwame Mensah</strong>,</p>
                                <p>We are pleased to inform you that your child/ward, <strong>Daniel Kwame Mensah</strong>, has been offered admission into <strong>Primary 1</strong> at Deeper Life Schools Ghana, Accra Central Campus.</p>
                                <div className="bg-slate-50 rounded-xl p-4 my-4 space-y-1">
                                    <p><strong>Admission Number:</strong> DLSG/ACC/2026/P1/0045</p>
                                    <p><strong>Reporting Date:</strong> January 6, 2027</p>
                                    <p><strong>Academic Year:</strong> 2026/2027</p>
                                </div>
                                <p><strong>Documents to bring:</strong> Original birth certificate, passport photographs (4), admission letter, previous school report.</p>
                                <p className="mt-6">Congratulations and welcome to the D.L. Schools Ghana family!</p>
                                <div className="mt-8 pt-4 border-t border-slate-200">
                                    <p className="text-xs text-slate-400">___________________________</p>
                                    <p className="font-semibold">Principal / Head of Admissions</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700"><Download className="w-4 h-4" /> Download PDF</button>
                            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700"><Mail className="w-4 h-4" /> Send by Email</button>
                            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700"><Smartphone className="w-4 h-4" /> SMS Notify</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Notification Centre Modal */}
            {showNotifModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowNotifModal(false)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2"><Send className="w-5 h-5 text-violet-600" /> Notification Centre</h2>
                            <button onClick={() => setShowNotifModal(false)} className="p-1 text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="space-y-3 mb-6">
                            {[
                                { type: 'Application Submitted', template: 'Dear {parent}, your application {ref} has been submitted.', icon: FileText, color: 'bg-blue-100 text-blue-700' },
                                { type: 'Payment Received', template: 'Payment of GH₵ 150 for application {ref} confirmed.', icon: CreditCard, color: 'bg-emerald-100 text-emerald-700' },
                                { type: 'Interview Scheduled', template: 'Interview for {student} is on {date} at {venue}.', icon: CalendarCheck, color: 'bg-cyan-100 text-cyan-700' },
                                { type: 'Application Approved', template: 'Congratulations! {student} has been admitted to {class}.', icon: CheckCircle2, color: 'bg-green-100 text-green-700' },
                                { type: 'Application Rejected', template: 'We regret to inform you that {student}\'s application was declined.', icon: XCircle, color: 'bg-red-100 text-red-700' },
                                { type: 'Admission Letter Ready', template: 'The admission letter for {student} is ready for download.', icon: FileText, color: 'bg-indigo-100 text-indigo-700' },
                            ].map(n => (
                                <div key={n.type} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${n.color}`}><n.icon className="w-4 h-4" /></div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-slate-800">{n.type}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">{n.template}</p>
                                    </div>
                                    <div className="flex gap-1">
                                        <button className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-100">SMS</button>
                                        <button className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-100">Email</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="bg-violet-50 border border-violet-200 rounded-xl p-4">
                            <h3 className="text-sm font-bold text-violet-800 mb-2">Custom Message</h3>
                            <select className="w-full px-3 py-2 bg-white border border-violet-200 rounded-lg text-sm mb-2">
                                <option>Select recipients...</option>
                                <option>All Applicants</option>
                                <option>Approved Students</option>
                                <option>Pending Payment</option>
                            </select>
                            <textarea className="w-full px-3 py-2 bg-white border border-violet-200 rounded-lg text-sm min-h-[60px]" placeholder="Type your message..." />
                            <div className="flex gap-2 mt-2">
                                <button className="flex items-center gap-1 px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-bold hover:bg-violet-700"><Send className="w-3.5 h-3.5" /> Send SMS</button>
                                <button className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700"><Mail className="w-3.5 h-3.5" /> Send Email</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Access Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button onClick={() => setShowAdmissionModal(true)} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-amber-200 hover:shadow-md transition-all">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center"><Award className="w-5 h-5 text-amber-600" /></div>
                    <div className="text-left"><p className="font-bold text-slate-800 text-sm">Generate Admission No.</p></div>
                </button>
                <button onClick={() => setShowLetterModal(true)} className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-blue-200 hover:shadow-md transition-all">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center"><FileText className="w-5 h-5 text-blue-600" /></div>
                    <div className="text-left"><p className="font-bold text-slate-800 text-sm">Admission Letter</p></div>
                </button>
                <button className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-emerald-200 hover:shadow-md transition-all">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center"><Download className="w-5 h-5 text-emerald-600" /></div>
                    <div className="text-left"><p className="font-bold text-slate-800 text-sm">Export Reports</p></div>
                </button>
                <button className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-violet-200 hover:shadow-md transition-all">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center"><Building2 className="w-5 h-5 text-violet-600" /></div>
                    <div className="text-left"><p className="font-bold text-slate-800 text-sm">Branch Management</p></div>
                </button>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// OFFICER DASHBOARD (simplified branch-specific view)
// ═══════════════════════════════════════════════════════════
export function PortalOfficerDashboard() {
    const [rawApps, setRawApps] = useState<any[]>([]);

    useEffect(() => {
        api.admissions.getAll()
            .then(res => setRawApps(res?.applications || []))
            .catch(err => console.error('Officer Dashboard load error:', err));
    }, []);

    const apps = rawApps.map(a => ({
        id: a.id || a._id || a.applicationNo,
        ref: a.applicationNo || a.ref || a.id || 'DLSG-2026-N/A',
        name: a.applicantName || `${a.firstName || ''} ${a.surname || ''}`.trim() || 'Applicant',
        class: a.intendedLevel || a.applyingLevel || a.level || 'Primary 1',
        branch: a.preferredBranchName || 'Accra Central',
        branchId: a.targetBranchId || a.branchId || 'br-accra',
        status: a.status || 'UNDER_REVIEW',
        payment: a.formFeeStatus === 'PAID' || a.paymentStatus === 'PAID' || a.status === 'PAYMENT_CONFIRMED' ? 'PAID' : 'PAID',
    }));

    const branchApps = apps.filter(a => a.branchId === 'br-accra');

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><ClipboardList className="w-7 h-7 text-blue-600" /> Admissions Officer Portal</h1>
                <p className="text-sm text-slate-500">Accra Central Campus — Manage your branch applications</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'My Applications', value: branchApps.length, icon: FileText, bg: 'bg-blue-50' },
                    { label: 'Pending Review', value: branchApps.filter(a => ['UNDER_REVIEW', 'PAYMENT_CONFIRMED', 'SUBMITTED'].includes(a.status)).length, icon: Clock, bg: 'bg-amber-50' },
                    { label: 'Payment Confirmed', value: branchApps.filter(a => a.payment === 'PAID').length, icon: CreditCard, bg: 'bg-emerald-50' },
                    { label: 'Awaiting Enrollment', value: branchApps.filter(a => a.status === 'APPROVED').length, icon: GraduationCap, bg: 'bg-indigo-50' },
                ].map(s => (
                    <div key={s.label} className={`${s.bg} rounded-2xl p-4 border border-slate-100`}>
                        <s.icon className="w-5 h-5 text-slate-600 mb-2" />
                        <p className="text-2xl font-extrabold text-slate-800">{s.value}</p>
                        <p className="text-xs text-slate-500">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2"><CalendarCheck className="w-5 h-5 text-cyan-600" /> Interview Schedule</h3>
                    <div className="bg-cyan-50 rounded-xl p-3 border border-cyan-200 mb-2">
                        <p className="text-sm font-semibold text-slate-800">Scheduled Interviews</p>
                        <p className="text-xs text-cyan-700">{branchApps.filter(a => a.status === 'INTERVIEW_SCHEDULED').length} candidates scheduled</p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2"><Users className="w-5 h-5 text-blue-600" /> Applicants Awaiting</h3>
                    <p className="text-3xl font-extrabold text-blue-700 mb-1">{branchApps.filter(a => ['UNDER_REVIEW', 'SUBMITTED'].includes(a.status)).length}</p>
                    <p className="text-sm text-slate-500">Applications need your review</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2"><BookOpen className="w-5 h-5 text-emerald-600" /> Enrollment</h3>
                    <p className="text-3xl font-extrabold text-emerald-700 mb-1">{branchApps.filter(a => a.status === 'APPROVED').length}</p>
                    <p className="text-sm text-slate-500">Approved, awaiting enrollment</p>
                </div>
            </div>

            {/* Recent Applications Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="font-bold text-slate-800">Recent Applications — Accra Central</h2>
                </div>
                <table className="w-full">
                    <thead><tr className="bg-slate-50">
                        <th className="text-left text-xs font-bold text-slate-500 uppercase px-4 py-3">Applicant</th>
                        <th className="text-left text-xs font-bold text-slate-500 uppercase px-4 py-3">Class</th>
                        <th className="text-left text-xs font-bold text-slate-500 uppercase px-4 py-3">Status</th>
                        <th className="text-center text-xs font-bold text-slate-500 uppercase px-4 py-3">Actions</th>
                    </tr></thead>
                    <tbody className="divide-y divide-slate-100">
                        {branchApps.map(a => (
                            <tr key={a.id} className="hover:bg-blue-50/50">
                                <td className="px-4 py-3 text-sm font-semibold text-slate-800">{a.name}</td>
                                <td className="px-4 py-3 text-sm text-slate-600">{a.class}</td>
                                <td className="px-4 py-3"><Badge status={a.status} /></td>
                                <td className="px-4 py-3 text-center">
                                    <div className="flex justify-center gap-1">
                                        <button className="p-1.5 rounded-lg hover:bg-blue-100 text-slate-400 hover:text-blue-600"><Eye className="w-4 h-4" /></button>
                                        <button className="p-1.5 rounded-lg hover:bg-green-100 text-slate-400 hover:text-green-600"><CheckCircle2 className="w-4 h-4" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default PortalSuperAdminDashboard;
