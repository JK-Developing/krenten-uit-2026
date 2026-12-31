// Versleutelt bron/vragen.mjs naar vragen.js. Gebruik: node bron/versleutel.mjs "<eigenaarswachtwoord>"
import { writeFileSync } from 'node:fs';
import vragen from './vragen.mjs';
const ww = process.argv[2];
if (!ww || ww.length < 12) { console.error('Geef een wachtwoord van minstens 12 tekens mee.'); process.exit(1); }
const b64 = b => Buffer.from(b).toString('base64');
const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), n = 400000;
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(ww.trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: n }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(vragen)));
writeFileSync(new URL('../vragen.js', import.meta.url), `// Gemaakt door bron/versleutel.mjs. Alleen leesbaar met het eigenaarswachtwoord.\nwindow.KLUIS=${JSON.stringify({ n, s: b64(salt), i: b64(iv), d: b64(data) })};\n`);
console.log('vragen.js geschreven:', Object.entries(vragen).map(([k, v]) => k + ' ' + v.length).join(', '));
