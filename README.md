# nCore Makeup+

Egy kis púder és szájfény az nCore-hoz. A Makeup+ Victoare eredeti ncore-makeup userscriptjének önálló továbbfejlesztése. [Eredeti projekt](https://github.com/Victoare/ncore-makeup)

Az eredeti IMDb-alapú, borítós csoportosítás és a többi verzió lekérése mellé szélesebb torrentlistát és adatlapot, teljes release-neveket, valamint szerkeszthető tiltólistát ad. A tiltólistával release-név alapján szűrhetsz, vagy egy kattintással elrejthetsz egy teljes IMDb-csoportot.

## Najó, de mit csinál

Jelenleg:  
- IMDB id-k alapján csoportosítja a torrent listában a találatokat és egy borítóval ellátott blokkba szervezi őket. (Csak azt tudja átcsoportosítani ami a listában van)
- Egy kattintással a listából le lehet kérdezni az adott filmhez az összes verziót. (a sorrendezés nem fog megegyezni az eredeti listával, és nem lesznek jelző ikonok, viszont ugyanúgy le lehet kérni a részletes adatokat a névre kattintva és könyvjelzőzni is lehet)
- A böngésző és a torrent adatlapja szélesebb helyet kap. A Név oszlopban a teljes release-nevek megjelennek, szükség esetén több sorban.
- A böngésző tetején a **Tiltólista** mezőbe soronként egy kulcsszót vagy IMDb-azonosítót írhatsz. A kulcsszó a release-névben keres, kis- és nagybetűtől, ékezetektől és a címben használt elválasztójelektől függetlenül. Például a `Forma 1` az `Forma.1` címrészletre is illeszkedik. A `Csoport letiltása` gomb hozzáadja az IMDb-azonosítót, és elrejti a teljes csoportot. Egy tiltás visszavonásához töröld a megfelelő sort, majd mentsd a listát. A beállítás a userscriptkezelőben tárolódik.
- A lista rendezési elve (ha csak nincs külön a rendezés az oldalon módosítva): az egyes csoportban lévő legrégebbi elem dátuma szerint rendez csökkenőben, így hiába jön egy újabb release egy filmhez, az nem fog a lista elejére ugrani. Az oka, hogy könnyeb legyen kiszúrni az újonnan érkezett filmeket.

Eredeti:  
![Eredeti](/images/Original.png)

Csoportosított:  
![Makeup](/images/Grouped.png)

## Akarom, hogyan?

Kell valamilyen userscript támogatás, pl [Tampermonkey](https://www.tampermonkey.net/) ami mindenféle böngészőhöz elérhető. (fejlesztve/tesztelve jelenleg Chrome alatt van) 
Ha megvan, akkor klikk erre a linkre:  
https://raw.githubusercontent.com/hajosattila/ncore-makeup/main/makeup.user.js

## Kipróbáltam, szétesik az oldal

Az alap témával és brutecore-al van leginkább fejlesztve/tesztelve/használva, ezért simán előfordulhatnak hibák főleg más témáknál.  
Lehet jelezni itt az issueknál vagy méginkább egy jó pull-request-el ;)

## Tampermonkey - "This script was not executed yet"

Úgy tűnik, hogy az 5.0.0 frissítés után csak akkor tudja futtatni a scriptet a tampermonkey ha a developer mód be van kapcsolva az extensionoknál.\
chrome://extensions oldalon jobb felül "Developer mode".\
Nem teljesen tudom, hogy ez milyen kockázatokat rejt, mindenki saját felelősséggel használja.\
Több infó: https://www.tampermonkey.net/faq.php?locale=en#Q209
