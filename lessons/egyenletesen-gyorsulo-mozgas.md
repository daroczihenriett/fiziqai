---
sidebar_position: 1
title: Egyenletesen gyorsuló mozgás (demo)
topic: Mechanika
<<<<<<< HEAD
status: published
=======
draft: false
>>>>>>> 848ccff4addb01a92952ad64b4c42ecb604d0271
---

A lejtőn leguruló golyó egyre gyorsabban halad. De van-e ebben a gyorsulásban szabály? Van, és nemcsak kiszámolni lehet, hanem **meghallani** is.

## Hallgasd meg a gyorsulást!

A lejtő mentén öt csengő áll, és a leguruló golyó mindegyiket megszólaltatja. Indítsd el, és figyeld a ritmust!

::simulation[/simulations/galilei-lejto.txt]

:::experiment[Mit hallasz?]
1. Indítsd el a golyót a **négyzetes** elrendezéssel! Milyen ritmusban szólnak a csengők?
2. Válts **egyenlő távolságra**! Mi változott a ritmusban?
3. Csökkentsd a lejtő hajlásszögét! Lassabb lett a golyó, de egyenletes maradt-e a négyzetes elrendezés ritmusa?
:::

Ha a csengők egyenlő távolságra vannak egymástól, egyre sűrűbben szólalnak meg, hiszen a golyó gyorsul. A négyzetes elrendezésben viszont **egyenletes ritmust** hallunk: a golyó mindig ugyanannyi idő alatt ér a következő csengőhöz, pedig egyre nagyobb utat kell megtennie.

Nézzük meg, hol állnak ilyenkor a csengők:

| Csengő | Távolság a starttól | Hányszorosa az elsőnek? |
| :----: | :-----------------: | :---------------------: |
|   1.   |        8 cm         |        1 = 1 · 1        |
|   2.   |        32 cm        |        4 = 2 · 2        |
|   3.   |        72 cm        |        9 = 3 · 3        |
|   4.   |       128 cm        |       16 = 4 · 4        |
|   5.   |       200 cm        |       25 = 5 · 5        |

Kétszer annyi idő alatt tehát négyszer, háromszor annyi idő alatt kilencszer akkora utat tesz meg a golyó.

## A törvény

A **gyorsulás** megmutatja, mennyivel változik a sebesség egységnyi idő alatt:

$$a = \frac{\Delta v}{\Delta t}$$

Mértékegysége a $\mathrm{m/s^2}$. Ha a golyó gyorsulása $1,81\ \mathrm{m/s^2}$, akkor a sebessége másodpercenként $1,81\ \mathrm{m/s}$-mal nő. Az egyenes vonalú mozgás akkor **egyenletesen gyorsuló**, ha a gyorsulás végig ugyanakkora.

:::theorem[Négyzetes úttörvény]
Ha egy test álló helyzetből indul, és egyenletesen gyorsul, akkor a megtett út az eltelt idő **négyzetével** arányos:

$$s = \frac{a}{2}\, t^2$$

A sebessége közben egyenletesen nő:

$$v = a\, t$$

Itt $s$ a megtett út, $v$ a sebesség, $a$ a gyorsulás, $t$ pedig az indulás óta eltelt idő.
:::

:::example[Miért pont a négyzetével?]
Ha a golyó kétszer annyi ideig gurul, két dolog is történik:

- **kétszer annyi ideje** van haladni,
- és közben az **átlagsebessége is kétszer akkora**, hiszen álló helyzetből indulva kétszer akkora végsebességre gyorsul.

Kétszer annyi idő, kétszer akkora átlagsebességgel: $2 \cdot 2 = 4$-szer akkora út.
:::

## Honnan jön a képlet?

Rajzoljuk fel, hogyan nő a golyó sebessége a 15°-os lejtőn!

:::chart[A golyó sebessége az idő függvényében]{area}
| t (s) | v (m/s) |
| ----- | ------- |
| 0     | 0       |
| 0,30  | 0,54    |
| 0,59  | 1,08    |
| 0,89  | 1,62    |
| 1,19  | 2,15    |
| 1,49  | 2,69    |
:::

A sebesség–idő grafikon alatti (színezett) **terület** a megtett utat adja meg. Itt ez egy háromszög, amelynek az alapja $t$, a magassága pedig $v = a\,t$:

$$s = \frac{t \cdot v}{2} = \frac{t \cdot a\,t}{2} = \frac{a}{2}\, t^2$$

Ha a megtett utat ábrázoljuk, már nem egyenest, hanem **parabolát** kapunk. Az első pont az indulást, a többi az öt csengőt jelöli:

:::chart[A golyó által megtett út az idő függvényében]{smooth}
| t (s) | s (m) |
| ----- | ----- |
| 0     | 0     |
| 0,30  | 0,08  |
| 0,59  | 0,32  |
| 0,89  | 0,72  |
| 1,19  | 1,28  |
| 1,49  | 2,00  |
:::

:::extra[A páratlan számok szabálya]
Számoljuk ki, mekkora utat tesz meg a golyó a starttól az első csengőig, majd onnan csengőtől csengőig!

8 cm, 24 cm, 40 cm, 56 cm, 72 cm

Ezek aránya $1 : 3 : 5 : 7 : 9$, vagyis éppen a páratlan számok. Ez nem véletlen: két szomszédos négyzetszám különbsége mindig páratlan.

$$n^2 - (n-1)^2 = 2n - 1$$
:::

:::extra[Miért éppen 1,81 m/s² a golyó gyorsulása?]
Ha egy test súrlódás nélkül **csúszik** le az $\alpha$ hajlásszögű lejtőn, a gyorsulása

$$a = g \sin\alpha = 9,81\ \mathrm{\frac{m}{s^2}} \cdot \sin 15^\circ \approx 2,54\ \mathrm{\frac{m}{s^2}}$$

A golyó azonban **gördül**: nemcsak haladnia kell egyre gyorsabban, hanem forognia is. Ezért lassabban gyorsul. Tömör, tisztán gördülő golyónál

$$a = \frac{5}{7}\, g \sin\alpha \approx 1,81\ \mathrm{\frac{m}{s^2}}$$

A tömeg és a golyó mérete egyik képletben sem szerepel, tehát a nehezebb golyó sem ér le hamarabb.
:::

## Galilei és a lejtő

A szabadon eső test túl gyors ahhoz, hogy stopper nélkül megmérjük a mozgását. Galilei ezért lejtőn gurított le egy bronzgolyót: ott ugyanúgy egyenletesen gyorsul, csak sokkal lassabban. Az időt vízzel mérte. Amíg a golyó gurult, egy edényből vékony sugárban folyt a víz egy pohárba, és az összegyűlt víz súlya mutatta meg, mennyi idő telt el. A kísérletet 1638-ban megjelent könyvében [írta le](https://galileoandeinstein.phys.virginia.edu/lectures/gal_accn96.htm).

![Freskó: Galilei egy hosszú lejtőn mutatja be a kísérletét a köré gyűlt embereknek](/images/galilei-lejto-fresko.jpg)
*Galilei bemutatja a lejtős kísérletet, Giuseppe Bezzuoli 19. századi freskója. Fotó: [sailko](https://commons.wikimedia.org/wiki/File:Galileo_mentre_dimostra_la_legge_di_caduta_dei_gravi_%28Giuseppe_Bezzuoli%29.JPG), [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/), kivágat.*

A csengős lejtő későbbi ötlet: a 19. század elején készült Firenzében, hogy szemléltesse Galilei törvényét. Az eredeti ma a [Museo Galileo](https://catalogue.museogalileo.it/object/InclinedPlane.html) gyűjteményében látható. Arra nincs bizonyíték, hogy maga Galilei is használt volna csengőket.

## Kidolgozott feladatok

:::exercise[Mennyi idő alatt ér le a golyó?]
A 15°-os, 2 m hosszú lejtőn a golyó gyorsulása $1,81\ \mathrm{m/s^2}$. Mennyi idő alatt ér le, és mekkora lesz a sebessége a lejtő alján?
:::

:::solution
1. **Adatok:** $s = 2\ \mathrm{m}$, $a = 1,81\ \mathrm{m/s^2}$. A golyó álló helyzetből indul.

2. **Az idő** a négyzetes úttörvényből fejezhető ki:

   $$s = \frac{a}{2}\, t^2 \quad\Rightarrow\quad t = \sqrt{\frac{2s}{a}}$$

   $$t = \sqrt{\frac{2 \cdot 2\ \mathrm{m}}{1,81\ \mathrm{m/s^2}}} \approx 1,49\ \mathrm{s}$$

3. **A végsebesség:**

   $$v = a\,t = 1,81\ \mathrm{\frac{m}{s^2}} \cdot 1,49\ \mathrm{s} \approx 2,7\ \mathrm{\frac{m}{s}}$$

4. **Ellenőrzés:** a szimuláció is 1,49 s futási időt ír ki 15°-nál.
:::

:::exercise[Induló villamos]
Egy villamos álló helyzetből indulva 8 s alatt gyorsul fel 36 km/h sebességre. Mekkora a gyorsulása, és mekkora utat tesz meg eközben, ha egyenletesen gyorsul?
:::

:::solution
1. **Váltsuk át a sebességet:** $v = 36\ \mathrm{km/h} = 10\ \mathrm{m/s}$, mert $1\ \mathrm{m/s} = 3,6\ \mathrm{km/h}$.

2. **A gyorsulás:**

   $$a = \frac{\Delta v}{\Delta t} = \frac{10\ \mathrm{m/s}}{8\ \mathrm{s}} = 1,25\ \mathrm{\frac{m}{s^2}}$$

3. **A megtett út:**

   $$s = \frac{a}{2}\, t^2 = \frac{1,25\ \mathrm{m/s^2}}{2} \cdot (8\ \mathrm{s})^2 = 40\ \mathrm{m}$$

4. **Ellenőrzés:** az átlagsebesség a végsebesség fele, $5\ \mathrm{m/s}$. Ezzel 8 s alatt valóban $40\ \mathrm{m}$ a megtett út.
:::

:::exercise[Hová kerüljön a hatodik csengő?]
Meghosszabbítjuk a lejtőt, és felszerelünk egy hatodik csengőt is. Hová tegyük, hogy a ritmus egyenletes maradjon?
:::

:::solution
1. **Mit tudunk?** Az első csengő 8 cm-re van a starttól, és az egyenletes ritmushoz a hatodiknak hatszor annyi idő múlva kell megszólalnia, mint az elsőnek.

2. **Hatszor annyi idő** alatt a golyó $6^2 = 36$-szor akkora utat tesz meg:

   $$s_6 = 36 \cdot 8\ \mathrm{cm} = 288\ \mathrm{cm}$$

3. **Válasz:** a hatodik csengőt a starttól 2,88 m-re, vagyis az ötödik után 88 cm-rel kell elhelyezni. A gyorsulást nem is kellett ismernünk.
:::

## Ellenőrizd magad!

:::question
Egy álló helyzetből induló, egyenletesen gyorsuló test az első másodpercben 2 m utat tesz meg. Mekkora utat tesz meg összesen az első 3 másodperc alatt?

- [ ] 6 m
- [ ] 9 m
- [x] 18 m
- [ ] 54 m

Háromszor annyi idő alatt $3^2 = 9$-szer akkora utat tesz meg: $9 \cdot 2\ \mathrm{m} = 18\ \mathrm{m}$.
:::

:::question
Mit hallunk, ha a csengők **egyenlő távolságra** vannak egymástól a lejtőn?

- [ ] Egyenletes ritmust.
- [x] Egyre sűrűbben szólnak a csengők.
- [ ] Egyre ritkábban szólnak a csengők.
- [ ] A lejtő hajlásszögétől függ, hogy sűrűbben vagy ritkábban szólnak.

A golyó egyre gyorsabb, ezért ugyanakkora távolságot egyre rövidebb idő alatt tesz meg.
:::

:::question
Mit ad meg a sebesség–idő grafikon alatti terület?

- [ ] a gyorsulást
- [ ] az átlagsebességet
- [x] a megtett utat
- [ ] az eltelt időt

A gyorsulást a grafikon **meredeksége** mutatja meg, a megtett utat pedig a grafikon alatti **terület**.
:::

:::question
Egy álló helyzetből induló, egyenletesen gyorsuló test az első másodpercben 1 m utat tesz meg. Mekkora utat tesz meg a **harmadik** másodpercben?

- [ ] 3 m
- [x] 5 m
- [ ] 8 m
- [ ] 9 m

Az első 3 másodpercben összesen 9 m, az első 2 másodpercben 4 m utat tesz meg. A harmadik másodpercre $9\ \mathrm{m} - 4\ \mathrm{m} = 5\ \mathrm{m}$ jut.
:::

## Nézd meg, próbáld ki!

[Egyenes vonalú egyenletesen változó mozgás (Nemár Matek)](https://www.youtube.com/watch?v=qt88NeZqJow)

[Galilei golyópályája, angolul (Bruce Yeany)](https://www.youtube.com/watch?v=kjx0vECLxgg)

A következő szimulációban nyisd meg a *Gyorsulás* részt, pipáld be a *Sebesség* négyzetet, és állítsd a *Súrlódás* csúszkáját *nincs* állásba! Figyeld meg, hogyan nő a sebesség, amíg állandó erővel tolod a ládát:

[Erők és mozgás: alapok](https://phet.colorado.edu/hu/simulations/forces-and-motion-basics)

További olvasnivaló és kipróbálható kísérlet:

- [Galilei-lejtő a GeoGebrán](https://www.geogebra.org/m/HFB4R3Dj)
- [A csengős lejtő a firenzei Museo Galileóban](https://catalogue.museogalileo.it/object/InclinedPlane.html) (angolul)
