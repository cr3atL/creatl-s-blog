import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Article renders in tests must never register real visits.
vi.mock('@vercount/core', () => ({ fetchCounterData: vi.fn().mockResolvedValue(null) }));
