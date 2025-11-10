import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    document: { type: String, required: true, unique: true, trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, doc) => {
        delete doc.passwordHash;
        return doc;
      },
    },
  },
);

const Customer = mongoose.model('Customer', customerSchema);

export default Customer;
