# Alfa 33 – integrációs útmutató

## Mit ad ez a fázis?
A `RoomTransport` egy különálló Supabase Realtime broadcast adapter. A `room:<KÓD>` csatornán `kv:command` és `kv:snapshot` eseményeket küld/fogad. A csomag mock tesztekkel ellenőrzi a csatlakozást, küldést, fogadást és az alapvető üzenetvalidálást.

## Bekötési példa

```js
import { RoomTransport } from './src/room-transport.js';
import { ROOM_EVENTS } from './src/room-protocol.js';

const transport = new RoomTransport(supabase);
await transport.connect(roomCode);
transport.on(ROOM_EVENTS.COMMAND, message => {
  // Itt még csak validált hálózati boríték érkezik.
  // A parancsot szerveroldali játékmotorral kell ellenőrizni és végrehajtani.
});
```

Küldéskor egyedi, legalább 8 karakteres `messageId` és Unix milliszekundumos `sentAt` szükséges:

```js
await transport.sendCommand({
  messageId: crypto.randomUUID(),
  sentAt: Date.now(),
  action: 'example'
});
```

## Biztonsági korlátok
- Ez a kliensoldali adapter nem hitelesít játékost, nem ellenőrzi a tagságot, és nem jogosít fel parancsvégrehajtásra.
- A broadcast payloadot a szerveroldali játékmotornak kell validálnia; a kliens soha ne legyen a játékállapot hiteles forrása.
- A Supabase Realtime csatorna neve önmagában nem hozzáférés-vezérlés. Szükséges a megfelelő Auth/RLS és szerveroldali jogosultságellenőrzés.
- Snapshot küldés előtt a szervernek kell eltávolítania minden titkos polgármesteri tervet. A kliensoldali redakció nem biztonsági határ.

## Fontos az aktuális Kapocsváros projekthez
Ez a modul jelenleg különálló staging kód. A meglévő `app.js`, `index.html`, `style.css` és `supabase.sql` fájlok pontos tartalma nélkül nem szabad közvetlenül bekötni vagy felülírni őket. Ez a fázis nem változtatja meg a jelenlegi lobby működését, és nem állítja, hogy a teljes játék már szinkronizálódik két telefon között.
