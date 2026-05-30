/* ============================================================
   app.js — render the parser output, wire interactions and the
   diagram controls. Re-renders dynamic strings on language change.
   ============================================================ */
(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  function el(tag,cls,html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
  function esc(s){ return (s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }
  const T=k=>(window.t?window.t(k):k);

  let lastParse=null;

  /* ---------- render: phase strip ---------- */
  function renderPhases(meta){
    $('wfname').textContent=meta.name||'—';
    const box=$('phases'); box.innerHTML='';
    if(!meta.phases.length){ box.appendChild(el('div','muted-note',T('empty.phases'))); return; }
    meta.phases.forEach((p,i)=>{
      if(i) box.appendChild(el('span','arrow','→'));
      const b=el('div','phase-box');
      b.appendChild(el('div','pi',(i+1<10?'0':'')+(i+1)));
      b.appendChild(el('div','pt',esc(p.title)));
      if(p.detail) b.appendChild(el('div','pd',esc(p.detail)));
      box.appendChild(b);
    });
  }

  /* ---------- render: orchestration tree ---------- */
  function renderNode(n){
    const wrap=el('div','node');
    const row=el('div','row t-'+n.type);
    row.appendChild(el('span','badge b-'+n.type,n.type));
    if(n.type==='agent'){
      row.appendChild(el('span','lbl',esc(n.label||'agent')));
      if(n.phase) row.appendChild(el('span','meta-chip','['+esc(n.phase)+']'));
      if(n.schema) row.appendChild(el('span','schema-chip','{'+esc(n.schema)+'}'));
      if(n.model) row.appendChild(el('span','meta-chip','model='+esc(n.model)));
      if(n.iso) row.appendChild(el('span','meta-chip','worktree'));
      if(n.prompt) row.appendChild(el('span','pp','· “'+esc(n.prompt)+'…”'));
    } else if(n.type==='phase'){
      row.appendChild(el('span','lbl','phase: '+esc(n.title||'')));
    } else if(n.type==='workflow'){
      row.appendChild(el('span','lbl','workflow: '+esc(n.title||'')));
    } else {
      const kids=(n.children||[]).length;
      row.appendChild(el('span','lbl',n.type+(kids?(' ('+kids+')'):'')));
    }
    row.appendChild(el('span','ln','L'+n.line));
    wrap.appendChild(row);
    if((n.children||[]).length){
      const kids=el('div','kids');
      n.children.forEach(k=>kids.appendChild(renderNode(k)));
      wrap.appendChild(kids);
    }
    return wrap;
  }
  function stripLog(n){ n.children=(n.children||[]).filter(k=>k.type!=='log').map(stripLog); return n; }
  function renderTree(roots){
    const tr=$('tree'); tr.innerHTML='';
    const shown=roots.filter(n=>n.type!=='log').map(stripLog);
    if(!shown.length){ tr.appendChild(el('div','muted-note',T('empty.tree'))); return; }
    shown.forEach(n=>tr.appendChild(renderNode(n)));
  }

  /* ---------- render: stats + chips ---------- */
  function renderStats(p){
    const s=$('stats'); s.innerHTML='';
    ['agent','parallel','pipeline','phase','workflow','log'].forEach(k=>{
      const span=el('span','stat'); span.innerHTML='<b style="color:var(--'+k+')">'+(p.stats[k]||0)+'</b> '+k; s.appendChild(span);
    });
    const sc=$('schemas'); sc.innerHTML='';
    const list=p.schemasDefined.length?p.schemasDefined:p.schemasUsed;
    if(list.length) list.forEach(x=>sc.appendChild(el('span','chip',esc(x)))); else sc.appendChild(el('span','muted-note',T('empty.none')));
    const lb=$('labels'); lb.innerHTML='';
    const uniq=[...new Set(p.labels)];
    if(uniq.length) uniq.forEach(x=>lb.appendChild(el('span','chip',esc(x)))); else lb.appendChild(el('span','muted-note',T('empty.nolabel')));
  }

  /* ---------- render: source ---------- */
  function renderSource(src,roots){
    const hits=new Set(); (function w(ns){ ns.forEach(n=>{ hits.add(n.line); w(n.children||[]); }); })(roots);
    const pre=$('src'); pre.innerHTML='';
    src.split('\n').forEach((ln,i)=>{
      const line=el('span','l'+(hits.has(i+1)?' hit':''));
      line.innerHTML='<span class="ln2">'+(i+1)+'</span>'+esc(ln);
      pre.appendChild(line);
    });
  }

  function render(src){
    $('errbox').innerHTML='';
    let p;
    try{ p=window.Parser.parse(src); }
    catch(e){ $('errbox').innerHTML='<div class="err">'+esc(T('err.parse'))+esc(e.message)+'</div>'; return null; }
    lastParse=p;
    renderPhases(p.meta); renderTree(p.roots); renderStats(p); renderSource(src,p.roots);
    return p;
  }

  /* ---------- buildPlan: parsed tree → ordered animation stages ---------- */
  function buildPlan(parse){
    const roots=parse.roots, src=parse.src;
    const phases=[];   // {start,title} source-ordered phase() markers
    const agents=[];   // {start,label,phase,container}
    (function dfs(nodes,container){
      (nodes||[]).forEach(n=>{
        if(n.type==='phase') phases.push({start:n.start,title:n.title});
        if(n.type==='agent') agents.push({start:n.start,label:n.label,phase:n.phase,container});
        let c=container;
        if(n.type==='parallel'||n.type==='pipeline'){
          const seg=src.slice(n.start,n.end+1);
          c={kind:n.type, many:(n.type==='pipeline')||/\.map\s*\(|Array\.from/.test(seg.slice(0,420))};
        }
        dfs(n.children,c);
      });
    })(roots,null);
    phases.sort((a,b)=>a.start-b.start);
    agents.sort((a,b)=>a.start-b.start);
    agents.forEach(a=>{
      let ph=a.phase||'';
      if(!ph){ for(const p of phases){ if(p.start<a.start) ph=p.title; else break; } }
      a.key = ph || a.label || 'stage';
    });
    // stage order: meta.phases if it lines up, else first-appearance order of keys
    let order=[];
    const keys=[]; agents.forEach(a=>{ if(!keys.includes(a.key)) keys.push(a.key); });
    if(parse.meta.phases.length){
      order=parse.meta.phases.map(p=>p.title).filter(t=>keys.includes(t));
      keys.forEach(k=>{ if(!order.includes(k)) order.push(k); });   // keep any unmatched
    } else order=keys;
    const stages=order.map(title=>{
      const mem=agents.filter(a=>a.key===title);
      if(!mem.length) return null;
      const anyPar=mem.some(a=>a.container&&a.container.kind==='parallel');
      const anyPipe=mem.some(a=>a.container&&a.container.kind==='pipeline');
      const many=mem.some(a=>a.container&&a.container.many);
      const kind=anyPar?'parallel':(anyPipe?'pipeline':'agent');
      const n=many?5:Math.min(Math.max(mem.length,1),6);
      const tag=kind+(many?' ×N':(n>1?' ×'+n:' ×1'));
      return {label:title, kind, n, many, barrier:anyPar, tag};
    }).filter(Boolean);
    return {name:parse.meta.name||'workflow', stages};
  }

  /* ---------- apply a workflow to BOTH parser panel and live diagram ---------- */
  function applyWorkflow(src,name){
    const p=render(src);
    if(name) $('wfname').textContent=name;
    if(p && window.Diagram){ window.Diagram.rebuild(buildPlan(p)); if(!window.Diagram.isPlaying()) window.Diagram.play(); }
  }

  /* ---------- diagram controls ---------- */
  function syncDiagramBtn(playing){
    const b=$('playBtn'); if(!b) return;
    b.querySelector('.lbl').textContent = playing ? T('btn.pause') : T('btn.play');
    b.querySelector('.ico').textContent = playing ? '❚❚' : '▶';
  }

  function wireControls(){
    $('playBtn').addEventListener('click',()=>window.Diagram.toggle());
    $('replayBtn').addEventListener('click',()=>window.Diagram.replay());
    document.querySelectorAll('#speedSeg button').forEach(b=>{
      b.addEventListener('click',()=>{
        document.querySelectorAll('#speedSeg button').forEach(x=>x.classList.remove('on'));
        b.classList.add('on');
        window.Diagram.setSpeed(parseFloat(b.getAttribute('data-spd')));
      });
    });

    $('file').addEventListener('change',e=>{
      const f=e.target.files[0]; if(!f) return;
      const r=new FileReader(); r.onload=()=>{ applyWorkflow(r.result, f.name); document.getElementById('diagram').scrollIntoView({behavior:'smooth'}); }; r.readAsText(f);
    });
    $('resetBtn').addEventListener('click',()=>{ $('paste').style.display='none'; $('paste').value=''; applyWorkflow(getSample(),'deep-research'); });
    $('pasteBtn').addEventListener('click',()=>{
      const ta=$('paste');
      if(ta.style.display==='none'||!ta.style.display){ ta.style.display='block'; ta.focus(); }
      else if(ta.value.trim()){ applyWorkflow(ta.value, 'pasted-workflow'); }
    });
  }

  function getSample(){ const n=document.getElementById('sample-src'); return n?n.textContent.replace(/^\n/,''):''; }

  /* ---------- relabel on language change ---------- */
  function relabel(){
    if(lastParse) render(lastParse.src);
    syncDiagramBtn(window.Diagram?window.Diagram.isPlaying():false);
  }

  function init(){
    wireControls();
    window.Diagram.init($('dgmMount'));
    applyWorkflow(getSample(),'deep-research');   // renders parser + builds diagram
    window.I18N.initSwitcher();                   // applies saved/default language → relabels
    window.Diagram.play();
  }

  window.App={ relabel, syncDiagramBtn };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
