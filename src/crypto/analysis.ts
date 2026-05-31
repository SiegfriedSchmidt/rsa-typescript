function generatePrimes(limit: number): number[] {
  const isPrime = new Array(limit + 1).fill(true);
  isPrime[0] = isPrime[1] = false;

  for (let i = 2; i * i <= limit; i++) {
    if (isPrime[i]) {
      for (let j = i * i; j <= limit; j += i) {
        isPrime[j] = false;
      }
    }
  }

  return isPrime.reduce((primes: number[], prime, i) => {
    if (prime) primes.push(i);
    return primes;
  }, []);
}

export function factorize(n: bigint, number_of_primes: number): [bigint, bigint] | null {
  for (const prime of generatePrimes(number_of_primes)) {
    const p = BigInt(prime);
    if (p * p > n) break;

    if (n % p === 0n) {
      return [p, n / p];
    }
  }

  return null;
}
