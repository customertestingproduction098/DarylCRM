import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import JobFormModal from '../JobFormModal';
import InvoiceFormModal from '../InvoiceFormModal';
import LoginPage from '../../../pages/LoginPage';
import CustomersPage from '../../../pages/CustomersPage';

import authReducer from '../../../store/slices/authSlice';
import customerReducer from '../../../store/slices/customerSlice';
import jobReducer from '../../../store/slices/jobSlice';
import invoiceReducer from '../../../store/slices/invoiceSlice';
import communicationReducer from '../../../store/slices/communicationSlice';

import api from '../../../services/api';

vi.mock('../../../services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { customers: [], jobs: [], invoices: [], vehicles: [] } }),
    post: vi.fn().mockResolvedValue({ data: { _id: 'job-123', jobId: 'JOB-2026-0001' } }),
    put: vi.fn().mockResolvedValue({ data: {} }),
    delete: vi.fn().mockResolvedValue({ data: {} })
  }
}));

const makeStore = (preloadedState = {}) =>
  configureStore({
    reducer: {
      auth: authReducer,
      customers: customerReducer,
      jobs: jobReducer,
      invoices: invoiceReducer,
      communications: communicationReducer
    },
    preloadedState: {
      auth: { user: { _id: 'u1', email: 'test@example.com' }, token: 'tok', isLoading: false, error: null },
      customers: {
        items: [{ _id: 'cust-1', firstName: 'John', lastName: 'Doe', phoneNumber: '555-0982' }],
        customerVehicles: [],
        isLoading: false,
        error: null
      },
      jobs: { items: [], currentJob: null, isLoading: false, error: null },
      invoices: { items: [], isLoading: false, error: null },
      communications: { items: [], isLoading: false, error: null },
      ...preloadedState
    }
  });

/**
 * Verifies that every form control (`input`, `select`, `textarea`) marked `required`
 * has a red "*" indicator (`span.text-red-500`) in its label, and any field
 * without that red "*" is not marked `required`.
 */
function assertRequiredStarConsistency(container) {
  const forms = container.querySelectorAll('form');
  expect(forms.length).toBeGreaterThan(0);

  forms.forEach((form) => {
    const controls = form.querySelectorAll('input, select, textarea');
    controls.forEach((control) => {
      if (control.type === 'hidden' || control.type === 'file') return;

      // Find the nearest container with a <label>
      let wrapper = control.parentElement;
      let label = null;
      while (wrapper && wrapper !== form) {
        label = wrapper.querySelector(':scope > label');
        if (label) break;
        wrapper = wrapper.parentElement;
      }

      if (!label) return;

      const redStar = label.querySelector('span.text-red-500');
      const hasRedStar = Boolean(redStar && redStar.textContent.includes('*'));

      if (!hasRedStar) {
        expect(control.hasAttribute('required')).toBe(false);
      }
      if (control.hasAttribute('required')) {
        expect(hasRedStar).toBe(true);
      }
    });
  });
}

describe('Required fields and red star (*) consistency', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('JobFormModal (residential): Address / Job Location has no red * and form submits without it', async () => {
    const store = makeStore();
    const onSaved = vi.fn();
    const onClose = vi.fn();

    const { container } = render(
      <Provider store={store}>
        <JobFormModal isOpen={true} onClose={onClose} onSaved={onSaved} />
      </Provider>
    );

    // Select customer
    const selects = container.querySelectorAll('select');
    fireEvent.change(selects[0], { target: { value: 'cust-1' } });

    // Switch Job For to residential
    fireEvent.change(selects[1], { target: { value: 'residential' } });

    // Verify Address / Job Location has no red * and is not required
    const addressInput = screen.getByPlaceholderText('123 Main St, Cityville');
    expect(addressInput).not.toBeRequired();
    const addressLabel = addressInput.closest('.flex-col').querySelector('label');
    expect(addressLabel.querySelector('span.text-red-500')).toBeNull();

    assertRequiredStarConsistency(container);

    // Submit form with Address / Job Location left blank
    fireEvent.click(screen.getByRole('button', { name: /save job/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/jobs',
        expect.objectContaining({
          customerId: 'cust-1',
          jobType: 'residential_replacement',
          location: ''
        })
      );
    });
    expect(screen.queryByText(/Job location \(address\) is required/i)).not.toBeInTheDocument();
  });

  it('JobFormModal (vehicle existing & new): all controls match red * rule', () => {
    const store = makeStore();
    const { container } = render(
      <Provider store={store}>
        <JobFormModal isOpen={true} onClose={vi.fn()} />
      </Provider>
    );

    assertRequiredStarConsistency(container);

    // Switch to "New" vehicle mode
    fireEvent.click(screen.getByRole('button', { name: /^new$/i }));
    assertRequiredStarConsistency(container);
  });

  it('InvoiceFormModal: all controls match red * rule', () => {
    const store = makeStore();
    const { container } = render(
      <Provider store={store}>
        <InvoiceFormModal isOpen={true} onClose={vi.fn()} />
      </Provider>
    );

    assertRequiredStarConsistency(container);
  });

  it('LoginPage: all controls match red * rule', () => {
    const store = makeStore();
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </Provider>
    );

    assertRequiredStarConsistency(container);
  });

  it('CustomersPage modal: all controls match red * rule', () => {
    const store = makeStore();
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <CustomersPage />
        </MemoryRouter>
      </Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: /add customer/i }));
    assertRequiredStarConsistency(container);
  });
});
