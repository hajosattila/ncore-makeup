# nCore Makeup Extra

<a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/fokep.png"><img src="images/fokep.png" alt="Az nCore Makeup Extra torrentlistája Brutecore témával" width="840"></a>

Az **nCore Makeup Extra** egy userscript az nCore torrentböngészőjéhez. Az azonos IMDb-azonosítóhoz tartozó release-eket közös borító alá rendezi. A szélesebb elrendezésben a teljes release-nevek is olvashatók, a tiltólistával pedig elrejtheted, ami nem érdekel.

[![Telepítés](https://img.shields.io/badge/Telep%C3%ADt%C3%A9s-userscript-34713c?style=for-the-badge)](https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/makeup.user.js)

> [!IMPORTANT]
> A script egyelőre csak az **nDefault**, az **nCold**, az **nSpring** és a **Brutecore** témát támogatja. A script minden oldalbetöltéskor automatikusan felismeri a témát. Témaváltás után töltsd újra az oldalt.

## Mi változik az oldalon?

- **Borítós IMDb-csoportosítás.** Egy film vagy sorozat kiadásai közös borító alatt jelennek meg.
- **Szélesebb nCore-felület.** A főbb fülek egységes szélességet kapnak, a torrentlistában pedig a teljes release-nevek olvashatók.
- **Más verziók egy kattintással.** A torrentlistából további kiadásokat tölthetsz be, az adatlapon pedig a **Mutat** gomb szélesebb **Egyéb verziók** listát nyit meg.
- **Szerkeszthető tiltólista.** Névrészlet vagy IMDb-azonosító alapján szűrhetsz, és egy kattintással elrejthetsz egy teljes IMDb-csoportot. Az **Elrejtve** számláló a saját tiltólistád találatait jelzi.
- **Borító nélküli találatok elrejtése.** Opcionális szűrő a **Tiltólista** panelen.
- **Makeup kapcsoló.** Az oldal fejlécében egy kattintással válthatsz az eredeti és a módosított nézet között.
- **Köszönöm gomb és lenyitható névlista.** A torrent adatlapján a köszönetet mondók listája alapból össze van csukva.

## Képernyőképek

Kattints egy előnézetre a teljes méretű kép megnyitásához.

<table>
  <tr>
    <td width="50%" align="center" valign="top"><strong>Más verziók mutatása</strong><br><a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/mas-verziok-mutatasa.png"><img src="images/mas-verziok-mutatasa.png" alt="A torrent adatlapján lenyitott Egyéb verziók lista teljes release-nevekkel" width="350"></a></td>
    <td width="50%" align="center" valign="top"><strong>Csoportosított keresési találatok</strong><br><a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/csoportositott-keresesi-talalatok.png"><img src="images/csoportositott-keresesi-talalatok.png" alt="A Cliffhanger keresési találatai közös borítóval, teljes release-nevekkel" width="350"></a></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><strong>Más verziók keresése</strong><br><a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/mas-verziok-keresese.png"><img src="images/mas-verziok-keresese.png" alt="A torrentböngészőben egy IMDb-csoporthoz betöltött további release-ek" width="350"></a></td>
    <td width="50%" align="center" valign="top"><strong>Tiltólista szerkesztése</strong><br><a href="https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/images/tiltolista-es-boritoszuro.png"><img src="images/tiltolista-es-boritoszuro.png" alt="A Tiltólista szerkesztő IMDb-azonosítókkal és bekapcsolt borítószűrővel" width="350"></a></td>
  </tr>
</table>

## Telepítés

1. Telepítsük a [**Violentmonkey**](https://violentmonkey.github.io/) vagy a [**Tampermonkey**](https://www.tampermonkey.net/) böngészőbővítményt.
2. A [telepítési linkre](https://raw.githubusercontent.com/hajosattila/ncore-makeup-extra/main/makeup.user.js) kattintva adjuk hozzá a userscriptet.
3. Az nCore profilbeállításaiban válasszuk az **nDefault**, az **nCold**, az **nSpring** vagy a **Brutecore** témát. A script automatikusan felismeri a beállított témát.
4. Nyissuk meg vagy töltsük újra az oldalt.

## Eredeti projekt

Az nCore Makeup Extra Victoare ncore-makeup userscriptjének önálló továbbfejlesztése.

[Eredeti projekt](https://github.com/Victoare/ncore-makeup) · [MIT licenc](LICENSE)
