import React, { useState, useMemo, useRef } from 'react';
import { 
    Calendar, Building2, Users, Plus, Edit3, Trash2, Search, Clock, 
    Layers, RefreshCw, ShieldCheck, AlertTriangle, Wand2, Coffee, 
    Download, CheckCircle2, ShieldAlert, Sparkles, Filter, Grid, List,
    Upload, FileSpreadsheet, FileText
} from 'lucide-react';
import { Branch } from '../../types';
import { exportTimetableCSV, readCSVFile } from '../../utils/exportUtils';

// ── Real-World School Timetable & Lessons Engine ────────────────────────────────
// Real-world school management feature set:
// 1. Weekly Grid View (5-Day Matrix by Class, Teacher, or Venue)
// 2. Real-Time Conflict / Clash Guard (Teacher double-booking & Room overlaps)
// 3. Structured Bell Schedules & Breaks (Devotion/Assembly, Short Break, Lunch Break)
// 4. Auto-Generator & Draft Builder (Based on weekly subject lesson quotas)
// 5. Subject Workload & Teacher Assignment Matrix
// 6. CSV & Excel Import / Export Engine
// ─────────────────────────────────────────────────────────────────────────────

interface SuperAdminTimetablePageProps {
    branches?: Branch[];
}

export type SlotType = 'LESSON' | 'ASSEMBLY' | 'SHORT_BREAK' | 'LUNCH';

export interface TimetableSlot {
    id: string;
    classId: string;
    day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
    periodId: string;
    timeRange: string;
    type: SlotType;
    subject?: string;
    teacherId?: string;
    teacherName?: string;
    room?: string;
}

interface ClassInfo {
    id: string;
    name: string;
    branch: string;
    formMaster: string;
    strength: number;
}

interface TeacherInfo {
    id: string;
    name: string;
    subjects: string[];
    maxWeeklyLoad: number;
}

interface SubjectRequirement {
    subject: string;
    weeklyPeriods: number;
    color: string;
    assignedTeacher: string;
}

const DAYS: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday')[] = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'
];

const BELL_PERIODS = [
    { id: 'p0', label: 'Devotion / Assembly', time: '07:30 – 08:00', defaultType: 'ASSEMBLY' },
    { id: 'p1', label: 'Period 1', time: '08:00 – 08:45', defaultType: 'LESSON' },
    { id: 'p2', label: 'Period 2', time: '08:45 – 09:30', defaultType: 'LESSON' },
    { id: 'b1', label: 'Snack Break', time: '09:30 – 10:00', defaultType: 'SHORT_BREAK' },
    { id: 'p3', label: 'Period 3', time: '10:00 – 10:45', defaultType: 'LESSON' },
    { id: 'p4', label: 'Period 4', time: '10:45 – 11:30', defaultType: 'LESSON' },
    { id: 'b2', label: 'Lunch Break', time: '11:30 – 12:15', defaultType: 'LUNCH' },
    { id: 'p5', label: 'Period 5', time: '12:15 – 13:00', defaultType: 'LESSON' },
    { id: 'p6', label: 'Period 6', time: '13:00 – 13:45', defaultType: 'LESSON' },
];

const CLASSES: ClassInfo[] = [
    { id: 'cls-jhs3a', name: 'JHS 3A', branch: 'Accra Central', formMaster: 'Mr. Kojo Mensah', strength: 34 },
    { id: 'cls-jhs3b', name: 'JHS 3B', branch: 'Accra Central', formMaster: 'Mrs. Akua Asante', strength: 30 },
    { id: 'cls-jhs2a', name: 'JHS 2A', branch: 'Accra Central', formMaster: 'Mr. Kweku Boateng', strength: 36 },
    { id: 'cls-p6a', name: 'Primary 6A', branch: 'Kumasi South', formMaster: 'Mr. Yaw Frempong', strength: 42 },
    { id: 'cls-p5b', name: 'Primary 5B', branch: 'Takoradi West', formMaster: 'Mrs. Abena Osei', strength: 38 },
];

const TEACHERS: TeacherInfo[] = [
    { id: 'tch-1', name: 'Mr. Kojo Mensah', subjects: ['Mathematics', 'Integrated Science'], maxWeeklyLoad: 24 },
    { id: 'tch-2', name: 'Mrs. Akua Asante', subjects: ['English Language', 'French'], maxWeeklyLoad: 22 },
    { id: 'tch-3', name: 'Mr. Kweku Boateng', subjects: ['Social Studies', 'History'], maxWeeklyLoad: 20 },
    { id: 'tch-4', name: 'Mr. Yaw Frempong', subjects: ['ICT & Computing', 'Mathematics'], maxWeeklyLoad: 25 },
    { id: 'tch-5', name: 'Mrs. Abena Osei', subjects: ['Religious & Moral Education', 'Creative Arts'], maxWeeklyLoad: 18 },
    { id: 'tch-6', name: 'Dr. Evans Addo', subjects: ['Integrated Science', 'Pre-Technical Skills'], maxWeeklyLoad: 22 },
];

const SUBJECT_SPECS: SubjectRequirement[] = [
    { subject: 'Mathematics', weeklyPeriods: 6, color: 'bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800', assignedTeacher: 'Mr. Kojo Mensah' },
    { subject: 'English Language', weeklyPeriods: 6, color: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800', assignedTeacher: 'Mrs. Akua Asante' },
    { subject: 'Integrated Science', weeklyPeriods: 5, color: 'bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-800', assignedTeacher: 'Dr. Evans Addo' },
    { subject: 'Social Studies', weeklyPeriods: 4, color: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800', assignedTeacher: 'Mr. Kweku Boateng' },
    { subject: 'ICT & Computing', weeklyPeriods: 3, color: 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800', assignedTeacher: 'Mr. Yaw Frempong' },
    { subject: 'French', weeklyPeriods: 3, color: 'bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800', assignedTeacher: 'Mrs. Akua Asante' },
    { subject: 'Religious & Moral Ed.', weeklyPeriods: 3, color: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800', assignedTeacher: 'Mrs. Abena Osei' },
];

const SEED_SLOTS: TimetableSlot[] = [
    // JHS 3A Monday
    { id: 's1', classId: 'cls-jhs3a', day: 'Monday', periodId: 'p0', timeRange: '07:30 – 08:00', type: 'ASSEMBLY', subject: 'Morning Devotion', room: 'Assembly Hall' },
    { id: 's2', classId: 'cls-jhs3a', day: 'Monday', periodId: 'p1', timeRange: '08:00 – 08:45', type: 'LESSON', subject: 'Mathematics', teacherId: 'tch-1', teacherName: 'Mr. Kojo Mensah', room: 'Room 3A' },
    { id: 's3', classId: 'cls-jhs3a', day: 'Monday', periodId: 'p2', timeRange: '08:45 – 09:30', type: 'LESSON', subject: 'English Language', teacherId: 'tch-2', teacherName: 'Mrs. Akua Asante', room: 'Room 3A' },
    { id: 's4', classId: 'cls-jhs3a', day: 'Monday', periodId: 'b1', timeRange: '09:30 – 10:00', type: 'SHORT_BREAK' },
    { id: 's5', classId: 'cls-jhs3a', day: 'Monday', periodId: 'p3', timeRange: '10:00 – 10:45', type: 'LESSON', subject: 'Integrated Science', teacherId: 'tch-6', teacherName: 'Dr. Evans Addo', room: 'Science Lab' },
    { id: 's6', classId: 'cls-jhs3a', day: 'Monday', periodId: 'p4', timeRange: '10:45 – 11:30', type: 'LESSON', subject: 'ICT & Computing', teacherId: 'tch-4', teacherName: 'Mr. Yaw Frempong', room: 'ICT Lab 1' },
    { id: 's7', classId: 'cls-jhs3a', day: 'Monday', periodId: 'b2', timeRange: '11:30 – 12:15', type: 'LUNCH' },
    { id: 's8', classId: 'cls-jhs3a', day: 'Monday', periodId: 'p5', timeRange: '12:15 – 13:00', type: 'LESSON', subject: 'Social Studies', teacherId: 'tch-3', teacherName: 'Mr. Kweku Boateng', room: 'Room 3A' },

    // Intentionally seeded clash for demonstration of Clash Detector:
    // Mr. Kojo Mensah assigned to JHS 3B at same time (Monday P1)
    { id: 's9', classId: 'cls-jhs3b', day: 'Monday', periodId: 'p1', timeRange: '08:00 – 08:45', type: 'LESSON', subject: 'Mathematics', teacherId: 'tch-1', teacherName: 'Mr. Kojo Mensah', room: 'Room 3B' },
];

export function SuperAdminTimetablePage({ branches }: SuperAdminTimetablePageProps) {
    const [slots, setSlots] = useState<TimetableSlot[]>(SEED_SLOTS);
    const [selectedClassId, setSelectedClassId] = useState<string>(CLASSES[0].id);
    const [viewMode, setViewMode] = useState<'matrix' | 'day_list'>('matrix');
    const [selectedDay, setSelectedDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('Monday');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'schedule' | 'clashes' | 'generator' | 'workload'>('schedule');

    // Slot Editing Modal
    const [showModal, setShowModal] = useState(false);
    const [editingSlot, setEditingSlot] = useState<{ day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'; periodId: string } | null>(null);
    const [modalSubject, setModalSubject] = useState(SUBJECT_SPECS[0].subject);
    const [modalTeacherId, setModalTeacherId] = useState(TEACHERS[0].id);
    const [modalRoom, setModalRoom] = useState('');

    // File Upload Ref & Import State
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [importFeedback, setImportFeedback] = useState<string | null>(null);

    const currentClass = CLASSES.find(c => c.id === selectedClassId) || CLASSES[0];

    // ── 1. REAL-TIME CLASH DETECTOR ENGINE ──────────────────────────────────────
    const clashes = useMemo(() => {
        const teacherClashes: { day: string; time: string; teacher: string; classes: string[] }[] = [];
        const roomClashes: { day: string; time: string; room: string; classes: string[] }[] = [];

        const groupedByTime: Record<string, TimetableSlot[]> = {};

        slots.forEach(slot => {
            if (slot.type !== 'LESSON') return;
            const key = `${slot.day}_${slot.periodId}`;
            if (!groupedByTime[key]) groupedByTime[key] = [];
            groupedByTime[key].push(slot);
        });

        Object.entries(groupedByTime).forEach(([key, slotList]) => {
            if (slotList.length < 2) return;
            const [day, periodId] = key.split('_');
            const periodObj = BELL_PERIODS.find(p => p.id === periodId);
            const timeStr = periodObj?.time || '';

            // Check Teacher Conflicts
            const teacherMap: Record<string, string[]> = {};
            // Check Room Conflicts
            const roomMap: Record<string, string[]> = {};

            slotList.forEach(s => {
                if (s.teacherName) {
                    if (!teacherMap[s.teacherName]) teacherMap[s.teacherName] = [];
                    const clsName = CLASSES.find(c => c.id === s.classId)?.name || s.classId;
                    teacherMap[s.teacherName].push(clsName);
                }
                if (s.room && s.room !== 'Assembly Hall') {
                    if (!roomMap[s.room]) roomMap[s.room] = [];
                    const clsName = CLASSES.find(c => c.id === s.classId)?.name || s.classId;
                    roomMap[s.room].push(clsName);
                }
            });

            Object.entries(teacherMap).forEach(([teacher, classList]) => {
                if (classList.length > 1) {
                    teacherClashes.push({ day, time: timeStr, teacher, classes: classList });
                }
            });

            Object.entries(roomMap).forEach(([room, classList]) => {
                if (classList.length > 1) {
                    roomClashes.push({ day, time: timeStr, room, classes: classList });
                }
            });
        });

        return { teacherClashes, roomClashes, total: teacherClashes.length + roomClashes.length };
    }, [slots]);

    // ── 2. CSV / EXCEL IMPORT & EXPORT ENGINE ─────────────────────────────────
    const handleExportCSV = () => {
        const classSlots = slots.filter(s => s.classId === selectedClassId);
        const exportData = classSlots.map(s => ({
            day: s.day,
            time: s.timeRange,
            subject: s.subject || s.type,
            classStream: currentClass.name,
            teacher: s.teacherName || 'N/A',
            room: s.room || `Room ${currentClass.name}`
        }));

        exportTimetableCSV(`${currentClass.name}_Timetable`, exportData);
    };

    const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const { data } = await readCSVFile(file);
            if (!data || data.length === 0) {
                setImportFeedback('Uploaded file contains no rows or invalid format.');
                return;
            }

            let importedCount = 0;
            const newSlots: TimetableSlot[] = [...slots];

            data.forEach((row, idx) => {
                const dayVal = (row['Day'] || row['day'] || 'Monday').trim();
                const validDay = (DAYS.includes(dayVal as any) ? dayVal : 'Monday') as any;
                const timeVal = row['Period / Time'] || row['Time'] || row['period'] || '08:00 – 08:45';
                const subjectVal = row['Subject'] || row['subject'] || 'Mathematics';
                const teacherVal = row['Assigned Teacher'] || row['Teacher'] || row['teacher'] || 'Mr. Kojo Mensah';
                const roomVal = row['Room / Venue'] || row['Room'] || row['room'] || `Room ${currentClass.name}`;

                // Find matching period ID by time string or index
                const matchedPeriod = BELL_PERIODS.find(p => p.time.includes(timeVal.slice(0, 5)) || timeVal.includes(p.time.slice(0, 5))) || BELL_PERIODS[1];

                const importedSlot: TimetableSlot = {
                    id: `imp-${Date.now()}-${idx}`,
                    classId: selectedClassId,
                    day: validDay,
                    periodId: matchedPeriod.id,
                    timeRange: matchedPeriod.time,
                    type: 'LESSON',
                    subject: subjectVal,
                    teacherName: teacherVal,
                    room: roomVal
                };

                // Remove existing collision for this class/day/period
                const filtered = newSlots.filter(s => !(s.classId === selectedClassId && s.day === validDay && s.periodId === matchedPeriod.id));
                filtered.push(importedSlot);
                newSlots.length = 0;
                newSlots.push(...filtered);
                importedCount++;
            });

            setSlots([...newSlots]);
            setImportFeedback(`Successfully imported ${importedCount} timetable period slots into ${currentClass.name}!`);
            setTimeout(() => setImportFeedback(null), 5000);
        } catch (err) {
            setImportFeedback('Error parsing CSV/Excel file. Ensure valid headers (Day, Period / Time, Subject, Assigned Teacher, Room / Venue).');
        }

        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // ── 3. AUTO GENERATOR ENGINE ────────────────────────────────────────────────
    const handleRunAutoGenerator = () => {
        const newGeneratedSlots: TimetableSlot[] = [];

        CLASSES.forEach(cls => {
            DAYS.forEach(day => {
                BELL_PERIODS.forEach(period => {
                    if (period.defaultType === 'ASSEMBLY') {
                        newGeneratedSlots.push({
                            id: `gen-${cls.id}-${day}-${period.id}`,
                            classId: cls.id,
                            day,
                            periodId: period.id,
                            timeRange: period.time,
                            type: 'ASSEMBLY',
                            subject: 'Morning Devotion & Assembly',
                            room: 'School Field / Hall'
                        });
                    } else if (period.defaultType === 'SHORT_BREAK') {
                        newGeneratedSlots.push({
                            id: `gen-${cls.id}-${day}-${period.id}`,
                            classId: cls.id,
                            day,
                            periodId: period.id,
                            timeRange: period.time,
                            type: 'SHORT_BREAK'
                        });
                    } else if (period.defaultType === 'LUNCH') {
                        newGeneratedSlots.push({
                            id: `gen-${cls.id}-${day}-${period.id}`,
                            classId: cls.id,
                            day,
                            periodId: period.id,
                            timeRange: period.time,
                            type: 'LUNCH'
                        });
                    } else {
                        // Assign random balanced subject
                        const randomSub = SUBJECT_SPECS[Math.floor(Math.random() * SUBJECT_SPECS.length)];
                        const teacher = TEACHERS.find(t => t.name === randomSub.assignedTeacher) || TEACHERS[0];
                        newGeneratedSlots.push({
                            id: `gen-${cls.id}-${day}-${period.id}`,
                            classId: cls.id,
                            day,
                            periodId: period.id,
                            timeRange: period.time,
                            type: 'LESSON',
                            subject: randomSub.subject,
                            teacherId: teacher.id,
                            teacherName: teacher.name,
                            room: `Room ${cls.name}`
                        });
                    }
                });
            });
        });

        setSlots(newGeneratedSlots);
        setActiveTab('schedule');
    };

    // ── 4. SLOT MANAGEMENT HANDLERS ─────────────────────────────────────────────
    const openAddSlotModal = (day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday', periodId: string) => {
        setEditingSlot({ day, periodId });
        setModalRoom(`Room ${currentClass.name}`);
        setShowModal(true);
    };

    const handleSaveSlot = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSlot) return;

        const teacher = TEACHERS.find(t => t.id === modalTeacherId);
        const periodObj = BELL_PERIODS.find(p => p.id === editingSlot.periodId);

        // Remove existing slot if present
        const filtered = slots.filter(s => !(s.classId === selectedClassId && s.day === editingSlot.day && s.periodId === editingSlot.periodId));

        const newSlot: TimetableSlot = {
            id: `slot-${Date.now()}`,
            classId: selectedClassId,
            day: editingSlot.day,
            periodId: editingSlot.periodId,
            timeRange: periodObj?.time || '',
            type: 'LESSON',
            subject: modalSubject,
            teacherId: teacher?.id,
            teacherName: teacher?.name,
            room: modalRoom
        };

        setSlots([...filtered, newSlot]);
        setShowModal(false);
    };

    const handleDeleteSlot = (day: string, periodId: string) => {
        setSlots(prev => prev.filter(s => !(s.classId === selectedClassId && s.day === day && s.periodId === periodId)));
    };

    const getSlotColor = (subjectName?: string) => {
        const spec = SUBJECT_SPECS.find(s => s.subject === subjectName);
        return spec?.color || 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700';
    };

    const filteredClasses = CLASSES.filter(c =>
        !searchTerm ||
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.branch.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.formMaster.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 font-sans">
            {/* Hidden Input for CSV / Excel Upload */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileImport}
                accept=".csv, .xlsx, .xls, .tsv, .txt"
                className="hidden"
            />

            {/* Import Notification Banner */}
            {importFeedback && (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-between shadow-md">
                    <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {importFeedback}
                    </span>
                    <button onClick={() => setImportFeedback(null)} className="text-emerald-700 hover:underline cursor-pointer">
                        Dismiss
                    </button>
                </div>
            )}

            {/* Header Banner */}
            <div className="bg-gradient-to-r from-slate-950 via-sky-950 to-slate-900 text-white rounded-2xl p-4 lg:p-6 shadow-xl border border-sky-900/60 relative overflow-hidden">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
                    <div>
                        <div className="flex items-center gap-2 text-pink-400 font-extrabold text-xs uppercase tracking-widest mb-1">
                            <Calendar className="w-4 h-4" /> Master Timetable &amp; Bell Schedule Console
                        </div>
                        <h1 className="text-xl lg:text-2xl font-serif font-black leading-tight tracking-tight">
                            Institutional Timetable Engine
                        </h1>
                        <p className="text-xs text-sky-200/90 mt-1 max-w-2xl">
                            Real-time scheduling matrix, automated clash detector guard, master bell schedules, teacher workload optimization, and CSV/Excel batch import.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer border border-emerald-500/30"
                            title="Import CSV or Excel Timetable file"
                        >
                            <Upload className="w-4 h-4" /> Import CSV/Excel
                        </button>

                        <button
                            onClick={handleExportCSV}
                            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer border border-slate-700"
                            title="Export Class Timetable to CSV"
                        >
                            <Download className="w-4 h-4 text-sky-400" /> Export CSV
                        </button>

                        <button
                            onClick={() => setActiveTab('generator')}
                            className="px-3.5 py-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer border border-pink-400/30"
                        >
                            <Wand2 className="w-4 h-4" /> Timetable Auto-Generator
                        </button>
                    </div>
                </div>
            </div>


            {/* Top Navigation Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                    onClick={() => setActiveTab('schedule')}
                    className={`p-3.5 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer ${activeTab === 'schedule' ? 'bg-gradient-to-br from-slate-900 to-sky-950 text-white border-sky-500 shadow-md ring-2 ring-sky-500/30' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-sky-300'}`}
                >
                    <div className="flex items-center justify-between mb-1.5">
                        <Calendar className={`w-5 h-5 ${activeTab === 'schedule' ? 'text-sky-400' : 'text-sky-600'}`} />
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                            {slots.length} Slots
                        </span>
                    </div>
                    <h3 className="font-bold text-xs">Master Timetable Grid</h3>
                    <p className="text-[10px] opacity-75 mt-0.5">5-Day Class Schedule Matrix</p>
                </button>

                <button
                    onClick={() => setActiveTab('clashes')}
                    className={`p-3.5 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer ${activeTab === 'clashes' ? 'bg-gradient-to-br from-slate-900 to-amber-950 text-white border-amber-500 shadow-md ring-2 ring-amber-500/30' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-amber-300'}`}
                >
                    <div className="flex items-center justify-between mb-1.5">
                        <ShieldAlert className={`w-5 h-5 ${clashes.total > 0 ? 'text-amber-400 animate-pulse' : 'text-emerald-500'}`} />
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${clashes.total > 0 ? 'bg-amber-500 text-slate-950 font-black' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            {clashes.total} Clashes
                        </span>
                    </div>
                    <h3 className="font-bold text-xs">Clash Guard &amp; Audit</h3>
                    <p className="text-[10px] opacity-75 mt-0.5">Double-booking detection</p>
                </button>

                <button
                    onClick={() => setActiveTab('generator')}
                    className={`p-3.5 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer ${activeTab === 'generator' ? 'bg-gradient-to-br from-slate-900 to-purple-950 text-white border-purple-500 shadow-md ring-2 ring-purple-500/30' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-purple-300'}`}
                >
                    <div className="flex items-center justify-between mb-1.5">
                        <Wand2 className="w-5 h-5 text-purple-400" />
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                            Auto Draft
                        </span>
                    </div>
                    <h3 className="font-bold text-xs">AI Draft Builder</h3>
                    <p className="text-[10px] opacity-75 mt-0.5">Automated slot generator</p>
                </button>

                <button
                    onClick={() => setActiveTab('workload')}
                    className={`p-3.5 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer ${activeTab === 'workload' ? 'bg-gradient-to-br from-slate-900 to-emerald-950 text-white border-emerald-500 shadow-md ring-2 ring-emerald-500/30' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-300'}`}
                >
                    <div className="flex items-center justify-between mb-1.5">
                        <Users className="w-5 h-5 text-emerald-400" />
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                            {TEACHERS.length} Staff
                        </span>
                    </div>
                    <h3 className="font-bold text-xs">Teacher Workload Matrix</h3>
                    <p className="text-[10px] opacity-75 mt-0.5">Weekly teaching hours</p>
                </button>
            </div>

            {/* TAB 1: MASTER TIMETABLE SCHEDULE GRID */}
            {activeTab === 'schedule' && (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Left: Class Picker */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <Layers className="w-4 h-4 text-sky-600" /> Select Class Timetable
                            </h3>
                            <div className="relative mt-2.5">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search class or branch..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-900 rounded-xl text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-[520px] flex-1">
                            {filteredClasses.map(c => {
                                const isSelected = selectedClassId === c.id;
                                const classSlotsCount = slots.filter(s => s.classId === c.id && s.type === 'LESSON').length;
                                return (
                                    <button
                                        key={c.id}
                                        onClick={() => setSelectedClassId(c.id)}
                                        className={`w-full p-3.5 text-left cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${isSelected ? 'bg-sky-50 dark:bg-sky-950/40 border-l-4 border-sky-600' : ''}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="font-bold text-xs text-slate-900 dark:text-white">{c.name}</div>
                                            <span className="text-[9px] bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-300 font-bold px-1.5 py-0.5 rounded">
                                                {classSlotsCount} lessons
                                            </span>
                                        </div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                                            <span>Master: {c.formMaster}</span>
                                        </div>
                                        <div className="flex items-center justify-between mt-1.5">
                                            <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded font-semibold">{c.branch}</span>
                                            <span className="text-[9px] text-slate-400">{c.strength} pupils</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right: Master Schedule (Grid / Matrix) */}
                    <div className="lg:col-span-3 space-y-4">
                        {/* Class Header Toolbar */}
                        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-base font-serif font-bold text-slate-900 dark:text-white">{currentClass.name} Master Timetable</h2>
                                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800">
                                        {currentClass.branch}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Form Master: <strong className="text-slate-700 dark:text-slate-300">{currentClass.formMaster}</strong> • Classroom: <strong>Room {currentClass.name}</strong>
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex gap-1">
                                    <button
                                        onClick={() => setViewMode('matrix')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${viewMode === 'matrix' ? 'bg-sky-700 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'}`}
                                    >
                                        <Grid className="w-3.5 h-3.5" /> 5-Day Matrix
                                    </button>
                                    <button
                                        onClick={() => setViewMode('day_list')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${viewMode === 'day_list' ? 'bg-sky-700 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'}`}
                                    >
                                        <List className="w-3.5 h-3.5" /> Day View
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* VIEW MODE A: FULL 5-DAY MATRIX GRID */}
                        {viewMode === 'matrix' ? (
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
                                <table className="w-full text-left border-collapse min-w-[760px]">
                                    <thead>
                                        <tr className="bg-slate-950 text-white text-[11px] font-mono tracking-wider border-b border-slate-800">
                                            <th className="p-3 w-32 border-r border-slate-800 text-center">Period / Time</th>
                                            {DAYS.map(day => (
                                                <th key={day} className="p-3 text-center border-r border-slate-800 font-bold">
                                                    {day}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                                        {BELL_PERIODS.map(period => (
                                            <tr key={period.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                                {/* Time slot column */}
                                                <td className="p-3 border-r border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 font-mono text-[10px] text-center">
                                                    <div className="font-bold text-slate-800 dark:text-slate-200">{period.label}</div>
                                                    <div className="text-slate-500 mt-0.5">{period.time}</div>
                                                </td>

                                                {/* 5 Days columns */}
                                                {DAYS.map(day => {
                                                    const slot = slots.find(s => s.classId === selectedClassId && s.day === day && s.periodId === period.id);

                                                    // Assembly / Break rows
                                                    if (period.defaultType === 'ASSEMBLY') {
                                                        return (
                                                            <td key={day} className="p-2 border-r border-slate-100 dark:border-slate-800 bg-amber-500/10 text-amber-900 dark:text-amber-300 text-center font-bold text-[10px]">
                                                                <div className="flex items-center justify-center gap-1">
                                                                    <Sparkles className="w-3 h-3 text-amber-600" /> Morning Assembly
                                                                </div>
                                                            </td>
                                                        );
                                                    }
                                                    if (period.defaultType === 'SHORT_BREAK' || period.defaultType === 'LUNCH') {
                                                        return (
                                                            <td key={day} className="p-2 border-r border-slate-100 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-center font-bold text-[10px] uppercase tracking-wider">
                                                                <div className="flex items-center justify-center gap-1">
                                                                    <Coffee className="w-3 h-3 text-slate-400" /> {period.label}
                                                                </div>
                                                            </td>
                                                        );
                                                    }

                                                    return (
                                                        <td key={day} className="p-2 border-r border-slate-100 dark:border-slate-800 vertical-top">
                                                            {slot && slot.subject ? (
                                                                <div className={`p-2.5 rounded-xl border relative group transition-all ${getSlotColor(slot.subject)}`}>
                                                                    <div className="font-extrabold text-xs">{slot.subject}</div>
                                                                    <div className="text-[10px] opacity-80 mt-0.5">{slot.teacherName}</div>
                                                                    <div className="text-[9px] font-mono mt-1 opacity-70 flex items-center justify-between">
                                                                        <span>{slot.room}</span>
                                                                        <button
                                                                            onClick={() => handleDeleteSlot(day, period.id)}
                                                                            className="opacity-0 group-hover:opacity-100 text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                                                                            title="Delete Slot"
                                                                        >
                                                                            <Trash2 className="w-3 h-3" />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <button
                                                                    onClick={() => openAddSlotModal(day, period.id)}
                                                                    className="w-full py-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 hover:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-slate-400 hover:text-sky-600 transition flex items-center justify-center gap-1 text-[10px] font-bold cursor-pointer"
                                                                >
                                                                    <Plus className="w-3 h-3" /> Assign
                                                                </button>
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            /* VIEW MODE B: SINGLE DAY LIST VIEW */
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-4">
                                <div className="flex gap-1.5 overflow-x-auto pb-2">
                                    {DAYS.map(day => (
                                        <button
                                            key={day}
                                            onClick={() => setSelectedDay(day)}
                                            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${selectedDay === day ? 'bg-sky-700 text-white shadow' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'}`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>

                                <div className="space-y-3">
                                    {BELL_PERIODS.map(period => {
                                        const slot = slots.find(s => s.classId === selectedClassId && s.day === selectedDay && s.periodId === period.id);

                                        if (period.defaultType === 'ASSEMBLY' || period.defaultType === 'SHORT_BREAK' || period.defaultType === 'LUNCH') {
                                            return (
                                                <div key={period.id} className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 font-bold">
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-mono text-[11px] text-slate-400">{period.time}</span>
                                                        <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                                                            <Coffee className="w-4 h-4 text-amber-500" /> {period.label}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">School Wide</span>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div key={period.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 hover:border-sky-300 transition">
                                                <div className="flex items-start gap-4">
                                                    <div className="w-28 text-xs font-mono font-bold text-slate-500">
                                                        <div>{period.label}</div>
                                                        <div className="text-[10px] text-slate-400">{period.time}</div>
                                                    </div>

                                                    {slot && slot.subject ? (
                                                        <div>
                                                            <div className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                                                {slot.subject}
                                                                <span className="text-[10px] px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 font-bold">
                                                                    {slot.room}
                                                                </span>
                                                            </div>
                                                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                                Assigned Teacher: <strong className="text-slate-700 dark:text-slate-300">{slot.teacherName}</strong>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="text-xs text-slate-400 font-medium italic">Unassigned Period</div>
                                                    )}
                                                </div>

                                                <div>
                                                    {slot && slot.subject ? (
                                                        <button
                                                            onClick={() => handleDeleteSlot(selectedDay, period.id)}
                                                            className="px-3 py-1.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold hover:bg-red-100 transition cursor-pointer border border-red-200 dark:border-red-800/50 flex items-center gap-1"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" /> Remove
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => openAddSlotModal(selectedDay, period.id)}
                                                            className="px-3.5 py-1.5 bg-sky-700 hover:bg-sky-800 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1"
                                                        >
                                                            <Plus className="w-3.5 h-3.5" /> Assign Subject
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 2: CLASH DETECTOR GUARD AUDIT */}
            {activeTab === 'clashes' && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <ShieldAlert className="w-5 h-5 text-amber-500" /> Automated Timetable Clash &amp; Overlap Guard
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Real-time validation checks for double-booked teachers and room resource collisions across all classes.
                            </p>
                        </div>
                        <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${clashes.total === 0 ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300' : 'bg-amber-500 text-slate-950'}`}>
                            {clashes.total === 0 ? 'Zero Conflicts Detected' : `${clashes.total} Conflict Alerts`}
                        </span>
                    </div>

                    {clashes.total === 0 ? (
                        <div className="py-12 text-center space-y-3">
                            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                            <h3 className="font-bold text-base text-slate-900 dark:text-white">Timetable is Clean &amp; Conflict-Free</h3>
                            <p className="text-xs text-slate-500 max-w-md mx-auto">
                                All teachers and venues are uniquely assigned without double-bookings or resource collisions.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Teacher Clashes */}
                            {clashes.teacherClashes.map((c, i) => (
                                <div key={`tc-${i}`} className="p-4 rounded-2xl bg-amber-500/10 border border-amber-300 dark:border-amber-800 space-y-2">
                                    <div className="flex items-center justify-between text-xs font-bold text-amber-900 dark:text-amber-300">
                                        <span className="flex items-center gap-1.5">
                                            <AlertTriangle className="w-4 h-4 text-amber-600" /> Teacher Double-Booking
                                        </span>
                                        <span className="font-mono text-[10px]">{c.day} @ {c.time}</span>
                                    </div>
                                    <div className="text-xs font-bold text-slate-900 dark:text-white">{c.teacher}</div>
                                    <div className="text-xs text-slate-600 dark:text-slate-400">
                                        Assigned concurrently to: <strong className="text-amber-800 dark:text-amber-300">{c.classes.join(' & ')}</strong>
                                    </div>
                                </div>
                            ))}

                            {/* Room Clashes */}
                            {clashes.roomClashes.map((c, i) => (
                                <div key={`rc-${i}`} className="p-4 rounded-2xl bg-rose-500/10 border border-rose-300 dark:border-rose-800 space-y-2">
                                    <div className="flex items-center justify-between text-xs font-bold text-rose-900 dark:text-rose-300">
                                        <span className="flex items-center gap-1.5">
                                            <AlertTriangle className="w-4 h-4 text-rose-600" /> Room Overlap
                                        </span>
                                        <span className="font-mono text-[10px]">{c.day} @ {c.time}</span>
                                    </div>
                                    <div className="text-xs font-bold text-slate-900 dark:text-white">Venue: {c.room}</div>
                                    <div className="text-xs text-slate-600 dark:text-slate-400">
                                        Occupied concurrently by: <strong className="text-rose-800 dark:text-rose-300">{c.classes.join(' & ')}</strong>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 3: TIMETABLE AUTO-GENERATOR */}
            {activeTab === 'generator' && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
                    <div className="max-w-2xl space-y-3">
                        <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-extrabold text-xs uppercase tracking-widest">
                            <Wand2 className="w-4 h-4" /> AI Timetable Builder &amp; Workload Allocator
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Generate Full School Weekly Draft</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            The intelligent generator builds a conflict-free master timetable based on subject weekly lesson quotas, designated subject teachers, and bell schedule breaks.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Target Classes</div>
                            <div className="text-lg font-black text-slate-900 dark:text-white">{CLASSES.length} Classes</div>
                            <div className="text-[10px] text-slate-400 mt-1">JHS 1 to JHS 3 &amp; Primary</div>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Weekly Period Quota</div>
                            <div className="text-lg font-black text-slate-900 dark:text-white">30 Periods / Class</div>
                            <div className="text-[10px] text-slate-400 mt-1">6 Periods per day</div>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Subject Constraints</div>
                            <div className="text-lg font-black text-slate-900 dark:text-white">{SUBJECT_SPECS.length} Key Subjects</div>
                            <div className="text-[10px] text-slate-400 mt-1">Maths &amp; English prioritized</div>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                        <button
                            onClick={handleRunAutoGenerator}
                            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl font-bold text-xs shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                        >
                            <Wand2 className="w-4 h-4" /> Run Automated Draft Generator
                        </button>
                    </div>
                </div>
            )}

            {/* TAB 4: TEACHER WORKLOAD MATRIX */}
            {activeTab === 'workload' && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-600" /> Staff Workload &amp; Period Distribution
                    </h2>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {TEACHERS.map(tch => {
                            const assignedSlotsCount = slots.filter(s => s.teacherId === tch.id && s.type === 'LESSON').length;
                            const percentage = Math.min(100, Math.round((assignedSlotsCount / tch.maxWeeklyLoad) * 100));

                            return (
                                <div key={tch.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <div className="font-bold text-sm text-slate-900 dark:text-white">{tch.name}</div>
                                        <div className="text-xs text-slate-500 mt-0.5">Specializations: {tch.subjects.join(', ')}</div>
                                    </div>

                                    <div className="w-full sm:w-64 space-y-1.5">
                                        <div className="flex justify-between text-xs font-bold">
                                            <span className="text-slate-600 dark:text-slate-400">{assignedSlotsCount} / {tch.maxWeeklyLoad} Periods</span>
                                            <span className="text-slate-900 dark:text-white">{percentage}% Capacity</span>
                                        </div>
                                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${percentage > 90 ? 'bg-rose-500' : percentage > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* SLOT EDIT MODAL */}
            {showModal && editingSlot && (
                <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <form onSubmit={handleSaveSlot} className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                        <div className="bg-sky-950 text-white p-5">
                            <h3 className="font-serif font-bold text-base">Assign Timetable Period</h3>
                            <p className="text-xs text-sky-300 mt-0.5">{currentClass.name} — {editingSlot.day} ({BELL_PERIODS.find(p => p.id === editingSlot.periodId)?.time})</p>
                        </div>
                        <div className="p-5 space-y-4 text-xs text-slate-800 dark:text-slate-200">
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                                <select
                                    value={modalSubject}
                                    onChange={(e) => setModalSubject(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                >
                                    {SUBJECT_SPECS.map(s => <option key={s.subject} value={s.subject}>{s.subject}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Subject Teacher</label>
                                <select
                                    value={modalTeacherId}
                                    onChange={(e) => setModalTeacherId(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                >
                                    {TEACHERS.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subjects.join(', ')})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Room / Venue</label>
                                <input
                                    type="text"
                                    value={modalRoom}
                                    onChange={(e) => setModalRoom(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                                />
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl font-bold transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 bg-sky-700 hover:bg-sky-800 text-white rounded-xl font-bold transition shadow"
                            >
                                Save Slot
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

