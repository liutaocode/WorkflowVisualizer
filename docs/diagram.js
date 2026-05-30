/* ============================================================
   diagram.js — data-driven animated schematic. Rebuilds itself
   from a "plan" (stages derived by app.js#buildPlan from any
   parsed workflow). Shows fan-out, un-barriered pipeline streams,
   parallel barriers that gather a fan-out, and failure isolation
   (one unit dropped at a barrier). Deterministic timeline, looping.
   Exposes window.Diagram.
   ============================================================ */
(function(){
  "use strict";
  const NS="http://www.w3.org/2000/svg";
  const COL={ agent:"#2f6fed", pipeline:"#1f9d57", parallel:"#e0842b" };
  const W=1060, H=520, STEP=2.0;

  function Eg(tag,attrs){ const e=document.createElementNS(NS,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }
  function ease(p){ return p<.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2; }
  function pulse(T,c,rise,fall){ if(T<c) return Math.max(0,1-(c-T)/rise); return Math.max(0,1-(T-c)/fall); }
  function clamp(x,a,b){ return Math.max(a,Math.min(b,x)); }
  function elbow(a,b){ const mx=(a.x+b.x)/2; return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`; }

  let mountEl=null, clockEl=null, svg=null, plan=null;
  let stages=[], wires=[], flows=[], barriers=[], LOOP=6;
  let nodeEls={}, partEls={}, wireEls={}, wireLen={}, dropEls={};
  let inFlows={}, outFlows={};
  let raf=null, playing=false, speed=1, clock=0, last=0;

  /* ---------- layout + timeline from plan ---------- */
  function layout(){
    const S=plan.stages.length;
    stages=plan.stages.map((st,i)=>{
      const x = S===1 ? W/2 : 70 + (W-140)*(i/(S-1));
      const n = Math.max(1, st.n|0);
      const spacing = Math.min(64, 360/Math.max(n,1));
      const y0 = H/2 - 18 - (n-1)*spacing/2;
      const nodes = Array.from({length:n},(_,j)=>({
        id:"s"+i+"n"+j, x, y:y0+j*spacing,
        dropped: !!st.barrier && !!st.many && n>=4 && j===1
      }));
      return { label:st.label, kind:st.kind, barrier:!!st.barrier, many:!!st.many, tag:st.tag, x, idx:i, nodes };
    });

    wires=[]; const seen=new Set();
    for(let i=0;i<S-1;i++){
      const A=stages[i].nodes, B=stages[i+1].nodes, m=Math.max(A.length,B.length);
      for(let k=0;k<m;k++){
        const src=A[k%A.length], dst=B[k%B.length], key=src.id+">"+dst.id;
        if(seen.has(key)) continue; seen.add(key);
        wires.push({ id:src.id+"__"+dst.id, d:elbow(src,dst), from:src.id, to:dst.id, kind:stages[i].kind, ti:i });
      }
    }

    flows=[]; barriers=[];
    for(let i=0;i<S-1;i++){
      const into=stages[i+1].barrier;
      const baseT=0.6+i*STEP;
      const tw=wires.filter(w=>w.ti===i);
      tw.forEach((w,wi)=>{
        const srcNode=stages[i].nodes.find(nd=>nd.id===w.from);
        if(srcNode && srcNode.dropped) return;           // dropped unit emits nothing onward
        const t0 = into ? baseT : baseT + wi*0.16;
        const dur = into ? 0.72 : 0.95;
        flows.push({ wire:w.id, t0, dur, kind:w.kind, from:w.from, to:w.to });
      });
      if(into){
        const bx=stages[i+1].x-60, ys=stages[i+1].nodes;
        barriers.push({ x:bx, y1:Math.min(...ys.map(n=>n.y))-18, y2:Math.max(...ys.map(n=>n.y))+18, fill:baseT, flash:baseT+0.72 });
      }
    }
    LOOP = Math.max(3, 0.6+(S-1)*STEP+2.0);

    inFlows={}; outFlows={};
    flows.forEach(f=>{ (inFlows[f.to]=inFlows[f.to]||[]).push(f); (outFlows[f.from]=outFlows[f.from]||[]).push(f); });
  }

  /* ---------- build SVG ---------- */
  function build(){
    mountEl.innerHTML="";
    nodeEls={}; partEls={}; wireEls={}; wireLen={}; dropEls={};
    svg=Eg("svg",{class:"dgm-stage",viewBox:"0 0 "+W+" "+H,preserveAspectRatio:"xMidYMid meet"});
    svg.style.height="clamp(340px,44vw,520px)";

    if(!stages.length){
      const t=Eg("text",{class:"dsub","font-size":13,"text-anchor":"middle",x:W/2,y:H/2});
      t.textContent=(window.t?window.t("dgm.empty"):"No orchestration primitives detected.");
      svg.appendChild(t); mountEl.appendChild(svg); return;
    }

    // wires
    wires.forEach(w=>{ const p=Eg("path",{class:"dwire",d:w.d}); svg.appendChild(p); wireEls[w.id]=p; });
    // barrier bars
    barriers.forEach((b,i)=>{
      b.el=Eg("line",{class:"dbar",x1:b.x,y1:b.y1,x2:b.x,y2:b.y2,"stroke-linecap":"round"});
      svg.appendChild(b.el);
    });
    // particles
    flows.forEach(f=>{ const c=Eg("circle",{class:"dpart",r:3.4,cx:-9,cy:-9,fill:COL[f.kind]||COL.agent,opacity:0}); svg.appendChild(c); partEls[f.wire]=c; });
    // nodes
    stages.forEach(st=>st.nodes.forEach(n=>{
      const halo=Eg("circle",{class:"dhalo",cx:n.x,cy:n.y,r:11,opacity:0});
      const dot=Eg("circle",{class:"dnode",cx:n.x,cy:n.y,r:9});
      svg.appendChild(halo); svg.appendChild(dot);
      nodeEls[n.id]={halo,dot,stage:st,node:n};
      if(n.dropped){ const x=Eg("text",{class:"dverdict","font-size":12,"text-anchor":"middle",x:n.x,y:n.y+4,opacity:0,fill:"#c0392b"}); x.textContent="✗"; svg.appendChild(x); dropEls[n.id]=x; }
    }));
    // headers + barrier labels
    stages.forEach((st,i)=>{
      const t=Eg("text",{class:"dlabel","font-size":12.5,"font-weight":600,"text-anchor":"middle",x:st.x,y:54}); t.textContent=st.label; svg.appendChild(t);
      const tag=Eg("text",{class:"dsub","font-size":10,"text-anchor":"middle",x:st.x,y:70}); tag.textContent=st.tag; svg.appendChild(tag);
      svg.appendChild(Eg("line",{x1:st.x,y1:76,x2:st.x,y2:84,stroke:"#c3ccd6","stroke-width":1}));
    });
    barriers.forEach(b=>{
      const lab=Eg("text",{class:"dsub","font-size":10,"text-anchor":"middle",x:b.x,y:b.y2+16}); lab.setAttribute("data-bar","1");
      lab.textContent=(window.t?window.t("dgm.barrier"):"BARRIER"); svg.appendChild(lab); b.lab=lab;
    });

    mountEl.appendChild(svg);
    wires.forEach(w=>{ wireLen[w.id]=wireEls[w.id].getTotalLength(); });
    frame(0);
  }

  /* ---------- per-frame ---------- */
  function nodeGlow(id,T){
    let g=0;
    const els=nodeEls[id];
    if(els && els.stage.idx===0) g=Math.max(g,pulse(T,0.4,0.4,1.6));
    (inFlows[id]||[]).forEach(f=>{ g=Math.max(g,pulse(T,f.t0+f.dur,0.3,1.6)); });
    (outFlows[id]||[]).forEach(f=>{ g=Math.max(g,0.5*pulse(T,f.t0,0.25,0.5)); });
    // last-stage nodes hold lit a touch longer
    if(els && els.stage.idx===stages.length-1) g=Math.max(g,pulse(T,LOOP-1.6,0.4,1.4));
    return clamp(g,0,1);
  }

  function frame(T){
    wires.forEach(w=>{
      const f=flows.find(fl=>fl.wire===w.id); let active=false;
      if(f){
        const p=(T-f.t0)/f.dur, pe=partEls[w.id];
        if(p>=0&&p<=1){ active=true; const pt=wireEls[w.id].getPointAtLength(ease(p)*wireLen[w.id]); pe.setAttribute("cx",pt.x); pe.setAttribute("cy",pt.y); pe.setAttribute("opacity",clamp(Math.min(p*6,(1-p)*6,1),0,1)); }
        else pe.setAttribute("opacity",0);
      }
      const we=wireEls[w.id];
      we.setAttribute("stroke",active?(COL[w.kind]||COL.agent):"#d2dae2");
      we.setAttribute("stroke-opacity",active?0.55:0.5);
      we.setAttribute("stroke-width",active?1.8:1.2);
    });

    stages.forEach(st=>st.nodes.forEach(n=>{
      const g=nodeGlow(n.id,T), els=nodeEls[n.id], c=COL[st.kind]||COL.agent;
      const arrived = (inFlows[n.id]||[]).some(f=>T>f.t0+f.dur-0.05) || (st.idx===0 && T>0.4);
      if(n.dropped && arrived){
        els.halo.setAttribute("opacity",0.18); els.halo.setAttribute("r",14); els.halo.setAttribute("fill","#c0392b");
        els.dot.setAttribute("stroke","#c0392b"); els.dot.setAttribute("fill","#ffffff"); els.dot.setAttribute("stroke-width",1.5);
        if(dropEls[n.id]) dropEls[n.id].setAttribute("opacity",clamp((T-(Math.max(...(inFlows[n.id]||[{t0:0,dur:0.5}]).map(f=>f.t0+f.dur))))/0.4,0,1));
      } else {
        els.halo.setAttribute("opacity",(g*0.42).toFixed(3)); els.halo.setAttribute("r",11+g*13); els.halo.setAttribute("fill",c);
        els.dot.setAttribute("stroke",c); els.dot.setAttribute("fill",g>0.15?c:"#ffffff"); els.dot.setAttribute("stroke-width",(1.5+g*1.2).toFixed(2));
      }
    }));

    barriers.forEach(b=>{
      let bf=0; if(T>=b.fill&&T<b.flash) bf=(T-b.fill)/(b.flash-b.fill); else if(T>=b.flash) bf=1;
      const fl=pulse(T,b.flash,0.15,0.6);
      b.el.setAttribute("stroke-opacity",(0.25+bf*0.65).toFixed(3));
      b.el.setAttribute("stroke-dashoffset",(T*-14)%10);
      b.el.setAttribute("stroke-width",(2.5+fl*2.5).toFixed(2));
    });

    if(clockEl) clockEl.textContent="T+"+T.toFixed(1)+"s / "+LOOP.toFixed(1)+"s";
  }

  function tick(ts){ if(!playing) return; if(!last) last=ts; const dt=(ts-last)/1000; last=ts; clock=(clock+dt*speed)%LOOP; frame(clock); raf=requestAnimationFrame(tick); }

  /* ---------- public ---------- */
  function init(mount){ mountEl=mount; clockEl=document.getElementById("dgmClock"); }
  function rebuild(p){ plan=p||{stages:[]}; layout(); build(); clock=0; if(playing){ last=0; } }
  function play(){ if(playing) return; playing=true; last=0; raf=requestAnimationFrame(tick); sync(); }
  function pause(){ playing=false; if(raf) cancelAnimationFrame(raf); sync(); }
  function toggle(){ playing?pause():play(); }
  function replay(){ clock=0; frame(0); if(!playing) play(); }
  function setSpeed(s){ speed=s; }
  function relabel(){
    if(!svg) return;
    svg.querySelectorAll("[data-bar]").forEach(el=>{ el.textContent=(window.t?window.t("dgm.barrier"):"BARRIER"); });
  }
  function sync(){ if(window.App&&window.App.syncDiagramBtn) window.App.syncDiagramBtn(playing); }

  window.Diagram={ init, rebuild, play, pause, toggle, replay, setSpeed, relabel, isPlaying:()=>playing };
})();
