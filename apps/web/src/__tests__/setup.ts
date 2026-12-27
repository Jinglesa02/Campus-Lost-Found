import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Next.js `server-only` marker throws outside Next RSC builds; mock it cleanly in Vitest.
vi.mock('server-only', () => ({}));
