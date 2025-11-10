import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    type: { type: String, enum: ['deposit', 'withdraw', 'transfer'], required: true },
    amount: { type: Number, required: true, min: 0 },
    description: { type: String },
    category: { type: String },
    referenceAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    balanceSnapshot: { type: Number, required: true },
    metadata: { type: Object },
  },
  { timestamps: true },
);

transactionSchema.index({ account: 1, createdAt: -1 });

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
