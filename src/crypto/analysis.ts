import {sqrt} from "./helpers.ts";

export function factorize(n: bigint, iterations: number): [bigint, bigint] | null {
  if (n % 2n === 0n) {
    return [2n, n / 2n];
  }

  return fermat(n, 10000) ?? division(n, iterations);
}

export function division(n: bigint, iterations: number): [bigint, bigint] | null {
  const limit = sqrt(n)
  console.log(`sqrt(n)=${limit}`)

  let it = 0;
  for (let a = 3n; a <= limit; a += 2n) {
    if (n % a === 0n) {
      return [a, n / a];
    }
    if (++it == iterations) return null
  }
  return null
}

function fermat(n: bigint, iterations: number): [bigint, bigint] | null {
  let a = sqrt(n);

  if (a * a < n) {
    ++a;
  }

  let it = 0;
  while (true) {
    const b2 = a * a - n;
    const b = sqrt(b2);

    if (b * b === b2) {
      return [a - b, a + b];
    }

    ++a;
    if (++it == iterations) break
  }
  return null
}
