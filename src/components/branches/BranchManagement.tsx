import React, { useState } from 'react';
import { Building2, Plus, MapPin, Users, Phone, Mail, CheckCircle, Edit, Trash2, Globe, Shield } from 'lucide-react';
import { Branch, RoleType } from '../../types';
import { useModal } from '../../context/ModalContext';

interface BranchProps {
    branches: Branch[];
    onAddBranch: (newBranch: Branch) => void;
    onUpdateBranch: (updated: Branch) => void;
    currentUserRole?: RoleType;
}

export const BranchManagement: React.FC<BranchProps> = ({
    branches,
    onAddBranch,
    onUpdateBranch,
    currentUserRole,
}) => {
    const { showAlert } = useModal();
    const [showModal, setShowModal] = useState(false);
    const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
    const [form, setForm] = useState<Partial<Branch>>({});

    // Branch Admin and other non-Super Admin roles are forbidden from creating or editing campus branches
    const canManageBranches = currentUserRole
        ? currentUserRole === 'SUPER_ADMIN' || currentUserRole === 'HEAD_OFFICE_ADMIN'
        : true;

    const handleSave = () => {
        if (!canManageBranches) {
            showAlert({
                title: 'Permission Denied',
                message: 'Only Super Administrators and Head Office Admins can create or modify campus branches.',
                variant: 'warning'
            });
            return;
        }

        if (!form.name || !form.city) {
            showAlert({
                title: 'Validation Error',
                message: 'Branch Name and City are required.',
                variant: 'error'
            });
            return;
        }

        const branchObj: Branch = {
            id: form.id || `br-${Date.now()}`,
            code: form.code || `DLS-GH-${Math.floor(100 + Math.random() * 900)}`,
            name: form.name || '',
            region: form.region || 'Greater Accra',
            district: form.district || 'Metropolitan',
            city: form.city || '',
            address: form.address || '',
            digitalAddress: form.digitalAddress || 'GA-000-0000',
            phone: form.phone || '+233 30 000 0000',
            email: form.email || 'branch@dlschools.edu.gh',
            principalName: form.principalName || 'Mrs. Administrator',
            studentCapacity: Number(form.studentCapacity) || 500,
            activeStudents: form.activeStudents || 0,
            activeStaff: form.activeStaff || 0,
            status: form.status || 'ACTIVE',
        };

        if (editingBranch) {
            onUpdateBranch(branchObj);
        } else {
            onAddBranch(branchObj);
        }

        setShowModal(false);
        setEditingBranch(null);
        setForm({});
    };

    return (
        <div className="space-y-4 animate-in fade-in duration-300 font-sans text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="font-serif text-lg md:text-xl font-black text-slate-900 flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                        Branch Directory & Multi-Campus Management
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        Centralized head office control with isolated campus tenant operations across Ghana
                    </p>
                </div>

                {canManageBranches && (
                    <button
                        onClick={() => {
                            setEditingBranch(null);
                            setForm({ region: 'Greater Accra', status: 'ACTIVE', studentCapacity: 600 });
                            setShowModal(true);
                        }}
                        className="px-3.5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold shadow transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto border-b-2 border-pink-700"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Add New Campus Branch
                    </button>
                )}
            </div>

            {/* Grid of Campus Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {branches.map((b, idx) => (
                    <div
                        key={b.id || (b as any)._id || `branch-card-${idx}`}
                        className="bg-white rounded-2xl p-4 lg:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all space-y-3 relative overflow-hidden text-xs"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <span className="text-[10px] font-mono font-bold bg-sky-50 text-sky-800 px-2 py-0.5 rounded uppercase tracking-widest">
                                    {b.code}
                                </span>
                                <h3 className="font-serif text-lg font-bold text-slate-900 mt-1">
                                    {b.name}
                                </h3>
                                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                    {b.address}, {b.city} ({b.region} Region)
                                </p>
                            </div>
                            <span className="bg-sky-100 text-sky-900 font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase">
                                {b.status}
                            </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-center border border-slate-100 font-sans text-xs">
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase">Capacity</span>
                                <strong className="text-slate-800 text-sm font-serif">{b.studentCapacity}</strong>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase">Students</span>
                                <strong className="text-sky-700 text-sm font-serif">{b.activeStudents}</strong>
                            </div>
                            <div>
                                <span className="text-[10px] text-slate-400 font-bold block uppercase">Staff</span>
                                <strong className="text-amber-600 text-sm font-serif">{b.activeStaff}</strong>
                            </div>
                        </div>

                        <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                            <div className="flex items-center justify-between">
                                <span className="text-slate-400">Head of Campus / Principal:</span>
                                <span className="font-bold text-slate-800">{b.principalName}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-slate-400">Ghana Ghana Card / GhanaPost GPS:</span>
                                <span className="font-mono text-sky-800 font-semibold">{b.digitalAddress}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-slate-400">Contact Telephone:</span>
                                <span className="font-medium text-slate-800">{b.phone}</span>
                            </div>
                        </div>

                        {canManageBranches && (
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    onClick={() => {
                                        setEditingBranch(b);
                                        setForm(b);
                                        setShowModal(true);
                                    }}
                                    className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                >
                                    <Edit className="w-3.5 h-3.5" /> Edit Info
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Branch Modal Form */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden font-sans border border-slate-100">
                        <div className="bg-sky-950 text-white p-6">
                            <h3 className="font-serif text-lg font-bold">
                                {editingBranch ? 'Edit Campus Branch' : 'Register New Campus Branch'}
                            </h3>
                            <p className="text-xs text-sky-300 mt-0.5">
                                Configure regional campus details for DL Schools Ghana
                            </p>
                        </div>

                        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Campus Name *</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Sunyani Bono Campus"
                                    value={form.name || ''}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Region *</label>
                                    <select
                                        value={form.region || 'Greater Accra'}
                                        onChange={(e) => setForm({ ...form, region: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    >
                                        <option value="Greater Accra">Greater Accra</option>
                                        <option value="Ashanti">Ashanti</option>
                                        <option value="Western">Western</option>
                                        <option value="Bono">Bono</option>
                                        <option value="Eastern">Eastern</option>
                                        <option value="Central">Central</option>
                                        <option value="Northern">Northern</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">City / Town *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Sunyani"
                                        value={form.city || ''}
                                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">GhanaPost GPS Digital Address</label>
                                <input
                                    type="text"
                                    placeholder="e.g. BS-0142-9901"
                                    value={form.digitalAddress || ''}
                                    onChange={(e) => setForm({ ...form, digitalAddress: e.target.value })}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Principal / Head Teacher</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Dr. Samuel Tachie"
                                        value={form.principalName || ''}
                                        onChange={(e) => setForm({ ...form, principalName: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                                    <input
                                        type="text"
                                        placeholder="+233 24 000 0000"
                                        value={form.phone || ''}
                                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Student Capacity</label>
                                <input
                                    type="number"
                                    value={form.studentCapacity || 500}
                                    onChange={(e) => setForm({ ...form, studentCapacity: Number(e.target.value) })}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                />
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-xl font-bold transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold transition-colors shadow cursor-pointer border-b-2 border-pink-700"
                            >
                                Save Branch Details
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
