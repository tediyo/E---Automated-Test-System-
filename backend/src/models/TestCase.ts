import mongoose, { Schema, Document } from 'mongoose';
import { TestCase } from '../types';

export interface TestCaseDocument extends TestCase, Document {}

const TestStepSchema = new Schema({
  action: {
    type: String,
    required: true,
    enum: ['goto', 'type', 'click', 'wait', 'assert']
  },
  selector: String,
  value: String,
  expectedOutcome: String,
  order: {
    type: Number,
    required: true
  },
  timeout: {
    type: Number,
    default: 5000
  }
});

const PerformanceThresholdsSchema = new Schema({
  maxStepTime: {
    type: Number,
    default: 10000
  },
  maxTotalTime: {
    type: Number,
    default: 60000
  }
});

const TestCaseSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  url: {
    type: String,
    required: true,
    trim: true
  },
  timeout: {
    type: Number,
    default: 30000
  },
  retryCount: {
    type: Number,
    default: 2
  },
  steps: {
    type: [TestStepSchema],
    required: true,
    validate: {
      validator: function(steps: any[]) {
        return steps && steps.length > 0;
      },
      message: 'Test case must have at least one step'
    }
  },
  assertions: [Schema.Types.Mixed],
  performanceThresholds: PerformanceThresholdsSchema,
  createdBy: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  collection: 'testCases'
});

// Indexes for better query performance
TestCaseSchema.index({ name: 1 });
TestCaseSchema.index({ url: 1 });
TestCaseSchema.index({ createdBy: 1 });
TestCaseSchema.index({ isActive: 1 });
TestCaseSchema.index({ createdAt: -1 });

export const TestCaseModel = mongoose.model<TestCaseDocument>('TestCase', TestCaseSchema);
