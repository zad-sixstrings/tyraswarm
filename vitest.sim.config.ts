import { defineConfig } from 'vitest/config';

// The pacing simulator: `npm run sim` (SIM_ONLY=<label part> to run one scenario)
export default defineConfig({
  test: { include: ['sim/**/*.sim.ts'], testTimeout: 3_600_000 },
});
