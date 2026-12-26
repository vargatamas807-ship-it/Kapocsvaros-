# Kapocsváros alfa 19 – elhelyezési szabályellenőrző alap

## Elkészült
- Üres mező ellenőrzése.
- Él-szomszédság és átlós szomszédság külön kezelése.
- Normál lapkaelhelyezés alapellenőrzése.
- Polgármesteri eltérő tipp utáni mezőválasztás külön ellenőrzése.
- Színes oldalú bónuszlapka melletti él-szomszédos elhelyezés tiltása.
- Szabályprofil, amely külön jelöli az átiratból biztosan ismert és az értelmezésre szoruló részeket.

## Fontos értelmezési fenntartás
Az eltérő tipp utáni „csak átlósan érintkezzen” mondatot a motor jelenleg szigorúan úgy értelmezi, hogy az új mezőnek legyen legalább egy átlós kapcsolata, és egyetlen él-szomszédos kapcsolata se legyen. Ez óvatos technikai értelmezés, nem végleges szabálybizonyítás. A szabálykönyv ábrájával kell majd összevetni.

## Teszt
```bash
npm test
```
A hat teszt a normál szomszédságot, az átlós-only szabályt, a bónuszlapka tiltását és a hibás módokat ellenőrzi.

## Ami továbbra sem kész
A pontos lapkaél-illesztés, a 41 pontos hivatalos mintapélda és a bónuszlapkák összes forgatás-/oldalfüggő szabálya. A mostani modul ezért még nem teljes hivatalos játékszabály-motor.
