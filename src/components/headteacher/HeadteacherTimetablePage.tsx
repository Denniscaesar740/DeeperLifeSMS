import React, { useState } from 'react';
import { Calendar, BookOpen, Users, Clock, ChevronDown, Download, Search } from 'lucide-react';

// ── Headteacher Timetable Oversight Page ─────────────────────────────────────
// Headteachers can: VIEW full school timetable, check for clashes, oversee
// class allocations. They CANNOT edit/create timetables (that's SUPER_ADMIN).
// ─────────────────────────────────────────────────────────────────────────────

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = ['Period 1 (07:30–08:15)', 'Period 2 (08:15–09:00)', 'Break (09:00–09:30)', 'Period 3 (09:30–10:15)', 'Period 4 (10:15–11:00)', 'Lunch (11:00–11:30)', 'Period 5 (11:30–12:15)', 'Period 6 (12:15–13:00)'];

const CLASS_DATA = [
    { id: 'cls-1', name: 'JHS 3A', level: 'JHS 3', teacher: 'Mr. Kojo Mensah', strength: 32 },
    { id: 'cls-2', name: 'JHS 3B', level: 'JHS 3', teacher: 'Mrs. Akua Asante', strength: 28 },
    { id: 'cls-3', name: 'JHS 2A', level: 'JHS 2', teacher: 'Mr. Kweku Boateng', strength: 35 },
    { id: 'cls-4', name: 'Primary 6A', level: 'Primary 6', teacher: 'Mr. Yaw Frempong', strength: 40 },
    { id: 'cls-5', name: 'Primary 5B', level: 'Primary 5', teacher: 'Mrs. Abena Osei', strength: 38 },
];

// Read-only master timetable view for headteacher oversight
const SCHOOL_TIMETABLE: Record<string, Record<string, string>> = {
    'JHS 3A': {
        'Period 1 (07:30–08:15)': 'Mathematics',
        'Period 2 (08:15–09:00)': 'English Language',
        'Period 3 (09:30–10:15)': 'Social Studies',
        'Period 4 (10:15–11:00)': 'Integrated Science',
        'Period 5 (11:30–12:15)': 'ICT',
        'Period 6 (12:15–13:00)': 'French',
    },
    'JHS 3B': {
        'Period 1 (07:30–08:15)': 'English Language',
        'Period 2 (08:15–09:00)': 'Mathematics',
        'Period 3 (09:30–10:15)': 'ICT',
        'Period 4 (10:15–11:00)': 'Social Studies',
        'Period 5 (11:30–12:15)': 'Integrated Science',
        'Period 6 (12:15–13:00)': 'Religious Education',
    },
};

const SUBJECT_COLORS: Record<string, string> = {
    'Mathematics': 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    'English Language': 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    'Social Studies': 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    'Integrated Science': 'bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    'ICT': 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
    'French': 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    'Religious Education': 'bg-orange-50 dark:bg-orange-950/40 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-800',
};

export function HeadteacherTimetablePage() {
    const [selectedClass, setSelectedClass] = useState(CLASS_DATA[0].id);
    const [searchTerm, setSearchTerm] = useState('');
    const todayIdx = new Date().getDay() - 1;

    const cls = CLASS_DATA.find(c => c.id === selectedClass) || CLASS_DATA[0];
    const classTimetable = SCHOOL_TIMETABLE[cls.name] || {};

    return (
        <div className="space-y-6 font-sans">
            {/* Header — Read-only oversight banner */}
            <div className="bg-gradient-to-r from-violet-950 via-purple-900 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-violet-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-violet-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <Calendar className="w-3.5 h-3.5" /> School Timetable Oversight
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            Master Timetable — Supervision View
                        </h1>
                        <p className="text-[11px] text-violet-200 mt-0.5">
                            Headteacher read-only view • Class schedules, subject allocations &amp; coverage monitoring
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider">
                            👁 View Only
                        </span>
                    </div>
                </div>
            </div>

            {/* Class Selector + Search */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search class, subject, or teacher ..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-900 dark:text-white"
                    />
                </div>
                <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs border border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                >
                    {CLASS_DATA.map(c => (
                        <option key={c.id} value={c.id}>{c.name} — {c.teacher}</option>
                    ))}
                </select>
            </div>

            {/* Class Summary Card */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Class', value: cls.name, sub: cls.level, color: 'text-purple-600' },
                    { label: 'Class Teacher', value: cls.teacher.split(' ').slice(-1)[0], sub: cls.teacher, color: 'text-blue-600' },
                    { label: 'Strength', value: String(cls.strength), sub: 'Students enrolled', color: 'text-emerald-600' },
                    { label: 'Subjects', value: String(Object.keys(classTimetable).length), sub: 'Per day (avg)', color: 'text-amber-600' },
                ].map(item => (
                    <div key={item.label} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                        <span className="text-xs font-bold text-slate-500 block">{item.label}</span>
                        <span className={`text-2xl font-extrabold ${item.color}`}>{item.value}</span>
                        <span className="text-[10px] text-slate-400 font-semibold block mt-1 truncate">{item.sub}</span>
                    </div>
                ))}
            </div>

            {/* Day-by-Day Timetable */}
            <div className="space-y-4">
                {DAYS.map((day, dayIdx) => (
                    <div key={day} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className={`px-6 py-4 border-b flex items-center justify-between ${dayIdx === todayIdx ? 'bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700'}`}>
                            <div className="flex items-center gap-2">
                                <Calendar className={`w-4 h-4 ${dayIdx === todayIdx ? 'text-violet-600' : 'text-slate-400'}`} />
                                <span className="font-extrabold text-sm text-slate-900 dark:text-white">{day}</span>
                                {dayIdx === todayIdx && (
                                    <span className="text-[9px] font-bold bg-violet-600 text-white px-2 py-0.5 rounded-full">TODAY</span>
                                )}
                            </div>
                        </div>
                        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {PERIODS.filter(p => !p.startsWith('Break') && !p.startsWith('Lunch')).map(period => {
                                const subject = classTimetable[period];
                                const colorClass = subject ? (SUBJECT_COLORS[subject] || 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700') : '';
                                return (
                                    <div key={period} className={`rounded-xl border p-3 transition-all ${colorClass || 'bg-slate-50 dark:bg-slate-800/60 border-dashed border-slate-300 dark:border-slate-700'}`}>
                                        <span className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 block mb-1">{period.split(' (')[0]}</span>
                                        <span className="text-[10px] text-slate-400 dark:text-slate-500 block mb-1.5">{period.match(/\((.+)\)/)?.[1] || ''}</span>
                                        {subject ? (
                                            <span className="text-xs font-extrabold">{subject}</span>
                                        ) : (
                                            <span className="text-[10px] text-slate-400 dark:text-slate-600 italic">No class scheduled</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* All Classes Overview Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-600" /> All Classes — Teacher Allocation Overview
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3 text-left">Class</th>
                                <th className="p-3 text-left">Level</th>
                                <th className="p-3 text-left">Class Teacher</th>
                                <th className="p-3 text-center">Strength</th>
                                <th className="p-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {CLASS_DATA.filter(c =>
                                !searchTerm ||
                                c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                c.teacher.toLowerCase().includes(searchTerm.toLowerCase())
                            ).map(c => (
                                <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{c.name}</td>
                                    <td className="p-3 text-slate-500">{c.level}</td>
                                    <td className="p-3 font-medium text-slate-700 dark:text-slate-300">{c.teacher}</td>
                                    <td className="p-3 text-center font-mono font-bold text-slate-800 dark:text-slate-200">{c.strength}</td>
                                    <td className="p-3 text-center">
                                        <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full">Active</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
