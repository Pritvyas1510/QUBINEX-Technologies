import { Router } from 'express';
import {
  createAdminJob,
  createAdminProduct,
  createAdminProject,
  createAdminService,
  createAdminSolution,
  createAdminTechnology,
  getAdminApplications,
  getAdminContacts,
  getAdminQuotes,
  getOverview,
  patchAdminApplicationStatus,
  removeAdminApplication,
  removeAdminContact,
  removeAdminJob,
  removeAdminProduct,
  removeAdminProject,
  removeAdminQuote,
  removeAdminService,
  removeAdminSolution,
  removeAdminTechnology,
  retryDatabase,
  updateAdminJob,
  updateAdminProduct,
  updateAdminProject,
  updateAdminService,
  updateAdminSolution,
  updateAdminTechnology,
  uploadAdminImage,
} from '../controllers/adminController.ts';
import { requireAdmin } from '../middleware/authMiddleware.ts';
import { upload } from '../middleware/uploadMiddleware.ts';

const router = Router();

// Enforce verified Bearer token auth on every admin route
router.use(requireAdmin);

router.get('/overview', getOverview);
router.post('/database/retry', retryDatabase);
router.post('/upload', upload.single('image'), uploadAdminImage);

router.post('/products', createAdminProduct);
router.patch('/products/:id', updateAdminProduct);
router.delete('/products/:id', removeAdminProduct);

router.post('/services', createAdminService);
router.patch('/services/:id', updateAdminService);
router.delete('/services/:id', removeAdminService);

router.post('/solutions', createAdminSolution);
router.patch('/solutions/:id', updateAdminSolution);
router.delete('/solutions/:id', removeAdminSolution);

router.post('/technologies', createAdminTechnology);
router.patch('/technologies/:id', updateAdminTechnology);
router.delete('/technologies/:id', removeAdminTechnology);

router.post('/jobs', createAdminJob);
router.patch('/jobs/:id', updateAdminJob);
router.delete('/jobs/:id', removeAdminJob);

router.post('/projects', createAdminProject);
router.patch('/projects/:id', updateAdminProject);
router.delete('/projects/:id', removeAdminProject);

router.get('/applications', getAdminApplications);
router.patch('/applications/:id', patchAdminApplicationStatus);
router.delete('/applications/:id', removeAdminApplication);

router.get('/contacts', getAdminContacts);
router.delete('/contacts/:id', removeAdminContact);

router.get('/quotes', getAdminQuotes);
router.delete('/quotes/:id', removeAdminQuote);

export default router;
