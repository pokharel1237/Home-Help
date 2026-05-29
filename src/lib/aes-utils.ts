// lib/aes-utils.ts

// Convert string to array of char codes
function toCharCodes(str: string): number[] {
  return Array.from(str).map(char => char.charCodeAt(0));
}

// Convert array of char codes back to string
function fromCharCodes(codes: number[]): string {
  return codes.map(code => String.fromCharCode(code)).join('');
}

//  XOR Encrypt using key
export function xorEncrypt(plaintext: string, key: string): string {
  const textCodes = toCharCodes(plaintext);
  const keyCodes = toCharCodes(key);

  const encrypted = textCodes.map((code, i) => code ^ keyCodes[i % keyCodes.length]);

  return encrypted.join('-'); // Return dash-separated numeric string
}

//  XOR Decrypt using key
export function xorDecrypt(ciphertext: string, key: string): string {
  const codes = ciphertext.split('-').map(str => parseInt(str));
  const keyCodes = toCharCodes(key);

  const decrypted = codes.map((code, i) => code ^ keyCodes[i % keyCodes.length]);

  return fromCharCodes(decrypted);
}

//  Generate random AES key (alphanumeric)
export function generateAESKey(length: number = 16): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let key = '';
  for (let i = 0; i < length; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}
