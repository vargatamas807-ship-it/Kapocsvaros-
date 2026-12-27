# Kapocsváros – Alfa 36
## Parancsátjáró és jogosultsági kapu

Ez a modul a kliensről érkező játékparancsokat egységes, ellenőrizhető borítékba rendezi.
Ellenőrzi a kötelező mezőket, a szobát, a szerepkört, a várt állapotverziót és a parancsazonosítót.

**Fontos:** ez önálló, szerveroldali integrációra szánt segédmodul. Nem Supabase RPC,
nem hitelesítési rendszer, és nem bizonyítja, hogy az online játék már integrálva van.
A szerepköröket és az aktuális revision értéket megbízható szerveroldali állapotból
kell átadni, nem a kliens által megadott értékekből.

Futtatás: `npm test`
