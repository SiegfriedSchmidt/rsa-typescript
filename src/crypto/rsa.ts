import {
  encode,
  binaryPowMod,
  decode,
  getBlockSize,
  randomBigInt,
  randomBigIntRange
} from "./helpers.ts";
import type {KeyPair, Privkey, Pubkey} from "../types/general.ts";
import {ALPHABET} from "../types/constants.ts";

function fermatPrimalityTest(n: bigint, t: number): boolean {
  if (n === 2n) return true;
  if (n % 2n === 0n) return false;

  for (let i = 0; i < t; i++) {
    const a = randomBigIntRange(2n, n - 1n);
    const r = binaryPowMod(a, n - 1n, n);
    if (r !== 1n) return false;
  }
  return true;
}

function generatePrime(bits: number, t: number): bigint {
  let prime: bigint;
  do {
    prime = randomBigInt(bits);
  } while (!fermatPrimalityTest(prime, t))
  return prime;
}

function gcd(a: bigint, b: bigint): { gcd: bigint; x: bigint; y: bigint } {
  let oldR = a;
  let r = b;
  let oldS = 1n;
  let s = 0n;
  let oldT = 0n;
  let t = 1n;

  while (r !== 0n) {
    const quotient = oldR / r;

    const tempR = r;
    r = oldR - quotient * r;
    oldR = tempR;

    const tempS = s;
    s = oldS - quotient * s;
    oldS = tempS;

    const tempT = t;
    t = oldT - quotient * t;
    oldT = tempT;
  }

  return {gcd: oldR, x: oldS, y: oldT};
}

export function generateKeyPair(bits: number, t: number, e = 65537n, p1?: bigint, q1?: bigint): {
  keypair: KeyPair,
  p: bigint,
  q: bigint
} {
  const p = p1 ? p1 : generatePrime(bits, t);
  const q = q1 ? q1 : generatePrime(bits, t);
  const n = p * q;
  const phi = (p - 1n) * (q - 1n);
  const g = gcd(e, phi);
  if (g.gcd !== 1n) {
    throw new Error("e and phi are not coprime");
  }
  const d = (g.x + phi) % phi;
  return {keypair: {pubkey: {e, n}, privkey: {d, n}}, p, q}
}

export function encrypt(str: string, pubkey: Pubkey) {
  const message = encode(str, getBlockSize(pubkey.n, false));

  const cipher: bigint[] = []
  for (const m of message) {
    cipher.push(binaryPowMod(m, pubkey.e, pubkey.n));
  }

  return decode(cipher, getBlockSize(pubkey.n, true))
}

export function decrypt(str: string, privkey: Privkey) {
  const cipher = encode(str, getBlockSize(privkey.n, true));

  const message: bigint[] = []
  for (const c of cipher) {
    message.push(binaryPowMod(c, privkey.d, privkey.n));
  }

  return decode(message, getBlockSize(privkey.n, false)).replaceAll(ALPHABET[0], '')
}
