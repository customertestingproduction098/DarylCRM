const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { validateJob } = require('../middleware/validation');
const { roleMiddleware } = require('../middleware/authorization');
const { uploadVideo, uploadAttachment } = require('../middleware/upload');
const {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  updateJobStatus,
  deleteJob,
  getJobsByCustomer,
  completeJob,
  addJobNote,
  addJobAttachment,
  deleteJobAttachment,
  uploadJobMedia,
  deleteJobMedia
} = require('../controllers/jobController');

router.use(authMiddleware);

router.post('/', validateJob, createJob);
router.get('/', getJobs);
router.get('/customer/:customerId', getJobsByCustomer);
router.get('/:id', getJobById);
router.put('/:id', updateJob);
router.patch('/:id/status', updateJobStatus);
router.patch('/:id/complete', completeJob);
router.post('/:id/notes', uploadAttachment.single('attachment'), addJobNote);
router.post('/:id/attachments', uploadAttachment.single('file'), addJobAttachment);
router.delete('/:id/attachments/:attachmentId', deleteJobAttachment);
router.post('/:id/media', uploadVideo.single('file'), uploadJobMedia);
router.delete('/:id/media/:slot', deleteJobMedia);
router.delete('/:id', roleMiddleware(['admin', 'manager']), deleteJob);

module.exports = router;
