import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import CampaignCreatePage from './CampaignCreate';

// Mock the API calls
vi.mock('../config/api', () => ({
  makeApiCall: vi.fn(() => Promise.resolve({ success: true, data: [] })),
  apiClient: {
    launchCampaign: vi.fn(() => Promise.resolve({ success: true })),
  },
}));

describe('CampaignCreatePage', () => {
  it('renders the initial heading', () => {
    render(
      <MemoryRouter>
        <CampaignCreatePage />
      </MemoryRouter>
    );
    expect(screen.getByText('새 캠페인 시작하기')).toBeInTheDocument();
  });
});