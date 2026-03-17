import '@testing-library/jest-dom'

// Mock performance.now for animation tests
global.performance = {
  now: () => Date.now(),
} as Performance
