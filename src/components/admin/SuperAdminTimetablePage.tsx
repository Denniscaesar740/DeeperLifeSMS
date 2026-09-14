import React, { useState } from 'react';
import { Calendar, Building2, Users, Plus, Edit3, Trash2, Search, Clock, Layers, RefreshCw, ShieldCheck } from 'lucide-react';
import { Branch } from '../../types';

// ── Super Admin School Timetable Management ──────────────────────────────────
// SUPER ADMIN has FULL edit rights: create, modify, delete timetable slots
// across all campuses and classes. This is the master scheduling console.
// ─────────────────────────────────────────────────────────────────────────────

interface SuperAdminTimetablePageProps {
    branches?: Branch[];
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const ALL_CLASSES = [
    { id: 'cls-jhs3a', name: 'JHS 3A', branch: 'Accra Central', teacher: 'Mr. Kojo Mensah', strength: 32 },
    { id: 'cls-jhs3b', name: 'JHS 3B', branch: 'Accra Central', teacher: 'Mrs. Akua Asante', strength: 28 },
    { id: 'cls-jhs2a', name: 'JHS 2A', branch: 'Accra Central', teacher: 'Mr. Kweku Boateng', strength: 35 },
    { id: 'cls-p6a', name: 'Primary 6A', branch: 'Kumasi South', teacher: 'Mr. Yaw Frempong', strength: 40 },
    { id: 'cls-p5b', name: 'Primary 5B', branch: 'Takoradi West', teacher: 'Mrs. Abena Osei', strength: 38 },
];

const ALL_SUBJECTS = [
    'Mathematics', 'English Language', 'Integrated Science', 'Social Studies',
    'ICT & Computing', 'French', 'Religious & Moral Education', 'Creative Arts',
    'Physical Education', 'History', 'Economics', 'Geography', 'Pre-Technical Skills'
];

const PERIOD_TIMES = [
    '07:30 – 08:15', '08:15 – 09:00', '09:30 – 10:15', '10:15 – 11:00',
    '11:30 – 12:15', '12:15 – 13:00'
];

type TimetableSlot = {
    id: string;
    classId: string;
    day: string;
    period: string;
    subject: string;
    teacher: string;
    room: string;
};

const INITIAL_SLOTS: TimetableSlot[] = [
    { id: 'sl-1', classId: 'cls-jhs3a', day: 'Monday', period: '07:30 – 08:15', subject: 'Mathematics', teacher: 'Mr. Kojo Mensah', room: '3A' },
    { id: 'sl-2', classId: 'cls-jhs3a', day: 'Monday', period: '08:15 – 09:00', subject: 'English Language', teacher: 'Mr. Kojo Mensah', room: '3A' },
    { id: 'sl-3', classId: 'cls-jhs3a', day: 'Tuesday', period: '07:30 – 08:15', subject: 'Integrated Science', teacher: 'Mr. Kojo Mensah', room: 'Science Lab' },
    { id: 'sl-4', classId: 'cls-jhs3b', day: 'Monday', period: '07:30 – 08:15', subject: 'English Language', teacher: 'Mrs. Akua Asante', room: '3B' },
    { id: 'sl-5', classId: 'cls-jhs3b', day: 'Monday', period: '08:15 – 09:00', subject: 'Mathematics', teacher: 'Mrs. Akua Asante', room: '3B' },
];

const SUBJECT_COLORS: Record<string, string> = {
    'Mathematics': 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    'English Language': 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    'Integrated Science': 'bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    'Social Studies': 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    'ICT & Computing': 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
};

export function SuperAdminTimetablePage({ branches }: SuperAdminTimetablePageProps) {
    const [slots, setSlots] = useState<TimetableSlot[]>(INITIAL_SLOTS);
    const [selectedClass, setSelectedClass] = useState(ALL_CLASSES[0].id);
    const [selectedDay, setSelectedDay] = useState('Monday');
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);

    // New slot form state
    const [newPeriod, setNewPeriod] = useState(PERIOD_TIMES[0]);
    const [newSubject, setNewSubject] = useState(ALL_SUBJECTS[0]);
    const [newRoom, setNewRoom] = useState('');

    const cls = ALL_CLASSES.find(c => c.id === selectedClass) || ALL_CLASSES[0];
    const daySlots = slots.filter(s => s.classId === selectedClass && s.day === selectedDay);

    const handleAddSlot = (e: React.FormEvent) => {
        e.preventDefault();
        const newSlot: TimetableSlot = {
            id: `sl-${Date.now()}`,
            classId: selectedClass,
            day: selectedDay,
            period: newPeriod,
            subject: newSubject,
            teacher: cls.teacher,
            room: newRoom || cls.name,
        };
        setSlots(prev => [...prev, newSlot]);
        setShowAddModal(false);
        setNewRoom('');
    };

    const handleDeleteSlot = (id: string) => {
        setSlots(prev => prev.filter(s => s.id !== id));
    };

    const filteredClasses = ALL_CLASSES.filter(c =>
        !searchTerm ||
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.branch.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.teacher.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 font-sans">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-950 via-sky-950 to-slate-900 text-white rounded-xl p-3.5 lg:p-4 shadow-md border border-sky-900">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-1.5 text-pink-400 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <Calendar className="w-3.5 h-3.5" /> Master Timetable Administration
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black leading-tight">
                            School Timetable — System Control
                        </h1>
                        <p className="text-[11px] text-sky-300 mt-0.5">
                            Super Admin • Full scheduling rights — create, edit &amp; delete timetable slots across all campuses
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" /> Full Edit Access
                        </span>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Classes', value: ALL_CLASSES.length, sub: 'Across all campuses', color: 'text-sky-600' },
                    { label: 'Scheduled Slots', value: slots.length, sub: 'Active timetable entries', color: 'text-emerald-600' },
                    { label: 'Active Campuses', value: branches?.length || 4, sub: 'Network campuses', color: 'text-purple-600' },
                    { label: 'Total Students', value: ALL_CLASSES.reduce((s, c) => s + c.strength, 0), sub: 'Enrolled', color: 'text-amber-600' },
                ].map(item => (
                    <div key={item.label} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                        <span className="text-xs font-bold text-slate-500 block">{item.label}</span>
                        <span className={`text-2xl font-extrabold ${item.color}`}>{item.value}</span>
                        <span className="text-[10px] text-slate-400 font-semibold block mt-1">{item.sub}</span>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Class List Panel */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                            <Layers className="w-4 h-4 text-sky-600" /> All Classes
                        </h3>
                        <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Filter classes..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-900 rounded-lg text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                            />
                        </div>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-96">
                        {filteredClasses.map(c => (
                            <button
                                key={c.id}
                                onClick={() => setSelectedClass(c.id)}
                                className={`w-full p-3 text-left cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${selectedClass === c.id ? 'bg-sky-50 dark:bg-sky-950/40 border-l-4 border-sky-600' : ''}`}
                            >
                                <div className="font-bold text-xs text-slate-900 dark:text-white">{c.name}</div>
                                <div className="text-[10px] text-slate-500 mt-0.5">{c.teacher}</div>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[9px] bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-400 px-1.5 py-0.5 rounded font-semibold">{c.branch}</span>
                                    <span className="text-[9px] text-slate-400">{c.strength} pupils</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Timetable Edit Panel */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between flex-wrap gap-2">
                        <div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white">{cls.name} — {selectedDay}</h3>
                            <p className="text-[10px] text-slate-400 mt-0.5">{cls.teacher} • {cls.branch} • {cls.strength} students</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex gap-1">
                                {DAYS.map((day, idx) => (
                                    <button
                                        key={day}
                                        onClick={() => setSelectedDay(day)}
                                        className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${selectedDay === day ? 'bg-sky-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200'}`}
                                    >
                                        {day.slice(0, 3)}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer shadow border-b-2 border-pink-700"
                            >
                                <Plus className="w-3.5 h-3.5" /> Add Period
                            </button>
                        </div>
                    </div>

                    <div className="p-4 space-y-3 min-h-48">
                        {daySlots.length === 0 ? (
                            <div className="py-12 text-center text-xs text-slate-400 dark:text-slate-600">
                                <Calendar className="w-10 h-10 mx-auto mb-2 text-slate-200 dark:text-slate-700" />
                                <p className="font-medium">No periods scheduled for {selectedDay}</p>
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="mt-3 px-4 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-xl text-xs font-bold cursor-pointer transition inline-flex items-center gap-1.5"
                                >
                                    <Plus className="w-3.5 h-3.5" /> Add First Period
                                </button>
                            </div>
                        ) : (
                            daySlots
                                .sort((a, b) => a.period.localeCompare(b.period))
                                .map(slot => (
                                    <div key={slot.id} className={`flex items-center gap-4 p-4 rounded-xl border ${SUBJECT_COLORS[slot.subject] || 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}>
                                        <div className="w-28 flex-shrink-0">
                                            <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">{slot.period}</span>
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-bold text-sm">{slot.subject}</div>
                                            <div className="text-[10px] text-slate-400 mt-0.5">Room: {slot.room}</div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteSlot(slot.id)}
                                            className="p-1.5 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 dark:text-red-400 rounded-lg transition cursor-pointer border border-red-200 dark:border-red-800/60"
                                            title="Remove period"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))
                        )}
                    </div>
                </div>
            </div>

            {/* Add Period Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleAddSlot} className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <div className="bg-sky-950 text-white p-6">
                            <h3 className="font-serif text-lg font-bold">Add Timetable Period</h3>
                            <p className="text-xs text-sky-300 mt-0.5">{cls.name} — {selectedDay}</p>
                        </div>
                        <div className="p-6 space-y-4 text-xs text-slate-800 dark:text-slate-200">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Period (Time)</label>
                                <select value={newPeriod} onChange={(e) => setNewPeriod(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono">
                                    {PERIOD_TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                                <select value={newSubject} onChange={(e) => setNewSubject(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white">
                                    {ALL_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Room / Venue</label>
                                <input type="text" placeholder={`e.g. ${cls.name}, Lab 1, Computer Lab`} value={newRoom}
                                    onChange={(e) => setNewRoom(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white" />
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowAddModal(false)}
                                className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl font-bold transition-colors">
                                Cancel
                            </button>
                            <button type="submit"
                                className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold transition-colors shadow border-b-2 border-pink-700">
                                Add to Timetable
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
