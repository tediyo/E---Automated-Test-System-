import { Request, Response } from 'express';
import { TestCaseModel } from '../models/TestCase';
import { TestExecutionModel } from '../models/TestExecution';
import { ApiResponse, TestExecution } from '../types';
import { PuppeteerExecutor } from '../services/puppeteerExecutor';

export const runTest = async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId } = req.body;

    const testCase = await TestCaseModel.findById(testId).lean();
    if (!testCase) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Test case not found'
      };
      res.status(404).json(response);
      return;
    }

    const executionData: TestExecution = {
      testCaseId: testId,
      status: 'pending',
      startTime: new Date(),
      steps: testCase.steps.map(step => ({
        action: step.action,
        status: 'pending'
      })),
      screenshots: [],
      errorLogs: [],
      executedBy: req.body.executedBy || 'system'
    };

    const testExecution = new TestExecutionModel(executionData);
    await testExecution.save();

    await TestExecutionModel.findByIdAndUpdate(testExecution._id, { status: 'running' });

    // Execute test with Puppeteer
    executeTestWithPuppeteer(testCase, testExecution._id!.toString());

    const response: ApiResponse<{ executionId: string }> = {
      success: true,
      data: { executionId: testExecution._id!.toString() },
      message: 'Test execution started successfully'
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to start test execution'
    };
    res.status(500).json(response);
  }
};

export const getTestExecutionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const execution = await TestExecutionModel.findById(id)
      .populate('testCaseId')
      .lean();
    
    if (!execution) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Test execution not found'
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<TestExecution> = {
      success: true,
      data: execution
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch test execution'
    };
    res.status(500).json(response);
  }
};

export const getAllTestExecutions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, status, testCaseId } = req.query;
    
    const query: any = {};
    if (status) query.status = status;
    if (testCaseId) query.testCaseId = testCaseId;

    const skip = (Number(page) - 1) * Number(limit);
    
    const executions = await TestExecutionModel.find(query)
      .populate('testCaseId', 'name description url')
      .sort({ startTime: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    const total = await TestExecutionModel.countDocuments(query);

    const response: ApiResponse<{ executions: TestExecution[], total: number, page: number, limit: number }> = {
      success: true,
      data: {
        executions,
        total,
        page: Number(page),
        limit: Number(limit)
      }
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch test executions'
    };
    res.status(500).json(response);
  }
};

// Helper function to execute test with Java Runner
async function executeTestWithPuppeteer(testCase: any, executionId: string): Promise<void> {
  try {
    const executor = new PuppeteerExecutor();
    
    const result = await executor.executeTest(
      executionId,
      testCase.url,
      testCase.steps,
      testCase.timeout
    );

    await TestExecutionModel.findByIdAndUpdate(executionId, {
      status: result.status,
      endTime: new Date(),
      duration: result.duration,
      steps: result.steps.map((step, index) => ({
        action: step.action,
        status: step.status,
        time: step.time
      })),
      metrics: result.metrics,
      screenshots: result.screenshots
    });

  } catch (error) {
    await TestExecutionModel.findByIdAndUpdate(executionId, {
      status: 'failed',
      endTime: new Date(),
      errorLogs: [error instanceof Error ? error.message : 'Unknown error occurred']
    });
  }
}
