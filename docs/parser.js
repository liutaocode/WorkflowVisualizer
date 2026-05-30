/* ============================================================
   parser.js — static analysis of a dynamic-workflow script.
   Masks strings/comments, finds primitive calls, rebuilds the
   nesting tree from bracket containment. No dependencies, no eval.
   Exposes: window.Parser.parse(src)
   ============================================================ */
(function(){
  "use strict";

  const PRIMS = ['phase','agent','parallel','pipeline','workflow','log'];

  // Blank out string/comment contents (keep newlines + structure) so that
  // the word "agent" or a "|" inside a prompt can't be mistaken for code.
  function maskSource(src){
    const out = src.split(''); let i=0, n=src.length, st=null;
    while(i<n){
      const c=src[i], c2=src[i+1];
      if(st===null){
        if(c==='/'&&c2==='/'){ st='//'; out[i]=' '; out[i+1]=' '; i+=2; continue; }
        if(c==='/'&&c2==='*'){ st='/*'; out[i]=' '; out[i+1]=' '; i+=2; continue; }
        if(c==="'"||c==='"'||c==='`'){ st=c; out[i]=' '; i++; continue; }
        i++; continue;
      } else if(st==='//'){ if(c==='\n') st=null; else out[i]=' '; i++; continue; }
      else if(st==='/*'){ if(c==='*'&&c2==='/'){ out[i]=' '; out[i+1]=' '; st=null; i+=2; continue; } if(c!=='\n') out[i]=' '; i++; continue; }
      else { // inside a string literal
        if(c==='\\'){ out[i]=' '; if(src[i+1]&&src[i+1]!=='\n') out[i+1]=' '; i+=2; continue; }
        if(c===st){ st=null; out[i]=' '; i++; continue; }
        if(c!=='\n') out[i]=' '; i++; continue;
      }
    }
    return out.join('');
  }

  function findCalls(masked){
    const re = new RegExp('\\b('+PRIMS.join('|')+')\\s*\\(','g');
    const calls=[]; let m;
    while((m=re.exec(masked))){
      const open=m.index+m[0].length-1; // index of '('
      let depth=0, end=masked.length;
      for(let i=open;i<masked.length;i++){
        const c=masked[i];
        if(c==='(') depth++;
        else if(c===')'){ depth--; if(depth===0){ end=i; break; } }
      }
      calls.push({ type:m[1], start:m.index, open, end });
    }
    return calls;
  }

  function buildTree(calls){
    calls.sort((a,b)=> a.start-b.start || b.end-a.end);
    const roots=[], stack=[];
    for(const c of calls){
      c.children=[];
      while(stack.length){ const t=stack[stack.length-1]; if(t.start<c.start && c.end<=t.end) break; stack.pop(); }
      if(stack.length) stack[stack.length-1].children.push(c); else roots.push(c);
      stack.push(c);
    }
    return roots;
  }

  function firstStr(seg){ const m=seg.match(/["'`]([^"'`]{1,})/); return m?m[1]:''; }
  function lineOf(src,idx){ return src.slice(0,idx).split('\n').length; }

  function enrich(node,src){
    const seg=src.slice(node.start,node.end+1);
    node.line=lineOf(src,node.start);
    if(node.type==='agent'){
      const lab=seg.match(/label\s*:\s*["'`]([^"'`]+)/); node.label=lab?lab[1]:'';
      const ph=seg.match(/phase\s*:\s*["'`]([^"'`]+)/);  node.phase=ph?ph[1]:'';
      const sc=seg.match(/schema\s*:\s*([A-Za-z_$][\w$]*)/); node.schema=sc?sc[1]:'';
      const md=seg.match(/model\s*:\s*["'`]([^"'`]+)/);  node.model=md?md[1]:'';
      node.iso=/isolation\s*:/.test(seg);
      const pm=seg.match(/["'`]([^"'`]{6,})/); node.prompt=pm?pm[1].slice(0,72):'';
    } else if(node.type==='phase'||node.type==='workflow'||node.type==='log'){
      node.title=firstStr(seg);
    }
    (node.children||[]).forEach(k=>enrich(k,src));
  }

  function parseMeta(src){
    const meta={ name:'', description:'', phases:[] };
    let m=src.match(/name\s*:\s*['"]([^'"]+)['"]/); if(m) meta.name=m[1];
    m=src.match(/description\s*:\s*['"]((?:[^'"\\]|\\.)*)['"]/); if(m) meta.description=m[1].replace(/\\n/g,' ');
    const ph=src.match(/phases\s*:\s*\[([\s\S]*?)\]\s*[,}]/);
    if(ph){
      const re=/["']?title["']?\s*:\s*["']([^"']+)["'](?:\s*,\s*["']?detail["']?\s*:\s*["']([^"']*)["'])?/g; let x;
      while((x=re.exec(ph[1]))) meta.phases.push({ title:x[1], detail:x[2]||'' });
    }
    return meta;
  }

  function listSchemas(src){
    const set=new Set(); let m;
    const re=/\b([A-Za-z_$][\w$]*?(?:SCHEMA|Schema))\b/g;
    const masked=maskSource(src);
    while((m=re.exec(masked))) set.add(m[1]);
    return [...set];
  }

  function parse(src){
    const masked=maskSource(src);
    const calls=findCalls(masked);
    const flat=calls.map(c=>({...c}));        // copy for stats before tree mutates
    const roots=buildTree(calls);
    roots.forEach(r=>enrich(r,src));
    const stats={}; PRIMS.forEach(p=>stats[p]=0); flat.forEach(c=>stats[c.type]++);
    const labels=[], schemasUsed=new Set();
    (function walk(ns){ ns.forEach(n=>{ if(n.type==='agent'){ if(n.label) labels.push(n.label); if(n.schema) schemasUsed.add(n.schema);} walk(n.children||[]); }); })(roots);
    return { meta:parseMeta(src), roots, stats, labels, schemasDefined:listSchemas(src), schemasUsed:[...schemasUsed], src };
  }

  window.Parser = { parse, PRIMS };
})();
