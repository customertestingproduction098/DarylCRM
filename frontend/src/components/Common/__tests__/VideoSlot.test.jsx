import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { VideoSlot } from '../../../pages/JobDetailsPage';
vi.mock('../../../services/api', () => ({ default: {} }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
it('only deletes after confirmation and closes the dialog on success', async () => {
  const onDelete = vi.fn().mockResolvedValue();
  render(<VideoSlot label="Before" video={{ url: '/uploads/test.mp4' }} onDelete={onDelete} />);
  fireEvent.click(screen.getByRole('button', { name: 'Delete video' }));
  expect(onDelete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(onDelete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Delete video' }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete', exact: true }));
  await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.queryByText('Delete before video')).not.toBeInTheDocument());
});
it('loads cross-origin videos with CORS and offers a downloaded file', async () => {
  const blob = new Blob(['test-video'], { type: 'video/mp4' });
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, blob: async () => blob });
  vi.stubGlobal('fetch', fetchMock);
  const createObjectURL = vi.fn().mockReturnValue('blob:test-video');
  vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() });
  let downloaded;
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
    downloaded = { href: this.getAttribute('href'), name: this.download };
  });
  const { container } = render(<VideoSlot label="Before" video={{ url: '/uploads/test.mp4' }} />);
  expect(container.querySelector('video')).toHaveAttribute('crossorigin', 'anonymous');
  fireEvent.click(screen.getByRole('button', { name: 'Download video' }));
  await waitFor(() => expect(downloaded).toEqual({ href: 'blob:test-video', name: 'test.mp4' }));
  expect(fetchMock).toHaveBeenCalledWith('http://localhost:5000/uploads/test.mp4', { mode: 'cors' });
  expect(createObjectURL).toHaveBeenCalledWith(blob);
});
it('reports failed downloads instead of saving an error response', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
  render(<VideoSlot label="After" video={{ url: '/uploads/missing.mp4' }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Download video' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not download this video');
});
