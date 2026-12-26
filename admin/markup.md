# Lesson markup

Lessons are Markdown files (GitHub Flavored Markdown, no HTML). The title is in the front matter, so headings in the text start at `##`. Text between two blank lines is a paragraph. The first paragraph is also shown on the home page, so it is one or two sentences without formulas.

## Formulas

`$…$` is a formula in the text, `$$…$$` is a formula on its own line. Both are TeX for KaTeX, always written on one line:

```md
A golyó gyorsulása $a = 1,81\ \mathrm{m/s^2}$, a megtett út pedig:

$$s = \frac{a}{2}\, t^2$$
```

Use a decimal comma, `\cdot` for multiplication, `\mathrm{…}` for units after `\ `, and `\text{…}` for words, for example `v_{\text{végső}}`. In a table, write `\vert` instead of `|` in formulas.

## Blocks

A block starts with `:::name[Title]` and ends with `:::` on its own line. The title is plain text and can be left out. An asterisk in it is written as `\*`. Blocks cannot contain other blocks.

| Name         | Shown as            | Use                                                                          |
| ------------ | ------------------- | ---------------------------------------------------------------------------- |
| `theorem`    | Tétel               | a law or definition with its formula                                         |
| `example`    | Szemléletes példa   | an everyday example or analogy                                               |
| `experiment` | Kísérletezz!        | something to try at home or in a simulation, usually numbered steps          |
| `exercise`   | Feladat             | the text of a problem                                                        |
| `solution`   | Megoldás            | right after its `exercise`, closed by default, a numbered list of the steps  |
| `extra`      | Kiegészítés         | advanced or optional detail, closed by default                               |

```md
:::exercise[Induló villamos]
Egy villamos álló helyzetből indulva 8 s alatt gyorsul fel 36 km/h sebességre. Mekkora a gyorsulása?
:::

:::solution
1. **Adatok:** $v = 36\ \mathrm{km/h} = 10\ \mathrm{m/s}$, $t = 8\ \mathrm{s}$.

2. **A gyorsulás:**

   $$a = \frac{v}{t} = \frac{10\ \mathrm{m/s}}{8\ \mathrm{s}} = 1,25\ \mathrm{m/s^2}$$

3. **Ellenőrzés:** …
:::
```

`:::note` is a note of the authors to each other, without a title, which is not published. Never write, change or remove one unless you are asked to.

## Question

The answers are a task list, and exactly one of them, the correct one, is marked with `[x]`. The text after the list is the explanation, which is only shown after the correct answer. Only one answer may be defensible, and the wrong ones should be typical mistakes.

```md
:::question
Mi az erő mértékegysége?

- [ ] joule
- [x] newton
- [ ] watt

A newton jele N, és $1\ \mathrm{N} = 1\ \mathrm{kg \cdot m/s^2}$.
:::
```

## Chart

A table with plain numbers. The first column is the horizontal axis, the other columns (at most three) are the lines. `{smooth}` after the title draws a curve instead of straight segments, `{area}` shades the area under the line.

```md
:::chart[A golyó által megtett út]{smooth}
| t (s) | s (m) |
| ----- | ----- |
| 0     | 0     |
| 1     | 0,9   |
| 2     | 3,6   |
:::
```

## Other parts

- Simulation: `::simulation[/simulations/galilei-lejto.html.txt]`. The file is in `static/simulations`. Only use one that exists.
- Image with a caption: `![Description](/images/file.jpg)`, and on the next line `*Caption*`. The files are in `static/images`.
- Video or PhET simulation: a YouTube or phet.colorado.edu link alone in a paragraph becomes a player: `[Title](https://www.youtube.com/watch?v=…)`.
