const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzАБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя'
const numbers = '0123456789'
const special_chars = '!@#$%^&*()_+-=[]{}|;:\'",./<>?`~\\\n\t '

export const ALPHABET = String.fromCharCode(255) + chars + numbers + special_chars // алфавит
export const M = ALPHABET.length // мощность алфавита
export const GITHUB_ALGORITHM_URL = "https://github.com/SiegfriedSchmidt/rsa-typescript/blob/master/src/crypto/rsa.ts"
export const GITHUB_ALGORITHM2_URL = "https://github.com/SiegfriedSchmidt/rsa-typescript/blob/master/src/crypto/analysis.ts"
const baseUrl = import.meta.env.BASE_URL;
export const LONG_TEXT_FILENAME = `${baseUrl}harrypotter.txt`

export const TEST_TEXTS = {
  short: "CRYPTOGRAPHY",
  long: "", // Will be loaded asynchronously
  alphabet: ALPHABET.slice(1)
};
