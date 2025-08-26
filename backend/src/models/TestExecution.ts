import mongoose, { Schema, Document } from 'mongoose';
import { TestExecution } from '../types';

export interface TestExecutionDocument extends TestExecution, Document {}

const ExecutionStepSchema = new Schema({
  action: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'passed', 'failed', 'skipped'],
    default: 'pending'
  },
  time: Number,
  error: String,
  screenshot: String
});

const MetricsSchema = new Schema({
  cpuUsage: String,
  memoryUsage: String,
  networkRequests: {
    type: Number,
    default: 0
  }
});

const TestExecutionSchema = new Schema({
  testCaseId: {
    type: Schema.Types.ObjectId,
    ref: 'TestCase',
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'running', 'passed', 'failed', 'aborted'],
    default: 'pending'
  },
  startTime: {
    type: Date,
    required: true,
    default: Date.now
  },
  endTime: Date,
  duration: Number,
  steps: {
    type: [ExecutionStepSchema],
    required: true
  },
  metrics: MetricsSchema,
  screenshots: [String],
  errorLogs: [String],
  executedBy: {
    type: String,
    required: true
  }
}, {
  timestamps: true,
  collection: 'testExecutions'
});

// Indexes for better query performance
TestExecutionSchema.index({ testCaseId: 1 });
TestExecutionSchema.index({ status: 1 });
TestExecutionSchema.index({ startTime: -1 });
TestExecutionSchema.index({ executedBy: 1 });
TestExecutionSchema.index({ createdAt: -1 });

export const TestExecutionModel = mongoose.model<TestExecutionDocument>('TestExecution', TestExecutionSchema);
