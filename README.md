# De krenten uit 2026

Een oudejaarsspel voor vier tot tien volwassenen, ieder op de eigen telefoon (iPhone of Android, geen app of account nodig). Je bent een oliebol en verdient krenten. Een spel duurt hooguit 20 minuten: daarna volgt vanzelf de uitslag. Met **Meer** en **Oliebollenpauze** zet je de klok stil.

## Spelen

1. De spelleider opent de pagina, kiest **Ik ben de spelleider** en vult het wachtwoord in.
2. Er verschijnt een code van vijf letters en een QR-code. Geef die aan de medespelers.
3. Iedereen vult de code en een naam in. Zodra het spel begint gaat de deur dicht.
4. Wie achter staat kiest het volgende gerecht (een ronde). De spelleider tikt op **Volgende**.

Houd de pagina op de telefoon van de spelleider open: daar draait het spel. Per ongeluk gesloten? Open de pagina opnieuw en kies **Ga verder met jouw spel**.

## Online zetten

Ga in GitHub naar **Settings**, dan **Pages**. Kies **Deploy from a branch**, branch **main** en map **/ (root)**, en klik op **Save**.

## Hoe de toegang werkt

- De vragen staan versleuteld in `vragen.js`. Zonder wachtwoord van de spelleider kan niemand een spel beginnen of de vragen lezen.
- De code bestaat alleen zolang het spel loopt. De spelleider kan spelers verwijderen en de deur open of dicht zetten.
- De telefoons praten met elkaar via openbare MQTT-servers (EMQX, HiveMQ en Mosquitto). Berichten zijn versleuteld met een sleutel die uit de code komt.

## Vragen aanpassen

De leesbare vragen (`bron/vragen.mjs`) staan bewust niet in deze openbare repository. Heb je dat bestand, dan maak je een nieuwe `vragen.js` met:

```bash
node bron/versleutel.mjs "<wachtwoord van de spelleider>"
```

Lettertypen: Titan One en Nunito, SIL Open Font License. Bibliotheken: MQTT.js en qrcode-generator, MIT.
