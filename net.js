// Versleutelde verbinding tussen de telefoons, via openbare MQTT-servers.
// Elk bericht gaat naar alle servers tegelijk: valt er een uit, dan speelt het spel door.
const RELAYS = (() => {
  const lokaal = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('relay');
  return lokaal ? lokaal.split(',') : ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
})();
const enc = new TextEncoder(), dec = new TextDecoder();
async function sleutelVanCode(code) {
  const basis = await crypto.subtle.importKey('raw', enc.encode('krenten26:' + code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('oudejaarsavond-2026'), iterations: 200000 }, basis, 384));
  return { key: await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), kamer: 'krenten26/' + [...bits.slice(32)].map(b => b.toString(16).padStart(2, '0')).join('') };
}
async function verbind(code, rol, opBericht, opStatus) {
  const { key, kamer } = await sleutelVanCode(code), uit = kamer + (rol === 'leider' ? '/l' : '/s'), aan = kamer + (rol === 'leider' ? '/s' : '/l');
  let dicht = false;
  const meld = () => dicht || opStatus(cl.filter(c => c.connected).length);
  const cl = RELAYS.map(url => {
    const c = mqtt.connect(url, { clientId: 'k26_' + Math.random().toString(36).slice(2, 12), keepalive: 20, reconnectPeriod: 2500, connectTimeout: 9000, clean: true, queueQoSZero: false });
    c.on('connect', () => { c.subscribe(aan); meld(); });
    c.on('close', () => meld()); c.on('error', () => meld());
    c.on('message', async (_, b) => {
      try {
        if (b.length < 29) return;
        const o = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
        if (!dicht) opBericht(o);
      } catch (e) { /* vreemd of beschadigd bericht: negeren */ }
    });
    return c;
  });
  const wakker = () => { if (!document.hidden && !dicht) cl.forEach(c => c.connected || c.reconnect()); };
  document.addEventListener('visibilitychange', wakker); addEventListener('online', wakker);
  return {
    async stuur(o) {
      const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(o))));
      const b = new Uint8Array(12 + d.length); b.set(iv); b.set(d, 12);
      for (const c of cl) if (c.connected) c.publish(uit, mqtt.Buffer ? mqtt.Buffer.from(b) : b, { retain: rol === 'leider' });
    },
    sluit(wis) {
      dicht = true; document.removeEventListener('visibilitychange', wakker); removeEventListener('online', wakker);
      cl.forEach(c => { if (wis && c.connected) c.publish(uit, '', { retain: true }); c.end(false); });
    }
  };
}
