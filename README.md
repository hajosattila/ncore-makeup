# nCore Makeup Extra

<a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/test/images/fokep.png"><img src="images/fokep.png" alt="Az nCore Makeup Extra torrentlistája Brutecore témával" width="840"></a>

Az **nCore Makeup Extra** egy userscript az nCore torrentböngészőjéhez. Az azonos IMDb-azonosítóhoz tartozó release-eket közös borító alá rendezi. A szélesebb elrendezésben a teljes release-nevek is olvashatók, a tiltólistával pedig elrejtheted, ami nem érdekel.

[![Telepítés](https://img.shields.io/badge/Telep%C3%ADt%C3%A9s-userscript-34713c?style=for-the-badge)](https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/test/makeup.user.js)

## Mi változik az oldalon?

- **Csoportosítás közös borítóval.** Az aktuális torrentlista azonos IMDb-azonosítójú release-ei egy helyen látszanak. A **Más verziók keresése** gombbal további release-eket tölthetsz be az adott tartalomhoz.
- **Szélesebb Név oszlop a torrentlistában.** A hosszú release-nevek szükség esetén több sorba törnek.
- **Lenyitható Egyéb verziók lista teljes release-nevekkel.** A torrent adatlapján a **Más verziók** melletti **Mutat** gomb nyitja meg a listát. A táblázat kitölti az adatlap szélességét, így a korábban rövidre vágott hosszú release-nevek is teljes egészükben olvashatók.
- **Szerkeszthető tiltólista.** A **Böngésző** fejléc jobb szélén nyisd meg a **Tiltólistát**, majd írj be soronként egy névrészletet vagy IMDb-azonosítót. A `Forma 1` például a `Forma.1` címrészletre is illeszkedik. A **Tartalom elrejtése** gomb az adott film vagy sorozat IMDb-azonosítója alapján rejti el a hozzá tartozó release-eket. A beállítás újratöltés után is megmarad. Egy tiltás visszavonásához töröld a hozzá tartozó sort, majd kattints a **Mentés** gombra.

**Tesztelve:** Brutecore témával.

## Telepítés

Ez a `test` ág külön **nCore Makeup Extra (teszt)** néven települ. Kipróbáláskor kapcsold ki a stabil példányt a userscriptkezelőben. A tesztkiadás szélességét a Letöltés nézethez igazítottam a többi fülön is.

1. Telepítsd a Tampermonkey böngészőbővítményt. [Tampermonkey](https://www.tampermonkey.net/)
2. Kattints a fenti **Telepítés** gombra, és erősítsd meg a telepítést a bővítményben. [Userscriptfájl](https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/test/makeup.user.js)
3. Nyisd meg vagy töltsd újra az nCore torrentlistáját.

## Eredeti projekt

Az nCore Makeup Extra Victoare ncore-makeup userscriptjének önálló továbbfejlesztése. [Eredeti projekt](https://github.com/Victoare/ncore-makeup) · [MIT licenc](LICENSE)
