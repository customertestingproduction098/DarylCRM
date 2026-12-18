jest.mock('../models/Job', () => ({ findById: jest.fn() }));
const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const Job = require('../models/Job');
const { deleteJobMedia } = require('../controllers/jobController');

test.each(['before', 'after'])('deletes the %s file and reference while preserving the other slot', async slot => {
  const file = `delete-test-${randomUUID()}.mp4`;
  const target = path.resolve(__dirname, '../uploads', file);
  await fs.writeFile(target, 'disposable test video');
  const other = slot === 'before' ? 'afterVideo' : 'beforeVideo';
  const job = { media: { [`${slot}Video`]: { url: `/uploads/${file}` }, [other]: { url: '/uploads/keep.mp4' } }, save: jest.fn(), populate: jest.fn() };
  Job.findById.mockResolvedValue(job);
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  try {
    await deleteJobMedia({ params: { id: 'test', slot } }, res);
    await expect(fs.stat(target)).rejects.toMatchObject({ code: 'ENOENT' });
    expect(job.media[`${slot}Video`]).toBeUndefined();
    expect(job.media[other].url).toBe('/uploads/keep.mp4');
    expect(job.save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(job);
  } finally { await fs.unlink(target).catch(() => {}); }
});

test('rejects a path outside uploaded files', async () => {
  const job = { media: { beforeVideo: { url: '/uploads/../server.js' } }, save: jest.fn() };
  Job.findById.mockResolvedValue(job);
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  await deleteJobMedia({ params: { id: 'test', slot: 'before' } }, res);
  expect(res.status).toHaveBeenCalledWith(400);
  expect(job.save).not.toHaveBeenCalled();
});

test('clears a stale reference when the file is already missing', async () => {
  const job = { media: { beforeVideo: { url: `/uploads/missing-${randomUUID()}.mp4` } }, save: jest.fn(), populate: jest.fn() };
  Job.findById.mockResolvedValue(job);
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  await deleteJobMedia({ params: { id: 'test', slot: 'before' } }, res);
  expect(job.media.beforeVideo).toBeUndefined();
  expect(res.json).toHaveBeenCalledWith(job);
});
