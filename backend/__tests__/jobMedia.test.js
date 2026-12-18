jest.mock('../models/Job', () => ({ findById: jest.fn() }));
const Job = require('../models/Job');
const { uploadJobMedia } = require('../controllers/jobController');

test.each(['before', 'after'])('returns populated customer details after a %s upload', async slot => {
  const job = { save: jest.fn().mockResolvedValue(), populate: jest.fn().mockResolvedValue() };
  Job.findById.mockResolvedValue(job);
  const req = { body: { slot }, params: { id: 'test-job' }, file: { filename: 'sample.mp4' } };
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  await uploadJobMedia(req, res);
  expect(job.media[`${slot}Video`].url).toBe('/uploads/sample.mp4');
  expect(job.save).toHaveBeenCalledTimes(1);
  expect(job.populate).toHaveBeenCalledWith('customerId vehicleId');
  expect(res.json).toHaveBeenCalledWith(job);
});
