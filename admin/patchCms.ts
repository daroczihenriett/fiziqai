import type {Plugin} from 'vite';

/**
 * Corrections to the code of the CMS that no option or API covers, most of them to make sure that
 * unsaved text is never lost. The build stops if an update of the CMS changes the code around them.
 */
const patches = [
  {
    purpose: 'Hands over the text at least once a second during continuous typing, not only after a pause',
    from: 'let r=i;(async()=>{await Ke(100),r===i&&c&&!s&&l()})()',
    to: 'let r=i;(async()=>{await Ke(100),l.waiting??=Date.now(),(r===i||Date.now()-l.waiting>900)&&(l.waiting=void 0,c&&!s&&l())})()',
  },
  {
    purpose: 'Changes made from the preview are backed up too, see changeBody() in preview.ts',
    from: 'je=e=>{e.isTrusted&&r().current&&!r().current.interacted',
    to: 'je=e=>{r().current&&!r().current.interacted',
  },
  {
    purpose: 'Backs up regularly in that case too, lets draftSync.ts do it at once, and reports failures',
    from: 'hh=()=>{globalThis.clearTimeout(rh)},gh=e=>{hh(),e&&eu()&&(rh=globalThis.setTimeout(()=>{lh(e)},500))}',
    to: 'hh=()=>{globalThis.clearTimeout(rh),rh=0},gh=e=>{e&&eu()&&!rh&&(globalThis.backUpNow=()=>rh?(hh(),lh(e)):void 0,rh=globalThis.setTimeout(()=>{rh=0,lh(e).then(()=>globalThis.onBackup(!0),()=>globalThis.onBackup(!1))},250))}',
  },
  {
    purpose: 'Lets draftSync.ts decide whether to continue with the unsaved text, without asking',
    from: '(l=a&&!c?!0:await dh({timestamp:s,outdated:c}))',
    to: '(l=await globalThis.canContinueDraft(o,e))',
  },
  {
    purpose: 'Does not tell that the unsaved text is deleted, because draftSync.ts has kept a copy',
    from: 'C.current={restored:l,deleted:!l,saved:!1}',
    to: 'C.current={restored:l,deleted:!1,saved:!1}',
  },
  {
    purpose: 'Gives draftSync.ts access to the backups',
    from: '};n(()=>{D.current&&v(()=>E()?.ready())',
    to: '};globalThis.draftBackups={isReady:tn,getAll:nn,put:O,remove:k};n(()=>{D.current&&v(()=>E()?.ready())',
  },
  {
    purpose: 'Counts the news of the CMS as seen, so its banners about languages and phones do not appear',
    from: 'if(t)return(await t.get(`onboarding`)??{})[e]}',
    to: 'return!0}',
  },
  {
    purpose: 'Takes the message of a commit from commitMessage.ts',
    from: 'prompt_commit_messages:a}=r,o=Vf(Bf(e,t,r),n,a);',
    to: 'prompt_commit_messages:a}=r,o=globalThis.takeCommitMessage()??Vf(Bf(e,t,r),n,a);',
  },
  {
    purpose: 'Shows these messages among the earlier versions of a lesson',
    from: 's=R(()=>!!j2()),c=R(()=>n.current?.originalEntry)',
    to: 's=R(()=>!0),c=R(()=>n.current?.originalEntry)',
  },
  {
    purpose: 'Lists the topics and statuses in their own order and by name, see fixList() in editorFixes.ts',
    from: 'return i?.order===`descending`&&da(s,i.key)===l&&u.reverse(),u},CZ=yZ(`groups`)',
    to: 'return globalThis.arrangeGroups(u)},CZ=yZ(`groups`)',
  },
  {
    purpose: 'Shows our own values in some columns of the list, see fixList() in editorFixes.ts',
    from: 'if(ua(a))return{type:`text`,value:Ta(e,t,{useTemplate:!0,template:a,useIndexFileLabel:!1})};',
    to: 'if(a in globalThis.customColumns)return{type:`text`,value:globalThis.customColumns[a](t)};if(ua(a))return{type:`text`,value:Ta(e,t,{useTemplate:!0,template:a,useIndexFileLabel:!1})};',
  },
  {
    purpose: 'Shows the time in the format of the language: 0:59 in Hungarian, instead of 12:59',
    from: '{hour:`numeric`,minute:`numeric`,hour12:!0}',
    to: '{hour:`numeric`,minute:`numeric`}',
  },
  {
    purpose: 'Leaves the simulations out of the media library and its search. They have their own page.',
    from: 'Yn=Te(()=>Jn.current.some(({workflow:e})=>e)?Jn.current.filter(({workflow:e})=>!e):Jn.current),Xn=Te(()=>Jn.current.some(e=>e.workflow&&!zQ(e))?Jn.current.filter(e=>!e.workflow||zQ(e)):Jn.current)',
    to: 'Yn=Te(()=>Jn.current.filter(e=>!e.path.startsWith(`static/simulations/`))),Xn=Yn',
  },
  {
    purpose: 'Opens the media library at the images, because all the files would be the same',
    from: 'ss=(e=is)=>',
    to: 'ss=(e=`static/images`)=>',
  },
  {
    purpose: 'Adds the folder of the site to the public address of a file: /fiziqai/images/…',
    from: 'return t?p:`${u}${p}`}',
    to: 'return t?p:`${E.current._siteURL.replace(/\\/$/,``)}${p}`}',
  },
  {
    purpose:
      'Only accepts pictures and simulations. SVG, HTML and XML files can have scripts, which could read the GitHub login on the site. Videos and others would keep the place where they were taken.',
    from: 'let[r,i]=e.type.split(`/`);if(r===`image`&&i===`svg+xml`)return t.svg?.optimize?new File([await i_(e)],e.name,{type:e.type}):e;let{sourceFormat:a,transformation:o}=await l1(e,t);',
    to: 'let{sourceFormat:a,transformation:o}=await l1(e,t);if(/svg|html|xml/.test(e.type)||!a&&e.type!==`text/plain`)throw Error(`Not a picture`);',
  },
  {
    purpose: 'Only offers the AI model in config.ts, not those that need the API key of another provider',
    from: 'rs=(e,t)=>{let n={...oo},r=new Set;',
    to: 'rs=(e,t)=>{let n={},r=new Set;',
  },
];

export function patchCms(): Plugin {
  const missing = new Set(patches);
  return {
    name: 'patch-cms',
    transform(code, id) {
      if (!id.includes('/@sveltia/cms/npm/')) {
        return undefined;
      }
      let patched = code;
      for (const patch of patches) {
        if (patched.includes(patch.from)) {
          patched = patched.replace(patch.from, () => patch.to);
          missing.delete(patch);
        }
      }
      return patched === code ? undefined : {code: patched, map: null};
    },
    buildEnd(error) {
      if (!error && missing.size > 0) {
        const purposes = [...missing].map(({purpose}) => purpose).join('\n');
        this.error(`These corrections in admin/patchCms.ts no longer fit the CMS:\n${purposes}`);
      }
    },
  };
}
