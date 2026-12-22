import type { Design } from '../shared/types';
import { greenhouse } from './greenhouse';
import { jelly } from './jelly';
import { letters } from './letters';
import { pebbles } from './pebbles';
import { pond } from './pond';

export const DESIGNS: readonly Design[] = [pebbles, letters, pond, jelly, greenhouse];
