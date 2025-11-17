import '@testing-library/jest-dom';

// Polyfill TextEncoder / TextDecoder pour react-router
import { TextEncoder, TextDecoder } from 'util';

if (!global.TextEncoder) {
  global.TextEncoder = TextEncoder;
}

if (!global.TextDecoder) {
  global.TextDecoder = TextDecoder;
}
