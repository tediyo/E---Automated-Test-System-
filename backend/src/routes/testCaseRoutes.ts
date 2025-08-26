import { Router } from 'express';
import {
  createTestCase,
  getAllTestCases,
  getTestCaseById,
  updateTestCase,
  deleteTestCase
} from '../controllers/testCaseController';

const router = Router();

// Test Case CRUD routes
router.post('/', createTestCase);
router.get('/', getAllTestCases);
router.get('/:id', getTestCaseById);
router.put('/:id', updateTestCase);
router.delete('/:id', deleteTestCase);

export default router;
