---
sidebar_position: 2
title: Egyenes vonalú mozgások
topic: Mechanika
status: in-progress
---

A mozgás leírásán azt értjük, hogy a test helyét kívánjuk minden pillanatban megadni egy másik testhez viszonyítva.

- **Mozgások:** egyenes vonalú egyenletes mozgás, egyenes vonalú egyenletesen változó mozgás
- **Fogalmak:** vonatkoztatási rendszer, helyvektor, elmozdulásvektor, út, sebességvektor, átlagsebesség, gyorsulás
- **A mozgást jellemző grafikonok:** út-idő, sebesség-idő grafikon, kapcsolatuk

## A mozgás leírása

A **vonatkoztatási pont** az a másik, kitüntetett test, amelyhez a többi helyét viszonyítjuk.

:::example[Mozgok, ha ülök a széken?]
A mozgás és a nyugalom is viszonylagos (relatív) állapotok, vagyis a vonatkoztatástól függenek. Például ülök a széken, de a Föld forog, azonban az is a Nap körül kering, ami meg a Tejútrendszerben…
:::

A testek elhelyezkedését, elmozdulását úgy tudjuk számszerű adatokkal leírni, ha a kitüntetett ponthoz mint origóhoz egy koordináta-rendszert rendelünk, amelyet a továbbiakban **vonatkoztatási rendszernek** nevezünk. Ebben már minden egyes pont helyzete megadható egy, az origóból az adott pontba húzott **helyvektorral**, amelynek jelölése: $\mathbf{r}$.

A mozgás tehát azt jelenti, hogy a test helyzete változik a vonatkoztatási rendszerhez viszonyítva. Ez a koordináta-rendszerben a helyvektor megváltozását jelenti. A változás szintén vektormennyiség, jelölése $\Delta\mathbf{r}$, és a fizikában elmozdulásnak nevezzük. Az **elmozdulásvektor** tehát a kiindulási pontból a végpontba mutató vektor (irányított szakasz).

![Koordináta-rendszerben a kiindulási pontba az r1, az érkezési pontba az r2 helyvektor mutat, a kettőt a Δr elmozdulásvektor köti össze](/images/helyvektor-es-elmozdulas.svg)
*A helyvektorok és az elmozdulásvektor*

:::theorem[Pálya, megtett út, elmozdulás]
A mozgás **pályája** az a (térbeli, síkbeli) pontsor, amelyen a test végighalad.

A **megtett út** a pálya vizsgált szakasza. Jele $s$ (spatium), SI-mértékegysége a méter (m).

$$\text{pálya} \geq \text{megtett út} \geq \text{elmozdulás}$$
:::

![Egy görbe pályán az A és B pont közötti rész a megtett út, a két pontot összekötő egyenes nyíl az elmozdulás](/images/palya-ut-elmozdulas.svg)
*A pálya, a megtett út és az elmozdulás*

Azt, hogy egy test hogyan mozog az általunk megválasztott vonatkoztatási ponthoz képest, jól szemléltethetjük az úgynevezett **hely-idő grafikonon**. Ez a grafikon több értékes információt hordoz a test mozgásáról: megadja, hogy a test mikor van nyugalomban, mikor mozog gyorsabban, illetve lassabban.

:::chart[Mozgó test hely-idő grafikonja (distance-time)]
| t (perc) | d (m) |
| --- | --- |
| 0 | 0 |
| 10 | 0 |
| 15 | 1000 |
| 25 | 1000 |
| 35 | 700 |
:::

Egyenes vonalú mozgások során azokat a mozgásokat vizsgáljuk, ahol a mozgás pályája egyenes:

- egyenes vonalú egyenletes mozgás,
- egyenes vonalú egyenletesen változó mozgás,
- egyenes vonalú változó mozgás.

## Egyenes vonalú egyenletes mozgás

:::experiment[Mikola-cső]
A Mikola-csővel végzett kísérlet során megfigyelhetjük, hogy a buborék egyenlő idő alatt egyenlő utat tesz meg. Kétszer, háromszor hosszabb idő alatt a buborék által megtett út is kétszer, háromszor nagyobb. Ebből arra következtetünk, hogy a buborék által megtett út és az út megtételéhez szükséges idő között egyenes arányosság van: $s \sim t$.
:::

Ha két mennyiség egymással egyenesen arányos, akkor a kettő hányadosa egy állandót határoz meg. Ennél a mozgásnál az út és az idő hányadosa által meghatározott fizikai mennyiséget **sebességnek** nevezzük. Jele $v$ (velocity), képlete és mértékegysége:

$$v = \frac{s}{t} \qquad [v] = 1\ \mathrm{\frac{m}{s}} = 3,6\ \mathrm{\frac{km}{h}}$$

Ha a Mikola-csövet meredekebbre állítjuk, akkor a buborék gyorsabban halad, azonban az $s/t$ hányados továbbra is állandó, csak az értéke nagyobb.

:::theorem[Egyenes vonalú egyenletes mozgás]
Az egyenes mentén történő mozgást **egyenes vonalú egyenletes mozgásnak** nevezzük, ha az $s/t$ hányados értéke állandó a mozgás alatt, függetlenül a választott időtartamtól.
:::

A **sebesség** vektormennyiség, amelynek nagysága és iránya van.

Egyenes vonalú egyenletes mozgásnál az út-idő grafikon az origóból kiinduló félegyenes.

:::chart[Út-idő grafikon, például 2 m/s sebességnél]
| t (s) | s (m) |
| --- | --- |
| 0 | 0 |
| 1 | 2 |
| 2 | 4 |
| 3 | 6 |
| 4 | 8 |
:::

A mozgás állandó mennyisége a sebesség, ezért a sebesség-idő grafikon az időtengellyel párhuzamos egyenes. A sebesség-idő grafikon alatti terület mérőszáma a megtett út mérőszámával egyezik meg: $s = v \cdot t$.

:::chart[Sebesség-idő grafikon, például 2 m/s sebességnél: a színezett terület a megtett út]{area}
| t (s) | v (m/s) |
| --- | --- |
| 0 | 2 |
| 1 | 2 |
| 2 | 2 |
| 3 | 2 |
| 4 | 2 |
:::

:::theorem[Az egyenes vonalú egyenletes mozgás dinamikai feltétele]
Egy test akkor végez egyenes vonalú egyenletes mozgást, ha a testre ható erők eredője nulla.
:::

## Átlagsebesség

A mindennapokban a testek nem mindig ugyanakkora sebességgel mozognak, például egy futó nem állandó sebességgel futja le a távot.

:::chart[Példa: egy futó sebessége, ha közben kétszer tempót vált]{area}
| t (s) | v (m/s) |
| --- | --- |
| 0 | 3 |
| 10 | 3 |
| 10 | 6 |
| 20 | 6 |
| 20 | 2,5 |
| 28 | 2,5 |
:::

Az átlagsebesség az a képzeletbeli sebesség, amellyel ha a test mozogna, ugyanannyi idő alatt ugyanannyi utat tenne meg, mint váltakozó sebességgel.

:::theorem[Átlagsebesség]
Az **átlagsebesség** a mozgás gyorsaságát jellemző fizikai mennyiség:

$$v_\text{átlag} = \frac{\text{összes megtett út}}{\text{eltelt teljes idő}} = \frac{s}{t}$$

Mértékegysége:

$$[v] = 1\ \mathrm{\frac{m}{s}} = \frac{1000\ \mathrm{m}}{1000\ \mathrm{s}} = \frac{3600\ \mathrm{m}}{3600\ \mathrm{s}} = \frac{3,6\ \mathrm{km}}{1\ \mathrm{h}} = 3,6\ \mathrm{\frac{km}{h}}$$
:::

Az egyenletes mozgás az a mozgás, amelynek az átlagsebessége mindig ugyanaz, nem változik a mozgás során.

## Egyenes vonalú egyenletesen változó mozgás

:::experiment[Galilei-lejtő]
A Galilei-lejtő segítségével lehet szemléltetni az egyenes vonalú egyenletesen változó mozgást. Ennek több elrendezése is ismert:

- Négy párhuzamos pályán négy golyót indítunk el, amelyek az útjuk során csengőket szólaltatnak meg. A csengők 1 : 4 : 9 : 16 arányú távolságokban vannak elhelyezve. A golyókat egyszerre elindítva úgy halljuk, hogy egyenlő időközönként koppannak a golyók a saját csengőjükhöz.
- Egy lejtőn egy golyót indítunk el, ahol egyenlő távolságokra helyezzük a csengőket. Miután elindítottuk a golyót, a csengések közötti szünetek egyre rövidülnek.
- Egy lejtőn egy golyót indítunk el, amelynek az útja során 1 : 4 : 9 : 16 arányú távolságokban vannak csengők elhelyezve. A golyó elindítása után egyenletes időközönként halljuk a csengőket megszólalni.
:::

::simulation[/simulations/galilei-lejto.html.txt]

Tehát a golyó sebessége nem állandó, hiszen egyenlő időegység alatt egyre nagyobb utakat tesz meg (minden egyes szakaszt egyre nagyobb átlagsebességgel tesz meg). A megtett út az idő négyzetével arányos.

:::theorem[Gyorsulás]
Az egyenes vonalú egyenletesen változó mozgás állandó mennyisége a **gyorsulás**. A gyorsulás számértéke megmutatja, hogy egy másodperc alatt mennyivel változik meg a test sebessége. Jele $a$ (acceleration), képlete és mértékegysége:

$$a = \frac{\Delta v}{\Delta t} = \frac{v_2 - v_1}{\Delta t} \qquad [a] = 1\ \frac{\mathrm{m/s}}{\mathrm{s}} = 1\ \mathrm{\frac{m}{s^2}}$$

A gyorsulás vektormennyiség, amelynek nagysága és iránya van.
:::

Az egyenletesen változó mozgás út-idő grafikonja egy fél parabola.

:::chart[Út-idő grafikon, például 2 m/s² gyorsulásnál]{smooth}
| t (s) | s (m) |
| --- | --- |
| 0 | 0 |
| 1 | 1 |
| 2 | 4 |
| 3 | 9 |
| 4 | 16 |
:::

Az egyenletesen változó mozgás sebesség-idő grafikonja az origóból kiinduló félegyenes.

:::chart[Sebesség-idő grafikon, például 2 m/s² gyorsulásnál]{area}
| t (s) | v (m/s) |
| --- | --- |
| 0 | 0 |
| 1 | 2 |
| 2 | 4 |
| 3 | 6 |
| 4 | 8 |
:::

A sebesség-idő grafikon alatti terület mérőszáma a megtett úttal egyezik meg:

$$s = \frac{v_t \cdot t}{2} = \frac{a \cdot t \cdot t}{2} = \frac{a}{2} \cdot t^2$$

Ilyen esetben az átlagsebesség $v_\text{átlag} = \frac{v_t}{2}$.

Az egyenletesen változó mozgás gyorsulás-idő grafikonja az időtengellyel párhuzamos egyenes. A grafikon alatti terület mérőszáma a $t$ idő alatt bekövetkező sebességváltozás mérőszámával egyezik meg.

:::chart[Gyorsulás-idő grafikon, például 2 m/s² gyorsulásnál]{area}
| t (s) | a (m/s²) |
| --- | --- |
| 0 | 2 |
| 1 | 2 |
| 2 | 2 |
| 3 | 2 |
| 4 | 2 |
:::

## Pillanatnyi sebesség

:::theorem[Pillanatnyi sebesség]
**Pillanatnyi sebességnek** nevezzük a nagyon rövid időhöz tartozó átlagsebességet. Pillanatnyi sebességnek nevezzük a testeknek azt a sebességét, amellyel a test akkor folytatná mozgását, ha a rá ható összes erő megszűnne. Jele $v_\text{pill}$ vagy $v_t$.
:::

Egyenletesen változó mozgás esetén a pillanatnyi sebességet megkapjuk, ha a test kezdősebességéhez hozzáadjuk a $t$ idő alatt bekövetkező sebességváltozást:

$$v_\text{pill} = v_0 + a \cdot t$$

## Ha a testnek kezdősebessége is van

:::chart[Kezdősebességgel induló, egyenletesen gyorsuló mozgás sebesség-idő grafikonja (például 2 m/s kezdősebességnél és 1 m/s² gyorsulásnál)]{area}
| t (s) | v (m/s) |
| --- | --- |
| 0 | 2 |
| 1 | 3 |
| 2 | 4 |
| 3 | 5 |
| 4 | 6 |
:::

A grafikonon $v_0 = 2\ \mathrm{m/s}$, $t = 4\ \mathrm{s}$ és $v_t = 6\ \mathrm{m/s}$.

A gyorsítási szakasz végére elért maximális sebesség:

$$v_t = v_0 + a \cdot t$$

A sebesség-idő grafikon alatti terület mérőszáma a megtett úttal egyezik meg (trapéz területe):

$$s = \frac{(v_0 + v_t) \cdot t}{2} = \frac{(v_0 + v_0 + a \cdot t) \cdot t}{2} = v_0 \cdot t + \frac{a \cdot t^2}{2}$$

Ilyen esetben az átlagsebesség $v_\text{átlag} = \frac{v_0 + v_t}{2}$.

:::theorem[Az egyenes vonalú egyenletesen változó mozgás dinamikai feltétele]
Egy test akkor végez egyenes vonalú egyenletesen változó mozgást, ha a testre ható eredő erő állandó nagyságú és irányú.
:::

:::extra[Mi jön a gyorsulás után?]
| Mennyiség | Angolul | Jele és kiszámítása |
| --- | --- | --- |
| hely | position | $\mathbf{r}$ |
| sebesség | velocity | $\mathbf{v} = \frac{\mathrm{d}\mathbf{r}}{\mathrm{d}t}$ |
| gyorsulás | acceleration | $\mathbf{a} = \frac{\mathrm{d}^2\mathbf{r}}{\mathrm{d}t^2}$ |
| rándulás | jerk | $\mathbf{j} = \frac{\mathrm{d}^3\mathbf{r}}{\mathrm{d}t^3}$ |
| reccsenés | snap (jounce) | $\mathbf{s} = \frac{\mathrm{d}^4\mathbf{r}}{\mathrm{d}t^4}$ |
| ropogás | crackle | $\mathbf{c} = \frac{\mathrm{d}^5\mathbf{r}}{\mathrm{d}t^5}$ |
| pukkanás | pop | $\mathbf{p} = \frac{\mathrm{d}^6\mathbf{r}}{\mathrm{d}t^6}$ |
:::
