import React, { useState } from 'react';
import { UserPlus, Search, CheckCircle, XCircle, Clock, Calendar, FileText, Check, ArrowRight } from 'lucide-react';
import { AdmissionApplication, EducationLevel, Branch } from '../../types';
import { useModal } from '../../context/ModalContext';
import { ImageUploader } from '../common/ImageUploader';

interface AdmissionsProps {
    admissions: AdmissionApplication[];
    branches: Branch[];
    onApproveApplication: (appId: string) => void;
    onRejectApplication: (appId: string) => void;
    onScheduleInterview: (appId: string, dateStr: string) => void;
    onSubmitNewApplication: (app: AdmissionApplication) => void;
}

export const AdmissionsModule: React.FC<AdmissionsProps> = ({
    admissions,
    branches,
    onApproveApplication,
    onRejectApplication,
    onScheduleInterview,
    onSubmitNewApplication,
}) => {
    const { showAlert, showConfirm } = useModal();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [showApplyModal, setShowApplyModal] = useState(false);

    // Application form state
    const [applicantName, setApplicantName] = useState('');
    const [dob, setDob] = useState('');
    const [gender, setGender] = useState<'Male' | 'Female'>('Male');
    const [intendedLevel, setIntendedLevel] = useState<EducationLevel>('Primary 1');
    const [branchId, setBranchId] = useState(branches[0]?.id || 'br-accra');
    const [parentName, setParentName] = useState('');
    const [parentPhone, setParentPhone] = useState('');
    const [parentEmail, setParentEmail] = useState('');
    const [photoUrl, setPhotoUrl] = useState<string>('');

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    setPhotoUrl(reader.result);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const filtered = admissions.filter((a) => {
        const matchesSearch =
            a.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.applicationNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.parentName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleCreateApp = (e: React.FormEvent) => {
        e.preventDefault();
        if (!applicantName || !parentPhone || !photoUrl || photoUrl.trim() === '') {
            showAlert({
                title: 'Validation Error',
                message: 'Applicant Full Name, Parent Phone Number, and Student Passport Photo are required fields. Please upload a passport photo before submitting.',
                variant: 'warning'
            });
            return;
        }
        const branchObj = branches.find((b) => b.id === branchId) || branches[0];
        const newApp: AdmissionApplication = {
            id: `adm-${Date.now()}`,
            applicationNo: `DLS-ADM-2026-${Math.floor(100 + Math.random() * 900)}`,
            applicantName,
            dateOfBirth: dob || '2018-05-10',
            gender,
            intendedLevel,
            branchId: branchObj?.id || 'br-accra',
            branchName: branchObj?.name || 'Accra Central Campus',
            parentName,
            parentPhone,
            parentEmail,
            photoUrl,
            dateSubmitted: new Date().toISOString().split('T')[0],
            status: 'SUBMITTED',
            documents: [{ title: 'Birth Certificate', url: '#', verified: true }],
        };
        onSubmitNewApplication(newApp);
        setShowApplyModal(false);
        setApplicantName('');
        setParentName('');
        setParentPhone('');
        setPhotoUrl('');
        showAlert({
            title: 'Application Submitted!',
            message: `Application ${newApp.applicationNo} for ${applicantName} has been created and saved to database.`,
            variant: 'success'
        });
    };

    // Print Admission Form for Parent
    const handlePrintAdmissionForm = (app: AdmissionApplication) => {
        const branchObj = branches.find((b) => b.id === app.branchId) || branches[0];
        const branchName = app.branchName || branchObj?.name || 'DL Schools Ghana';
        const branchAddress = branchObj?.address ? `${branchObj.address}, ${branchObj.city}` : 'Dansoman, Accra';
        const branchPhone = branchObj?.phone || '+233 30 000 0000';
        const branchEmail = branchObj?.email || 'admissions@dlschools.edu.gh';
        const photoSrc = app.photoUrl || '';
        const statusLabel = app.status === 'APPROVED' ? 'APPROVED & ENROLLED' : app.status === 'REJECTED' ? 'REJECTED' : 'PENDING REVIEW';
        const statusColor = app.status === 'APPROVED' ? '#0369a1' : app.status === 'REJECTED' ? '#be123c' : '#b45309';

        const logoSrc = window.location.origin + '/logo.png';

        const printWindow = window.open('', '_blank', 'width=900,height=1100');
        if (!printWindow) return;

        printWindow.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Admission Form — ${app.applicantName} (${app.applicationNo})</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Inter', sans-serif; color: #1e293b; background: #fff; padding: 0; }
  .page { width: 210mm; min-height: 297mm; margin: 0 auto; padding: 18mm 16mm; position: relative; }
  .watermark { position: fixed; top: 40%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-family: 'Playfair Display', serif; font-size: 72px; font-weight: 900; color: rgba(14,116,144,0.04); pointer-events: none; white-space: nowrap; z-index: 0; }

  /* Header */
  .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #0e7490; padding-bottom: 14px; margin-bottom: 18px; }
  .header-left { display: flex; align-items: center; gap: 14px; }
  .school-crest { width: 62px; height: 62px; border-radius: 12px; border: 2px solid #0e7490; object-fit: contain; padding: 3px; background: #fff; }
  .school-name { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 900; color: #0c4a6e; line-height: 1.15; }
  .school-sub { font-size: 10.5px; color: #64748b; font-weight: 600; margin-top: 2px; }
  .header-right { text-align: right; font-size: 10px; color: #64748b; line-height: 1.7; }

  /* Section titles */
  .section-title { font-family: 'Playfair Display', serif; font-size: 13px; font-weight: 700; color: #0e7490; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 12px; margin-top: 22px; }

  /* Photo + Ref block */
  .top-block { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
  .passport-box { width: 110px; height: 130px; border: 2px solid #0e7490; border-radius: 10px; overflow: hidden; background: #f1f5f9; flex-shrink: 0; }
  .passport-box img { width: 100%; height: 100%; object-fit: cover; }
  .ref-box { text-align: right; }
  .ref-label { font-size: 10px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
  .ref-value { font-size: 16px; font-weight: 900; color: #0c4a6e; font-family: 'Inter', monospace; margin-top: 2px; }
  .status-badge { display: inline-block; margin-top: 6px; padding: 3px 12px; border-radius: 20px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; }
  .date-label { font-size: 10px; color: #94a3b8; margin-top: 8px; }

  /* Data rows */
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; }
  .info-row { display: flex; flex-direction: column; gap: 1px; padding: 6px 0; border-bottom: 1px dotted #e2e8f0; }
  .info-label { font-size: 9.5px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
  .info-value { font-size: 13px; font-weight: 700; color: #1e293b; }
  .info-row.full { grid-column: 1 / -1; }

  /* Declaration */
  .declaration { margin-top: 24px; padding: 14px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 11px; color: #475569; line-height: 1.65; }
  .declaration strong { color: #0e7490; }

  /* Signatures */
  .sig-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 36px; }
  .sig-block { text-align: center; }
  .sig-line { border-bottom: 1.5px solid #334155; width: 100%; margin-bottom: 4px; height: 32px; }
  .sig-name { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }

  /* Footer */
  .footer { margin-top: 30px; text-align: center; font-size: 9px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
  .footer strong { color: #0e7490; }

  /* Official stamp area */
  .stamp-area { margin-top: 20px; display: flex; justify-content: flex-end; }
  .stamp-box { width: 120px; height: 120px; border: 2px dashed #cbd5e1; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 9px; color: #94a3b8; font-weight: 700; text-transform: uppercase; text-align: center; line-height: 1.3; }

  @media print {
    body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .page { padding: 14mm 12mm; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
<div class="watermark">DL SCHOOLS GHANA</div>
<div class="page">
  <!-- Header -->
  <div class="header">
    <div class="header-left">
      <img src="${logoSrc}" class="school-crest" alt="DL Schools Crest" onerror="this.style.display='none'" />
      <div>
        <div class="school-name">DL Schools Ghana</div>
        <div class="school-sub">Student Admission Application Form — ${branchName}</div>
      </div>
    </div>
    <div class="header-right">
      <div>${branchAddress}</div>
      <div>Tel: ${branchPhone}</div>
      <div>${branchEmail}</div>
    </div>
  </div>

  <!-- Top Block: Photo + Ref -->
  <div class="top-block">
    <div class="passport-box">
      <img src="${photoSrc}" alt="Passport Photo" onerror="this.parentElement.innerHTML='<div style=\\'display:flex;align-items:center;justify-content:center;height:100%;font-size:10px;color:#94a3b8;font-weight:700\\'>NO PHOTO</div>'" />
    </div>
    <div class="ref-box">
      <div class="ref-label">Application Reference</div>
      <div class="ref-value">${app.applicationNo}</div>
      <div class="status-badge" style="background: ${statusColor}15; color: ${statusColor}; border: 1.5px solid ${statusColor}">${statusLabel}</div>
      <div class="date-label">Submitted: ${app.dateSubmitted}</div>
    </div>
  </div>

  <!-- Student Information -->
  <div class="section-title">Student / Applicant Information</div>
  <div class="info-grid">
    <div class="info-row full">
      <span class="info-label">Full Name of Student</span>
      <span class="info-value">${app.applicantName}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Date of Birth</span>
      <span class="info-value">${app.dateOfBirth ? String(app.dateOfBirth).split('T')[0].split(' ')[0] : 'N/A'}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Gender</span>
      <span class="info-value">${app.gender}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Intended Grade / Level</span>
      <span class="info-value">${app.intendedLevel}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Target Campus Branch</span>
      <span class="info-value">${branchName}</span>
    </div>
  </div>

  <!-- Guardian Information -->
  <div class="section-title">Parent / Guardian Information</div>
  <div class="info-grid">
    <div class="info-row full">
      <span class="info-label">Parent / Guardian Full Name</span>
      <span class="info-value">${app.parentName}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Phone Number</span>
      <span class="info-value">${app.parentPhone}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Email Address</span>
      <span class="info-value">${app.parentEmail || 'Not provided'}</span>
    </div>
  </div>

  <!-- Interview / Status -->
  ${app.interviewDate ? `
  <div class="section-title">Entrance Interview / Test</div>
  <div class="info-grid">
    <div class="info-row">
      <span class="info-label">Scheduled Date</span>
      <span class="info-value">${app.interviewDate}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Status</span>
      <span class="info-value">${statusLabel}</span>
    </div>
  </div>
  ` : ''}

  <!-- Declaration -->
  <div class="declaration">
    <strong>Declaration:</strong> I, the undersigned parent/guardian, hereby confirm that all information provided in this admission application is true, accurate, and complete to the best of my knowledge. I understand that any false or misleading information may result in the rejection or revocation of admission. I agree to abide by the rules, regulations, and policies of <strong>DL Schools Ghana</strong>.
  </div>

  <!-- Signatures -->
  <div class="sig-grid">
    <div class="sig-block">
      <div class="sig-line"></div>
      <div class="sig-name">Parent / Guardian Signature</div>
    </div>
    <div class="sig-block">
      <div class="sig-line"></div>
      <div class="sig-name">Admissions Officer Signature</div>
    </div>
  </div>

  <!-- Official Stamp -->
  <div class="stamp-area">
    <div class="stamp-box">Official<br/>School<br/>Stamp</div>
  </div>

  <!-- Footer -->
  <div class="footer">
    <strong>DL Schools Ghana</strong> • Multi-Campus School Management System • This document is system-generated and valid without signature when bearing an official stamp.<br/>
    Printed on: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} at ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
  </div>
</div>

<!-- Auto-print button -->
<div class="no-print" style="text-align:center; margin: 20px 0;">
  <button onclick="window.print()" style="padding: 10px 32px; background: #0e7490; color:#fff; border:none; border-radius: 10px; font-weight:800; font-size:13px; cursor:pointer; font-family: Inter, sans-serif;">🖨️ Print Admission Form</button>
  <button onclick="window.close()" style="padding: 10px 24px; background: #e2e8f0; color:#475569; border:none; border-radius: 10px; font-weight:700; font-size:13px; cursor:pointer; margin-left:8px; font-family: Inter, sans-serif;">Close</button>
</div>
</body>
</html>`);
        printWindow.document.close();
        printWindow.focus();
    };

    return (
        <div className="space-y-4 animate-in fade-in duration-300 font-sans text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="font-serif text-lg md:text-xl font-black text-slate-900 flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                        Online Admissions Desk & Portal Applications
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        Review parent applications, verify documents, schedule entrance tests, and auto-enroll students
                    </p>
                </div>

                <a
                    href="https://admissiondeeperlifeschools.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-extrabold shadow transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto border-b-2 border-pink-700"
                >
                    + Submit New Parent Application
                </a>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search by Applicant Name, App No, or Parent Phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                </div>

                <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-500">Filter Status:</span>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
                    >
                        <option value="ALL">All Applications</option>
                        <option value="SUBMITTED">Submitted</option>
                        <option value="UNDER_REVIEW">Under Review</option>
                        <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
                        <option value="APPROVED">Approved & Enrolled</option>
                        <option value="REJECTED">Rejected</option>
                    </select>
                </div>
            </div>

            {/* Applications Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-sans">
                        <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="p-4">App Ref No</th>
                                <th className="p-4">Applicant Name</th>
                                <th className="p-4">Level Applied</th>
                                <th className="p-4">Branch Campus</th>
                                <th className="p-4">Parent Details</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((app, idx) => (
                                <tr key={app.id || (app as any)._id || `adm-app-${idx}`} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="p-4 font-mono font-bold text-sky-900">
                                        {app.applicationNo}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            {app.photoUrl ? (
                                                <img
                                                    src={app.photoUrl}
                                                    alt={app.applicantName}
                                                    className="w-9 h-9 rounded-full object-cover border border-sky-200 shadow-sm shrink-0"
                                                />
                                            ) : (
                                                <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 font-bold shrink-0 text-xs">
                                                    {app.applicantName?.charAt(0)?.toUpperCase() || 'A'}
                                                </div>
                                            )}
                                            <div>
                                                <strong className="block text-slate-900 font-bold">{app.applicantName}</strong>
                                                <span className="text-[10px] text-slate-400">DOB: {app.dateOfBirth ? String(app.dateOfBirth).split('T')[0].split(' ')[0] : 'N/A'} • {app.gender}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 font-semibold text-slate-700">
                                        {app.intendedLevel}
                                    </td>
                                    <td className="p-4 text-slate-600">
                                        {app.branchName}
                                    </td>
                                    <td className="p-4">
                                        <span className="block font-bold text-slate-800">{app.parentName}</span>
                                        <span className="text-[10px] text-slate-500">{app.parentPhone}</span>
                                    </td>
                                    <td className="p-4">
                                        {app.status === 'APPROVED' && (
                                            <span className="bg-sky-100 text-sky-900 text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 w-fit">
                                                <CheckCircle className="w-3 h-3 text-sky-600" /> Enrolled
                                            </span>
                                        )}
                                        {app.status === 'INTERVIEW_SCHEDULED' && (
                                            <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 w-fit">
                                                <Calendar className="w-3 h-3" /> Interview Test
                                            </span>
                                        )}
                                        {app.status === 'SUBMITTED' && (
                                            <span className="bg-blue-100 text-blue-900 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 w-fit">
                                                <Clock className="w-3 h-3" /> New Submission
                                            </span>
                                        )}
                                        {app.status === 'REJECTED' && (
                                            <span className="bg-rose-100 text-rose-900 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 w-fit">
                                                <XCircle className="w-3 h-3" /> Rejected
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        {/* Print Admission Form */}
                                        <button
                                            onClick={() => handlePrintAdmissionForm(app)}
                                            className="px-3 py-1 bg-slate-700 hover:bg-slate-900 text-white rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                                            title="Print Admission Form"
                                        >
                                            <FileText className="w-3.5 h-3.5 inline-block mr-1 -mt-0.5" />
                                            Print Form
                                        </button>
                                        {app.status !== 'APPROVED' && (
                                            <button
                                                onClick={() => {
                                                    showConfirm({
                                                        title: 'Approve Admission Application',
                                                        message: `Are you sure you want to approve application ${app.applicationNo}? ${app.applicantName} will be automatically enrolled into ${app.intendedLevel}.`,
                                                        confirmText: 'Approve & Enroll Student',
                                                        variant: 'success',
                                                        onConfirm: async () => {
                                                            await onApproveApplication(app.id);
                                                            showAlert({
                                                                title: 'Student Enrolled Successfully',
                                                                message: `Application ${app.applicationNo} approved and ${app.applicantName} enrolled into ${app.intendedLevel}.`,
                                                                variant: 'success'
                                                            });
                                                        }
                                                    });
                                                }}
                                                className="px-3 py-1 bg-sky-800 hover:bg-sky-900 text-white rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                                            >
                                                Approve & Enroll
                                            </button>
                                        )}
                                        {app.status === 'SUBMITTED' && (
                                            <button
                                                onClick={() => {
                                                    showConfirm({
                                                        title: 'Schedule Entrance Test',
                                                        message: `Confirm scheduling entrance interview/test for applicant ${app.applicantName} (${app.applicationNo})?`,
                                                        confirmText: 'Schedule Test',
                                                        variant: 'info',
                                                        onConfirm: () => {
                                                            onScheduleInterview(app.id, new Date().toISOString().split('T')[0]);
                                                            showAlert({
                                                                title: 'Interview Test Scheduled',
                                                                message: `Entrance test scheduled for ${app.applicantName}. Guardian notification sent.`,
                                                                variant: 'info'
                                                            });
                                                        }
                                                    });
                                                }}
                                                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                                            >
                                                Schedule Test
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Application Form Modal */}
            {showApplyModal && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
                    <form
                        onSubmit={handleCreateApp}
                        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden font-sans border border-slate-100"
                    >
                        <div className="bg-sky-950 text-white p-6">
                            <h3 className="font-serif text-lg font-bold">New Student Admission Application</h3>
                            <p className="text-xs text-sky-300 mt-0.5">
                                Register application details for DL Schools Ghana
                            </p>
                        </div>

                        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
                            {/* Passport Photo Upload Box */}
                            <ImageUploader
                                value={photoUrl}
                                onChange={(url) => setPhotoUrl(url)}
                                type="passport"
                                label="Student Passport Photo *"
                                description="Upload clear front-facing passport headshot (automatically saved to Cloudinary)"
                            />

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Child / Student Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Hannah Efua Gyasi"
                                    value={applicantName}
                                    onChange={(e) => setApplicantName(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Date of Birth *</label>
                                    <input
                                        type="date"
                                        required
                                        value={dob}
                                        onChange={(e) => setDob(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Gender</label>
                                    <select
                                        value={gender}
                                        onChange={(e) => setGender(e.target.value as any)}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Intended Grade Level</label>
                                    <select
                                        value={intendedLevel}
                                        onChange={(e) => setIntendedLevel(e.target.value as any)}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    >
                                        <option value="Creche">Creche</option>
                                        <option value="Nursery 1">Nursery 1</option>
                                        <option value="Nursery 2">Nursery 2</option>
                                        <option value="Kindergarten 1">Kindergarten 1</option>
                                        <option value="Kindergarten 2">Kindergarten 2</option>
                                        <option value="Primary 1">Primary 1</option>
                                        <option value="Primary 3">Primary 3</option>
                                        <option value="Primary 5">Primary 5</option>
                                        <option value="JHS 1">JHS 1</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Target Campus Branch</label>
                                    <select
                                        value={branchId}
                                        onChange={(e) => setBranchId(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    >
                                        {branches.map((b, idx) => (
                                            <option key={b.id || (b as any)._id || `adm-br-opt-${idx}`} value={b.id || (b as any)._id}>
                                                {b.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <hr className="border-slate-100 my-2" />

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Parent / Guardian Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Mr. Clement Gyasi"
                                    value={parentName}
                                    onChange={(e) => setParentName(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Parent Phone Number *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="+233 24 999 1100"
                                        value={parentPhone}
                                        onChange={(e) => setParentPhone(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Parent Email</label>
                                    <input
                                        type="email"
                                        placeholder="parent@gmail.com"
                                        value={parentEmail}
                                        onChange={(e) => setParentEmail(e.target.value)}
                                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowApplyModal(false)}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-xl font-bold transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold transition-colors shadow cursor-pointer border-b-2 border-pink-700"
                            >
                                Submit Application
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
