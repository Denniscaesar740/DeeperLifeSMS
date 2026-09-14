export type RoleType =
    | 'SUPER_ADMIN'
    | 'HEAD_OFFICE_ADMIN'
    | 'BRANCH_ADMIN'
    | 'HEADTEACHER'
    | 'TEACHER'
    | 'CLASS_TEACHER'
    | 'SUBJECT_TEACHER'
    | 'ACCOUNTANT'
    | 'CASHIER'
    | 'ADMISSIONS_OFFICER'
    | 'HR_MANAGER'
    | 'LIBRARIAN'
    | 'STOREKEEPER'
    | 'TRANSPORT_MANAGER'
    | 'HOSTEL_ADMIN'
    | 'SCHOOL_NURSE'
    | 'PARENT'
    | 'STUDENT'
    | 'AUDITOR';

export type StudentStatus =
    | 'APPLICANT'
    | 'ADMITTED'
    | 'ACTIVE'
    | 'SUSPENDED'
    | 'WITHDRAWN'
    | 'TRANSFERRED'
    | 'GRADUATED'
    | 'ARCHIVED';

export type EducationLevel =
    | 'Creche'
    | 'Nursery 1'
    | 'Nursery 2'
    | 'Kindergarten 1'
    | 'Kindergarten 2'
    | 'Primary 1'
    | 'Primary 2'
    | 'Primary 3'
    | 'Primary 4'
    | 'Primary 5'
    | 'Primary 6'
    | 'JHS 1'
    | 'JHS 2'
    | 'JHS 3';

export interface User {
    id: string;
    username: string;
    email: string;
    fullName: string;
    role: RoleType;
    branchId: string;
    branchName: string;
    phone?: string;
    avatarUrl?: string;
    permissions: string[];
    classesAssigned?: string[];
    subjectsAssigned?: string[];
}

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

export interface Student {
    id: string;
    admissionNo: string;
    fullName: string;
    gender: 'Male' | 'Female';
    dateOfBirth: string;
    age: number;
    level: EducationLevel;
    classStream: string;
    branchId: string;
    branchName: string;
    photoUrl: string;
    status: StudentStatus;
    admissionDate: string;
    parentName: string;
    parentPhone: string;
    parentEmail: string;
    medicalNotes?: string;
    allergies?: string;
    emergencyPhone: string;
    transportAssigned?: string;
    hostelRoom?: string;
    feesBilled: number;
    feesPaid: number;
    feesBalance: number;
    attendancePercent: number;
}

export interface Staff {
    id: string;
    staffNo: string;
    fullName: string;
    gender: 'Male' | 'Female';
    phone: string;
    email: string;
    jobTitle: string;
    department: string;
    branchId: string;
    branchName: string;
    employmentType: 'Full-Time' | 'Part-Time' | 'Contract';
    salaryGHS: number;
    classesAssigned: string[];
    subjectsAssigned: string[];
    status: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED';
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

export interface AssessmentRecord {
    id: string;
    studentId: string;
    studentName: string;
    classStream?: string;
    subject: string;
    term: string;
    academicYear: string;
    classWorkScore: number; // Max 10
    homeworkScore: number;  // Max 10
    projectScore: number;   // Max 10
    midTermScore: number;   // Max 10
    examScore: number;      // Max 60
    totalScore: number;     // 100
    grade: string;
    remarks: string;
    positionInClass?: number;
    teacherId?: string;
    dateEntered?: string;
}

export interface TerminalReportCard {
    id: string;
    studentId: string;
    studentName: string;
    admissionNo: string;
    level: EducationLevel;
    branchName: string;
    term: string;
    academicYear: string;
    attendancePresent: number;
    attendanceTotal: number;
    subjects: AssessmentRecord[];
    totalMarks: number;
    averageMark: number;
    position: number;
    outOf: number;
    classTeacherRemark: string;
    headteacherRemark: string;
    reopeningDate: string;
    isPublished: boolean;
    qrVerificationCode: string;
}

export interface InvoiceItem {
    id: string;
    description: string;
    amountGHS: number;
}

export interface FeeInvoice {
    id: string;
    invoiceNo: string;
    studentId: string;
    studentName: string;
    level: EducationLevel;
    branchId: string;
    term: string;
    academicYear: string;
    items: InvoiceItem[];
    billedAmountGHS: number;
    paidAmountGHS: number;
    balanceGHS: number;
    dueDate: string;
    status: 'PAID' | 'PARTIAL' | 'OVERDUE';
}

export interface PaymentReceipt {
    id: string;
    receiptNo: string;
    invoiceNo: string;
    studentId: string;
    studentName: string;
    amountPaidGHS: number;
    paymentMethod: 'MTN MoMo' | 'Telecel Cash' | 'AT Money' | 'VISA / Card' | 'Cash' | 'Bank Transfer';
    transactionRef: string;
    receivedBy: string;
    timestamp: string;
    payerPhone?: string;
    smsSent?: boolean;
}

export interface FeeStructureItem {
    id: string;
    name: string;
    category: 'Tuition' | 'Facility' | 'Exam' | 'Transport' | 'Levy' | 'Other';
    amountGHS: number;
    isRequired: boolean;
}

export interface FeeStructure {
    id: string;
    code: string;
    title: string;
    level: EducationLevel;
    branchId: string;
    academicYear: string;
    term: string;
    items: FeeStructureItem[];
    totalAmountGHS: number;
    status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
}

export interface FeeDiscountRule {
    id: string;
    code: string;
    title: string;
    type: 'PERCENTAGE' | 'FIXED';
    value: number; // e.g. 15 for 15% or 200 for GHS 200
    category: 'SIBLING' | 'STAFF_CHILD' | 'EARLY_BIRD' | 'NEED_BASED' | 'SPECIAL';
    applicableLevel?: string;
    description: string;
    status: 'ACTIVE' | 'INACTIVE';
}

export interface ScholarshipAward {
    id: string;
    studentId: string;
    studentName: string;
    level: string;
    title: string;
    sponsorName: string;
    awardType: 'FULL' | 'PARTIAL_PERCENT' | 'FIXED_AMOUNT';
    percentageOrAmount: number;
    coverageDetails: string;
    academicYear: string;
    status: 'ACTIVE' | 'EXPIRED' | 'REVOKED';
}

export interface SchoolExpense {
    id: string;
    expenseNo: string;
    title: string;
    category: 'UTILITIES' | 'MAINTENANCE' | 'TEACHING_SUPPLIES' | 'FUEL_TRANSPORT' | 'REFRESHMENTS' | 'EVENT' | 'OTHER';
    amountGHS: number;
    branchId: string;
    branchName: string;
    date: string;
    paidTo: string;
    paymentMethod: 'GCB Bank' | 'MTN Merchant MoMo' | 'Cash Counter' | 'Cheque';
    referenceNo: string;
    approvedBy: string;
    receiptUrl?: string;
    status: 'PAID' | 'PENDING_APPROVAL' | 'REJECTED';
}

export interface MomoTransaction {
    id: string;
    reference: string;
    channel: 'MTN MoMo' | 'Telecel Cash' | 'AT Money' | 'Paystack Gateway';
    phone: string;
    amountGHS: number;
    invoiceNo: string;
    studentName: string;
    status: 'SUCCESS' | 'PENDING' | 'FAILED';
    timestamp: string;
    ussdCodePrompted: string;
}


export interface AuditLogItem {
    id: string;
    timestamp: string;
    userEmail: string;
    userRole: string;
    action: string;
    module: string;
    details: string;
    ipAddress: string;
    branchName: string;
}

export interface LibraryBook {
    id: string;
    isbn: string;
    title: string;
    author: string;
    category: string;
    copiesTotal: number;
    copiesAvailable: number;
    shelfLocation: string;
    branchId: string;
    status: 'AVAILABLE' | 'ALL_BORROWED';
}

export interface BookBorrowing {
    id: string;
    bookId: string;
    bookTitle: string;
    isbn: string;
    borrowerName: string;
    borrowerType: 'STUDENT' | 'STAFF';
    borrowerId: string;
    borrowerLevel?: string;
    branchId: string;
    borrowDate: string;
    dueDate: string;
    returnDate?: string;
    status: 'BORROWED' | 'RETURNED' | 'OVERDUE';
    fineGHS: number;
    finePaid: boolean;
}

export interface TransportRoute {
    id: string;
    routeName: string;
    vehicleNo: string;
    vehicleType: string;
    driverName: string;
    driverPhone: string;
    driverLicense: string;
    assistantName?: string;
    assistantPhone?: string;
    assignedStudents: number;
    maxCapacity: number;
    feePerTermGHS: number;
    branchId: string;
    stops: string[];
    departureTime: string;
    returnTime: string;
    status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
}

export interface ClinicVisit {
    id: string;
    studentId: string;
    studentName: string;
    studentLevel: string;
    branchId: string;
    visitDate: string;
    visitTime: string;
    complaint: string;
    diagnosis: string;
    treatmentGiven: string;
    prescription?: string;
    temperature?: string;
    bloodPressure?: string;
    weight?: string;
    allergiesNoted: string;
    nurseName: string;
    referredToHospital: boolean;
    hospitalName?: string;
    parentNotified: boolean;
    parentNotificationMethod?: string;
    followUpDate?: string;
    status: 'TREATED' | 'REFERRED' | 'FOLLOW_UP' | 'CLOSED';
}

export interface GatePass {
    id: string;
    badgeNo: string;
    visitorName: string;
    visitorPhone: string;
    visitorIdType: string;
    visitorIdNumber: string;
    purpose: string;
    destination: string;
    personToSee: string;
    branchId: string;
    entryTime: string;
    exitTime?: string;
    vehiclePlate?: string;
    issuedBy: string;
    approvedBy?: string;
    studentPickedUp?: string;
    status: 'CHECKED_IN' | 'CHECKED_OUT' | 'DENIED' | 'EXPIRED';
}

export interface MedicalRecord {
    id: string;
    studentId: string;
    studentName: string;
    visitDate: string;
    complaint: string;
    treatmentGiven: string;
    nurseName: string;
    parentNotified: boolean;
}

// ==========================================
// HR & GHANA PAYROLL MODULE TYPES
// ==========================================

export interface PayrollRecord {
    id: string;
    payrollNo: string;
    staffId: string;
    staffName: string;
    department: string;
    monthYear: string; // e.g. "July 2026"
    basicSalaryGHS: number;
    allowancesGHS: {
        rent: number;
        transport: number;
        responsibility: number;
    };
    grossSalaryGHS: number;
    ssnitEmployeeGHS: number; // 5.5% Tier 1 & 2
    ssnitEmployerGHS: number; // 13% Tier 1 & 2
    graTaxPayeGHS: number;    // Ghana GRA PAYE Tax
    otherDeductionsGHS: {
        loanRepayment: number;
        welfareUnion: number;
        tier3Voluntary: number;
    };
    totalDeductionsGHS: number;
    netSalaryGHS: number;
    paymentMethod: 'Bank Transfer' | 'MTN MoMo' | 'Telecel Cash' | 'Cheque';
    bankName?: string;
    accountNumber?: string;
    momoNumber?: string;
    status: 'DRAFT' | 'APPROVED' | 'PAID';
    paymentDate?: string;
}

export interface StaffAppraisal {
    id: string;
    appraisalNo?: string;
    staffId: string;
    staffName: string;
    staffNo?: string;
    jobTitle: string;
    department?: string;
    branchId?: string;
    branchName?: string;
    reviewPeriod: string;
    evaluatorName: string;
    evaluatorRole?: string;
    teachingScore: number; // 1 - 5
    punctualityScore: number; // 1 - 5
    teamworkScore: number; // 1 - 5
    professionalDevelopmentScore?: number; // 1 - 5
    studentEngagementScore?: number; // 1 - 5
    overallRating: 'EXCELLENT' | 'VERY_GOOD' | 'SATISFACTORY' | 'NEEDS_IMPROVEMENT' | 'UNSATISFACTORY';
    keyAchievements: string;
    areasForImprovement?: string;
    developmentPlan: string;
    staffComments?: string;
    status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'ACKNOWLEDGED';
    dateEvaluated: string;
}

export interface StaffLeaveRequest {
    id: string;
    _id?: string;
    leaveNo?: string;
    staffId: string;
    staffName: string;
    staffNo?: string;
    department?: string;
    branchId?: string;
    branchName?: string;
    leaveType: 'Annual' | 'Sick' | 'Maternity' | 'Paternity' | 'Study' | 'Casual' | 'Compassionate' | 'Unpaid';
    startDate: string;
    endDate: string;
    totalDays: number;
    reason: string;
    contactDuringLeave?: string;
    reliefStaffId?: string;
    reliefStaffName?: string;
    attachmentUrl?: string;
    tier?: number;
    status: 'PENDING' | 'HEADTEACHER_ENDORSED' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
    headteacherEndorsementBy?: string;
    headteacherEndorsementDate?: string;
    headteacherComment?: string;
    finalApprovalBy?: string;
    finalApprovalDate?: string;
    approvedBy?: string;
    approverComment?: string;
    approvedDate?: string;
    dateSubmitted: string;
}

export interface StaffAttendanceRecord {
    id: string;
    staffId: string;
    staffName: string;
    staffNo?: string;
    department?: string;
    branchId?: string;
    branchName?: string;
    date: string;
    clockInTime: string;
    clockOutTime: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'ON_LEAVE' | 'HALF_DAY';
    hoursWorked: number;
    markedBy: string;
    remarks?: string;
}

// ==========================================
// ACCOUNTING CONTROLS & PROCUREMENT TYPES
// ==========================================

export interface ChartOfAccount {
    id: string;
    accountCode: string;
    accountName: string;
    accountType: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
    category: string;
    balanceGHS: number;
    status: 'ACTIVE' | 'INACTIVE';
}

export interface JournalEntry {
    id: string;
    entryNo: string;
    date: string;
    description: string;
    debitAccountCode: string;
    debitAccountName: string;
    creditAccountCode: string;
    creditAccountName: string;
    amountGHS: number;
    preparedBy: string;
    status: 'POSTED' | 'DRAFT';
}

export interface BankReconciliation {
    id: string;
    reconciliationNo?: string;
    statementDate: string;
    bankName: string;
    accountNumber: string;
    systemBalanceGHS: number;
    statementBalanceGHS: number;
    unreconciledDifferenceGHS: number;
    status: 'RECONCILED' | 'DISCREPANCY' | 'PENDING';
    notes: string;
}

export interface SupplierQuote {
    id: string;
    rfqNumber?: string;
    supplierName: string;
    itemDescription: string;
    quantity: number;
    unitPriceGHS: number;
    totalPriceGHS: number;
    deliveryDays: number;
    validUntil: string;
    status: 'PENDING' | 'SELECTED' | 'REJECTED';
}

export interface PurchaseOrder {
    id: string;
    poNumber: string;
    branchName: string;
    supplierName: string;
    dateIssued: string;
    targetDeliveryDate: string;
    items: {
        description: string;
        qty: number;
        unitPriceGHS: number;
        totalGHS: number;
    }[];
    grandTotalGHS: number;
    status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'ISSUED' | 'DELIVERED' | 'CANCELLED';
    currentApprovalTier?: 'ACCOUNTANT' | 'HEADTEACHER' | 'SUPER_ADMIN' | 'COMPLETED';
    approvalChain: {
        role: string;
        approved: boolean;
        approvedBy?: string;
        date?: string;
        comment?: string;
    }[];
}

export interface GoodsReceivedNote {
    id: string;
    grnNo: string;
    poNumber: string;
    supplierName: string;
    dateReceived: string;
    receivedBy: string;
    itemsReceived: {
        description: string;
        expectedQty: number;
        receivedQty: number;
        condition: 'SATISFACTORY' | 'DAMAGED' | 'DEFECTIVE';
    }[];
    qualityStatus: 'PASSED' | 'FAILED' | 'PARTIAL_ACCEPTANCE';
    remarks: string;
}

// ==========================================
// COMMUNICATION & BROADCASTING TYPES
// ==========================================

export interface BroadcastMessage {
    id: string;
    senderName: string;
    channel: 'SMS' | 'EMAIL' | 'WHATSAPP';
    recipientGroup: 'ALL_PARENTS' | 'ALL_STAFF' | 'ALL_STUDENTS' | 'SPECIFIC_CLASS';
    targetBranchName: string;
    subject?: string;
    content: string;
    isEmergency: boolean;
    scheduledTime?: string;
    recipientsCount: number;
    deliveredCount: number;
    failedCount: number;
    totalCostGHS: number;
    status: 'SENT' | 'SCHEDULED' | 'FAILED' | 'SENDING';
    timestamp: string;
}

export interface MessageTemplate {
    id: string;
    title: string;
    category: 'Fee Reminder' | 'Emergency Alert' | 'Report Card' | 'Event Notice' | 'Admission';
    channel: 'SMS' | 'EMAIL' | 'WHATSAPP';
    body: string;
}

// ==========================================
// ADMISSION PORTAL TYPES
// ==========================================

export type AdmissionPortalStatus =
    | 'DRAFT'
    | 'SUBMITTED'
    | 'PAYMENT_PENDING'
    | 'PAYMENT_CONFIRMED'
    | 'UNDER_REVIEW'
    | 'INTERVIEW_SCHEDULED'
    | 'APPROVED'
    | 'REJECTED'
    | 'WAITING_LIST'
    | 'ADMISSION_ACCEPTED'
    | 'ENROLLED';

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
    // Step 1: Student Biodata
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
    // Step 2: Parent/Guardian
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
    // Step 3: Medical
    knownAllergies: string;
    medicalConditions: string;
    disability: string;
    bloodGroup: string;
    doctorContact: string;
    additionalNotes: string;
    // Step 4: Documents
    documents: PortalDocument[];
    // Payment
    paymentStatus: 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED';
    paymentMethod?: string;
    paymentRef?: string;
    paymentAmount?: number;
    paymentDate?: string;
    // Interview
    interviewDate?: string;
    interviewTime?: string;
    interviewVenue?: string;
    interviewMode?: 'Physical' | 'Online';
    interviewOfficer?: string;
    interviewNotes?: string;
    // Approval
    admissionNumber?: string;
    adminComments?: string;
    approvalDate?: string;
    reportingDate?: string;
    // Acceptance & Enrollment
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


