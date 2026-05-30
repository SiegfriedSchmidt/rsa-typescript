import {ALPHABET, M} from "../types/constants.ts";

const alphabetSet = new Set(ALPHABET)
const base = BigInt(M)

export function cleanText(input: string): string {
  return input.split('').filter(char => alphabetSet.has(char)).join('');
}

export function getBlockSize(n: bigint, cipher: boolean): number {
  let k = 0;
  let power = cipher ? 1n : base;
  while (power < n) {
    ++k;
    power *= base;
  }
  if (k === 0) throw new Error('Module N is too small');
  return k;
}

export function blocksToAlphabet(blocks: bigint[], n: bigint, cipher = false, include_zeros = true): string {
  const block_size = getBlockSize(n, cipher)
  let encoded = ""
  for (let block of blocks) {
    let block_encoded = ""
    while (block) {
      block_encoded += ALPHABET[Number(block % base)]
      block /= base
    }
    block_encoded = block_encoded.split('').reverse().join('')
    if (include_zeros) block_encoded = block_encoded.padStart(block_size, ALPHABET[0])
    encoded += block_encoded
  }
  return encoded
}

export function alphabetToBlocks(text: string, n: bigint, cipher = false): bigint[] {
  const block_size = getBlockSize(n, cipher)
  const blocks = new Array<bigint>(Math.ceil(text.length / block_size)).fill(0n)
  for (let i = 0; i < text.length; ++i) {
    const idx = Math.floor(i / block_size);
    blocks[idx] = blocks[idx] * base + BigInt(ALPHABET.indexOf(text[i]));
  }

  return blocks
}

export function binaryPowMod(base: bigint, exponent: bigint, mod: bigint): bigint {
  let result = 1n;
  let currentBase = base;

  while (exponent > 0n) {
    if (exponent % 2n === 1n) {
      result = result * currentBase % mod;
    }
    currentBase = currentBase * currentBase % mod;
    exponent = exponent >> 1n; // division by 2
  }

  return result;
}

export function randomBigInt(bits: number): bigint {
  if (bits <= 0) return 0n;

  const bytesNeeded = Math.ceil(bits / 8);
  const randomBytes = new Uint8Array(bytesNeeded);

  crypto.getRandomValues(randomBytes);

  let num = 0n;
  for (const byte of randomBytes) {
    num = (num << 8n) | BigInt(byte);
  }

  const max = (1n << BigInt(bits)) - 1n;
  return num & max;
}

export function randomBigIntRange(min: bigint, max: bigint): bigint {
  if (min > max) throw new Error("min must be <= max");

  const range = max - min + 1n;
  const bitsNeeded = range.toString(2).length;

  let random: bigint;

  do {
    random = randomBigInt(bitsNeeded);
  } while (random >= range);

  return min + random;
}

console.log(ALPHABET, M)
