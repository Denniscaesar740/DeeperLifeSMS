import mongoose, { Schema } from 'mongoose';
const LibraryBookSchema = new Schema({
    isbn: { type: String, required: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, default: 'General' },
    copiesTotal: { type: Number, default: 1 },
    copiesAvailable: { type: Number, default: 1 },
    shelfLocation: { type: String, default: '' },
    branchId: { type: String, default: '' },
    status: { type: String, default: 'AVAILABLE' },
}, { timestamps: true });
export const LibraryBookModel = mongoose.models.LibraryBook || mongoose.model('LibraryBook', LibraryBookSchema);
