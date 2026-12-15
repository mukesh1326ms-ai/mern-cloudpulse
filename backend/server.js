import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import Pulse from './models/Pulse.js';

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    service: 'CloudPulse API',
    status: 'Running',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/pulses', async (req, res) => {
  try {
    const pulses = await Pulse.find().sort({ createdAt: -1 });
    res.json(pulses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/pulses', async (req, res) => {
  try {
    const { serviceName, endpoint, status, latencyMs } = req.body;

    if (!serviceName || !endpoint) {
      return res
        .status(400)
        .json({ message: 'serviceName and endpoint are required' });
    }

    const newPulse = await Pulse.create({
      serviceName,
      endpoint,
      status: status || 'Healthy',
      latencyMs: latencyMs || 0,
    });

    res.status(201).json(newPulse);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/pulses/:id', async (req, res) => {
  try {
    const updatedPulse = await Pulse.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedPulse) {
      return res.status(404).json({ message: 'Pulse not found' });
    }

    res.json(updatedPulse);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.delete('/api/pulses/:id', async (req, res) => {
  try {
    const deletedPulse = await Pulse.findByIdAndDelete(req.params.id);

    if (!deletedPulse) {
      return res.status(404).json({ message: 'Pulse not found' });
    }

    res.json({ message: 'Pulse deleted successfully', id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`CloudPulse server is listening on port ${PORT}`);
});