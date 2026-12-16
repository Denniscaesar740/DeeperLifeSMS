import mongoose, { Schema } from 'mongoose';
const BookBorrowingSchema = new Schema({
    bookId: { type: String, required: true },
    bookTitle: { type: String, required: true },
    isbn: { type: String, default: '' },
    borrowerName: { type: String, required: true },
    borrowerType: { type: String, enum: ['STUDENT', 'STAFF'], default: 'STUDENT' },
    borrowerId: { type: String, default: '' },
    borrowerLevel: { type: String, default: '' },
    branchId: { type: String, default: '' },
    borrowDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    returnDate: { type: String, default: null },
    status: { type: String, enum: ['BORROWED', 'RETURNED', 'OVERDUE'], default: 'BORROWED' },
    fineGHS: { type: Number, default: 0 },
    finePaid: { type: Boolean, default: false },
}, { timestamps: true });
export const BookBorrowingModel = mongoose.models.BookBorrowing || mongoose.model('BookBorrowing', BookBorrowingSchema);
