export type CipherMode = 'encrypt' | 'decrypt';
export type Pubkey = { e: bigint, n: bigint }
export type Privkey = { d: bigint, n: bigint }
export type KeyPair = { pubkey: Pubkey, privkey: Privkey }
