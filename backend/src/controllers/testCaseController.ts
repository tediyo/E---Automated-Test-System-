import { Request, Response } from 'express';
import { TestCaseModel } from '../models/TestCase';
import { ApiResponse, TestCase } from '../types';

export const createTestCase = async (req: Request, res: Response): Promise<void> => {
  try {
    const testCaseData: TestCase = {
      ...req.body,
      createdBy: req.body.createdBy || 'system',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const testCase = new TestCaseModel(testCaseData);
    await testCase.save();

    const response: ApiResponse<TestCase> = {
      success: true,
      data: testCase.toObject(),
      message: 'Test case created successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create test case'
    };
    res.status(400).json(response);
  }
};

export const getAllTestCases = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, isActive } = req.query;
    
    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const testCases = await TestCaseModel.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    const total = await TestCaseModel.countDocuments(query);

    const response: ApiResponse<{ testCases: TestCase[], total: number, page: number, limit: number }> = {
      success: true,
      data: {
        testCases,
        total,
        page: Number(page),
        limit: Number(limit)
      }
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch test cases'
    };
    res.status(500).json(response);
  }
};

export const getTestCaseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const testCase = await TestCaseModel.findById(id).lean();
    
    if (!testCase) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Test case not found'
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<TestCase> = {
      success: true,
      data: testCase
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch test case'
    };
    res.status(500).json(response);
  }
};

export const updateTestCase = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = {
      ...req.body,
      updatedAt: new Date()
    };

    const testCase = await TestCaseModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).lean();

    if (!testCase) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Test case not found'
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<TestCase> = {
      success: true,
      data: testCase,
      message: 'Test case updated successfully'
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update test case'
    };
    res.status(400).json(response);
  }
};

export const deleteTestCase = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const testCase = await TestCaseModel.findByIdAndDelete(id);
    
    if (!testCase) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Test case not found'
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<null> = {
      success: true,
      message: 'Test case deleted successfully'
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete test case'
    };
    res.status(500).json(response);
  }
};
