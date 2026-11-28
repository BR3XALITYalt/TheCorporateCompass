(() => {
  "use strict";

  const QUESTIONS = [
    {group:"Customers & shareholders",description:"Who should benefit when business priorities collide?",items:[
      ["A company should care more about its shareholders than its consumers.","people",-1],
      ["Maximizing shareholder returns should be a company's primary objective.","people",-1],
      ["A company should sacrifice short-term profits to maintain customer satisfaction.","people",1],
      ["Customers deserve to know exactly what they are paying for.","ethics",1],
      ["Long-term customer trust matters more than extracting the most revenue from each sale.","people",1]
    ]},
    {group:"Employees & working conditions",description:"What does a company owe the people who keep it running?",items:[
      ["Employees should receive a fair share of the company's financial success.","people",1],
      ["Productivity should take priority over employee wellbeing.","people",-1],
      ["Employees should have a meaningful say in decisions that affect their work.","people",1],
      ["Employee satisfaction is an important measure of a company's success.","people",1],
      ["Replacing employees with automation is justified whenever it reduces costs.","people",-1]
    ]},
    {group:"Competition & market behavior",description:"How should a company treat its competitors?",items:[
      ["A company should use aggressive tactics to eliminate its competitors.","ethics",-1],
      ["Companies should help preserve a competitive marketplace.","ethics",1],
      ["Acquiring a competitor mainly to eliminate competition is acceptable business practice.","ethics",-1],
      ["A company dominating an entire industry is acceptable if consumers benefit.","ethics",-1],
      ["Small businesses deserve a fair chance to compete with large corporations.","ethics",1]
    ]},
    {group:"Ethics & transparency",description:"What should happen when doing the right thing is inconvenient?",items:[
      ["Making a profit can justify bending ethical standards.","ethics",-1],
      ["Companies should publicly disclose significant mistakes.","ethics",1],
      ["A company should conceal damaging information if disclosure could hurt its reputation.","ethics",-1],
      ["Companies should be accountable for the consequences of their products.","ethics",1],
      ["Transparency matters even when being honest is financially inconvenient.","ethics",1]
    ]},
    {group:"Environment & society",description:"Where does business responsibility end?",items:[
      ["Environmental protection is a company's responsibility.","ethics",1],
      ["Economic growth should take priority over environmental concerns.","ethics",-1],
      ["Companies should spend more to reduce the environmental damage they cause.","ethics",1],
      ["A company's responsibilities extend beyond generating profit.","people",1],
      ["A company should continue a profitable activity even when it causes significant social harm.","ethics",-1]
    ]},
    {group:"Products & business practices",description:"What kind of relationship should customers have with products?",items:[
      ["Products should be repairable instead of deliberately made disposable.","ethics",1],
      ["Subscription services are preferable to permanent ownership.","people",-1],
      ["Making it difficult for customers to leave a service is an acceptable retention strategy.","ethics",-1],
      ["Customers should have meaningful control over their personal data.","ethics",1],
      ["Product quality should take priority over cutting manufacturing costs.","people",1]
    ]}
  ];

  const flatQuestions = QUESTIONS.flatMap(section => section.items.map(item => ({text:item[0],axis:item[1],polarity:item[2],group:section.group})));
  const $ = selector => document.querySelector(selector);
  const app = $("#app");
  const home = $("#home-view");
  const about = $(".about-section");
  const quizView = $("#quiz-view");
  const resultView = $("#result-view");
  const compareView = $("#compare-view");
  let currentResult = null;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }

  function encodeObject(value) {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    let binary = "";
    bytes.forEach(byte => binary += String.fromCharCode(byte));
    return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }

  function decodeObject(encoded) {
    const base64 = encoded.replace(/-/g,"+").replace(/_/g,"/");
    const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function makeId() {
    const bytes = new Uint8Array(4);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (let i=0;i<bytes.length;i++) bytes[i] = Math.floor(Math.random()*256);
    return "CC-" + Array.from(bytes, b => b.toString(16).padStart(2,"0")).join("").toUpperCase();
  }

  function normalizeResult(data) {
    if (!data || data.version !== 1 || !Array.isArray(data.answers) || data.answers.length !== flatQuestions.length) {
      throw new Error("That link does not contain a valid Corporate Compass result.");
    }
    const answers = data.answers.map(Number);
    if (answers.some(n => !Number.isFinite(n) || n < -100 || n > 100)) throw new Error("The shared result contains invalid answers.");
    const scores = calculateScores(answers);
    return {version:1,id:String(data.id || makeId()),name:String(data.name || "Unnamed company").slice(0,80),answers,x:scores.x,y:scores.y};
  }

  function calculateScores(answers) {
    let ethicsTotal=0, ethicsCount=0, peopleTotal=0, peopleCount=0;
    flatQuestions.forEach((question,index) => {
      if (question.axis === "ethics") {ethicsTotal += answers[index]*question.polarity;ethicsCount++;}
      else {peopleTotal += answers[index]*question.polarity;peopleCount++;}
    });
    return {x:Math.round(ethicsTotal/ethicsCount),y:Math.round(peopleTotal/peopleCount)};
  }

  function quadrant(result) {
    if (result.x >= 0 && result.y >= 0) return ["The Benevolent","People and principles come first. This philosophy puts human outcomes and ethical limits ahead of easy wins."];
    if (result.x < 0 && result.y >= 0) return ["The Paternalist","People matter, but the methods are more flexible. This philosophy may prioritize outcomes for people while tolerating questionable tactics."];
    if (result.x >= 0 && result.y < 0) return ["The Principled Capitalist","Profit matters, but there are lines that should not be crossed. This philosophy favors commercial success within ethical boundaries."];
    return ["The Corporate Predator","Profit takes priority, with fewer ethical constraints. This philosophy is willing to accept costs to customers, workers, or competitors in pursuit of returns."];
  }

  function chartMarkup(results) {
    const multi = results.length > 1;
    const colors = ["#1769d2","#d87532"];
    const points = results.map((r,i) => {
      const cx = 170 + r.x*1.22;
      const cy = 145 - r.y*1.22;
      return `<line x1="170" y1="145" x2="${cx}" y2="${cy}" stroke="${colors[i]}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".8"/><circle cx="${cx}" cy="${cy}" r="7" fill="${colors[i]}" stroke="#fff" stroke-width="2.5"/><text x="${cx+10}" y="${cy-9}" fill="${colors[i]}" font-size="11" font-weight="800">${multi ? (i===0?"A":"B") : "YOU"}</text>`;
    }).join("");
    return `<svg class="compass-chart" viewBox="0 0 340 300" role="img" aria-label="Corporate Compass plot. Horizontal axis runs from exploitative to ethical. Vertical axis runs from profit-oriented to people-oriented. ${results.map((r,i)=>"Result "+(i+1)+": ethics "+r.x+", people "+r.y).join(". ")}">
      <rect x="30" y="15" width="280" height="260" fill="#f8f9fa" stroke="#dfe3e8"/>
      <rect x="170" y="15" width="140" height="130" fill="#edf6f0"/><rect x="30" y="15" width="140" height="130" fill="#f8f1ec"/>
      <rect x="30" y="145" width="140" height="130" fill="#f8eeee"/><rect x="170" y="145" width="140" height="130" fill="#eff4fa"/>
      <path d="M170 15V275 M30 145H310" stroke="#8e99a5" stroke-width="1.2"/>
      <path d="M100 15V275 M240 15V275 M30 80H310 M30 210H310" stroke="#cbd2da" stroke-dasharray="3 5" opacity=".65"/>
      <text x="100" y="34" text-anchor="middle" font-size="9" fill="#6b727a">PATERNALIST</text><text x="240" y="34" text-anchor="middle" font-size="9" fill="#47745b">BENEVOLENT</text>
      <text x="100" y="263" text-anchor="middle" font-size="9" fill="#9b5555">PREDATOR</text><text x="240" y="263" text-anchor="middle" font-size="9" fill="#526d8b">PRINCIPLED</text>
      ${points}
      <text x="170" y="10" text-anchor="middle" font-size="8" fill="#68717d">PEOPLE-ORIENTED</text><text x="170" y="291" text-anchor="middle" font-size="8" fill="#68717d">PROFIT-ORIENTED</text>
      <text x="30" y="155" font-size="8" fill="#68717d">EXPLOITATIVE</text><text x="310" y="155" text-anchor="end" font-size="8" fill="#68717d">ETHICAL</text>
    </svg>`;
  }

  function setView(view) {
    home.hidden = view !== "home";
    about.hidden = view !== "home";
    quizView.hidden = view !== "quiz";
    resultView.hidden = view !== "result";
    compareView.hidden = view !== "compare";
    window.scrollTo({top:0,behavior:"instant"});
    app.focus({preventScroll:true});
  }

  function renderQuiz() {
    const answers = Array(flatQuestions.length).fill(null);
    const scale = [
      {value:-100,label:"Strongly disagree"},
      {value:-50,label:"Disagree"},
      {value:0,label:"Neutral"},
      {value:50,label:"Agree"},
      {value:100,label:"Strongly agree"}
    ];
    let current = 0;
    let companyName = "";

    function renderQuestion() {
      const question = flatQuestions[current];
      const selected = answers[current];
      const progress = ((current + 1) / flatQuestions.length) * 100;
      const last = current === flatQuestions.length - 1;

      quizView.innerHTML = `
        <div class="quiz-shell">
          <div class="quiz-topline">
            <a href="#" class="quiz-exit" id="quiz-exit">← Exit assessment</a>
            <span class="quiz-count">STATEMENT ${String(current + 1).padStart(2,"0")} / ${flatQuestions.length}</span>
          </div>
          <div class="quiz-progress-track" role="progressbar" aria-label="Assessment progress" aria-valuemin="0" aria-valuemax="30" aria-valuenow="${current + 1}">
            <span style="width:${progress}%"></span>
          </div>
          <div class="quiz-card">
            <div class="eyebrow">${escapeHtml(question.group)}</div>
            <h1 class="quiz-statement">${escapeHtml(question.text)}</h1>
            <p class="quiz-instruction">How strongly do you agree or disagree?</p>
            <div class="answer-scale" role="group" aria-label="Choose your level of agreement">
              ${scale.map(option => `
                <button type="button" class="answer-option${selected === option.value ? " is-selected" : ""}" data-value="${option.value}" aria-pressed="${selected === option.value}">
                  <span class="answer-dot" aria-hidden="true"></span>
                  <span>${option.label}</span>
                </button>
              `).join("")}
            </div>
          </div>
          <div class="quiz-bottom">
            <button type="button" class="button button-secondary" id="quiz-prev" ${current === 0 ? "disabled" : ""}>← Back</button>
            <span class="quiz-key-hint">You can change earlier answers at any time.</span>
            <button type="button" class="button button-primary" id="quiz-next" ${selected === null ? "disabled" : ""}>${last ? "Calculate result" : "Next statement"} →</button>
          </div>
          <details class="quiz-name">
            <summary>Set a company name (optional)</summary>
            <label for="company-name">Company name</label>
            <input id="company-name" maxlength="80" value="${escapeHtml(companyName)}" placeholder="e.g. Example Corporation">
          </details>
        </div>`;

      quizView.querySelectorAll("[data-value]").forEach(button => {
        button.addEventListener("click", () => {
          answers[current] = Number(button.dataset.value);
          renderQuestion();
          const active = quizView.querySelector(".answer-option.is-selected");
          if (active) active.focus();
        });
      });

      $("#company-name").addEventListener("input", event => {
        companyName = event.target.value;
      });
      $("#quiz-exit").addEventListener("click", event => {
        event.preventDefault();
        document.removeEventListener("keydown", handleQuizKeys);
        setView("home");
      });
      $("#quiz-prev").addEventListener("click", () => {
        if (current > 0) { current--; renderQuestion(); }
      });
      $("#quiz-next").addEventListener("click", () => {
        if (answers[current] === null) return;
        if (!last) {
          current++;
          renderQuestion();
          $("#quiz-next").focus();
          return;
        }
        document.removeEventListener("keydown", handleQuizKeys);
        currentResult = normalizeResult({
          version:1,
          id:makeId(),
          name:companyName.trim() || "My ideal company",
          answers:answers.map(Number)
        });
        showResult(currentResult,true);
      });
    }

    function handleQuizKeys(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target && (target.matches("input,textarea,select") || target.isContentEditable)) return;
      if (/^[1-5]$/.test(event.key)) {
        const option = scale[Number(event.key) - 1];
        answers[current] = option.value;
        renderQuestion();
        const active = quizView.querySelector(".answer-option.is-selected");
        if (active) active.focus();
      } else if (event.key === "ArrowLeft" && current > 0) {
        current--;
        renderQuestion();
      } else if (event.key === "ArrowRight" && answers[current] !== null && current < flatQuestions.length - 1) {
        current++;
        renderQuestion();
      }
    }

    document.addEventListener("keydown", handleQuizKeys);
    renderQuestion();
    setView("quiz");
  }

  function resultCard(result,index=0) {
    const [label,description] = quadrant(result);
    return `<div class="panel">
      <div class="eyebrow">${index===0?"YOUR CORPORATE PHILOSOPHY":"FRIEND'S CORPORATE PHILOSOPHY"}</div>
      <h2 class="result-name">${escapeHtml(result.name)}</h2>
      <div class="result-id">${escapeHtml(result.id)}</div>
      <div class="quadrant-name">${label}</div>
      <p class="result-description">${description}</p>
      <div class="score-grid"><div class="score-card"><span>Ethics</span><strong>${result.x>0?"+":""}${result.x}</strong></div><div class="score-card"><span>People orientation</span><strong>${result.y>0?"+":""}${result.y}</strong></div></div>
    </div>`;
  }

  function resultLink(result) {
    return location.origin+location.pathname+"#result="+encodeObject(result);
  }

  function showResult(result,updateHash=false) {
    currentResult = normalizeResult(result);
    if (updateHash) history.replaceState(null,"","#result="+encodeObject(currentResult));
    const [label] = quadrant(currentResult);
    resultView.innerHTML = `
      <div class="view-heading"><div><div class="eyebrow">YOUR RESULT · ${escapeHtml(currentResult.id)}</div><h1>The boardroom is in.</h1><p>Your answers have been plotted. This is your corporate philosophy.</p></div><button class="back-link" id="result-home">← Home</button></div>
      <div class="result-layout">
        <div class="panel"><div class="eyebrow">YOUR POSITION</div><h2 class="result-name">${escapeHtml(currentResult.name)}</h2><div class="quadrant-name">${label}</div>${chartMarkup([currentResult])}<div class="score-grid"><div class="score-card"><span>Ethics · Exploitative ← → Ethical</span><strong>${currentResult.x>0?"+":""}${currentResult.x}</strong></div><div class="score-card"><span>People · Profit ← → People</span><strong>${currentResult.y>0?"+":""}${currentResult.y}</strong></div></div></div>
        <aside class="panel"><h2>Take your result with you.</h2><p class="result-description">Your result is encoded into its share link. No account or server-side result database is involved.</p>
          <div class="result-actions"><button class="button button-primary" id="share-result">Copy share link</button><button class="button button-secondary" id="download-result">Download JSON</button><button class="button button-secondary" id="open-compare">Compare with a friend</button></div>
          <p class="note">Your result ID is a short label, not a lookup code. The share link contains the full answers needed to reconstruct your result.</p>
        </aside>
      </div>`;
    $("#result-home").addEventListener("click",()=>{history.replaceState(null,"",location.pathname);setView("home")});
    $("#share-result").addEventListener("click",()=>copyText(resultLink(currentResult),$("#share-result")));
    $("#download-result").addEventListener("click",()=>downloadJson(currentResult));
    $("#open-compare").addEventListener("click",()=>renderCompareForm(currentResult));
    setView("result");
  }

  function downloadJson(result) {
    const blob = new Blob([JSON.stringify(result,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href=url;link.download=(result.id||"corporate-compass-result")+".json";link.click();
    URL.revokeObjectURL(url);
  }

  async function copyText(text,button) {
    const original=button.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent="Copied";
    } catch {
      const field=document.createElement("textarea");field.value=text;document.body.appendChild(field);field.select();
      const ok=document.execCommand("copy");field.remove();button.textContent=ok?"Copied":"Copy failed";
    }
    setTimeout(()=>button.textContent=original,1600);
  }

  function extractSharedResult(value) {
    const input=value.trim();
    if (!input) throw new Error("Paste a result share link first.");
    if (input.startsWith("{")) return normalizeResult(JSON.parse(input));
    const hash=input.includes("#")?input.slice(input.indexOf("#")+1):input;
    const match=hash.match(/(?:^|&)result=([^&]+)/);
    if (!match) throw new Error("That does not look like a Corporate Compass result link.");
    return normalizeResult(decodeObject(match[1]));
  }

  function renderCompareForm(ownResult) {
    currentResult=ownResult||currentResult;
    const hasOwn=!!currentResult;
    compareView.innerHTML=`
      <div class="view-heading"><div><div class="eyebrow">THE BOARDROOM FACE-OFF</div><h1>Compare philosophies.</h1><p>Bring two results together and see where the ideas collide.</p></div><button class="back-link" id="compare-back">← Back</button></div>
      <div class="panel compare-form">
        ${hasOwn ? `<div><label class="field-label" for="friend-link">Friend's result share link or exported JSON</label><textarea class="share-input" id="friend-link" rows="4" placeholder="Paste their Corporate Compass link or JSON result here"></textarea></div>` : `<div><label class="field-label" for="first-link">First result share link or exported JSON</label><textarea class="share-input" id="first-link" rows="3" placeholder="Paste the first result"></textarea></div><div><label class="field-label" for="second-link">Second result share link or exported JSON</label><textarea class="share-input" id="second-link" rows="3" placeholder="Paste the second result"></textarea></div>`}
        <p>Result IDs alone cannot load a result. Use the full share link or exported JSON for each assessment.</p>
        <div id="compare-error" aria-live="polite"></div><div><button class="button button-primary" id="run-compare">Compare results →</button></div>
      </div>`;
    $("#compare-back").addEventListener("click",()=>currentResult?showResult(currentResult):setView("home"));
    $("#run-compare").addEventListener("click",()=>{
      try {
        const first=hasOwn?currentResult:extractSharedResult($("#first-link").value);
        const second=extractSharedResult(hasOwn?$("#friend-link").value:$("#second-link").value);
        showComparison(first,second,true);
      } catch(error) {$("#compare-error").innerHTML=`<div class="error-message">${escapeHtml(error.message)}</div>`;}
    });
    setView("compare");
  }

  function similarity(a,b) {
    const total=a.answers.reduce((sum,value,index)=>sum+Math.abs(value-b.answers[index]),0);
    return Math.round(100-total/(2*a.answers.length));
  }

  function comparisonMarkup(a,b) {
    const differences=flatQuestions.map((question,index)=>({question:question.text,a:a.answers[index],b:b.answers[index],difference:Math.abs(a.answers[index]-b.answers[index]),index}));
    const sorted=[...differences].sort((left,right)=>right.difference-left.difference);
    const most=sorted[0];
    const least=sorted[sorted.length-1];
    const bars=sorted.slice(0,8).map(item=>`
      <article class="difference-item"><h3>${escapeHtml(item.question)}</h3><div class="difference-values">
        <div><div class="value-line"><span style="color:#1769d2">A · ${escapeHtml(a.name)}</span><strong>${item.a>0?"+":""}${item.a}</strong></div><div class="mini-track"><div class="mini-fill" style="width:${(item.a+100)/2}%;background:#1769d2"></div></div></div>
        <div><div class="value-line"><span style="color:#bd642d">B · ${escapeHtml(b.name)}</span><strong>${item.b>0?"+":""}${item.b}</strong></div><div class="mini-track"><div class="mini-fill" style="width:${(item.b+100)/2}%;background:#bd642d"></div></div></div>
      </div><div class="note">Difference: ${item.difference} points</div></article>`).join("");
    return `<div class="panel"><h2>Answer-by-answer differences</h2><p class="result-description">Showing the eight statements with the largest gaps. The full comparison uses all ${flatQuestions.length} answers.</p><div class="difference-list">${bars}</div>
      <div class="dispute"><h3>The boardroom dispute</h3><p><strong>${escapeHtml(a.name)}</strong> and <strong>${escapeHtml(b.name)}</strong> differ most on: “${escapeHtml(most.question)}” Their answers are ${most.a} and ${most.b}, a gap of ${most.difference} points.</p></div>
      <p class="note">Closest agreement: “${escapeHtml(least.question)}” (a ${least.difference}-point difference).</p></div>`;
  }

  function showComparison(a,b,updateHash=false) {
    a=normalizeResult(a);b=normalizeResult(b);
    if (updateHash) history.replaceState(null,"","#compare="+encodeObject(a)+"~"+encodeObject(b));
    const score=similarity(a,b);
    compareView.innerHTML=`
      <div class="view-heading"><div><div class="eyebrow">THE BOARDROOM FACE-OFF</div><h1>Two philosophies. One compass.</h1><p>Compare the positions and the answers behind them.</p></div><button class="back-link" id="compare-new">New comparison</button></div>
      <div class="panel"><div class="eyebrow">SHARED COMPASS</div>${chartMarkup([a,b])}<div class="compare-results"><div class="person-card"><h3><span style="color:#1769d2">●</span> A · ${escapeHtml(a.name)}</h3><p>${escapeHtml(a.id)} · Ethics ${a.x} · People ${a.y}</p><strong>${escapeHtml(quadrant(a)[0])}</strong></div><div class="person-card"><h3><span style="color:#bd642d">●</span> B · ${escapeHtml(b.name)}</h3><p>${escapeHtml(b.id)} · Ethics ${b.x} · People ${b.y}</p><strong>${escapeHtml(quadrant(b)[0])}</strong></div></div>
      <div class="score-card"><span>Answer similarity · all 30 statements</span><div class="similarity">${score}%</div></div></div>
      ${comparisonMarkup(a,b)}
      <div class="result-actions"><button class="button button-primary" id="copy-comparison">Copy comparison link</button><button class="button button-secondary" id="download-comparison">Download both results</button></div>
      <p class="note">Similarity measures how close the slider answers are. It is not a score of which philosophy is better.</p>`;
    $("#compare-new").addEventListener("click",()=>renderCompareForm(a));
    $("#copy-comparison").addEventListener("click",()=>copyText(location.origin+location.pathname+"#compare="+encodeObject(a)+"~"+encodeObject(b),$("#copy-comparison")));
    $("#download-comparison").addEventListener("click",()=>{
      const blob=new Blob([JSON.stringify({version:1,results:[a,b]},null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="corporate-compass-comparison.json";link.click();URL.revokeObjectURL(url);
    });
    setView("compare");
  }

  function routeFromHash() {
    const hash=location.hash.slice(1);
    if (!hash) {setView("home");return;}
    try {
      if (hash.startsWith("result=")) showResult(decodeObject(hash.slice(7)));
      else if (hash.startsWith("compare=")) {
        const pair=hash.slice(8).split("~");
        if (pair.length!==2) throw new Error("This comparison link is incomplete.");
        showComparison(decodeObject(pair[0]),decodeObject(pair[1]));
      } else setView("home");
    } catch(error) {
      setView("home");
      const notice=document.createElement("div");notice.className="error-message";notice.textContent=error.message;
      home.prepend(notice);
    }
  }

  $("#start-button").addEventListener("click",()=>{renderQuiz();setView("quiz")});
  document.querySelectorAll("[data-home]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();history.replaceState(null,"",location.pathname);setView("home")}));
  document.querySelectorAll("[data-about]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();setView("home");$("#about").scrollIntoView({behavior:"smooth"})}));
  document.querySelectorAll("[data-compare-nav]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();renderCompareForm(currentResult)}));
  window.addEventListener("hashchange",routeFromHash);
  routeFromHash();
})();