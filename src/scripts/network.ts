// The sample network behind the NMS demo, kept free of page code so it can be tested.
export const links: [string, string][] = [
  ['net', 'fw1'], ['net', 'fw2'],
  ['fw1', 'sw1'], ['fw1', 'sw2'], ['fw2', 'sw1'], ['fw2', 'sw2'], ['sw1', 'sw2'],
  ['sw1', 'web'], ['sw2', 'web'], ['sw1', 'db'], ['sw2', 'db'], ['sw2', 'vm'], ['sw1', 'wifi'],
];

/** Shortest way from the internet to every device that can still be reached, as lists of device names. */
export function routes(cut: Set<number>): Map<string, string[]> {
  const found = new Map([['net', ['net']]]);
  for (const [at, path] of found) {
    links.forEach(([a, b], i) => {
      const next = a === at ? b : b === at ? a : null;
      if (next && !cut.has(i) && !found.has(next)) found.set(next, [...path, next]);
    });
  }
  return found;
}
