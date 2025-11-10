import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    accountNumber: { type: String, required: true, unique: true },
    balance: { type: Number, required: true, default: 0 },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
    currency: { type: String, default: 'BRL' },
  },
  { timestamps: true },
);

const Account = mongoose.model('Account', accountSchema);

export default Account;
