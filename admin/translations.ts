import texts from '../node_modules/@sveltia/cms/locales/hu.json';

// The Hungarian translation of the CMS is not complete. These texts are shown to the teacher.
Object.assign(texts, {
  close: 'Bezárás',
  save_as_template: 'Mentés sablonként…',
  // Drafts are also in the cloud, see draftSync.ts
  draft_backup_saved: 'A nem mentett változtatásaidat megőriztük.',
  draft_backup_restored: 'Ott folytathatod, ahol abbahagytad.',
  local_draft: {
    ...texts.local_draft,
    unsaved_drafts: 'Folyamatban lévő munkáid',
    saved_entries: 'Mentett tételek',
    not_saved: 'Folyamatban',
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
Object.assign(texts._sui.text_editor, {
  enter_fullscreen: 'Teljes képernyő',
  exit_fullscreen: 'Kilépés a teljes képernyőből',
  show_block_options: 'Áthelyezés',
  move_up: 'Mozgatás felfelé',
  move_down: 'Mozgatás lefelé',
});
