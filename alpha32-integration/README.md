# Kapocsváros – Alfa 32 staging

Ez egy különálló, ellenőrizhető integrációs csomag. Nem írja felül a meglévő `index.html`, `style.css`, `app.js` vagy `supabase.sql` fájlokat.

## Tartalom
- `src/snapshot-guard.js`: kliensoldali snapshot-revízió védelem és privát mezők kiszűrése.
- `src/command-ledger.js`: memóriabeli idempotencia-nyilvántartó parancsazonosítókhoz.
- `test/`: Node.js beépített tesztek.
- `docs/INTEGRATION.md`: biztonságos beillesztési terv és ismert korlátok.

## Teszt
Node.js 18 vagy újabb verzióval:

```sh
npm test
```

## Fontos
Ez nem a teljes Kapocsváros-játékmotor, nem tartalmazza a hitelesített 57 lapkás/114 oldalas/456 élrekordos katalógust, és nem telepít Supabase SQL-t. A meglévő GitHub-repository forráskódja ebben a munkamenetben nem volt elérhető, ezért a lobbyhoz való közvetlen bekötést nem állítjuk késznek.
