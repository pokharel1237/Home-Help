// C:\Users\pokha\Documents\home-help\src\lib\rsa-utils.js
function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

function generatePrime(min, max) {
  while (true) {
    const candidate = Math.floor(Math.random() * (max - min)) + min;
    if (isPrime(candidate)) return candidate;
  }
}

function gcd(a, b) {
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function modInverse(e, phi) {
  let [old_r, r] = [e, phi];
  let [old_s, s] = [1, 0];

  while (r !== 0) {
    const quotient = Math.floor(old_r / r);
    [old_r, r] = [r, old_r - quotient * r];
    [old_s, s] = [s, old_s - quotient * s];
  }

  return (old_s + phi) % phi;
}

export function generateRSAKeys() {
  const p = generatePrime(100, 300);
  let q = generatePrime(100, 300);
  while (q === p) q = generatePrime(100, 300);

  const n = p * q;
  const phi = (p - 1) * (q - 1);

  let e = 65537;
  if (gcd(e, phi) !== 1) {
    e = 3;
    while (gcd(e, phi) !== 1) e += 2;
  }

  const d = modInverse(e, phi);

  return {
    p, q, n, phi, e, d,
    publicKey: [e, n],
    privateKey: [d, n]
  };
}

// Modular exponentiation helper (a^b mod n)
function modPow(base, exponent, modulus) {
  if (modulus === 1) return 0;
  let result = 1;
  base = base % modulus;
  while (exponent > 0) {
    if (exponent % 2 === 1) result = (result * base) % modulus;
    exponent = Math.floor(exponent / 2);
    base = (base * base) % modulus;
  }
  return result;
}

// Encrypt an entire string using RSA (public key)
export function rsaEncrypt(message, publicKey){
  const [e, n] = publicKey;
  const chars = [...message];
  const encrypted = chars.map(char => {
    const m = BigInt(char.charCodeAt(0));
    return modPow(Number(m), e, n);
  });
  return encrypted.join(","); // comma-separated encrypted values
}

// Decrypt comma-separated RSA values using private key
export function rsaDecrypt(cipherText, privateKey) {
  const [d, n] = privateKey;
  const encryptedValues = cipherText.split(",").map(num => parseInt(num));
  const decrypted = encryptedValues.map(c => {
    const m = modPow(c, d, n);
    return String.fromCharCode(m);
  });
  return decrypted.join("");
}


