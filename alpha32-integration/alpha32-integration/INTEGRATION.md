# Integrációs szerződés – Alfa 36

A `validateCommandEnvelope(envelope, trustedContext)` hívást kizárólag megbízható
szerveroldali útvonalon használd.

A `trustedContext` értékeit a szerver állítsa elő:
- `roomId`: a cél szoba azonosítója
- `actorId`: hitelesített felhasználó
- `role`: szerveroldali tagsági adatból (`host` vagy `player`)
- `currentRevision`: a szerver által tárolt aktuális állapotverzió

A kliens `role` vagy `currentRevision` mezőjét soha ne fogadd el hiteles adatként.
A kapu csak validál; nem tárol állapotot, nem biztosít tranzakciót és nem helyettesíti
az adatbázis jogosultsági szabályait. Az idempotenciát továbbra is adatbázisban,
egyedi `commandId` korlátozással kell biztosítani.

Siker esetén a visszatérő `command` biztonságosan továbbítható a tényleges
játékmotor parancskezelőjének további validálásra.
