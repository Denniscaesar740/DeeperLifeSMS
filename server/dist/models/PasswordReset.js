import mongoose, { Schema } from 'mongoose';
const PasswordResetSchema = new Schema({
    email: { type: String, required: true },
    otpCode: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    used: { type: Boolean, default: false },
    attempts: { type: Number, default: 0 },
}, { timestamps: true });
PasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const PasswordResetModel = mongoose.models.PasswordReset || mongoose.model('PasswordReset', PasswordResetSchema);
