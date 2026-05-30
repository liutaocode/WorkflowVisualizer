/* ============================================================
   i18n.js — EN (default) / 简体中文 / 日本語 / 한국어
   Code tokens (agent(), schema, filter(Boolean), null, …) stay
   in English by design; UI chrome and prose are translated.
   ============================================================ */
(function(){
  "use strict";

  const DICT = {
    en:{
      "doc.title":"Claude Code Dynamic Workflows · Orchestration Visualizer",
      "mast.sub":"Orchestration Visualizer · static, dependency-free",
      "mast.tagline":"Determinism in the structure. Randomness in the leaves. A coordinator whose context stays empty by design.",

      "intro.kicker":"The Model",
      "intro.lead":"Claude writes a deterministic JavaScript orchestration script, run in an isolated runtime. Plain control flow does the coordinating; only leaf agent() calls spend tokens, each in a fresh context. Intermediate results live in script variables — never the coordinator's context window. Determinism is pushed into the structure; randomness is caged in the leaves.",

      "prim.kicker":"Primitive Instruction Set",
      "prim.lead":"Seven building blocks. Deterministic control flow composes them; a single leaf does the stochastic work. Each carries an explicit contract — concurrency caps, failure semantics, and what crosses the boundary.",
      "p.agent.role":"Leaf · stochastic",
      "p.agent.sem":"The only model-driven call, run in a fresh context. opts carry schema, label, phase, model and isolation. A skipped agent returns null.",
      "p.parallel.role":"Barrier fan-out",
      "p.parallel.sem":"Runs every thunk at once and waits for all of them — a barrier. A thrown thunk becomes null, so filter(Boolean). Wall-clock equals the slowest item.",
      "p.pipeline.role":"Stream · default",
      "p.pipeline.sem":"Each item flows through every stage independently; nobody waits. One item throwing drops only itself. Wall-clock equals the slowest single chain.",
      "p.phase.role":"Observable group",
      "p.phase.sem":"Files the agent() calls that follow under this phase in the progress tree. Pure annotation, with no effect on control flow.",
      "p.workflow.role":"Compose · nest",
      "p.workflow.sem":"Inlines another workflow, one level deep. Shares the same concurrency limit, agent count, abort signal and token budget.",
      "p.log.role":"Narrate progress",
      "p.log.sem":"Emits a progress line to the user. Carries the no-silent-caps rule: if the scope shrinks, it must be said out loud.",
      "p.budget.role":"Resource accounting",
      "p.budget.sem":"A hard ceiling shared across the main loop and sub-workflows. remaining() is Infinity when total is null. Run caps: concurrency min(16, cores−2), and at most 1000 agents.",

      "dgm.kicker":"Orchestration, Live",
      "dgm.lead":"A live schematic of the loaded workflow — stages flow left to right. Watch the fan-out play out, pipelines stream without a barrier, and parallel barriers gather every unit before the next stage. Upload your own script to re-draw it.",
      "dgm.caption":"Particle colour marks the primitive in play: blue agent leaves, a green un-barriered pipeline, an orange parallel barrier. Where a barrier gathers a fan-out, one unit may fail (✗) and is dropped — failure is isolated, not contagious.",
      "dgm.empty":"No orchestration primitives detected in this script.",
      "btn.play":"Play","btn.pause":"Pause","btn.replay":"Replay","lbl.speed":"Speed",
      "ph.scope":"Scope","ph.search":"Search","ph.fetch":"Fetch","ph.verify":"Verify","ph.synth":"Synthesize",
      "dgm.barrier":"BARRIER","dgm.barrier2":"assemble all claims","dgm.report":"cited report",

      "prs.kicker":"Live Parser",
      "prs.lead":"Paste or upload a dynamic-workflow script. It is analysed statically — strings and comments are masked first — and its orchestration structure is rebuilt purely from how the primitive calls nest. Nothing is executed.",
      "bar.label":"Workflow",
      "btn.upload":"Upload .js","btn.paste":"Paste script","btn.reset":"Reset to example",
      "paste.placeholder":"Paste a workflow script here, then press \"Paste script\" to parse…",
      "card.phases":"Phase flow","card.phases.note":"meta.phases",
      "card.tree":"Orchestration tree","card.tree.note":"reconstructed from bracket nesting",
      "card.stats":"Counts & contracts",
      "card.source":"Source","card.source.note":"highlighted lines = detected calls",
      "sub.schemas":"Schema · output contracts","sub.labels":"agent roles · label",
      "empty.phases":"(script declares no meta.phases)",
      "empty.tree":"(no agent / parallel / pipeline / phase calls detected)",
      "empty.none":"(none)","empty.nolabel":"(agents declare no explicit label)",
      "err.parse":"Parse error: ",
      "leg.agent":"agent · leaf","leg.parallel":"parallel · barrier","leg.pipeline":"pipeline · stream","leg.phase":"phase · group","leg.workflow":"workflow · nest",
      "foot.left":"Static page · no external runtime","foot.right":"Structure inferred from source, not executed"
    },

    zh:{
      "doc.title":"Claude Code 动态工作流 · 编排可视化",
      "mast.sub":"编排可视化 · 纯静态、零依赖",
      "mast.tagline":"确定性留在结构里，随机性关进叶子里；协调者的上下文从设计上始终保持为空。",

      "intro.kicker":"原理模型",
      "intro.lead":"Claude 现写一段确定性的 JavaScript 编排脚本，在隔离运行时中执行。普通控制流负责协调；只有叶子 agent() 调用消耗 token，且各自跑在全新上下文中。中间结果留在脚本变量里，从不进入协调者的上下文窗口。确定性被推入结构，随机性被关进叶子。",

      "prim.kicker":"原语指令集",
      "prim.lead":"七个基本积木。确定性控制流把它们组合起来，由单个叶子完成随机性工作。每个原语都带着明确的契约——并发上限、失败语义，以及什么会跨越边界。",
      "p.agent.role":"叶子 · 随机",
      "p.agent.sem":"唯一由模型驱动的调用，跑在全新上下文中。opts 携带 schema、label、phase、model 与 isolation。被跳过的 agent 返回 null。",
      "p.parallel.role":"屏障式扇出",
      "p.parallel.sem":"并发执行全部 thunk 并等待所有完成——这是一个屏障。抛错的 thunk 变为 null，因此要 filter(Boolean)。墙钟时间等于最慢的一项。",
      "p.pipeline.role":"流水线 · 默认",
      "p.pipeline.sem":"每一项独立流过所有阶段，互不等待。某一项抛错只丢弃自己。墙钟时间等于最慢的单条链。",
      "p.phase.role":"可观测分组",
      "p.phase.sem":"把其后的 agent() 调用在进度树中归入该相位。纯标注，不影响控制流。",
      "p.workflow.role":"组合 · 嵌套",
      "p.workflow.sem":"内联调用另一个工作流，仅一层。共享同一并发上限、agent 计数、中止信号与 token 预算。",
      "p.log.role":"叙述进度",
      "p.log.sem":"向用户发出一行进度。承载“不静默截断”规则：若范围缩减，必须明说出来。",
      "p.budget.role":"资源会计",
      "p.budget.sem":"跨主循环与子工作流共享的硬上限。当 total 为 null 时 remaining() 为 Infinity。运行上限：并发 min(16, 核数−2)，单次最多 1000 个 agent。",

      "dgm.kicker":"编排 · 实时演示",
      "dgm.lead":"所加载工作流的实时示意图——阶段自左向右流动。看扇出如何展开、流水线如何无屏障地流动、parallel 屏障如何在进入下一阶段前汇齐每个单元。上传你自己的脚本即可重绘。",
      "dgm.caption":"粒子颜色标示当前生效的原语：蓝色为 agent 叶子，绿色为无屏障的 pipeline，橙色为 parallel 屏障。当屏障汇拢一次扇出时，某个单元可能失败（✗）并被丢弃——故障被隔离，不会传染。",
      "dgm.empty":"未在该脚本中检测到编排原语。",
      "btn.play":"播放","btn.pause":"暂停","btn.replay":"重播","lbl.speed":"速度",
      "ph.scope":"定范围","ph.search":"搜索","ph.fetch":"抓取","ph.verify":"验证","ph.synth":"综合",
      "dgm.barrier":"屏障","dgm.barrier2":"汇齐所有 claim","dgm.report":"带引用的报告",

      "prs.kicker":"实时解析器",
      "prs.lead":"粘贴或上传一个 dynamic-workflow 脚本。它会被静态分析——先抹除字符串与注释——再纯粹根据原语调用的嵌套关系还原出编排结构。全程不执行任何代码。",
      "bar.label":"工作流",
      "btn.upload":"上传 .js","btn.paste":"粘贴脚本","btn.reset":"重置为示例",
      "paste.placeholder":"把工作流脚本粘贴到这里，然后点击「粘贴脚本」进行解析…",
      "card.phases":"相位流","card.phases.note":"meta.phases",
      "card.tree":"编排结构树","card.tree.note":"由括号嵌套关系还原",
      "card.stats":"计数与契约",
      "card.source":"源码","card.source.note":"高亮行＝检测到的调用",
      "sub.schemas":"Schema · 输出契约","sub.labels":"agent 角色 · label",
      "empty.phases":"（脚本未声明 meta.phases）",
      "empty.tree":"（未检测到 agent / parallel / pipeline / phase 调用）",
      "empty.none":"（无）","empty.nolabel":"（agent 未显式声明 label）",
      "err.parse":"解析出错：",
      "leg.agent":"agent · 叶子","leg.parallel":"parallel · 屏障","leg.pipeline":"pipeline · 流水线","leg.phase":"phase · 分组","leg.workflow":"workflow · 嵌套",
      "foot.left":"纯静态页面 · 无外部运行时","foot.right":"结构由源码推断，并不执行"
    },

    ja:{
      "doc.title":"Claude Code 動的ワークフロー · オーケストレーション可視化",
      "mast.sub":"オーケストレーション可視化 · 静的・依存なし",
      "mast.tagline":"決定性は構造へ、ランダム性は葉へ。コーディネーターのコンテキストは設計上つねに空のまま。",

      "intro.kicker":"モデル",
      "intro.lead":"Claude は決定論的な JavaScript のオーケストレーション・スクリプトを書き、隔離されたランタイムで実行します。調整は通常の制御フローが担い、トークンを消費するのは葉である agent() 呼び出しだけで、それぞれが新しいコンテキストで動きます。中間結果はスクリプト変数に留まり、コーディネーターのコンテキストには入りません。決定性は構造へ押し込み、ランダム性は葉へ閉じ込めます。",

      "prim.kicker":"プリミティブ命令セット",
      "prim.lead":"7 つの基本ブロック。決定論的な制御フローがそれらを組み合わせ、確率的な作業は単一の葉が担います。各プリミティブは明確な契約を持ちます——並行上限、失敗時の挙動、そして境界を越えるもの。",
      "p.agent.role":"葉 · 確率的",
      "p.agent.sem":"唯一のモデル駆動の呼び出しで、新しいコンテキストで実行されます。opts は schema・label・phase・model・isolation を運びます。スキップされた agent は null を返します。",
      "p.parallel.role":"バリア・ファンアウト",
      "p.parallel.sem":"すべての thunk を同時に実行し、全員の完了を待ちます——これがバリアです。例外を投げた thunk は null になるため filter(Boolean) が要ります。実時間は最も遅い項目で決まります。",
      "p.pipeline.role":"ストリーム · 既定",
      "p.pipeline.sem":"各項目が独立にすべてのステージを流れ、誰も待ちません。ある項目の例外はその項目だけを落とします。実時間は最も遅い 1 本の連鎖で決まります。",
      "p.phase.role":"観測可能なグループ",
      "p.phase.sem":"以降の agent() 呼び出しを、進捗ツリー上でこのフェーズに分類します。純粋な注釈で、制御フローには影響しません。",
      "p.workflow.role":"合成 · ネスト",
      "p.workflow.sem":"別のワークフローを 1 階層だけインライン呼び出しします。同じ並行上限・agent 数・中断シグナル・トークン予算を共有します。",
      "p.log.role":"進捗のナレーション",
      "p.log.sem":"ユーザーへ進捗行を 1 行送ります。「サイレントな打ち切り禁止」の規約を担い、範囲を縮めたなら必ず明言します。",
      "p.budget.role":"リソース会計",
      "p.budget.sem":"メインループとサブワークフローで共有される硬い上限。total が null のとき remaining() は Infinity です。実行上限：並行は min(16, コア数−2)、agent は最大 1000 件。",

      "dgm.kicker":"オーケストレーション · ライブ",
      "dgm.lead":"読み込んだワークフローのライブ模式図——ステージは左から右へ流れます。ファンアウトの展開、バリアなしで流れる pipeline、次のステージ前にすべてのユニットを揃える parallel バリアをご覧ください。自分のスクリプトをアップロードすれば描き直されます。",
      "dgm.caption":"粒子の色は作動中のプリミティブを示します：青は agent の葉、緑はバリアなしの pipeline、橙は parallel のバリア。バリアがファンアウトを集約する際、1 つのユニットが失敗し（✗）破棄されることがあります——失敗は隔離され、伝播しません。",
      "dgm.empty":"このスクリプトにオーケストレーション・プリミティブが見つかりません。",
      "btn.play":"再生","btn.pause":"一時停止","btn.replay":"リプレイ","lbl.speed":"速度",
      "ph.scope":"スコープ","ph.search":"検索","ph.fetch":"取得","ph.verify":"検証","ph.synth":"統合",
      "dgm.barrier":"バリア","dgm.barrier2":"全 claim を集約","dgm.report":"引用付きレポート",

      "prs.kicker":"ライブ・パーサー",
      "prs.lead":"dynamic-workflow スクリプトを貼り付けるかアップロードしてください。文字列とコメントを先にマスクしたうえで静的に解析し、プリミティブ呼び出しのネスト関係だけからオーケストレーション構造を復元します。コードは一切実行しません。",
      "bar.label":"ワークフロー",
      "btn.upload":".js をアップロード","btn.paste":"スクリプトを貼付","btn.reset":"例にリセット",
      "paste.placeholder":"ここにワークフロー・スクリプトを貼り付け、「スクリプトを貼付」を押すと解析します…",
      "card.phases":"フェーズ・フロー","card.phases.note":"meta.phases",
      "card.tree":"オーケストレーション・ツリー","card.tree.note":"括弧のネストから復元",
      "card.stats":"カウントと契約",
      "card.source":"ソース","card.source.note":"ハイライト行＝検出された呼び出し",
      "sub.schemas":"Schema · 出力契約","sub.labels":"agent の役割 · label",
      "empty.phases":"（スクリプトに meta.phases の宣言がありません）",
      "empty.tree":"（agent / parallel / pipeline / phase の呼び出しを検出できません）",
      "empty.none":"（なし）","empty.nolabel":"（agent に明示的な label がありません）",
      "err.parse":"解析エラー：",
      "leg.agent":"agent · 葉","leg.parallel":"parallel · バリア","leg.pipeline":"pipeline · ストリーム","leg.phase":"phase · グループ","leg.workflow":"workflow · ネスト",
      "foot.left":"静的ページ · 外部ランタイムなし","foot.right":"構造はソースから推論、実行はしません"
    },

    ko:{
      "doc.title":"Claude Code 동적 워크플로 · 오케스트레이션 시각화",
      "mast.sub":"오케스트레이션 시각화 · 정적, 의존성 없음",
      "mast.tagline":"결정성은 구조에, 무작위성은 잎에. 코디네이터의 컨텍스트는 설계상 항상 비어 있습니다.",

      "intro.kicker":"모델",
      "intro.lead":"Claude는 결정론적 JavaScript 오케스트레이션 스크립트를 작성하고, 격리된 런타임에서 실행합니다. 조정은 일반 제어 흐름이 맡고, 토큰을 쓰는 것은 잎인 agent() 호출뿐이며 각각 새 컨텍스트에서 실행됩니다. 중간 결과는 스크립트 변수에 남고 코디네이터의 컨텍스트 창에는 들어가지 않습니다. 결정성은 구조로 밀어넣고, 무작위성은 잎에 가둡니다.",

      "prim.kicker":"프리미티브 명령어 집합",
      "prim.lead":"일곱 개의 기본 블록. 결정론적 제어 흐름이 이들을 조합하고, 확률적 작업은 단일 잎이 수행합니다. 각 프리미티브는 명시적 계약을 지닙니다——동시성 상한, 실패 의미, 그리고 경계를 넘는 것.",
      "p.agent.role":"잎 · 확률적",
      "p.agent.sem":"유일하게 모델이 구동하는 호출로, 새 컨텍스트에서 실행됩니다. opts는 schema, label, phase, model, isolation을 담습니다. 건너뛴 agent는 null을 반환합니다.",
      "p.parallel.role":"배리어 팬아웃",
      "p.parallel.sem":"모든 thunk를 동시에 실행하고 전부 끝날 때까지 기다립니다——이것이 배리어입니다. 예외를 던진 thunk는 null이 되므로 filter(Boolean)이 필요합니다. 벽시계 시간은 가장 느린 항목으로 결정됩니다.",
      "p.pipeline.role":"스트림 · 기본",
      "p.pipeline.sem":"각 항목이 모든 단계를 독립적으로 흘러가며 아무도 기다리지 않습니다. 한 항목의 예외는 그 항목만 버립니다. 벽시계 시간은 가장 느린 단일 사슬로 결정됩니다.",
      "p.phase.role":"관측 가능한 그룹",
      "p.phase.sem":"이후의 agent() 호출을 진행 트리에서 이 단계로 분류합니다. 순수한 주석이며 제어 흐름에는 영향이 없습니다.",
      "p.workflow.role":"합성 · 중첩",
      "p.workflow.sem":"다른 워크플로를 한 단계만 인라인으로 호출합니다. 같은 동시성 상한, agent 수, 중단 신호, 토큰 예산을 공유합니다.",
      "p.log.role":"진행 상황 서술",
      "p.log.sem":"사용자에게 진행 한 줄을 보냅니다. ‘조용한 축소 금지’ 규약을 담아, 범위가 줄면 반드시 소리 내어 알립니다.",
      "p.budget.role":"자원 회계",
      "p.budget.sem":"메인 루프와 하위 워크플로가 공유하는 단단한 상한. total이 null이면 remaining()은 Infinity입니다. 실행 상한: 동시성 min(16, 코어 수−2), agent 최대 1000개.",

      "dgm.kicker":"오케스트레이션 · 실시간",
      "dgm.lead":"불러온 워크플로의 실시간 개략도 — 단계가 왼쪽에서 오른쪽으로 흐릅니다. 팬아웃이 펼쳐지고, pipeline이 배리어 없이 흐르며, parallel 배리어가 다음 단계 전에 모든 단위를 모으는 모습을 보세요. 직접 스크립트를 업로드하면 다시 그려집니다.",
      "dgm.caption":"입자 색은 작동 중인 프리미티브를 나타냅니다: 파랑은 agent 잎, 초록은 배리어 없는 pipeline, 주황은 parallel 배리어. 배리어가 팬아웃을 모을 때 한 단위가 실패하여(✗) 버려질 수 있습니다 — 실패는 격리되며 전염되지 않습니다.",
      "dgm.empty":"이 스크립트에서 오케스트레이션 프리미티브를 찾을 수 없습니다.",
      "btn.play":"재생","btn.pause":"일시정지","btn.replay":"다시재생","lbl.speed":"속도",
      "ph.scope":"범위설정","ph.search":"검색","ph.fetch":"수집","ph.verify":"검증","ph.synth":"종합",
      "dgm.barrier":"배리어","dgm.barrier2":"모든 claim 집결","dgm.report":"인용 보고서",

      "prs.kicker":"실시간 파서",
      "prs.lead":"dynamic-workflow 스크립트를 붙여넣거나 업로드하세요. 문자열과 주석을 먼저 가린 뒤 정적으로 분석하여, 프리미티브 호출이 어떻게 중첩되는지만으로 오케스트레이션 구조를 복원합니다. 어떤 코드도 실행하지 않습니다.",
      "bar.label":"워크플로",
      "btn.upload":".js 업로드","btn.paste":"스크립트 붙여넣기","btn.reset":"예제로 초기화",
      "paste.placeholder":"여기에 워크플로 스크립트를 붙여넣고 ‘스크립트 붙여넣기’를 누르면 분석합니다…",
      "card.phases":"단계 흐름","card.phases.note":"meta.phases",
      "card.tree":"오케스트레이션 트리","card.tree.note":"괄호 중첩으로 복원",
      "card.stats":"집계와 계약",
      "card.source":"소스","card.source.note":"강조된 줄 = 감지된 호출",
      "sub.schemas":"Schema · 출력 계약","sub.labels":"agent 역할 · label",
      "empty.phases":"(스크립트에 meta.phases 선언이 없습니다)",
      "empty.tree":"(agent / parallel / pipeline / phase 호출을 감지하지 못함)",
      "empty.none":"(없음)","empty.nolabel":"(agent에 명시적 label이 없습니다)",
      "err.parse":"분석 오류: ",
      "leg.agent":"agent · 잎","leg.parallel":"parallel · 배리어","leg.pipeline":"pipeline · 스트림","leg.phase":"phase · 그룹","leg.workflow":"workflow · 중첩",
      "foot.left":"정적 페이지 · 외부 런타임 없음","foot.right":"구조는 소스에서 추론, 실행하지 않음"
    }
  };

  const LANGS=["en","zh","ja","ko"];
  let cur="en";

  function t(key){ const d=DICT[cur]||DICT.en; return (d[key]!=null)?d[key]:(DICT.en[key]!=null?DICT.en[key]:key); }

  function apply(lang){
    if(!DICT[lang]) lang="en";
    cur=lang;
    document.body.setAttribute("data-lang",lang);
    document.documentElement.setAttribute("lang", lang==="zh"?"zh-CN":lang);
    document.title=t("doc.title");
    document.querySelectorAll("[data-i18n]").forEach(el=>{ el.textContent=t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-ph]").forEach(el=>{ el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    document.querySelectorAll(".langs button").forEach(b=>b.classList.toggle("on", b.getAttribute("data-lang")===lang));
    try{ localStorage.setItem("wflang",lang); }catch(e){}
    if(window.Diagram && window.Diagram.relabel) window.Diagram.relabel();
    if(window.App && window.App.relabel) window.App.relabel();
  }

  function initSwitcher(){
    document.querySelectorAll(".langs button").forEach(b=>{
      b.addEventListener("click",()=>apply(b.getAttribute("data-lang")));
    });
    let saved="en";
    try{ saved=localStorage.getItem("wflang")||"en"; }catch(e){}
    apply(LANGS.includes(saved)?saved:"en");
  }

  window.t=t;
  window.I18N={ apply, initSwitcher, langs:LANGS, get:()=>cur };
})();
