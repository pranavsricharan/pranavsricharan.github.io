/** True when the visitor asked for less motion. Read once at load. */
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
