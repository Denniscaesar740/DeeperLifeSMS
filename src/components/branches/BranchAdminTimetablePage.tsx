import React, { useState } from 'react';
import { Calendar, Users, Clock, Search, Building2, BookOpen } from 'lucide-react';
import { Branch } from '../../types';

// ── Branch Admin Timetable Page ──────────────────────────────────────────────
// Branch Admins can: VIEW full campus timetable, monitor class coverage.
// They CANNOT edit timetables — that requires headteacher/super admin approval.
// ─────────────────────────────────────────────────────────────────────────────

interface BranchAdminTimetablePageProps {
    branches?: Branch[];
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const CLASS_SCHEDULE = [
    {
        className: 'JHS 3 Gold', teacher: 'Mr. Kojo Mensah', room: '3A', strength: 32,
        schedule: {
            Monday: ['Mathematics', 'English Language', '—', 'Social Studies', 'ICT'],
            Tuesday: ['English Language', 'Mathematics', '—', 'RME', 'Integrated Science'],
            Wednesday: ['Social Studies', 'ICT', '—', 'Mathematics', 'English Language'],
            Thursday: ['Integrated Science', 'Social Studies', '—', 'English Language', 'Mathematics'],
            Friday: ['ICT', 'Assembly / Games', '—', 'French', 'Integrated Science'],
        }
    },
    {
        className: 'JHS 2 Grace', teacher: 'Mrs. Akua Asante', room: '2B', strength: 28,
        schedule: {
            Monday: ['English Language', 'Mathematics', '—', 'Science', 'Social Studies'],
            Tuesday: ['Mathematics', 'Science', '—', 'ICT', 'English Language'],
            Wednesday: ['Social Studies', 'English Language', '—', 'Mathematics', 'RME'],
            Thursday: ['Science', 'Mathematics', '—', 'Social Studies', 'ICT'],
            Friday: ['Assembly / Games', 'English Language', '—', 'Science', 'Mathematics'],
        }
    },
    {
        className: 'Primary 6A', teacher: 'Mr. Yaw Frempong', room: '6A', strength: 40,
        schedule: {
            Monday: ['Mathematics', 'Literacy 1', '—', 'Science', 'Creative Arts'],
            Tuesday: ['Literacy 1', 'Mathematics', '—', 'Literacy 2', 'OWOP'],
            Wednesday: ['Science', 'Numeracy', '—', 'Literacy 1', 'Mathematics'],
            Thursday: ['Creative Arts', 'Science', '—', 'Numeracy', 'Literacy 2'],
            Friday: ['Assembly / Games', 'Literacy 1', '—', 'Science', 'Religious Education'],
        }
    },
];

const PERIOD_LABELS = ['Period 1\n07:30–08:15', 'Period 2\n08:15–09:00', 'Break\n09:00–09:30', 'Period 3\n09:30–10:15', 'Period 4\n10:15–11:00'];

const SUBJECT_COLOR: Record<string, string> = {
    'Mathematics': 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300',
    'English Language': 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300',
    'Science': 'bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300',
    'Integrated Science': 'bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300',
    'Social Studies': 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300',
    'ICT': 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-300',
    'Assembly / Games': 'bg-pink-50 dark:bg-pink-950/40 text-pink-800 dark:text-pink-300',
    'Break': 'bg-slate-100 dark:bg-slate-800 text-slate-400',
    '—': 'bg-slate-100 dark:bg-slate-800 text-slate-400',
};

export function BranchAdminTimetablePage({ branches }: BranchAdminTimetablePageProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDay, setSelectedDay] = useState('Monday');
    const todayIdx = new Date().getDay() - 1;
    const todayName = DAYS[todayIdx] || 'Monday';

    const campusName = branches?.[0]?.name || 'Campus';

    const filtered = CLASS_SCHEDULE.filter(cls =>
        !searchTerm ||
        cls.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cls.teacher.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-sky-950 via-sky-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-sky-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-pink-400 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <Calendar className="w-3.5 h-3.5" /> Campus Timetable Management
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            {campusName} — Class Schedule Overview
                        </h1>
                        <p className="text-[11px] text-sky-200 mt-0.5">
                            Branch Admin view • Full campus weekly timetable &amp; class allocation monitor
                        </p>
                    </div>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider flex-shrink-0">
                        👁 View Only
                    </span>
                </div>
            </div>

            {/* Search + Day Filter */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search class or teacher..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                    />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                    {DAYS.map((day, idx) => (
                        <button
                            key={day}
                            onClick={() => setSelectedDay(day)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${selectedDay === day
                                ? 'bg-sky-700 text-white shadow-md'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                } ${idx === todayIdx ? 'ring-2 ring-emerald-400' : ''}`}
                        >
                            {day.slice(0, 3)}
                            {idx === todayIdx && <span className="ml-1 text-[8px] font-black text-emerald-400">TODAY</span>}
                        </button>
                    ))}
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Classes', value: CLASS_SCHEDULE.length, sub: 'On campus', color: 'text-sky-600' },
                    { label: 'Total Students', value: CLASS_SCHEDULE.reduce((s, c) => s + c.strength, 0), sub: 'Enrolled', color: 'text-emerald-600' },
                    { label: 'Teaching Staff', value: CLASS_SCHEDULE.length, sub: 'Class teachers', color: 'text-purple-600' },
                    { label: 'Today', value: todayName, sub: 'Current school day', color: 'text-amber-600' },
                ].map(item => (
                    <div key={item.label} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                        <span className="text-xs font-bold text-slate-500 block">{item.label}</span>
                        <span className={`text-xl font-extrabold ${item.color}`}>{item.value}</span>
                        <span className="text-[10px] text-slate-400 font-semibold block mt-1">{item.sub}</span>
                    </div>
                ))}
            </div>

            {/* Timetable Grid for Selected Day */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-sky-600" />
                        {selectedDay} — All Class Periods
                        {DAYS.indexOf(selectedDay) === todayIdx && (
                            <span className="text-[9px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">TODAY</span>
                        )}
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[600px]">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3 text-left sticky left-0 bg-slate-50 dark:bg-slate-800">Class / Teacher</th>
                                <th className="p-3 text-center">07:30–08:15</th>
                                <th className="p-3 text-center">08:15–09:00</th>
                                <th className="p-3 text-center bg-slate-100 dark:bg-slate-700 text-slate-400">BREAK</th>
                                <th className="p-3 text-center">09:30–10:15</th>
                                <th className="p-3 text-center">10:15–11:00</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filtered.map((cls, idx) => {
                                const periods = (cls.schedule as any)[selectedDay] || ['—', '—', '—', '—', '—'];
                                return (
                                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                                        <td className="p-3 sticky left-0 bg-white dark:bg-slate-900 font-bold">
                                            <div className="font-bold text-slate-900 dark:text-white">{cls.className}</div>
                                            <div className="text-[10px] text-slate-400 font-normal">{cls.teacher}</div>
                                            <div className="text-[10px] text-sky-600 font-semibold">Room {cls.room} · {cls.strength} pupils</div>
                                        </td>
                                        {periods.map((subj: string, pIdx: number) => (
                                            <td key={pIdx} className={`p-2 ${pIdx === 2 ? 'bg-slate-50 dark:bg-slate-800/60' : ''}`}>
                                                <span className={`block text-center rounded-lg px-2 py-1.5 text-[10px] font-bold ${SUBJECT_COLOR[subj] || 'bg-slate-50 dark:bg-slate-800 text-slate-500'}`}>
                                                    {subj === '—' ? <span className="text-slate-300">FREE</span> : subj}
                                                </span>
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Read-only notice */}
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-4 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-3">
                <Clock className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                <div>
                    <strong className="block">Timetable Changes require Headteacher Authorization</strong>
                    To request schedule changes, contact the Headteacher or raise a change request through the Operations module. Branch Admins have view-only access to the master school timetable.
                </div>
            </div>
        </div>
    );
}
