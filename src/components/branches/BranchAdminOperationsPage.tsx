import React, { useState, useEffect } from 'react';
import {
    Boxes,
    Library,
    Bus,
    Stethoscope,
    ShieldCheck,
    Plus,
    X,
    CheckCircle,
    Search,
    LogOut,
    Building2
} from 'lucide-react';
import { LibraryBook, TransportRoute, ClinicVisit, GatePass } from '../../types';
import { api } from '../../lib/api';

export const BranchAdminOperationsPage: React.FC = () => {
    const [activeSubTab, setActiveSubTab] = useState<'library' | 'transport' | 'clinic' | 'gate'>('library');
    const [libraryBooks, setLibraryBooks] = useState<LibraryBook[]>([]);
    const [transportRoutes, setTransportRoutes] = useState<TransportRoute[]>([]);
    const [clinicVisits, setClinicVisits] = useState<ClinicVisit[]>([]);
    const [gatePasses, setGatePasses] = useState<GatePass[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        async function fetchCampusOps() {
            setLoading(true);
            try {
                if (activeSubTab === 'library') {
                    const bkRes = await api.operations.getBooks();
                    setLibraryBooks(bkRes.books || []);
                } else if (activeSubTab === 'transport') {
                    const res = await api.operations.getRoutes();
                    setTransportRoutes(res.routes || []);
                } else if (activeSubTab === 'clinic') {
                    const res = await api.operations.getClinicVisits();
                    setClinicVisits(res.visits || []);
                } else if (activeSubTab === 'gate') {
                    const res = await api.operations.getGatePasses();
                    setGatePasses(res.passes || []);
                }
            } catch (e) {
                console.log('[Branch Ops] Fetch error:', e);
            } finally {
                setLoading(false);
            }
        }
        fetchCampusOps();
    }, [activeSubTab]);

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-[10px] uppercase tracking-wider">
                            Campus Operations
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Branch Administration</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <Building2 className="w-6 h-6 text-emerald-600" />
                        Campus Operations, Transport & Security Desk
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Supervise local campus library catalogue, school bus routes, health clinic logs, and visitor gate security passes.
                    </p>
                </div>
            </div>

            {/* Interactive Module Cards Grid Navigation */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { id: 'library', label: 'Campus Library', icon: Library, count: libraryBooks.length, desc: 'Catalogue & Borrowings' },
                    { id: 'transport', label: 'Bus Routes', icon: Bus, count: transportRoutes.length, desc: 'Vehicle & Driver Schedule' },
                    { id: 'clinic', label: 'Health Clinic', icon: Stethoscope, count: clinicVisits.length, desc: 'Patient Visit Records' },
                    { id: 'gate', label: 'Gate Security', icon: ShieldCheck, count: gatePasses.length, desc: 'Visitor Passes & Check-ins' },
                ].map((item) => {
                    const isActive = activeSubTab === item.id;
                    const IconNode = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveSubTab(item.id as any)}
                            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden group ${
                                isActive
                                    ? 'bg-gradient-to-br from-emerald-900 to-slate-900 border-emerald-500 shadow-md text-white ring-2 ring-emerald-500/20'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className={`p-2 rounded-lg ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 group-hover:scale-110'} transition-transform`}>
                                    <IconNode className="w-5 h-5" />
                                </div>
                                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${isActive ? 'bg-emerald-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                                    {item.count}
                                </span>
                            </div>
                            <h3 className={`font-bold text-xs ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                {item.label}
                            </h3>
                            <p className={`text-[10px] mt-0.5 ${isActive ? 'text-emerald-200/80' : 'text-slate-500 dark:text-slate-400'}`}>
                                {item.desc}
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* Content Views */}
            {activeSubTab === 'library' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">ISBN</th>
                                <th className="p-3">Book Title</th>
                                <th className="p-3">Author</th>
                                <th className="p-3">Category</th>
                                <th className="p-3 text-center">Available Copies</th>
                                <th className="p-3">Shelf</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {libraryBooks.map((bk) => (
                                <tr key={bk.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-mono text-slate-500">{bk.isbn || '—'}</td>
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{bk.title}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-400">{bk.author}</td>
                                    <td className="p-3 font-semibold">{bk.category}</td>
                                    <td className="p-3 text-center font-bold font-mono">{bk.copiesAvailable} / {bk.copiesTotal}</td>
                                    <td className="p-3 font-mono text-amber-600">{bk.shelfLocation || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeSubTab === 'transport' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {transportRoutes.map((tr) => (
                        <div key={tr.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 dark:text-white text-xs">{tr.routeName}</h3>
                                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px] rounded-full">{tr.vehicleNo}</span>
                            </div>
                            <p className="text-[11px] text-slate-500">Driver: {tr.driverName} ({tr.driverPhone}) • Capacity: {tr.assignedStudents}/{tr.maxCapacity}</p>
                            <p className="text-[11px] text-slate-500">Term Fee: <strong className="text-emerald-600 font-mono">GHS {tr.feePerTermGHS?.toLocaleString()}</strong></p>
                        </div>
                    ))}
                </div>
            )}

            {activeSubTab === 'clinic' && (
                <div className="space-y-3">
                    {clinicVisits.map((v) => (
                        <div key={v.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 dark:text-white text-xs">{v.studentName} ({v.studentLevel})</h3>
                                <span className="text-[10px] text-slate-400 font-mono">{v.visitDate}</span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Complaint:</strong> {v.complaint}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Treatment:</strong> {v.treatmentGiven}</p>
                        </div>
                    ))}
                </div>
            )}

            {activeSubTab === 'gate' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-900 text-slate-200 font-bold uppercase text-[10px]">
                            <tr>
                                <th className="p-3">Badge No</th>
                                <th className="p-3">Visitor Name</th>
                                <th className="p-3">Purpose</th>
                                <th className="p-3">Destination</th>
                                <th className="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {gatePasses.map((gp) => (
                                <tr key={gp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    <td className="p-3 font-mono font-bold text-indigo-600">{gp.badgeNo}</td>
                                    <td className="p-3 font-bold text-slate-900 dark:text-white">{gp.visitorName}</td>
                                    <td className="p-3">{gp.purpose}</td>
                                    <td className="p-3 text-slate-500">{gp.destination}</td>
                                    <td className="p-3">
                                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full uppercase">
                                            {gp.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};
