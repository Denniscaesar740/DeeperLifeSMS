import mongoose, { Schema } from 'mongoose';
const GatePassSchema = new Schema({
    badgeNo: { type: String, required: true },
    visitorName: { type: String, required: true },
    visitorPhone: { type: String, default: '' },
    visitorIdType: { type: String, default: 'National ID' },
    visitorIdNumber: { type: String, default: '' },
    purpose: { type: String, required: true },
    destination: { type: String, required: true },
    personToSee: { type: String, default: '' },
    branchId: { type: String, default: '' },
    entryTime: { type: String, required: true },
    exitTime: { type: String, default: null },
    vehiclePlate: { type: String, default: '' },
    issuedBy: { type: String, required: true },
    approvedBy: { type: String, default: '' },
    studentPickedUp: { type: String, default: '' },
    status: { type: String, enum: ['CHECKED_IN', 'CHECKED_OUT', 'DENIED', 'EXPIRED'], default: 'CHECKED_IN' },
}, { timestamps: true });
export const GatePassModel = mongoose.models.GatePass || mongoose.model('GatePass', GatePassSchema);
