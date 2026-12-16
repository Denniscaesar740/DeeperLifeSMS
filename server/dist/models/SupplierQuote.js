import mongoose, { Schema } from 'mongoose';
const SupplierQuoteSchema = new Schema({
    rfqNumber: { type: String, default: 'RFQ-GENERAL' },
    supplierName: { type: String, required: true },
    itemDescription: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPriceGHS: { type: Number, required: true },
    totalPriceGHS: { type: Number, required: true },
    deliveryDays: { type: Number, default: 7 },
    validUntil: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'SELECTED', 'REJECTED'], default: 'PENDING' },
    submittedBy: { type: String, default: 'Procurement Desk' },
    notes: { type: String, default: '' },
}, { timestamps: true });
export const SupplierQuoteModel = mongoose.models.SupplierQuote || mongoose.model('SupplierQuote', SupplierQuoteSchema);
