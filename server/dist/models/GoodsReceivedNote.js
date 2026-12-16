import mongoose, { Schema } from 'mongoose';
const GoodsReceivedNoteSchema = new Schema({
    grnNo: { type: String, required: true, unique: true },
    poId: { type: String, default: '' },
    poNumber: { type: String, required: true },
    supplierName: { type: String, required: true },
    dateReceived: { type: String, required: true },
    receivedBy: { type: String, required: true },
    itemsReceived: [
        {
            description: { type: String, required: true },
            expectedQty: { type: Number, required: true },
            receivedQty: { type: Number, required: true },
            condition: { type: String, enum: ['SATISFACTORY', 'DAMAGED', 'DEFECTIVE'], default: 'SATISFACTORY' },
        },
    ],
    qualityStatus: {
        type: String,
        enum: ['PASSED', 'FAILED', 'PARTIAL_ACCEPTANCE'],
        default: 'PASSED',
    },
    remarks: { type: String, default: '' },
    inspectedBy: { type: String, default: 'Quality Control Inspector' },
}, { timestamps: true });
export const GoodsReceivedNoteModel = mongoose.models.GoodsReceivedNote || mongoose.model('GoodsReceivedNote', GoodsReceivedNoteSchema);
