# Kapocsváros – Alfa 33

Supabase Realtime kommunikációs adapter alap a Kapocsváros online játékához.

## Tartalom
- `src/room-transport.js`: transport adapter szobánkénti broadcast eseményekhez.
- `src/room-protocol.js`: eseménynevek és egyszerű üzenetvalidálás.
- `test/`: mock alapú automatizált tesztek.
- `docs/INTEGRATION.md`: fokozatos integrációs útmutató.

Ez önmagában még nem kapcsolódik a GitHub/Vercel alkalmazáshoz, és nem módosítja a meglévő lobbyt. A meglévő `app.js` pontos tartalmának ellenőrzése után lehet biztonságosan bekötni.
