# nCore Makeup Extra

<a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/fokep.png"><img src="images/fokep.png" alt="Az nCore Makeup Extra torrentlistája Brutecore témával" width="840"></a>

Az **nCore Makeup Extra** egy userscript az nCore torrentböngészőjéhez. Az azonos IMDb-azonosítóhoz tartozó release-eket közös borító alá rendezi. A szélesebb elrendezésben a teljes release-nevek is olvashatók, a tiltólistával pedig elrejtheted, ami nem érdekel.

[![Telepítés](https://img.shields.io/badge/Telep%C3%ADt%C3%A9s-userscript-34713c?style=for-the-badge)](https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/makeup.user.js)

## Mi változik az oldalon?

- **Egységes szélesség az nCore főbb fülén.** A tartalmi panelek, a felső menü, a felhasználói sáv és a lábléc a Letöltés nézet szélességéhez igazodnak. A széles elrendezés a Főoldalon, a Kéréseknél, a Fórumon, a Wikin és a többi fő menüponton is működik.
- **Csoportosítás közös borítóval.** Az aktuális torrentlista azonos IMDb-azonosítójú release-ei egy helyen látszanak. A **Más verziók keresése** gombbal további release-eket tölthetsz be az adott tartalomhoz.
- **Szélesebb Név oszlop a torrentlistában.** A hosszú release-nevek szükség esetén több sorba törnek.
- **Lenyitható Egyéb verziók lista teljes release-nevekkel.** A torrent adatlapján a **Más verziók** melletti **Mutat** gomb nyitja meg a listát. A táblázat kitölti az adatlap szélességét, így a korábban rövidre vágott hosszú release-nevek is teljes egészükben olvashatók.
- **Borító nélküli találatok elrejtése.** A torrentböngésző **Tiltólista** paneljén pipáld be az azonos nevű jelölőnégyzetet, majd kattints a **Mentés** gombra. A szűrő alapból ki van kapcsolva. Ha egy IMDb-csoport legalább egy release-éhez van borító, a borítószűrő az egész csoportot meghagyja.
- **Szerkeszthető tiltólista.** A **Böngésző** fejléc jobb szélén nyisd meg a **Tiltólistát**, majd írj be soronként egy névrészletet vagy IMDb-azonosítót. A `Forma 1` például a `Forma.1` címrészletre is illeszkedik. A **Tartalom elrejtése** gomb az adott film vagy sorozat IMDb-azonosítója alapján rejti el a hozzá tartozó release-eket. A beállítás újratöltés után is megmarad. Egy tiltás visszavonásához töröld a hozzá tartozó sort, majd kattints a **Mentés** gombra.

**Tesztelve:** Brutecore témával.

## Képernyőképek

Kattints egy előnézetre a teljes méretű kép megnyitásához.

<table>
  <tr>
    <td width="50%" align="center" valign="top"><strong>Más verziók mutatása</strong><br><a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/mas-verziok-mutatasa.png"><img src="images/mas-verziok-mutatasa.png" alt="A torrent adatlapján lenyitott Egyéb verziók lista teljes release-nevekkel" width="350"></a></td>
    <td width="50%" align="center" valign="top"><strong>Csoportosított keresési találatok</strong><br><a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/csoportositott-keresesi-talalatok.png"><img src="images/csoportositott-keresesi-talalatok.png" alt="A Cliffhanger keresési találatai közös borítóval, teljes release-nevekkel" width="350"></a></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><strong>Más verziók keresése</strong><br><a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/mas-verziok-keresese.png"><img src="images/mas-verziok-keresese.png" alt="A torrentböngészőben egy IMDb-csoporthoz betöltött további release-ek" width="350"></a></td>
    <td width="50%" align="center" valign="top"><strong>Tiltólista szerkesztése</strong><br><a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/tiltolista-szerkesztese.png"><img src="images/tiltolista-szerkesztese.png" alt="A megnyitott Tiltólista szerkesztő IMDb-azonosítókkal és Mentés gombbal" width="350"></a></td>
  </tr>
</table>

## Telepítés

1. Telepítsd a Tampermonkey böngészőbővítményt. [Tampermonkey](https://www.tampermonkey.net/)
2. Kattints a fenti **Telepítés** gombra, és erősítsd meg a telepítést a bővítményben. [Userscriptfájl](https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/makeup.user.js)
3. Nyisd meg vagy töltsd újra az nCore torrentlistáját.

## Eredeti projekt

Az nCore Makeup Extra Victoare ncore-makeup userscriptjének önálló továbbfejlesztése. [Eredeti projekt](https://github.com/Victoare/ncore-makeup) · [MIT licenc](LICENSE)
