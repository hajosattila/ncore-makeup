# nCore Makeup Extra

Az **nCore Makeup Extra** egy userscript az nCore torrentböngészőjéhez. Az azonos IMDb-azonosítóhoz tartozó release-eket közös borító alá rendezi. A szélesebb elrendezésben a teljes release-nevek is olvashatók, a tiltólistával pedig elrejtheted, ami nem érdekel.

[![Telepítés](https://img.shields.io/badge/Telep%C3%ADt%C3%A9s-userscript-34713c?style=for-the-badge)](https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/makeup.user.js)

## Mi változik az oldalon?

- **Csoportosítás közös borítóval.** Az aktuális torrentlista azonos IMDb-azonosítójú release-ei egy helyen látszanak. A **Más verziók keresése** gombbal további változatokat kérhetsz le.
- **Több hely a teljes release-neveknek.** A torrentlista Név oszlopa és az adatlap **Egyéb verziók** táblája követi az ablak szélességét. A hosszú nevek szükség esetén több sorba törnek.
- **Szerkeszthető tiltólista.** A lista tetején a **Tiltólista** mezőbe soronként egy névrészletet vagy IMDb-azonosítót írhatsz. A `Forma 1` például a `Forma.1` címrészletre is illeszkedik. A **Csoport letiltása** gomb egy kattintással elrejti a teljes csoportot. A beállítás újratöltés után is megmarad. Egy tiltás visszavonásához töröld a hozzá tartozó sort, majd kattints a **Mentés** gombra.

## Telepítés

1. Telepítsd a Tampermonkey böngészőbővítményt. [Tampermonkey](https://www.tampermonkey.net/)
2. Kattints a fenti **Telepítés** gombra, és erősítsd meg a telepítést a bővítményben. [Userscriptfájl](https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/makeup.user.js)
3. Nyisd meg vagy töltsd újra az nCore torrentlistáját.

Ha a korábbi **nCore - makeup** példányról váltasz, a tiltólista sorait másold ki, majd kapcsold ki a régi scriptet a Tampermonkeyban. Telepítsd az **nCore Makeup Extra** változatot, és illeszd be a mentett sorokat az új példány tiltólistájába. A Makeup Extra a fork `main` ágáról kapja az automatikus frissítéseket, ha a bővítményben engedélyezted őket.

## Eredeti projekt

Az nCore Makeup Extra Victoare ncore-makeup userscriptjének önálló továbbfejlesztése. [Eredeti projekt](https://github.com/Victoare/ncore-makeup) · [MIT licenc](LICENSE)
