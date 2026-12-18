import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, expect, it, vi } from 'vitest';
import CustomersPage from '../../../pages/CustomersPage';
import JobsPage from '../../../pages/JobsPage';
import InvoicesPage from '../../../pages/InvoicesPage';
import customers from '../../../store/slices/customerSlice';
import jobs from '../../../store/slices/jobSlice';
import invoices from '../../../store/slices/invoiceSlice';

vi.mock('../../../services/api', () => ({ default: {
  get: vi.fn().mockRejectedValue(new Error('Network unavailable'))
} }));

afterEach(cleanup);
it.each([
  ['customers', CustomersPage], ['jobs', JobsPage], ['invoices', InvoicesPage]
])('reports failed %s requests instead of silently showing an empty list', async (name, Page) => {
  const store = configureStore({ reducer: { customers, jobs, invoices } });
  render(<Provider store={store}><MemoryRouter><Page /></MemoryRouter></Provider>);
  expect(await screen.findByRole('alert')).toHaveTextContent(`Could not load ${name}. Network unavailable`);
});
