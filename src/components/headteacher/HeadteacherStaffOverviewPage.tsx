import React, { useState, useEffect } from 'react';
import {
    Users, GraduationCap, Award, Clock, CheckCircle2,
    AlertCircle, Star, BookOpen, Calendar, TrendingUp,
    Phone, Mail, ShieldCheck, Loader2, Eye, X, Search
} from 'lucide-react';
import { api } from '../../lib/api';

export function HeadteacherStaffOverviewPage() {
    const [staffMembers, setStaffMembers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStaff, setSelectedStaff] = useState<any | null>(null);

    useEffect(() => {
        let isMounted = true;
        async function loadStaff() {
            setIsLoading(true);
            try {
                const res = await api.hr.getStaff();
                if (isMounted && res && res.staff) {
                    setStaffMembers(res.staff);
                }
            } catch (err) {
                console.error('Failed to load staff list for headteacher overview:', err);
            } finally {
                if (isMounted) setIsLoading(false);
            }
        }
        loadStaff();
        return () => { isMounted = false; };
    }, []);

    const filteredStaff = staffMembers.filter(s => {
        const name = s.fullName || s.name || '';
        const title = s.jobTitle || s.title || '';
        const dept = s.department || '';
        return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dept.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const onDutyCount = staffMembers.filter(s => s.status === 'ACTIVE' || s.status === 'ON_DUTY').length;
    const onLeaveCount = staffMembers.filter(s => s.status === 'ON_LEAVE' || s.status === 'LEAVE').length;
    const avgAttendance = staffMembers.length > 0 ? (staffMembers.reduce((sum, s) => sum + (s.attendanceRate || 95), 0) / staffMembers.length).toFixed(1) : '95.0';
    const excellentCount = staffMembers.filter(s => s.performanceRating === 'EXCELLENT' || !s.performanceRating).length;

    const getRatingBadge = (rating?: string) => {
        switch (rating) {
            case 'VERY_GOOD': return <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">Very Good</span>;
            case 'SATISFACTORY': return <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">Satisfactory</span>;
            default: return <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full flex items-center gap-1"><Star className="w-3 h-3" /> Excellent</span>;
        }
    };

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-950 via-purple-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-violet-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-violet-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <ShieldCheck className="w-3.5 h-3.5" /> Teaching Staff Supervision
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            Staff Performance & Attendance Monitor
                        </h1>
                        <p className="text-[11px] text-violet-200 mt-0.5">
                            Headteacher's Staff Oversight Panel • {staffMembers.length} Teaching Staff • Accra Central Campus
                        </p>
                    </div>
                </div>
            </div>

            {/* Staff KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">On Duty Today</span>
                            <span className="text-2xl font-extrabold text-emerald-600">{onDutyCount}</span>
                            <span className="text-[10px] text-emerald-600 font-semibold block mt-1">Present & active</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">On Leave</span>
                            <span className="text-2xl font-extrabold text-amber-600">{onLeaveCount}</span>
                            <span className="text-[10px] text-amber-600 font-semibold block mt-1">Approved absence</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                            <Clock className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Avg Attendance</span>
                            <span className="text-2xl font-extrabold text-indigo-600">{avgAttendance}%</span>
                            <span className="text-[10px] text-indigo-600 font-semibold block mt-1">This term</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-xs font-bold text-slate-500 block">Excellent Rated</span>
                            <span className="text-2xl font-extrabold text-emerald-600">{excellentCount}</span>
                            <span className="text-[10px] text-emerald-600 font-semibold block mt-1">Top performers</span>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <Award className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter Search */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search teaching staff by name, department, or title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                </div>
            </div>

            {/* Staff Cards */}
            {isLoading ? (
                <div className="p-12 text-center text-slate-500 flex justify-center items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
                    <span>Loading staff oversight roster...</span>
                </div>
            ) : filteredStaff.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800">
                    <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No staff members found matching search.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredStaff.map((staff, idx) => {
                        const name = staff.fullName || staff.name || 'Staff Member';
                        const title = staff.jobTitle || staff.title || 'Teacher';
                        const statusStr = staff.status || 'ACTIVE';
                        const classes: string[] = staff.classesAssigned || staff.classes || [];
                        const subjects: string[] = staff.subjectsAssigned || staff.subjects || [];
                        const attendance = staff.attendanceRate || 95.0;
                        const years = staff.yearsOfService || 3;
                        const qual = staff.qualifications || 'B.Ed Teaching & Pedagogy';

                        return (
                            <div key={staff.id || staff._id || staff.staffNo || idx} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all">
                                <div className="flex flex-col lg:flex-row justify-between gap-4">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white flex items-center justify-center font-bold text-lg font-serif flex-shrink-0">
                                            {name.split(' ').slice(0, 2).map((w: string) => w[0]).join('')}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{name}</h3>
                                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">{staff.staffNo}</span>
                                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${statusStr === 'ACTIVE' || statusStr === 'ON_DUTY' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                                    }`}>
                                                    {(statusStr === 'ACTIVE' ? 'ON DUTY' : statusStr).replace('_', ' ')}
                                                </span>
                                                {getRatingBadge(staff.performanceRating)}
                                            </div>
                                            <p className="text-[11px] text-slate-500 mt-0.5">{title} • {staff.department || 'Academic Division'}</p>
                                            <p className="text-[10px] text-slate-400 mt-1">{qual}</p>

                                            <div className="flex flex-wrap gap-4 mt-3">
                                                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {staff.phone || '+233 24 000 0000'}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {staff.email || 'staff@dlschools.edu.gh'}
                                                </div>
                                            </div>

                                            {classes.length > 0 && (
                                                <div className="flex flex-wrap gap-2 mt-3">
                                                    {classes.map((cls: string) => (
                                                        <span key={cls} className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full">
                                                            {cls}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex lg:flex-col gap-3 lg:gap-2 lg:items-end justify-between flex-shrink-0">
                                        <div className="text-right">
                                            <span className="text-[10px] text-slate-500 block">Attendance</span>
                                            <span className={`text-sm font-extrabold ${attendance >= 95 ? 'text-emerald-600' : 'text-amber-600'
                                                }`}>{attendance}%</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] text-slate-500 block">Service</span>
                                            <span className="text-sm font-extrabold text-slate-900 dark:text-white">{years} yrs</span>
                                        </div>
                                        <button
                                            onClick={() => setSelectedStaff(staff)}
                                            className="px-3 py-1.5 bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100 text-purple-700 dark:text-purple-300 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1 border border-purple-200 dark:border-purple-800/60"
                                        >
                                            <Eye className="w-3.5 h-3.5 text-purple-600" /> Supervision Profile
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Headteacher Staff Detail Supervision Profile Modal */}
            {selectedStaff && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden font-sans border border-purple-500/30">
                        <div className="bg-gradient-to-r from-violet-950 to-purple-900 text-white p-6 relative">
                            <button
                                onClick={() => setSelectedStaff(null)}
                                className="absolute right-4 top-4 p-1 hover:bg-white/10 rounded-lg text-purple-200"
                            >
                                <X className="w-5 h-5" />
                            </button>
                            <span className="text-[10px] font-mono font-bold bg-purple-900 text-purple-200 px-2 py-0.5 rounded">
                                {selectedStaff.staffNo}
                            </span>
                            <h3 className="font-serif text-xl font-bold text-white mt-1">{selectedStaff.fullName || selectedStaff.name}</h3>
                            <p className="text-xs text-purple-200 mt-0.5">{selectedStaff.jobTitle || selectedStaff.title}</p>
                        </div>

                        <div className="p-6 space-y-4 text-xs text-slate-800 dark:text-slate-200">
                            <div className="grid grid-cols-2 gap-3 bg-purple-50/50 dark:bg-slate-800/60 p-4 rounded-2xl border border-purple-100 dark:border-slate-800">
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Supervision Rating</span>
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{selectedStaff.performanceRating || 'EXCELLENT'}</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Term Attendance</span>
                                    <span className="font-bold text-purple-700 dark:text-purple-300">{selectedStaff.attendanceRate || 95}%</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Years of Service</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStaff.yearsOfService || 3} Years</span>
                                </div>
                                <div>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Department</span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStaff.department || 'Academic'}</span>
                                </div>
                            </div>

                            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl space-y-1.5">
                                <h4 className="font-bold text-slate-900 dark:text-slate-100">Contact & Communication</h4>
                                <p className="text-slate-600 dark:text-slate-400">Phone: <strong className="text-slate-800 dark:text-slate-200">{selectedStaff.phone}</strong></p>
                                <p className="text-slate-600 dark:text-slate-400">Email: <strong className="text-slate-800 dark:text-slate-200">{selectedStaff.email}</strong></p>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button
                                onClick={() => setSelectedStaff(null)}
                                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
                            >
                                Close Supervision Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
