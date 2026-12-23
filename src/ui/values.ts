import type { Test } from '../train/tests';
import { clock } from './format';

export const showValue = (test: Test, v: number) => (test.unit === 'tid' ? clock(v) : String(v));
export const unitAfter = (test: Test) => (test.unit === 'sekunder' ? ' s' : test.unit === 'meter' ? ' m' : test.unit === 'watt' ? ' W' : '');
