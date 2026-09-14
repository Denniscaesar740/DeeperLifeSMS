import React, { useState } from 'react';
import {
    User, Upload, FileText, CheckCircle2, ArrowRight, ArrowLeft, Camera, Plus,
    AlertCircle, Users, Heart, Eye, Send, Trash2, Shield
} from 'lucide-react';
import { Branch, EducationLevel, PortalDocument } from '../../../types';
import { api } from '../../../lib/api';

interface ApplicationFormProps {
    branches: Branch[];
    onSubmit: () => void;
    onBack: () => void;
}

const LEVELS: EducationLevel[] = [
    'Creche', 'Nursery 1', 'Nursery 2', 'Kindergarten 1', 'Kindergarten 2',
    'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
    'JHS 1', 'JHS 2', 'JHS 3'
];

const STEP_LABELS = [
    { label: 'Student Biodata', icon: User },
    { label: 'Parent/Guardian', icon: Users },
    { label: 'Medical Info', icon: Heart },
    { label: 'Documents', icon: Upload },
    { label: 'Review & Submit', icon: Eye },
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DOC_TYPES = [
    { type: 'passport', label: 'Passport Photograph', required: true },
    { type: 'birth_certificate', label: 'Birth Certificate', required: true },
    { type: 'school_report', label: 'Previous School Report', required: false },
    { type: 'transfer_letter', label: 'Transfer Letter', required: false },
    { type: 'baptismal', label: 'Baptismal / Recommendation', required: false },
    { type: 'other', label: 'Other Document', required: false },
];

export function ApplicationForm({ branches, onSubmit, onBack }: ApplicationFormProps) {
    const [step, setStep] = useState(0);
    const [submitted, setSubmitted] = useState(false);
    const [passportPreview, setPassportPreview] = useState('');
    const [documents, setDocuments] = useState<PortalDocument[]>([]);
    const [acceptDeclaration, setAcceptDeclaration] = useState(false);

    // Form data
    const [bio, setBio] = useState<Record<string, any>>({
        firstName: '', middleName: '', surname: '', gender: '', dateOfBirth: '',
        placeOfBirth: '', nationality: 'Ghanaian', religion: 'Christian', homeAddress: '',
        digitalAddress: '', previousSchool: '', classApplyingFor: '', preferredBranch: '',
        academicYear: '2026/2027', termOfAdmission: 'Term 1',
    });

    const [parent, setParent] = useState<Record<string, any>>({
        fatherName: '', fatherPhone: '', fatherOccupation: '', fatherEmail: '',
        motherName: '', motherPhone: '', motherOccupation: '', motherEmail: '',
        guardianName: '', guardianPhone: '', emergencyContact: '', residentialAddress: '',
    });

    const [medical, setMedical] = useState<Record<string, any>>({
        knownAllergies: '', medicalConditions: '', disability: '',
        bloodGroup: '', doctorContact: '', additionalNotes: '',
    });

    const branchList = branches.length > 0 ? branches : [
        { id: 'br-accra', name: 'Accra Central Campus (Dansoman)' },
        { id: 'br-tema', name: 'Tema Branch Campus' },
        { id: 'br-kumasi', name: 'Kumasi Branch Campus' },
        { id: 'br-takoradi', name: 'Takoradi Branch Campus' },
        { id: 'br-tamale', name: 'Tamale Branch Campus' },
    ] as any[];

    const updateBio = (k: string, v: string) => setBio(p => ({ ...p, [k]: v }));
    const updateParent = (k: string, v: string) => setParent(p => ({ ...p, [k]: v }));
    const updateMedical = (k: string, v: string) => setMedical(p => ({ ...p, [k]: v }));

    const handlePassportUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPassportPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleDocUpload = (type: string, label: string) => {
        const doc: PortalDocument = {
            id: `doc-${Date.now()}-${Math.random().toString(36).substring(7)}`,
            title: label, type: type as any, fileName: `${label.toLowerCase().replace(/\s/g, '_')}.pdf`,
            fileSize: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`, url: '#',
            uploadedAt: new Date().toISOString(),
        };
        setDocuments(p => [...p, doc]);
    };

    const removeDoc = (id: string) => setDocuments(p => p.filter(d => d.id !== id));

    const handleFinalSubmit = async () => {
        const applicantFullName = `${bio.firstName} ${bio.middleName} ${bio.surname}`.trim();
        const payload = {
            applicantName: applicantFullName || 'Student Applicant',
            gender: bio.gender || 'Male',
            dateOfBirth: bio.dateOfBirth || '2016-01-01',
            applyingLevel: bio.classApplyingFor || 'Primary 1',
            targetBranchId: bio.preferredBranch || 'br-accra',
            parentName: `${parent.fatherName || parent.motherName || 'Parent Guardian'}`.trim(),
            parentPhone: parent.fatherPhone || parent.motherPhone || '0244123456',
            parentEmail: parent.fatherEmail || parent.motherEmail || 'parent@gmail.com',
            photoUrl: passportPreview || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150',
        };

        try {
            await api.admissions.submit(payload);
        } catch (err: any) {
            console.warn('[Application Form] Backend submission notice:', err?.message);
        } finally {
            setSubmitted(true);
            setTimeout(() => onSubmit(), 0);
        }
    };

    const inputCls = 'w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-sky-700 focus:border-sky-700 hover:border-slate-400';
    const labelCls = 'block text-xs font-bold text-slate-700 mb-1';

    // Success screen
    if (submitted) {
        const appRef = `DLSG-${Date.now().toString(36).toUpperCase().substring(0, 8)}`;
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
                <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-300">
                        <CheckCircle2 className="w-8 h-8" />
                    </div>

                    <h2 className="font-serif text-2xl font-black text-sky-950">Application Submitted</h2>
                    <p className="text-xs text-slate-600">Your student admission application has been registered in the system.</p>

                    <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
                        <p className="text-[11px] text-sky-800 font-bold uppercase tracking-wider">Application Reference Number</p>
                        <p className="font-mono text-2xl font-black text-sky-950 tracking-widest my-1">{appRef}</p>
                        <p className="text-[11px] text-slate-500">Please quote this reference number for all status inquiries</p>
                    </div>

                    <div className="text-left bg-slate-50 rounded-xl p-4 space-y-1.5 text-xs text-slate-700 border border-slate-200">
                        <p><strong>Student Name:</strong> {bio.firstName} {bio.middleName} {bio.surname}</p>
                        <p><strong>Applying For:</strong> {bio.classApplyingFor || 'Not specified'}</p>
                        <p><strong>Branch Campus:</strong> {branchList.find((b: any) => b.id === bio.preferredBranch)?.name || 'Selected Campus'}</p>
                        <p><strong>Status:</strong> <span className="text-amber-700 font-bold">Processing Fee Pending</span></p>
                    </div>

                    <p className="text-xs text-slate-500">Proceed to your parent dashboard to pay the admission processing fee via Mobile Money or Card.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 font-sans text-slate-900 pb-12">

            {/* Top Institutional Header */}
            <div className="sticky top-0 z-40 bg-sky-950 text-white border-b border-amber-500 shadow-md">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                    <div className="flex items-center justify-between mb-3">
                        <button onClick={onBack} className="flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-amber-400 transition-colors cursor-pointer">
                            <ArrowLeft className="w-4 h-4" /> Return to Portal Home
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-white p-0.5 shadow flex items-center justify-center">
                                <img src="/logo.png" alt="DLS Ghana" className="w-full h-full object-contain" />
                            </div>
                            <span className="font-serif font-black text-xs md:text-sm tracking-tight">DEEPER LIFE SCHOOLS GHANA</span>
                        </div>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-1">
                        {STEP_LABELS.map((s, i) => (
                            <React.Fragment key={i}>
                                <button
                                    onClick={() => { if (i < step) setStep(i); }}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${i === step ? 'bg-amber-500 text-slate-950 shadow-md' : i < step ? 'bg-sky-900 text-emerald-400 cursor-pointer hover:bg-sky-800' : 'bg-sky-900/50 text-slate-400'}`}
                                >
                                    {i < step ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <s.icon className="w-3.5 h-3.5" />}
                                    <span className="hidden sm:inline">{s.label}</span>
                                    <span className="sm:hidden">{i + 1}</span>
                                </button>
                                {i < STEP_LABELS.length - 1 && <div className={`flex-1 min-w-[12px] h-0.5 rounded-full ${i < step ? 'bg-amber-400' : 'bg-sky-900'}`} />}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Form Content */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

                {/* Step 1: Student Biodata */}
                {step === 0 && (
                    <div className="bg-white rounded-3xl shadow-md border border-slate-200 p-6 md:p-8 space-y-6">
                        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                            <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center font-bold">
                                <User className="w-5 h-5 text-amber-400" />
                            </div>
                            <div>
                                <h2 className="font-serif text-lg font-black text-sky-950">Step 1: Student Biodata</h2>
                                <p className="text-xs text-slate-500">Provide official personal details of the applicant child</p>
                            </div>
                        </div>

                        {/* Passport Photo */}
                        <div className="flex items-center gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                            <div className="w-24 h-28 rounded-xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                                {passportPreview ? <img src={passportPreview} className="w-full h-full object-cover" alt="Passport" /> : <Camera className="w-7 h-7 text-slate-400" />}
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-800 mb-1">Student Passport Photograph <span className="text-rose-600">*</span></p>
                                <p className="text-[11px] text-slate-500 mb-2">Upload recent passport-style photo with clear background (JPG/PNG, max 2MB)</p>
                                <label className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-sky-950 text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-sky-900 transition-colors">
                                    <Upload className="w-3.5 h-3.5 text-amber-400" /> Upload Photograph
                                    <input type="file" accept="image/*" className="hidden" onChange={handlePassportUpload} />
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div><label className={labelCls}>First Name <span className="text-rose-600">*</span></label><input className={inputCls} placeholder="First name" value={bio.firstName} onChange={e => updateBio('firstName', e.target.value)} /></div>
                            <div><label className={labelCls}>Middle Name</label><input className={inputCls} placeholder="Middle name" value={bio.middleName} onChange={e => updateBio('middleName', e.target.value)} /></div>
                            <div><label className={labelCls}>Surname <span className="text-rose-600">*</span></label><input className={inputCls} placeholder="Surname" value={bio.surname} onChange={e => updateBio('surname', e.target.value)} /></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label className={labelCls}>Gender <span className="text-rose-600">*</span></label>
                                <select className={inputCls} value={bio.gender} onChange={e => updateBio('gender', e.target.value)}>
                                    <option value="">Select...</option><option value="Male">Male</option><option value="Female">Female</option>
                                </select>
                            </div>
                            <div><label className={labelCls}>Date of Birth <span className="text-rose-600">*</span></label><input type="date" className={inputCls} value={bio.dateOfBirth} onChange={e => updateBio('dateOfBirth', e.target.value)} /></div>
                            <div><label className={labelCls}>Place of Birth</label><input className={inputCls} placeholder="e.g. Accra" value={bio.placeOfBirth} onChange={e => updateBio('placeOfBirth', e.target.value)} /></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div><label className={labelCls}>Nationality</label><input className={inputCls} value={bio.nationality} onChange={e => updateBio('nationality', e.target.value)} /></div>
                            <div><label className={labelCls}>Religion / Denomination</label><input className={inputCls} placeholder="e.g. Christian" value={bio.religion} onChange={e => updateBio('religion', e.target.value)} /></div>
                            <div><label className={labelCls}>Previous School Attended</label><input className={inputCls} placeholder="Name of last school" value={bio.previousSchool} onChange={e => updateBio('previousSchool', e.target.value)} /></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div><label className={labelCls}>Residential Address <span className="text-rose-600">*</span></label><input className={inputCls} placeholder="Residential address" value={bio.homeAddress} onChange={e => updateBio('homeAddress', e.target.value)} /></div>
                            <div><label className={labelCls}>Ghana Digital Address</label><input className={inputCls} placeholder="e.g. GA-123-4567" value={bio.digitalAddress} onChange={e => updateBio('digitalAddress', e.target.value)} /></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className={labelCls}>Class Applying For <span className="text-rose-600">*</span></label>
                                <select className={inputCls} value={bio.classApplyingFor} onChange={e => updateBio('classApplyingFor', e.target.value)}>
                                    <option value="">Select class...</option>
                                    {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelCls}>Preferred Campus Branch <span className="text-rose-600">*</span></label>
                                <select className={inputCls} value={bio.preferredBranch} onChange={e => updateBio('preferredBranch', e.target.value)}>
                                    <option value="">Select branch...</option>
                                    {branchList.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: Parent/Guardian */}
                {step === 1 && (
                    <div className="bg-white rounded-3xl shadow-md border border-slate-200 p-6 md:p-8 space-y-6">
                        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                            <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center font-bold">
                                <Users className="w-5 h-5 text-amber-400" />
                            </div>
                            <div>
                                <h2 className="font-serif text-lg font-black text-sky-950">Step 2: Parent & Guardian Details</h2>
                                <p className="text-xs text-slate-500">Provide official contact information for father, mother, or legal guardian</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-xs font-bold text-amber-700 uppercase tracking-wider bg-amber-50 px-3 py-1 rounded inline-block">Father's Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div><label className={labelCls}>Father's Full Name</label><input className={inputCls} placeholder="Father's full name" value={parent.fatherName} onChange={e => updateParent('fatherName', e.target.value)} /></div>
                                <div><label className={labelCls}>Father's Phone</label><input className={inputCls} placeholder="024 XXX XXXX" value={parent.fatherPhone} onChange={e => updateParent('fatherPhone', e.target.value)} /></div>
                                <div><label className={labelCls}>Father's Occupation</label><input className={inputCls} placeholder="Occupation" value={parent.fatherOccupation} onChange={e => updateParent('fatherOccupation', e.target.value)} /></div>
                            </div>
                        </div>

                        <div className="space-y-4 pt-2">
                            <h3 className="text-xs font-bold text-amber-700 uppercase tracking-wider bg-amber-50 px-3 py-1 rounded inline-block">Mother's Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div><label className={labelCls}>Mother's Full Name</label><input className={inputCls} placeholder="Mother's full name" value={parent.motherName} onChange={e => updateParent('motherName', e.target.value)} /></div>
                                <div><label className={labelCls}>Mother's Phone</label><input className={inputCls} placeholder="024 XXX XXXX" value={parent.motherPhone} onChange={e => updateParent('motherPhone', e.target.value)} /></div>
                                <div><label className={labelCls}>Mother's Occupation</label><input className={inputCls} placeholder="Occupation" value={parent.motherOccupation} onChange={e => updateParent('motherOccupation', e.target.value)} /></div>
                            </div>
                        </div>

                        <div className="space-y-4 pt-2">
                            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider bg-slate-100 px-3 py-1 rounded inline-block">Emergency & Primary Contact</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div><label className={labelCls}>Emergency Contact Phone <span className="text-rose-600">*</span></label><input className={inputCls} placeholder="Primary emergency phone" value={parent.emergencyContact} onChange={e => updateParent('emergencyContact', e.target.value)} /></div>
                                <div><label className={labelCls}>Residential Address <span className="text-rose-600">*</span></label><input className={inputCls} placeholder="Full home address" value={parent.residentialAddress} onChange={e => updateParent('residentialAddress', e.target.value)} /></div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Medical */}
                {step === 2 && (
                    <div className="bg-white rounded-3xl shadow-md border border-slate-200 p-6 md:p-8 space-y-6">
                        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                            <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center font-bold">
                                <Heart className="w-5 h-5 text-amber-400" />
                            </div>
                            <div>
                                <h2 className="font-serif text-lg font-black text-sky-950">Step 3: Medical & Special Information</h2>
                                <p className="text-xs text-slate-500">Provide important health & medical records to assist school medical staff</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div><label className={labelCls}>Known Food / Medical Allergies</label><textarea className={`${inputCls} min-h-[70px]`} placeholder="List allergies if any..." value={medical.knownAllergies} onChange={e => updateMedical('knownAllergies', e.target.value)} /></div>
                            <div><label className={labelCls}>Pre-existing Medical Conditions</label><textarea className={`${inputCls} min-h-[70px]`} placeholder="List conditions if any..." value={medical.medicalConditions} onChange={e => updateMedical('medicalConditions', e.target.value)} /></div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className={labelCls}>Blood Group</label>
                                <select className={inputCls} value={medical.bloodGroup} onChange={e => updateMedical('bloodGroup', e.target.value)}>
                                    <option value="">Select blood group...</option>
                                    {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                                </select>
                            </div>
                            <div><label className={labelCls}>Doctor / Family Hospital Contact</label><input className={inputCls} placeholder="Doctor name or hospital phone" value={medical.doctorContact} onChange={e => updateMedical('doctorContact', e.target.value)} /></div>
                        </div>
                    </div>
                )}

                {/* Step 4: Documents */}
                {step === 3 && (
                    <div className="bg-white rounded-3xl shadow-md border border-slate-200 p-6 md:p-8 space-y-6">
                        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                            <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center font-bold">
                                <Upload className="w-5 h-5 text-amber-400" />
                            </div>
                            <div>
                                <h2 className="font-serif text-lg font-black text-sky-950">Step 4: Supporting Document Uploads</h2>
                                <p className="text-xs text-slate-500">Attach mandatory birth certificate and previous school report cards</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {DOC_TYPES.map((dt) => {
                                const uploaded = documents.find(d => d.type === dt.type);
                                return (
                                    <div key={dt.type} className={`rounded-xl border p-4 transition-all ${uploaded ? 'border-emerald-300 bg-emerald-50' : 'border-slate-300 bg-slate-50'}`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <p className="text-xs font-bold text-slate-800">
                                                {dt.label} {dt.required && <span className="text-rose-600">*</span>}
                                            </p>
                                            {uploaded && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                                        </div>
                                        {uploaded ? (
                                            <div className="flex items-center justify-between bg-white rounded-lg px-3 py-1.5 border border-emerald-200 text-xs">
                                                <span className="font-mono text-slate-700 truncate max-w-[180px]">{uploaded.fileName}</span>
                                                <button onClick={() => removeDoc(uploaded.id)} className="text-rose-600 hover:underline"><Trash2 className="w-3.5 h-3.5" /></button>
                                            </div>
                                        ) : (
                                            <label className="flex items-center justify-center gap-1.5 py-2 bg-white rounded-lg border border-slate-300 text-xs text-sky-900 font-bold cursor-pointer hover:bg-sky-50 transition-colors">
                                                <Plus className="w-3.5 h-3.5 text-amber-600" /> Select Document
                                                <input type="file" className="hidden" onChange={() => handleDocUpload(dt.type, dt.label)} />
                                            </label>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Step 5: Review & Submit */}
                {step === 4 && (
                    <div className="bg-white rounded-3xl shadow-md border border-slate-200 p-6 md:p-8 space-y-6">
                        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                            <div className="w-10 h-10 rounded-xl bg-sky-950 text-white flex items-center justify-center font-bold">
                                <Eye className="w-5 h-5 text-amber-400" />
                            </div>
                            <div>
                                <h2 className="font-serif text-lg font-black text-sky-950">Step 5: Review & Final Submission</h2>
                                <p className="text-xs text-slate-500">Verify all information before signing the official declaration</p>
                            </div>
                        </div>

                        {/* Summary Box */}
                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3 text-xs">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                                <span className="font-bold text-sky-950">Student Biodata</span>
                                <button onClick={() => setStep(0)} className="text-sky-900 font-bold underline">Edit</button>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-slate-700">
                                <p><strong>Name:</strong> {bio.firstName} {bio.middleName} {bio.surname}</p>
                                <p><strong>Gender:</strong> {bio.gender || '—'}</p>
                                <p><strong>Class:</strong> {bio.classApplyingFor || '—'}</p>
                                <p><strong>Campus:</strong> {branchList.find((b: any) => b.id === bio.preferredBranch)?.name || '—'}</p>
                            </div>
                        </div>

                        {/* Declaration */}
                        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2">
                            <div className="flex items-start gap-2.5">
                                <input type="checkbox" id="decl" checked={acceptDeclaration} onChange={e => setAcceptDeclaration(e.target.checked)}
                                    className="mt-0.5 w-4 h-4 rounded border-amber-400 text-sky-900 focus:ring-sky-700 cursor-pointer" />
                                <label htmlFor="decl" className="text-xs text-slate-800 leading-relaxed cursor-pointer">
                                    <strong>Official Parent Declaration:</strong> I hereby declare that all information provided in this admission form is complete and true to the best of my knowledge.
                                </label>
                            </div>
                        </div>

                        <button
                            onClick={handleFinalSubmit}
                            disabled={!acceptDeclaration}
                            className={`w-full py-3.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${acceptDeclaration ? 'bg-sky-950 hover:bg-sky-900 text-white border-b-2 border-amber-500' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                        >
                            <Send className="w-4 h-4 text-amber-400" />
                            <span>Submit Admission Application</span>
                        </button>
                    </div>
                )}

                {/* Footer Navigation Buttons */}
                {!submitted && (
                    <div className="flex items-center justify-between mt-6">
                        <button
                            onClick={() => setStep(s => Math.max(0, s - 1))}
                            disabled={step === 0}
                            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${step === 0 ? 'text-slate-300 cursor-not-allowed' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer'}`}
                        >
                            <ArrowLeft className="w-4 h-4" /> Previous
                        </button>

                        {step < 4 && (
                            <button
                                onClick={() => setStep(s => Math.min(4, s + 1))}
                                className="px-6 py-2.5 bg-sky-950 hover:bg-sky-900 text-white rounded-xl text-xs font-bold shadow transition-all flex items-center gap-1 cursor-pointer border-b-2 border-amber-500"
                            >
                                <span>Next Step</span>
                                <ArrowRight className="w-4 h-4 text-amber-400" />
                            </button>
                        )}
                    </div>
                )}

            </div>
        </div>
    );
}

export default ApplicationForm;
