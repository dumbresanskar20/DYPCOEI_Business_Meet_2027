const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    seq: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    collection: 'counters',
    versionKey: false,
  }
);

counterSchema.statics.getNextRegistrationId = async function getNextRegistrationId() {
  const updated = await this.findOneAndUpdate(
    { _id: 'registrationId' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  const padded = String(updated.seq).padStart(4, '0');
  return `BM2027-${padded}`;
};

const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

module.exports = Counter;
