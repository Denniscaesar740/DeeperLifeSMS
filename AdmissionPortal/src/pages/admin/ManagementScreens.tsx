import React, { useState, useEffect } from 'react';
import {
    Building2, Plus, Edit, Phone, MapPin, User, Save, GraduationCap,
    BookOpen, CheckCircle2, Download, FileText, Printer, Users, CreditCard,
    ClipboardList, Calendar, Award
} from 'lucide-react';
import { portalApi } from '../../lib/api';

// ═══════════════════════════════════════════════════════════
// BRANCH MANAGEMENT PANEL
// ═══════════════════════════════════════════════════════════
export function BranchManagementPanel() {
    const [showAddModal, setShowAddModal] = useState(false);
    const [branches, setBranches] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);

    useEffect(() => {
        Promise.allSettled([
            portalApi.branches.getAll(),
            portalApi.admissions.getAll()
        ]).then(([bRes, aRes]) => {
            if (bRes.status === 'fulfilled' && Array.isArray(bRes.value?.branches)) {
                setBranches(bRes.value.branches);
            }
            if (aRes.status === 'fulfilled' && Array.isArray(aRes.value?.applications)) {
                setApplications(aRes.value.applications);
            }
        });
    }, []);

    const defaultBranches = [
        { id: 'br-accra', name: 'Accra Central Campus (Dansoman)', code: 'ACC', location: 'Dansoman, Accra', contact: 'Mr. Samuel Asare', phone: '030-222-5555' },
        { id: 'br-tema', name: 'Tema Branch Campus', code: 'TMA', location: 'Community 25, Tema', contact: 'Mrs. Grace Addo', phone: '030-333-6666' },
        { id: 'br-kumasi', name: 'Kumasi Branch Campus', code: 'KMS', location: 'Ahodwo, Kumasi', contact: 'Mr. Kofi Mensah', phone: '032-220-7777' },
        { id: 'br-takoradi', name: 'Takoradi Branch Campus', code: 'TKD', location: 'West Tanokrom, Takoradi', contact: 'Mrs. Abena Osei', phone: '031-220-8888' },
        { id: 'br-tamale', name: 'Tamale Branch Campus', code: 'TML', location: 'Jisonayili, Tamale', contact: 'Mr. Abdul Bawa', phone: '037-220-9999' },
    ];

    const displayBranches = (branches.length > 0 ? branches : defaultBranches).map(b => {
        const bApps = applications.filter(a => a.targetBranchId === b.id || a.branchId === b.id);
        return {
            ...b,
            apps: bApps.length,
            approved: bApps.filter(a => a.status === 'APPROVED').length,
            enrolled: bApps.filter(a => a.status === 'ENROLLED').length,
        };
    });

    return (
        <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><Building2 className="w-7 h-7 text-blue-600" /> Branch Admission Management</h1>
                    <p className="text-sm text-slate-500">Manage school branches and their admission statistics</p>
                </div>
                <button onClick={() => setShowAddModal(true)} className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-bold hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25 cursor-pointer">
                    <Plus className="w-4 h-4" /> Add Branch
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayBranches.map(b => (
                    <div key={b.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-lg hover:border-blue-200 transition-all group">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center group-hover:from-blue-200 group-hover:to-indigo-200 transition-colors">
                                    <Building2 className="w-6 h-6 text-blue-700" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-sm">{b.name}</h3>
                                    <span className="text-xs font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{b.code || b.id}</span>
                                </div>
                            </div>
                            <button className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 cursor-pointer"><Edit className="w-4 h-4" /></button>
                        </div>
                        <div className="space-y-2 text-sm mb-4">
                            <div className="flex items-center gap-2 text-slate-500"><MapPin className="w-3.5 h-3.5" /> {b.location || 'Ghana'}</div>
                            <div className="flex items-center gap-2 text-slate-500"><User className="w-3.5 h-3.5" /> {b.contact || 'Administrator'}</div>
                            <div className="flex items-center gap-2 text-slate-500"><Phone className="w-3.5 h-3.5" /> {b.phone || 'N/A'}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="bg-blue-50 rounded-lg p-2 text-center">
                                <p className="text-lg font-extrabold text-blue-700">{b.apps}</p>
                                <p className="text-[10px] text-slate-500">Applications</p>
                            </div>
                            <div className="bg-emerald-50 rounded-lg p-2 text-center">
                                <p className="text-lg font-extrabold text-emerald-700">{b.approved}</p>
                                <p className="text-[10px] text-slate-500">Approved</p>
                            </div>
                            <div className="bg-indigo-50 rounded-lg p-2 text-center">
                                <p className="text-lg font-extrabold text-indigo-700">{b.enrolled}</p>
                                <p className="text-[10px] text-slate-500">Enrolled</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {showAddModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
                        <h2 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center gap-2"><Plus className="w-5 h-5 text-blue-600" /> Add New Branch</h2>
                        <div className="space-y-3">
                            <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Branch Name" />
                            <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Branch Code (e.g. ACC)" />
                            <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Location" />
                            <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Contact Person" />
                            <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" placeholder="Phone Number" />
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 cursor-pointer"><Save className="w-4 h-4 inline mr-1" /> Save Branch</button>
                            <button onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-200 cursor-pointer">Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// CLASS MANAGEMENT PANEL
// ═══════════════════════════════════════════════════════════
export function ClassManagementPanel() {
    const [filterBranch, setFilterBranch] = useState('ALL');
    const [filterYear, setFilterYear] = useState('2026/2027');
    const [branches, setBranches] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);

    useEffect(() => {
        Promise.allSettled([
            portalApi.branches.getAll(),
            portalApi.admissions.getAll()
        ]).then(([bRes, aRes]) => {
            if (bRes.status === 'fulfilled' && Array.isArray(bRes.value?.branches)) {
                setBranches(bRes.value.branches);
            }
            if (aRes.status === 'fulfilled' && Array.isArray(aRes.value?.applications)) {
                setApplications(aRes.value.applications);
            }
        });
    }, []);

    const levels = [
        { level: 'Nursery', classes: ['Nursery 1', 'Nursery 2'], capacity: 30 },
        { level: 'Kindergarten', classes: ['KG 1', 'KG 2'], capacity: 35 },
        { level: 'Primary', classes: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'], capacity: 40 },
        { level: 'JHS', classes: ['JHS 1', 'JHS 2', 'JHS 3'], capacity: 35 },
    ];

    const classData = levels.map(l => {
        const matching = applications.filter(a => {
            if (filterBranch !== 'ALL' && (a.targetBranchId !== filterBranch && a.branchId !== filterBranch)) return false;
            const lvl = (a.intendedLevel || a.applyingLevel || '').toLowerCase();
            return l.classes.some(c => lvl.includes(c.toLowerCase())) || lvl.includes(l.level.toLowerCase());
        });
        const approved = matching.filter(a => a.status === 'APPROVED').length;
        const waiting = matching.filter(a => a.status === 'WAITING_LIST').length;
        return {
            ...l,
            apps: matching.length,
            approved,
            available: Math.max(0, l.capacity - approved),
            waiting,
        };
    });

    return (
        <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><GraduationCap className="w-7 h-7 text-blue-600" /> Class-Level Admission Management</h1>
                    <p className="text-sm text-slate-500">Manage admission capacity and slots by class</p>
                </div>
                <div className="flex gap-2">
                    <select className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={filterBranch} onChange={e => setFilterBranch(e.target.value)}>
                        <option value="ALL">All Branches</option>
                        {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                    <select className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
                        <option value="2026/2027">2026/2027</option>
                        <option value="2025/2026">2025/2026</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {classData.map(c => (
                    <div key={c.level} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-extrabold text-slate-800">{c.level}</h3>
                            <span className="text-xs bg-blue-100 text-blue-700 rounded-full px-3 py-1 font-semibold">{c.classes.join(', ')}</span>
                        </div>
                        <div className="grid grid-cols-5 gap-2 mb-4">
                            <div className="bg-slate-50 rounded-lg p-2 text-center"><p className="text-lg font-extrabold text-slate-700">{c.capacity}</p><p className="text-[10px] text-slate-400">Capacity</p></div>
                            <div className="bg-blue-50 rounded-lg p-2 text-center"><p className="text-lg font-extrabold text-blue-700">{c.apps}</p><p className="text-[10px] text-slate-400">Applied</p></div>
                            <div className="bg-emerald-50 rounded-lg p-2 text-center"><p className="text-lg font-extrabold text-emerald-700">{c.approved}</p><p className="text-[10px] text-slate-400">Approved</p></div>
                            <div className="bg-indigo-50 rounded-lg p-2 text-center"><p className="text-lg font-extrabold text-indigo-700">{c.available}</p><p className="text-[10px] text-slate-400">Available</p></div>
                            <div className="bg-orange-50 rounded-lg p-2 text-center"><p className="text-lg font-extrabold text-orange-700">{c.waiting}</p><p className="text-[10px] text-slate-400">Waiting</p></div>
                        </div>
                        <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
                            <div className="absolute h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full" style={{ width: `${(c.approved / c.capacity) * 100}%` }} />
                            <div className="absolute h-full bg-gradient-to-r from-blue-400 to-blue-300 rounded-full" style={{ width: `${(c.apps / c.capacity) * 100}%`, opacity: 0.4 }} />
                        </div>
                        <p className="text-xs text-slate-400 mt-2">{((c.approved / c.capacity) * 100).toFixed(0)}% capacity filled</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// ENROLLMENT SCREEN
// ═══════════════════════════════════════════════════════════
export function EnrollmentScreen({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
    const [enrolled, setEnrolled] = useState(false);

    if (enrolled) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 flex items-center justify-center p-4">
                <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 text-center">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center mx-auto mb-6 shadow-xl"><GraduationCap className="w-10 h-10 text-white" /></div>
                    <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Enrollment Complete! 🎉</h2>
                    <p className="text-slate-500 mb-6">Daniel Kwame Mensah is now an enrolled student at D.L. Schools Ghana.</p>
                    <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-6 text-sm text-left space-y-1">
                        <p><strong>Admission No:</strong> DLSG/ACC/2026/P1/0045</p>
                        <p><strong>Class:</strong> Primary 1 — Gold Stream</p>
                        <p><strong>Branch:</strong> Accra Central Campus</p>
                        <p><strong>House:</strong> Eagle House</p>
                        <p><strong>Status:</strong> <span className="text-indigo-700 font-bold">ENROLLED</span></p>
                    </div>
                    <button onClick={onComplete} className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold transition-all shadow-lg cursor-pointer">
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><BookOpen className="w-7 h-7 text-indigo-600" /> Student Enrollment</h1>
                    <p className="text-sm text-slate-500">Complete enrollment for admitted students</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="flex items-center gap-4 mb-6 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="w-14 h-16 rounded-lg bg-emerald-100 flex items-center justify-center"><User className="w-6 h-6 text-emerald-600" /></div>
                    <div>
                        <h3 className="font-bold text-slate-800">Daniel Kwame Mensah</h3>
                        <p className="text-sm text-emerald-700">Admission Accepted · DLSG-2026-A4F8B2</p>
                    </div>
                    <span className="ml-auto px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">Ready for Enrollment</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Admission Number</label>
                        <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono" value="DLSG/ACC/2026/P1/0045" readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Assigned Class</label>
                        <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                            <option>Primary 1 — Gold Stream</option>
                            <option>Primary 1 — Silver Stream</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Assigned Branch</label>
                        <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm" value="Accra Central Campus (Dansoman)" readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Assigned House</label>
                        <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                            <option>Eagle House</option>
                            <option>Lion House</option>
                            <option>Falcon House</option>
                            <option>Dolphin House</option>
                        </select>
                    </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm">
                    <h4 className="font-semibold text-blue-800 mb-2">Enrollment Checklist</h4>
                    {[
                        'Student biodata confirmed',
                        'Admission number assigned',
                        'Class assigned',
                        'Branch confirmed',
                        'House/group assigned',
                        'Fee structure applied',
                    ].map(item => (
                        <div key={item} className="flex items-center gap-2 py-1"><CheckCircle2 className="w-4 h-4 text-emerald-500" /><span className="text-slate-700">{item}</span></div>
                    ))}
                </div>

                <button onClick={() => setEnrolled(true)}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-2xl font-bold text-lg hover:from-indigo-700 hover:to-blue-700 transition-all shadow-xl shadow-indigo-500/25 cursor-pointer">
                    <GraduationCap className="w-5 h-5" /> Complete Enrollment
                </button>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// EXPORT PANEL
// ═══════════════════════════════════════════════════════════
export function ExportPanel() {
    const [branches, setBranches] = useState<any[]>([]);

    useEffect(() => {
        portalApi.branches.getAll()
            .then(res => {
                if (Array.isArray(res?.branches)) setBranches(res.branches);
            })
            .catch(() => { });
    }, []);

    const exportOptions = [
        { label: 'All Applicants', desc: 'Complete list of all applicants', icon: Users },
        { label: 'By Branch', desc: 'Applications grouped by branch', icon: Building2 },
        { label: 'By Class', desc: 'Applications grouped by class level', icon: GraduationCap },
        { label: 'By Status', desc: 'Filter by application status', icon: ClipboardList },
        { label: 'Payment Report', desc: 'Admission form fee payments', icon: CreditCard },
        { label: 'Approved Applicants', desc: 'List of approved students', icon: CheckCircle2 },
        { label: 'Enrolled Students', desc: 'Successfully enrolled students', icon: Award },
        { label: 'By Date Range', desc: 'Custom date range export', icon: Calendar },
    ];

    return (
        <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
            <div>
                <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2"><Download className="w-7 h-7 text-emerald-600" /> Export Reports</h1>
                <p className="text-sm text-slate-500">Export admission data to Excel or PDF</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {exportOptions.map(opt => (
                    <div key={opt.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-lg hover:border-blue-200 transition-all">
                        <opt.icon className="w-8 h-8 text-blue-600 mb-3" />
                        <h3 className="font-bold text-slate-800 mb-1">{opt.label}</h3>
                        <p className="text-xs text-slate-500 mb-4">{opt.desc}</p>
                        <div className="flex gap-2">
                            <button className="flex-1 flex items-center justify-center gap-1 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-100 cursor-pointer">
                                <Download className="w-3 h-3" /> Excel
                            </button>
                            <button className="flex-1 flex items-center justify-center gap-1 py-2 bg-red-50 text-red-700 rounded-lg text-xs font-semibold hover:bg-red-100 cursor-pointer">
                                <FileText className="w-3 h-3" /> PDF
                            </button>
                            <button className="flex items-center justify-center py-2 px-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer">
                                <Printer className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-slate-800 mb-4">Custom Export Filters</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">From Date</label>
                        <input type="date" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">To Date</label>
                        <input type="date" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Branch</label>
                        <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                            <option>All Branches</option>
                            {branches.map(b => <option key={b.id || b.code}>{b.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status</label>
                        <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                            <option>All Statuses</option>
                            <option>Submitted</option><option>Approved</option><option>Rejected</option><option>Enrolled</option>
                        </select>
                    </div>
                </div>
                <div className="flex gap-3 mt-4">
                    <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 cursor-pointer"><Download className="w-4 h-4" /> Generate Report</button>
                    <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-200 cursor-pointer"><Printer className="w-4 h-4" /> Print</button>
                </div>
            </div>
        </div>
    );
}

export default BranchManagementPanel;
