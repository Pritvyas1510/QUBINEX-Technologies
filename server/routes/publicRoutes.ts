import { Router } from 'express';
import {
  getHealth,
  getJobs,
  getProducts,
  getProjects,
  getServices,
  getSolutions,
  getTechnologies,
  sendApplicationOtp,
  serveLocalUpload,
  submitApplication,
  submitContact,
  submitQuote,
  verifyApplicationOtp,
} from '../controllers/publicController.ts';
import { upload } from '../middleware/uploadMiddleware.ts';

const router = Router();

router.get('/health', getHealth);
router.get('/uploads/:folder/:filename', serveLocalUpload);

router.get('/jobs', getJobs);
router.get('/projects', getProjects);
router.get('/products', getProducts);
router.get('/services', getServices);
router.get('/solutions', getSolutions);
router.get('/technologies', getTechnologies);

router.post('/contacts', submitContact);
router.post('/quotes', submitQuote);
router.post('/applications/send-otp', sendApplicationOtp);
router.post('/applications/verify-otp', verifyApplicationOtp);
router.post(
  '/applications',
  upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'photo', maxCount: 1 },
    { name: 'signature', maxCount: 1 },
  ]),
  submitApplication
);

export default router;
