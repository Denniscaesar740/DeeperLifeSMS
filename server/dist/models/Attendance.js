import mongoose, { Schema } from 'mongoose';
const AttendanceSchema = new Schema({
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    level: { type: String, default: '' },
    classStream: { type: String, default: '' },
    branchId: { type: String, default: '' },
    date: { type: String, required: true },
    status: { type: String, enum: ['PRESENT', 'LATE', 'ABSENT', 'EXCUSED'], required: true },
    markedBy: { type: String, default: '' },
    parentNotified: { type: Boolean, default: false },
    notificationMethod: { type: String, default: '' },
    remarks: { type: String, default: '' },
}, { timestamps: true });
AttendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });
export const AttendanceModel = mongoose.models.Attendance || mongoose.model('Attendance', AttendanceSchema);
