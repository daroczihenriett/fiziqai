import 'mathlive/fonts.css';

import {MathfieldElement, type VirtualKeyboardLayout} from 'mathlive';
import {useEffect, useRef, useState} from 'react';

import {canTypeset} from '../src/markdown/canTypeset';
import {fixDecimalCommas} from '../src/markdown/rehypeDecimalComma';
import {writeFormula} from './ai';
import AiRequest from './AiRequest';
import {openDialog} from './openDialog';

export type Formula = {
  tex: string;
  /** On a line of its own, instead of within the text */
  display: boolean;
};

export function openFormulaDialog(formula: Formula): Promise<Formula | null> {
  return openDialog((close) => <FormulaDialog formula={formula} onClose={close} />);
}

MathfieldElement.fontsDirectory = null;
MathfieldElement.soundsDirectory = null;
MathfieldElement.decimalSeparator = ',';

const physicsKeyboard: VirtualKeyboardLayout = {
  label: 'Fizika',
  rows: [
    ['v', 's', 't', 'a', '[separator-5]', '[7]', '[8]', '[9]', {latex: '\\frac{#@}{#0}', label: 'a/b'}],
    ['m', 'F', 'g', 'E', '[separator-5]', '[4]', '[5]', '[6]', {latex: '\\cdot'}],
    [
      '\\Delta',
      '\\alpha',
      {latex: '#@^{#0}', label: 'xⁿ'},
      {latex: '#@_{#0}', label: 'xₙ'},
      '[separator-5]',
      '[1]',
      '[2]',
      '[3]',
      '-',
    ],
    [
      {latex: '\\sqrt{#0}'},
      '\\pi',
      '(',
      ')',
      '[separator-5]',
      '[0]',
      '[.]',
      '=',
      '+',
    ],
    ['[left]', '[right]', '[undo]', '[backspace]', '[hide-keyboard]'],
  ],
};

/** `#@` is the selection or the item before the cursor, `#0` is a gap to fill in */
const shortcuts = [
  {label: 'tört', tex: '\\frac{#@}{#0}'},
  {label: 'gyök', tex: '\\sqrt{#0}'},
  {label: 'hatvány', tex: '#@^{#0}'},
  {label: 'index', tex: '#@_{#0}'},
  {label: 'szorzás', tex: '\\cdot'},
  {label: 'Δ', tex: '\\Delta '},
];

const units = ['m', 's', 'm/s', 'm/s²', 'km/h', 'kg', 'N', 'J'].map((label) => ({
  label,
  // Without the empty group, the next letters would become part of the unit
  tex: `\\ \\mathrm{${label.replace('²', '^2')}}{}`,
}));

type FormulaDialogProps = {
  formula: Formula;
  onClose: (formula: Formula | null) => void;
};

function FormulaDialog({formula, onClose}: FormulaDialogProps) {
  const [tex, setTex] = useState(formula.tex);
  const [display, setDisplay] = useState(formula.display);
  const container = useRef<HTMLDivElement>(null);
  const field = useRef<MathfieldElement>(null);

  useEffect(() => {
    const element = new MathfieldElement();
    element.setAttribute('aria-label', 'Képlet');
    element.value = fixDecimalCommas(formula.tex);
    element.addEventListener('input', () => setTex(element.value.replaceAll('\n', ' ')));
    element.addEventListener(
      'keydown',
      (event) => {
        // The field would switch to typing TeX
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onClose(null);
        }
      },
      {capture: true},
    );
    container.current?.replaceChildren(element);
    // The context menu is in English, and has nothing that lessons need
    element.menuItems = [];
    // The bindings of the keys depend on the keyboard layout, and MathLive does not know the
    // Hungarian one: `=` would become a fraction, `0` a power, and `í` would switch to typing TeX
    element.keybindings = element.keybindings.filter(
      ({key, ifLayout, command}) =>
        key !== '/' && !ifLayout && !String(command).startsWith('switchMode,latex'),
    );
    // `v=gt` must not become `v=>`, and KaTeX does not know the differentials of MathLive
    const {gt, lt, dt, dx, dy, ...inlineShortcuts} = element.inlineShortcuts;
    element.inlineShortcuts = {...inlineShortcuts, '/': '\\frac{#@}{#?}'};
    field.current = element;

    // Outside of the dialog, the keyboard would be behind it
    const dialog = container.current?.closest('dialog') ?? document.body;
    const keyboard = window.mathVirtualKeyboard;
    keyboard.container = dialog;
    keyboard.layouts = [physicsKeyboard, 'symbols', 'alphabetic', 'greek'];
    const makeRoom = () => {
      const height = keyboard.visible ? keyboard.boundingRect.height : 0;
      dialog.style.setProperty('--keyboard-space', `${height}px`);
    };
    keyboard.addEventListener('geometrychange', makeRoom);
    // While the field has the focus, a phone would open the keyboard again as soon as it is closed
    const leaveField = () => !keyboard.visible && element.blur();
    keyboard.addEventListener('virtual-keyboard-toggle', leaveField);
    element.focus();
    return () => {
      keyboard.removeEventListener('geometrychange', makeRoom);
      keyboard.removeEventListener('virtual-keyboard-toggle', leaveField);
      keyboard.hide();
    };
  }, [formula.tex]);

  const replaceTex = (value: string) => {
    // TeX would take the rest of the line for a comment
    const newTex = value.replace(/(?<!\\)%/g, '\\%');
    setTex(newTex);
    field.current?.setValue(fixDecimalCommas(newTex));
  };

  const isComplete = checkTex(tex);
  return (
    <form
      method="dialog"
      onSubmit={(event) => {
        event.preventDefault();
        // A | would end the cell in a table
        const safeTex = tex.trim().replaceAll('\\|', '\\Vert ').replaceAll('|', '\\vert ');
        onClose({tex: safeTex, display});
      }}>
      <h2>Képlet</h2>
      <div ref={container} className="formula-field" />
      <div className="shortcuts">
        {[...shortcuts, ...units].map(({label, tex: shortcut}) => (
          <button
            key={label}
            type="button"
            onClick={() => field.current?.insert(shortcut, {focus: true})}>
            {label}
          </button>
        ))}
      </div>
      <p className="hint">A törtből, hatványból és indexből a szóközzel vagy a → billentyűvel lépsz ki.</p>

      <section className="ai">
        <h3>Vagy bízd az AI-ra</h3>
        <AiRequest
          placeholder="Írd le szavakkal, vagy illessz be egy képet a képletről"
          submitLabel="Képlet készítése"
          onSubmit={async (request, photos) => replaceTex(await writeFormula(request, photos))}
        />
      </section>

      <label className="switch">
        <input
          type="checkbox"
          checked={display}
          onChange={(event) => setDisplay(event.target.checked)}
        />
        Külön sorban, középre igazítva
      </label>
      <details>
        <summary>TeX-kód</summary>
        <textarea
          rows={2}
          aria-label="TeX-kód"
          spellCheck={false}
          value={tex}
          onChange={(event) => replaceTex(event.target.value.replaceAll('\n', ' '))}
        />
      </details>

      <footer className="buttons">
        <button type="button" className="button cancel" onClick={() => onClose(null)}>
          Mégse
        </button>
        <button type="submit" className="button primary" disabled={!isComplete}>
          {formula.tex ? 'Módosítás' : 'Beszúrás'}
        </button>
      </footer>
    </form>
  );
}

/** Whether the formula has no gaps left, and can be typeset on the site. */
function checkTex(tex: string): boolean {
  return (
    tex.trim() !== '' && !tex.includes('\\placeholder') && !tex.includes('$') && canTypeset(tex)
  );
}
