import type {ClipboardEvent} from 'react';

const maxColumns = 4;

function parseTable(markdown: string): string[][] {
  // The second line only separates the header from the numbers
  const [header, , ...rows] = markdown.trim().split('\n').map(parseRow);
  // A space at the end of a heading may have just been typed
  return [header, ...rows.map((cells) => cells.map((cell) => cell.trim()))];
}

/** A `|` within a cell is stored as `\|`. */
function parseRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.replace(/^ | $/g, '').replaceAll('\\|', '|'));
}

function formatTable([header, ...rows]: string[][]): string {
  return [header, header.map(() => '---'), ...rows]
    .map((row) => `| ${row.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`)
    .join('\n');
}

type ChartTableProps = {
  value?: string;
  onChange: (value: string) => void;
};

/** A small spreadsheet for the numbers of a chart, stored as a Markdown table. */
export default function ChartTable({value = '', onChange}: ChartTableProps) {
  const table = parseTable(value);
  const update = (rows: string[][]) => onChange(formatTable(rows));

  const setCell = (row: number, column: number, cell: string) =>
    update(table.map((cells, r) => cells.map((old, c) => (r === row && c === column ? cell : old))));

  /** Numbers copied from a spreadsheet fill the cells from the current one. */
  const paste = (event: ClipboardEvent, row: number, column: number) => {
    const text = event.clipboardData.getData('text/plain').trimEnd();
    if (!/[\t\n]/.test(text)) {
      return;
    }
    event.preventDefault();
    const pasted = text.split('\n').map((line) => line.split('\t').map((cell) => cell.trim()));
    const width = Math.min(maxColumns, Math.max(table[0].length, column + pasted[0].length));
    // A whole table replaces the old one, without leaving its last rows there
    const isWholeTable = row === 0 && column === 0 && pasted[0].length >= table[0].length;
    const height = isWholeTable ? pasted.length : Math.max(table.length, row + pasted.length);
    update(
      Array.from({length: height}, (_, r) =>
        Array.from(
          {length: width},
          (_, c) => pasted[r - row]?.[c - column] ?? table[r]?.[c] ?? '',
        ),
      ),
    );
  };

  return (
    <div className="chart-table">
      <table>
        <tbody>
          {table.map((cells, row) => (
            <tr key={row}>
              {cells.map((cell, column) => (
                <td key={column}>
                  <input
                    value={cell}
                    inputMode={row === 0 ? 'text' : 'decimal'}
                    aria-label={
                      row === 0
                        ? column === 0
                          ? 'Vízszintes tengely neve'
                          : `${column}. vonal neve`
                        : `${row}. sor, ${table[0][column]}`
                    }
                    onChange={(event) => setCell(row, column, event.target.value)}
                    onPaste={(event) => paste(event, row, column)}
                  />
                </td>
              ))}
              <td>
                {row > 0 && table.length > 3 && (
                  <button
                    type="button"
                    aria-label={`${row}. sor törlése`}
                    onClick={() => update(table.filter((_, r) => r !== row))}>
                    ×
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="buttons">
        <button
          type="button"
          className="button"
          onClick={() => update([...table, table[0].map(() => '')])}>
          + Sor
        </button>
        {table[0].length < maxColumns && (
          <button
            type="button"
            className="button"
            onClick={() =>
              update(table.map((cells, row) => [...cells, row === 0 ? 'új vonal' : '']))
            }>
            + Vonal
          </button>
        )}
        {table[0].length > 2 && (
          <button
            type="button"
            className="button"
            onClick={() => update(table.map((cells) => cells.slice(0, -1)))}>
            − Utolsó vonal
          </button>
        )}
      </div>
    </div>
  );
}
