import mongoose, { Schema } from 'mongoose';
const StaffLeaveSchema = new Schema({
    leaveNo: { type: String, required: true, unique: true },
    staffId: { type: String, required: true },
    staffName: { type: String, required: true },
    staffNo: { type: String, default: '' },
    department: { type: String, default: '' },
    branchId: { type: String, default: '' },
    branchName: { type: String, default: '' },
    leaveType: {
        type: String,
        enum: ['Annual', 'Sick', 'Maternity', 'Paternity', 'Study', 'Casual', 'Compassionate', 'Unpaid'],
        required: true,
    },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    totalDays: { type: Number, required: true },
    reason: { type: String, default: '' },
    contactDuringLeave: { type: String, default: '' },
    reliefStaffName: { type: String, default: '' },
    attachmentUrl: { type: String, default: '' },
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
        default: 'PENDING',
    },
    approvedBy: { type: String, default: '' },
    approverComment: { type: String, default: '' },
    approvedDate: { type: String, default: '' },
    dateSubmitted: { type: String, default: () => new Date().toISOString().split('T')[0] },
}, { timestamps: true });
StaffLeaveSchema.index({ staffId: 1, status: 1 });
StaffLeaveSchema.index({ branchId: 1, status: 1 });
export const StaffLeaveModel = mongoose.models.StaffLeave || mongoose.model('StaffLeave', StaffLeaveSchema);
