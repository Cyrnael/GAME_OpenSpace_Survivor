// Code d'une partie en ligne, commun au serveur et au navigateur. Sans I, L, O, 0 ni 1, faciles à confondre.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE = 6;
export const newCode = () => Array.from({ length: CODE }, () => { let n; do n = crypto.getRandomValues(new Uint8Array(1))[0]; while (n >= 248); return ALPHABET[n % 31]; }).join(''); // 248 = 8 × 31 : toutes les lettres ont la même chance
export const cleanCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
