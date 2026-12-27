# Integrációs jegyzet

## Mit lehet most biztonságosan használni?
- A `acceptSnapshot()` segít a régi/duplikált hálózati állapotok elutasításában.
- A `redactPrivateSnapshot()` kiszűri a megnevezett titkos tervmezőket a kliensnek szánt másolatból.
- A `CommandLedger` csak egyetlen futó JavaScript-folyamat memóriájában véd az ismételt parancsoktól.

## Amit ez a csomag NEM old meg
- A böngészőben futó redakció nem biztonsági határ: a titkos adatot már a szervernek sem szabad kiküldenie.
- A memóriabeli ledger újraindításkor elveszik, és több szerverpéldány között nem közös.
- Nincs benne hitelesített játékszabály-motor, lapkakatalógus, fa-geometriai pontozás, AI-döntéshozás vagy kész játékképernyő.
- Nincs éles Supabase RPC vagy adatbázis-migráció. A meglévő `supabase.sql` fájlt nem szabad ezzel felülírni.

## Következő integrációs lépés
A repository aktuális `app.js`, `index.html`, `style.css` és `supabase.sql` tartalmát külön ellenőrizni kell, majd a modulokat fokozatosan be lehet kötni. Előbb a repository fájljainak pontos másolata/ellenőrzése szükséges; addig ez a csomag külön staging mappa marad.
