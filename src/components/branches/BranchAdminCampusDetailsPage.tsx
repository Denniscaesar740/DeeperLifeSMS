import React, { useState } from 'react';
import {
    Building2,
    MapPin,
    Users,
    Phone,
    Mail,
    CheckCircle2,
    Save,
    Shield
} from 'lucide-react';
import { Branch } from '../../types';
import { useModal } from '../../context/ModalContext';

interface BranchAdminCampusProps {
    branches?: Branch[];
}

export const BranchAdminCampusDetailsPage: React.FC<BranchAdminCampusProps> = ({
    branches = []
}) => {
    const { showAlert } = useModal();

    const [branchInfo, setBranchInfo] = useState({
        name: 'Accra Central Campus (Dansoman)',
        location: 'Dansoman Exhibition, Accra',
        phone: '0302-123456',
        email: 'dansoman@dlschools.edu.gh',
        capacity: 850,
        currentEnrollment: 620,
        headOfCampus: 'Dr. Kwesi Appiah'
    });

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        showAlert({
            title: 'Campus Profile Updated',
            message: 'Your campus profile details have been saved successfully.',
            variant: 'success'
        });
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300 font-sans text-xs">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 font-bold text-[10px] uppercase tracking-wider">
                            Campus Overview
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">Branch Administration</span>
                    </div>
                    <h1 className="font-serif text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                        <Building2 className="w-6 h-6 text-indigo-600" />
                        Branch Campus Profile & Facility Management
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Manage contact information, campus capacity, head of campus, and facility configurations for your assigned branch.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Form */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-indigo-600" />
                        Campus Details & Configuration
                    </h2>

                    <form onSubmit={handleSave} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Campus Name
                                </label>
                                <input
                                    type="text"
                                    value={branchInfo.name}
                                    onChange={(e) => setBranchInfo({ ...branchInfo, name: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white font-bold"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Location Address
                                </label>
                                <input
                                    type="text"
                                    value={branchInfo.location}
                                    onChange={(e) => setBranchInfo({ ...branchInfo, location: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Official Contact Telephone
                                </label>
                                <input
                                    type="text"
                                    value={branchInfo.phone}
                                    onChange={(e) => setBranchInfo({ ...branchInfo, phone: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Campus Email
                                </label>
                                <input
                                    type="email"
                                    value={branchInfo.email}
                                    onChange={(e) => setBranchInfo({ ...branchInfo, email: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Head of Campus / Principal
                                </label>
                                <input
                                    type="text"
                                    value={branchInfo.headOfCampus}
                                    onChange={(e) => setBranchInfo({ ...branchInfo, headOfCampus: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs dark:text-white font-bold"
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                                    Maximum Student Capacity
                                </label>
                                <input
                                    type="number"
                                    value={branchInfo.capacity}
                                    onChange={(e) => setBranchInfo({ ...branchInfo, capacity: Number(e.target.value) })}
                                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold dark:text-white"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center gap-2"
                        >
                            <Save className="w-4 h-4" /> Save Campus Profile Changes
                        </button>
                    </form>
                </div>

                {/* Campus Summary Widget */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white">
                        Campus Capacity Stats
                    </h2>

                    <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500">Current Enrollment</span>
                            <span className="font-bold font-mono text-slate-900 dark:text-white">{branchInfo.currentEnrollment}</span>
                        </div>

                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500">Maximum Capacity</span>
                            <span className="font-bold font-mono text-slate-900 dark:text-white">{branchInfo.capacity}</span>
                        </div>

                        <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                            <div
                                className="bg-indigo-600 h-full rounded-full transition-all"
                                style={{ width: `${Math.min(100, Math.round((branchInfo.currentEnrollment / branchInfo.capacity) * 100))}%` }}
                            />
                        </div>

                        <p className="text-[10px] text-slate-400 font-bold text-right">
                            {Math.round((branchInfo.currentEnrollment / branchInfo.capacity) * 100)}% Capacity Utilized
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
