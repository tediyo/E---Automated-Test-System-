import { Router } from 'express';
import {
  runTest,
  getTestExecutionById,
  getAllTestExecutions
} from '../controllers/testExecutionController';

const router = Router();

// Test Execution routes
router.post('/run', runTest);
router.get('/', getAllTestExecutions);
router.get('/:id', getTestExecutionById);

export default router;
