// Admission Portal Types — Extracted from SMS
// Only includes types relevant to the admission portal

export type EducationLevel =
    | 'Creche' | 'Nursery 1' | 'Nursery 2'
    | 'Kindergarten 1' | 'Kindergarten 2'
    | 'Primary 1' | 'Primary 2' | 'Primary 3'
    | 'Primary 4' | 'Primary 5' | 'Primary 6'
    | 'JHS 1' | 'JHS 2' | 'JHS 3';

export interface Branch {
    id: string;
    code: string;
    name: string;
    region: string;
    district: string;
    city: string;
    address: string;
    digitalAddress: string;
    phone: string;
    email: string;
    principalName: string;
    studentCapacity: number;
    activeStudents: number;
    activeStaff: number;
    status: 'ACTIVE' | 'INACTIVE';
    latitude?: number;
    longitude?: number;
}

export interface AdmissionApplication {
    id: string;
    applicationNo: string;
    applicantName: string;
    dateOfBirth: string;
    gender: 'Male' | 'Female';
    intendedLevel: EducationLevel;
    branchId: string;
    branchName: string;
    parentName: string;
    parentPhone: string;
    parentEmail: string;
    photoUrl?: string;
    dateSubmitted: string;
    status: 'SUBMITTED' | 'UNDER_REVIEW' | 'INTERVIEW_SCHEDULED' | 'APPROVED' | 'REJECTED';
    documents: { title: string; url: string; verified: boolean }[];
    interviewDate?: string;
    notes?: string;
}

export type AdmissionPortalStatus =
    | 'DRAFT' | 'SUBMITTED' | 'PAYMENT_PENDING' | 'PAYMENT_CONFIRMED'
    | 'UNDER_REVIEW' | 'INTERVIEW_SCHEDULED' | 'APPROVED' | 'REJECTED'
    | 'WAITING_LIST' | 'ADMISSION_ACCEPTED' | 'ENROLLED';

export interface ParentAccount {
    id: string;
    fullName: string;
    phone: string;
    email: string;
    relationship: 'Father' | 'Mother' | 'Guardian' | 'Other';
    preferredBranch: string;
    createdAt: string;
    applications: string[];
}

export interface PortalApplication {
    id: string;
    applicationRef: string;
    parentId: string;
    status: AdmissionPortalStatus;
    createdAt: string;
    updatedAt: string;
    passportUrl: string;
    firstName: string;
    middleName: string;
    surname: string;
    gender: 'Male' | 'Female';
    dateOfBirth: string;
    placeOfBirth: string;
    nationality: string;
    religion: string;
    homeAddress: string;
    digitalAddress: string;
    previousSchool: string;
    classApplyingFor: EducationLevel;
    preferredBranch: string;
    preferredBranchName: string;
    academicYear: string;
    termOfAdmission: string;
    fatherName: string;
    fatherPhone: string;
    fatherOccupation: string;
    motherName: string;
    motherPhone: string;
    motherOccupation: string;
    guardianName: string;
    guardianPhone: string;
    emergencyContact: string;
    residentialAddress: string;
    knownAllergies: string;
    medicalConditions: string;
    disability: string;
    bloodGroup: string;
    doctorContact: string;
    additionalNotes: string;
    documents: PortalDocument[];
    paymentStatus: 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED';
    paymentMethod?: string;
    paymentRef?: string;
    paymentAmount?: number;
    paymentDate?: string;
    interviewDate?: string;
    interviewTime?: string;
    interviewVenue?: string;
    interviewMode?: 'Physical' | 'Online';
    interviewOfficer?: string;
    interviewNotes?: string;
    admissionNumber?: string;
    adminComments?: string;
    approvalDate?: string;
    reportingDate?: string;
    acceptanceDate?: string;
    acceptanceSignature?: string;
    enrollmentDate?: string;
    assignedClass?: string;
    assignedHouse?: string;
}

export interface PortalDocument {
    id: string;
    title: string;
    type: 'passport' | 'birth_certificate' | 'school_report' | 'transfer_letter' | 'baptismal' | 'other';
    fileName: string;
    fileSize: string;
    url: string;
    uploadedAt: string;
}

export interface ParentUser {
    id?: string;
    name: string;
    email: string;
    phone: string;
    relationship?: string;
}


export interface PortalPayment {
    id: string;
    applicationRef: string;
    applicantName: string;
    amount: number;
    method: 'Mobile Money' | 'Card' | 'Bank Transfer';
    reference: string;
    status: 'SUCCESS' | 'PENDING' | 'FAILED';
    date: string;
}

export interface InterviewSchedule {
    id: string;
    applicationRef: string;
    applicantName: string;
    branch: string;
    classApplied: string;
    date: string;
    time: string;
    venue: string;
    mode: 'Physical' | 'Online';
    officer: string;
    notes: string;
    notificationSent: boolean;
}

export interface ClassCapacity {
    id: string;
    level: EducationLevel;
    branchId: string;
    branchName: string;
    academicYear: string;
    capacity: number;
    applications: number;
    approved: number;
    enrolled: number;
    availableSlots: number;
    waitingList: number;
}

export interface AdmissionNotification {
    id: string;
    type: 'application_submitted' | 'payment_received' | 'interview_scheduled' | 'approved' | 'rejected' | 'letter_ready' | 'accepted' | 'enrolled';
    channel: 'SMS' | 'EMAIL' | 'BOTH';
    recipientName: string;
    recipientPhone: string;
    recipientEmail: string;
    message: string;
    status: 'SENT' | 'PENDING' | 'FAILED';
    sentAt: string;
}
