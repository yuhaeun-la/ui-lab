import type { Design } from '../shared/types';
import { letters } from './letters';
import { pebbles } from './pebbles';
import { pond } from './pond';

export const DESIGNS: readonly Design[] = [pebbles, letters, pond];
