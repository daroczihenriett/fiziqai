import texts from '../node_modules/@sveltia/cms/locales/hu.json';

// The Hungarian translation of the CMS is not complete. These texts are shown to the teacher.
Object.assign(texts, {
  close: 'Bezárás',
  // The only folder of the media library, see editor.css
  global_assets: 'Képek',
  search_all_assets: 'Keresés az összes médiafájl között',
  search_all_contents: 'Keresés a teljes tartalomban',
  searching_in_x: 'Itt kerestél: {$target}.',
  // See patchCms.ts
  warning_invalid_files:
    'Csak képet lehet feltölteni: JPG, PNG, WebP, GIF, AVIF vagy HEIC formátumban. Ez SVG, PDF, videó vagy más fájl, vagy megsérült. Rajzból és ábrából készíts PNG-t vagy képernyőképet!',
  save_as_template: 'Mentés sablonként…',
  // Drafts are also in the cloud, see draftSync.ts
  draft_backup_saved: 'A nem mentett változtatásaidat megőriztük.',
  draft_backup_restored: 'Ott folytathatod, ahol abbahagytad.',
  local_draft: {
    ...texts.local_draft,
    unsaved_drafts: 'Nem mentett munkáid',
    saved_entries: 'Mentett tételek',
    not_saved: 'Nem mentett',
    last_edited: 'Utolsó szerkesztés: {$datetime}. Bármelyik eszközödön folytathatod.',
  },
  responsive_design_mode: 'Telefonos nézet',
  preview_size_mobile: 'Telefon',
  preview_size_tablet: 'Táblagép',
  preview_size_desktop: 'Számítógép',
  preview_size_custom: 'Egyéni',
  preview_zoom_fit: 'Kitöltés',
  site_status: {
    label: 'Az oldal állapota',
    building: 'Frissül…',
    updated: 'Az oldal frissült',
    failed: 'Nem frissült az oldal',
    building_description: 'Az oldal most frissül a legutóbbi módosításokkal. Ez néhány percig tarthat.',
    updated_description: 'A legutóbbi módosítások már láthatók az oldalon.',
    failed_description: 'A módosításokat elmentettük, de az oldalt nem sikerült frissíteni.',
    check_again: 'Újraellenőrzés',
    dismiss: 'Rendben',
  },
});
texts.assets_dialog.folder.global = 'Képek';
Object.assign(texts._sui.text_editor, {
  enter_fullscreen: 'Teljes képernyő',
  exit_fullscreen: 'Kilépés a teljes képernyőből',
  show_block_options: 'Áthelyezés',
  move_up: 'Mozgatás felfelé',
  move_down: 'Mozgatás lefelé',
});
