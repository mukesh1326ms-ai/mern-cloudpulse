import mongoose from 'mongoose';

const pulseSchema = new mongoose.Schema(
  {
    serviceName: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
    },
    endpoint: {
      type: String,
      required: [true, 'Endpoint or region is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Healthy', 'Degraded', 'Down'],
      default: 'Healthy',
    },
    latencyMs: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

const Pulse = mongoose.model('Pulse', pulseSchema);

export default Pulse;