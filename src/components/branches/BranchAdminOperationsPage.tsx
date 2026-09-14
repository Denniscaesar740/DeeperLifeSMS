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

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 gap-3 overflow-x-auto pb-1 font-bold">
                <button
                    onClick={() => setActiveSubTab('library')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 flex items-center gap-2 cursor-pointer ${activeSubTab === 'library' ? 'border-emerald-600 text-emerald-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    <Library className="w-4 h-4" /> Campus Library ({libraryBooks.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('transport')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 flex items-center gap-2 cursor-pointer ${activeSubTab === 'transport' ? 'border-emerald-600 text-emerald-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    <Bus className="w-4 h-4" /> Bus Routes ({transportRoutes.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('clinic')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 flex items-center gap-2 cursor-pointer ${activeSubTab === 'clinic' ? 'border-emerald-600 text-emerald-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    <Stethoscope className="w-4 h-4" /> Health Clinic ({clinicVisits.length})
                </button>
                <button
                    onClick={() => setActiveSubTab('gate')}
                    className={`pb-2.5 whitespace-nowrap transition border-b-2 flex items-center gap-2 cursor-pointer ${activeSubTab === 'gate' ? 'border-emerald-600 text-emerald-600 font-black' : 'border-transparent text-slate-500'}`}
                >
                    <ShieldCheck className="w-4 h-4" /> Gate Visitors ({gatePasses.length})
                </button>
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
