const mongoose = require('mongoose');
const { Schema } = mongoose;

const invoiceSchema = new Schema({
  invoiceId: { type: String, unique: true, sparse: true },
  jobId: { type: Schema.Types.ObjectId, ref: 'Job' },
  quoteId: { type: Schema.Types.ObjectId, ref: 'Quote' },
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  invoiceDate: { type: Date, default: Date.now },
  dueDate: Date,
  lineItems: [{
    description: String,
    quantity: Number,
    unitPrice: Number,
    tax: Number,
    total: Number
  }],
  subtotal: Number,
  taxAmount: Number,
  totalAmount: Number,
  amountPaid: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'overdue'],
    default: 'pending'
  },
  paymentMethod: String,
  physicalCopyFiled: { type: Boolean, default: false },
  fileLocation: String,
  notes: String,
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

invoiceSchema.pre('save', async function () {
  if (!this.invoiceId) {
    const year = new Date().getFullYear();
    const prefix = `INV-${year}-`;
    const latest = await this.constructor
      .findOne({ invoiceId: { $regex: `^${prefix}` } })
      .sort({ invoiceId: -1 })
      .select('invoiceId')
      .lean();

    let nextNum = 1;
    if (latest?.invoiceId) {
      const parsed = parseInt(latest.invoiceId.slice(prefix.length), 10);
      if (!Number.isNaN(parsed)) {
        nextNum = parsed + 1;
      }
    }

    let candidate = `${prefix}${String(nextNum).padStart(4, '0')}`;
    while (await this.constructor.exists({ invoiceId: candidate })) {
      nextNum += 1;
      candidate = `${prefix}${String(nextNum).padStart(4, '0')}`;
    }
    this.invoiceId = candidate;
  }
});

module.exports = mongoose.model('Invoice', invoiceSchema);
