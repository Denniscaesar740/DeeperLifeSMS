import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, BookOpen, Users, RefreshCw } from 'lucide-react';
import { User } from '../../types';
import { api } from '../../lib/api';

interface TeacherMyTimetablePageProps {
    currentUser?: User;
}

export function TeacherMyTimetablePage({ currentUser }: TeacherMyTimetablePageProps) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const todayIdx = new Date().getDay() - 1;

    // Retrieve active teacher profile
    const activeUser = currentUser || (() => {
        try {
            const stored = localStorage.getItem('dl_user_profile');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    })();

    const teacherName = activeUser?.fullName || 'Teacher';
    const teacherId = activeUser?.id || '';
    const branchName = activeUser?.branchName || 'Accra Central Campus';
    const subjects = activeUser?.subjectsAssigned?.join(' & ') || 'Mathematics & ICT';

    const [slots, setSlots] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const fetchTimetable = async () => {
        setLoading(true);
        try {
            const res = await api.timetable.getSlots({ teacherId });
            if (Array.isArray(res?.timetable) && res.timetable.length > 0) {
                setSlots(res.timetable);
            } else {
                // Default structured fallback based on assigned subjects & classes
                setSlots([
                    { day: 'Monday', time: '08:00 - 08:45', subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', classStream: activeUser?.classesAssigned?.[0] || 'JHS 1 Gold', room: 'Classroom 2B', type: 'regular' },
                    { day: 'Monday', time: '08:45 - 09:30', subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', classStream: 'JHS 3A', room: 'Lab 1', type: 'regular' },
                    { day: 'Monday', time: '10:00 - 10:45', subject: activeUser?.subjectsAssigned?.[1] || 'ICT & Computing', classStream: activeUser?.classesAssigned?.[0] || 'JHS 1 Gold', room: 'Computer Lab', type: 'practical' },
                    { day: 'Tuesday', time: '08:00 - 08:45', subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', classStream: 'JHS 2 Grace', room: 'Classroom 4A', type: 'regular' },
                    { day: 'Tuesday', time: '09:30 - 10:15', subject: activeUser?.subjectsAssigned?.[1] || 'ICT & Computing', classStream: 'JHS 2 Grace', room: 'Computer Lab', type: 'practical' },
                    { day: 'Wednesday', time: '08:00 - 08:45', subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', classStream: activeUser?.classesAssigned?.[0] || 'JHS 1 Gold', room: 'Classroom 2B', type: 'regular' },
                    { day: 'Wednesday', time: '11:15 - 12:00', subject: activeUser?.subjectsAssigned?.[1] || 'ICT & Computing', classStream: 'JHS 3A', room: 'Computer Lab', type: 'practical' },
                    { day: 'Thursday', time: '09:00 - 09:45', subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', classStream: activeUser?.classesAssigned?.[0] || 'JHS 1 Gold', room: 'Classroom 2B', type: 'regular' },
                    { day: 'Thursday', time: '14:00 - 15:00', subject: 'Staff Meeting', classStream: 'All Teachers', room: 'Conference Hall', type: 'meeting' },
                    { day: 'Friday', time: '08:00 - 08:45', subject: activeUser?.subjectsAssigned?.[0] || 'Mathematics', classStream: 'JHS 2 Grace', room: 'Classroom 4A', type: 'regular' },
                ]);
            }
        } catch (err) {
            console.error('Failed to load timetable from API:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTimetable();
    }, [teacherId]);

    // Group slots by day
    const schedule: Record<string, { time: string; subject: string; class: string; room: string; type: string }[]> = {
        Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: []
    };

    slots.forEach((s) => {
        const d = s.day || 'Monday';
        if (schedule[d]) {
            schedule[d].push({
                time: s.time || s.timeSlot || '08:00 - 08:45',
                subject: s.subject || 'Class Subject',
                class: s.classStream || s.class || 'Assigned Class',
                room: s.room || s.classroom || 'Classroom',
                type: s.type || 'regular',
            });
        }
    });

    const totalPeriods = Object.values(schedule).flat().length;
    const practicalSessions = Object.values(schedule).flat().filter(s => s.type === 'practical').length;

    const getTypeStyle = (type: string) => {
        switch (type) {
            case 'regular': return 'border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/30';
            case 'practical': return 'border-l-purple-500 bg-purple-50/50 dark:bg-purple-950/30';
            case 'exam': return 'border-l-red-500 bg-red-50/50 dark:bg-red-950/30';
            case 'extra': return 'border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30';
            case 'meeting': return 'border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/30';
            default: return 'border-l-slate-500 bg-slate-50/50';
        }
    };

    const getTypeBadge = (type: string) => {
        switch (type) {
            case 'regular': return null;
            case 'practical': return <span className="text-[9px] font-bold bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded uppercase">Lab</span>;
            case 'exam': return <span className="text-[9px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded uppercase">Exam</span>;
            case 'extra': return <span className="text-[9px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded uppercase">Extra</span>;
            case 'meeting': return <span className="text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded uppercase">Meeting</span>;
            default: return null;
        }
    };

    return (
        <div className="space-y-4 font-sans text-xs">
            {/* Header */}
            <div className="bg-gradient-to-r from-teal-950 via-cyan-900 to-slate-900 text-white rounded-2xl p-4 lg:p-5 shadow-sm border border-teal-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div>
                        <div className="flex items-center gap-2 text-cyan-300 font-bold text-[10px] uppercase tracking-widest mb-0.5">
                            <Calendar className="w-3.5 h-3.5" /> Weekly Teaching Schedule
                        </div>
                        <h1 className="text-lg lg:text-xl font-serif font-black">
                            {teacherName} — My Timetable
                        </h1>
                        <p className="text-[11px] text-teal-200 mt-0.5">
                            Term 3, 2025/2026 • {subjects} • {branchName}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={fetchTimetable}
                            className="p-2.5 bg-teal-800/80 hover:bg-teal-700 rounded-xl text-teal-200 transition-all cursor-pointer border border-teal-700/50"
                            title="Refresh Timetable"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                        <div className="bg-teal-800/50 rounded-xl px-3 py-1.5 text-center border border-teal-700/50">
                            <span className="text-lg font-black text-white block">{totalPeriods}</span>
                            <span className="text-[9px] text-teal-300 font-bold uppercase">Periods/Wk</span>
                        </div>
                        <div className="bg-purple-800/50 rounded-xl px-3 py-1.5 text-center border border-purple-700/50">
                            <span className="text-lg font-black text-purple-300 block">{practicalSessions}</span>
                            <span className="text-[9px] text-purple-300 font-bold uppercase">Labs</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                {days.map((day, idx) => (
                    <div key={day} className={`rounded-2xl p-4 border shadow-sm ${idx === todayIdx
                        ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800 ring-2 ring-emerald-200'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                        }`}>
                        <div className="flex items-center justify-between">
                            <span className={`text-xs font-extrabold ${idx === todayIdx ? 'text-emerald-700' : 'text-slate-600'}`}>
                                {day}
                            </span>
                            {idx === todayIdx && (
                                <span className="text-[9px] font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded">TODAY</span>
                            )}
                        </div>
                        <span className="text-lg font-black text-slate-900 dark:text-white block mt-1">
                            {schedule[day]?.length || 0} Periods
                        </span>
                    </div>
                ))}
            </div>

            {/* Full Schedule */}
            <div className="space-y-6">
                {days.map((day, dayIdx) => (
                    <div key={day} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className={`px-6 py-4 border-b ${dayIdx === todayIdx
                            ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                            }`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Calendar className={`w-4 h-4 ${dayIdx === todayIdx ? 'text-emerald-600' : 'text-slate-400'}`} />
                                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">{day}</span>
                                    {dayIdx === todayIdx && (
                                        <span className="text-[9px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">TODAY</span>
                                    )}
                                </div>
                                <span className="text-xs text-slate-500 font-semibold">{schedule[day]?.length || 0} sessions</span>
                            </div>
                        </div>
                        <div className="p-4 space-y-3">
                            {schedule[day]?.length === 0 ? (
                                <div className="py-6 text-center text-xs text-slate-400">No scheduled sessions for {day}</div>
                            ) : (
                                schedule[day]?.map((session, sIdx) => (
                                    <div key={sIdx} className={`flex items-center gap-4 p-4 rounded-xl border-l-4 ${getTypeStyle(session.type)}`}>
                                        <div className="w-24 text-center flex-shrink-0">
                                            <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">{session.time}</span>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{session.subject}</h4>
                                                {getTypeBadge(session.type)}
                                            </div>
                                            <div className="flex items-center gap-3 mt-1">
                                                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                                                    <Users className="w-3 h-3" /> {session.class}
                                                </span>
                                                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                                                    <MapPin className="w-3 h-3" /> {session.room}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
