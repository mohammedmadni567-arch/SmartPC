/* =========================================================
   SmartPC OS - Sonma Typing & Excel Spreadsheet Apps
   ========================================================= */
(function () {
  "use strict";

  const OS = window.SmartPC;
  if (!OS) return;

  /* =========================================================
     1. SONMA TYPING APP (English & Hindi Practice + Speed Test)
     ========================================================= */
  const TYPING_HISTORY_KEY = "smartpc_typing_history_v1";

  const TYPING_LESSONS = {
    en: [
      {
        id: "en_home_keys",
        title: "Lesson 01: Home Row Keys (ASDF JKL;)",
        text: "asdf jkl; asdf jkl; fjdk slaj asdf jkl; aass ddff jjkk ll;; sad lad dad fad ask fall all hall flask glass half glad dash flash lash salad alfalfa jass lass dad had a glass flask asdf jkl; fjdk slaj glad lad had a half salad"
      },
      {
        id: "en_home_words",
        title: "Lesson 02: Home-Row Words",
        text: "ask dad sad lad fall all hall shall glass flash dash glad half salad flask lash ash has had add gas jag lag flag saga gala alas daffy falls halls glass half lad asks dad all dads had salad glad lad had a small glass flask"
      },
      {
        id: "en_all_rows",
        title: "Lesson 03: Full Keyboard Practice",
        text: "the quick brown fox jumps over the lazy dog every morning smart work with daily practice builds strong speed and accuracy keep your fingers relaxed on the home row keys look at the screen instead of the keyboard and type with a smooth steady rhythm"
      },
      {
        id: "en_office",
        title: "Lesson 04: Office & Business Paragraph",
        text: "good typing speed is one of the most useful computer skills for office jobs data entry accounting and business work when you type accurately without looking at the keys you save hours every week focus first on zero mistakes and your net speed will automatically grow every single day"
      },
      {
        id: "en_computer",
        title: "Lesson 05: Computer, Excel & GST Passage",
        text: "modern offices use spreadsheets and accounting software to manage daily sales purchases inventory and tax invoices accurately with clear records every small business can track profit loss cash flow and customer dues without confusion regular practice makes complex office tasks simple and fast"
      }
    ],
    hi: [
      {
        id: "hi_basic",
        title: "पाठ 01: सरल हिंदी अभ्यास",
        text: "कल घर चल अब फल चख जल भर कर रख सब सच कह मन लग कर पढ़ हर दिन काम समय पर कर मेहनत का फल मीठा होता है सरल शब्दों का रोज अभ्यास करने से हिंदी टाइपिंग की गति और शुद्धता दोनों तेज होती हैं"
      },
      {
        id: "hi_office",
        title: "पाठ 02: कार्यालय एवं व्यापार हिंदी",
        text: "आज के समय में कंप्यूटर और हिंदी टाइपिंग का ज्ञान हर कार्यालय और व्यापार के लिए बहुत उपयोगी है नियमित अभ्यास से बिना गलती किए तेज गति से पत्र बिल और दस्तावेज तैयार किए जा सकते हैं पहले शुद्धता पर ध्यान दें फिर गति अपने आप बढ़ेगी"
      },
      {
        id: "hi_computer",
        title: "पाठ 03: दैनिक कंप्यूटर एवं लेखांकन",
        text: "कंप्यूटर की सहायता से हिसाब किताब बिल बनाना और आवश्यक फाइलों को सुरक्षित रखना बहुत आसान हो गया है छोटे और बड़े सभी व्यापारियों के लिए एक्सेल और टैली जैसे सॉफ्टवेयर दैनिक कार्य को सरल और व्यवस्थित बनाते हैं"
      }
    ]
  };

  function loadTypingHistory() {
    try {
      const raw = localStorage.getItem(TYPING_HISTORY_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveTypingHistory(entry) {
    const list = loadTypingHistory();
    list.unshift(entry);
    try {
      localStorage.setItem(TYPING_HISTORY_KEY, JSON.stringify(list.slice(0, 15)));
    } catch (e) {}
  }

  OS.registerApp({
    id: "typing",
    title: "Sonma Typing",
    shortTitle: "Typing",
    keywords: "sonma typing speed wpm hindi english keyboard practice",
    icon: "&#x2328;",
    color: "#ea580c",
    width: 720,
    height: 390,
    defaultMaximized: true,
    singleInstance: true,
    mount: function (body) {
      let lang = "en";
      let lessonId = TYPING_LESSONS.en[0].id;
      let customText = "";
      let durationSec = 60;
      let remainingSec = 60;
      let backspaceAllowed = true;

      let running = false;
      let finished = false;
      let timerId = null;

      let baseWords = [];
      let words = [];
      let wordStates = []; // "ok" | "err" | undefined
      let currentIdx = 0;
      let correctWords = 0;
      let wrongWords = 0;
      let correctChars = 0;
      let wrongChars = 0;
      let backspaceCount = 0;
      let prevInputVal = "";
      let showHistory = false;

      body.innerHTML =
        '<div class="typ-wrap">' +
        '  <div class="typ-controls">' +
        '    <select data-t="lang">' +
        '      <option value="en">English Typing</option>' +
        '      <option value="hi">Hindi Typing (हिंदी)</option>' +
        "    </select>" +
        '    <select data-t="lesson" style="max-width:210px;"></select>' +
        '    <select data-t="time">' +
        '      <option value="60">1 Min</option>' +
        '      <option value="120">2 Min</option>' +
        '      <option value="300">5 Min</option>' +
        '      <option value="600">10 Min</option>' +
        '      <option value="900">15 Min</option>' +
        "    </select>" +
        '    <button data-t="bs" type="button">Backspace: ON</button>' +
        '    <button data-t="custom" type="button">Custom Text</button>' +
        '    <button data-t="history" type="button">History</button>' +
        '    <button data-t="reset" type="button" style="background:#ea580c;border-color:transparent;">Restart</button>' +
        "  </div>" +

        '  <div class="typ-stats-bar">' +
        '    <div class="typ-stat"><div class="typ-stat-label">Time Left</div><div class="typ-stat-val" data-t="timer">01:00</div></div>' +
        '    <div class="typ-stat"><div class="typ-stat-label">Gross WPM</div><div class="typ-stat-val" data-t="gross">0</div></div>' +
        '    <div class="typ-stat"><div class="typ-stat-label">Net WPM</div><div class="typ-stat-val" data-t="net">0</div></div>' +
        '    <div class="typ-stat"><div class="typ-stat-label">Accuracy</div><div class="typ-stat-val" data-t="acc">100%</div></div>' +
        '    <div class="typ-stat"><div class="typ-stat-label">Errors</div><div class="typ-stat-val" data-t="err" style="color:#dc2626;">0</div></div>' +
        "  </div>" +

        '  <div class="typ-body">' +
        '    <div class="typ-passage" data-t="passage"></div>' +
        '    <div class="typ-input-row">' +
        '      <input class="typ-input" data-t="input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Type yahaan shuru karein (Space dabakar agle shabd par jayein)...">' +
        '      <button class="btn-danger" data-t="finish" type="button">Finish Test</button>' +
        "    </div>" +
        '    <div class="typ-result-card hidden" data-t="result"></div>' +
        '    <div class="typ-result-card hidden" data-t="hist-box" style="border-color:var(--bg-accent);"></div>' +
        "  </div>" +
        "</div>";

      const langSel = body.querySelector('[data-t="lang"]');
      const lessonSel = body.querySelector('[data-t="lesson"]');
      const timeSel = body.querySelector('[data-t="time"]');
      const bsBtn = body.querySelector('[data-t="bs"]');
      const customBtn = body.querySelector('[data-t="custom"]');
      const histBtn = body.querySelector('[data-t="history"]');
      const resetBtn = body.querySelector('[data-t="reset"]');
      const finishBtn = body.querySelector('[data-t="finish"]');
      const passageEl = body.querySelector('[data-t="passage"]');
      const inputEl = body.querySelector('[data-t="input"]');
      const resultEl = body.querySelector('[data-t="result"]');
      const histBoxEl = body.querySelector('[data-t="hist-box"]');

      const timerEl = body.querySelector('[data-t="timer"]');
      const grossEl = body.querySelector('[data-t="gross"]');
      const netEl = body.querySelector('[data-t="net"]');
      const accEl = body.querySelector('[data-t="acc"]');
      const errEl = body.querySelector('[data-t="err"]');

      function formatTimer(sec) {
        const s = Math.max(0, sec);
        const mm = String(Math.floor(s / 60)).padStart(2, "0");
        const ss = String(s % 60).padStart(2, "0");
        return mm + ":" + ss;
      }

      function populateLessons() {
        lessonSel.innerHTML = "";
        const list = TYPING_LESSONS[lang] || TYPING_LESSONS.en;
        list.forEach(function (ls) {
          const opt = document.createElement("option");
          opt.value = ls.id;
          opt.textContent = ls.title;
          lessonSel.appendChild(opt);
        });
        if (customText) {
          const cOpt = document.createElement("option");
          cOpt.value = "custom";
          cOpt.textContent = "Custom Passage";
          lessonSel.appendChild(cOpt);
        }
        lessonSel.value = lessonId;
      }

      function getActiveText() {
        if (lessonId === "custom" && customText.trim()) return customText.trim();
        const list = TYPING_LESSONS[lang] || TYPING_LESSONS.en;
        const found = list.find(function (l) { return l.id === lessonId; }) || list[0];
        return found.text;
      }

      function getActiveTitle() {
        if (lessonId === "custom") return "Custom Passage";
        const list = TYPING_LESSONS[lang] || TYPING_LESSONS.en;
        const found = list.find(function (l) { return l.id === lessonId; }) || list[0];
        return found.title;
      }

      function renderPassage() {
        const typedNow = inputEl.value;
        let html = "";
        for (let i = 0; i < words.length; i++) {
          let cls = "typ-word";
          if (i < currentIdx) {
            cls += wordStates[i] === "ok" ? " done-ok" : " done-err";
          } else if (i === currentIdx) {
            const isPrefixErr = typedNow.length > 0 && !words[i].startsWith(typedNow);
            cls += isPrefixErr ? " current-err" : " current";
          }
          html += '<span class="' + cls + '" data-wi="' + i + '">' + OS.escapeHtml(words[i]) + "</span> ";
        }
        passageEl.innerHTML = html;
        const curSpan = passageEl.querySelector('[data-wi="' + currentIdx + '"]');
        if (curSpan) {
          curSpan.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }

      function computeMetrics() {
        const elapsedSec = Math.max(1, durationSec - remainingSec);
        const elapsedMin = elapsedSec / 60;
        const totalChars = correctChars + wrongChars + inputEl.value.length;
        const totalWords = correctWords + wrongWords;
        const acc = totalWords > 0 ? Math.round((correctWords / totalWords) * 100) : 100;
        const gross = totalChars > 0 ? Math.round((totalChars / 5) / elapsedMin) : 0;
        const net = Math.max(0, Math.round(gross * (acc / 100)));
        return { gross: gross, net: net, acc: acc, totalWords: totalWords, elapsedSec: elapsedSec };
      }

      function updateStatsUI() {
        const m = computeMetrics();
        timerEl.textContent = formatTimer(remainingSec);
        grossEl.textContent = String(m.gross);
        netEl.textContent = String(m.net);
        accEl.textContent = m.acc + "%";
        errEl.textContent = String(wrongWords);
      }

      function stopTimer() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      }

      function startTimer() {
        if (running || finished) return;
        running = true;
        timerId = setInterval(function () {
          remainingSec -= 1;
          updateStatsUI();
          if (remainingSec <= 0) {
            finishTest();
          }
        }, 1000);
      }

      function finishTest() {
        if (finished) return;
        stopTimer();
        running = false;
        finished = true;

        // Evaluate any partially typed word if non-empty
        const leftover = inputEl.value.trim();
        if (leftover && currentIdx < words.length) {
          if (leftover === words[currentIdx]) {
            wordStates[currentIdx] = "ok";
            correctWords++;
            correctChars += leftover.length + 1;
          } else {
            wordStates[currentIdx] = "err";
            wrongWords++;
            wrongChars += leftover.length + 1;
          }
          currentIdx++;
          inputEl.value = "";
        }

        inputEl.disabled = true;
        updateStatsUI();
        renderPassage();

        const m = computeMetrics();
        const grade =
          m.net >= 35 && m.acc >= 92
            ? "Excellent (Exam Ready!)"
            : m.net >= 22 && m.acc >= 85
            ? "Good Progress"
            : "Keep Practicing (Accuracy par dhyan dein)";

        saveTypingHistory({
          date: OS.todayStr(),
          lesson: getActiveTitle(),
          net: m.net,
          gross: m.gross,
          acc: m.acc,
          errors: wrongWords
        });

        resultEl.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '  <strong style="color:#16a34a;font-size:14px;">Typing Test Result Card</strong>' +
          '  <span style="font-size:11px;font-weight:700;color:var(--bg-accent);">' + OS.escapeHtml(grade) + "</span>" +
          "</div>" +
          '<div class="typ-result-grid">' +
          '  <div class="typ-stat"><div class="typ-stat-label">Net Speed</div><div class="typ-stat-val">' + m.net + " WPM</div></div>" +
          '  <div class="typ-stat"><div class="typ-stat-label">Gross Speed</div><div class="typ-stat-val">' + m.gross + " WPM</div></div>" +
          '  <div class="typ-stat"><div class="typ-stat-label">Accuracy</div><div class="typ-stat-val">' + m.acc + "%</div></div>" +
          '  <div class="typ-stat"><div class="typ-stat-label">Correct / Wrong</div><div class="typ-stat-val">' + correctWords + " / " + wrongWords + "</div></div>" +
          "</div>" +
          '<div style="font-size:11px;color:var(--win-muted);display:flex;justify-content:space-between;align-items:center;">' +
          '  <span>Backspaces Used: ' + backspaceCount + " | Time: " + formatTimer(m.elapsedSec) + "</span>" +
          '  <button class="btn-primary btn-sm" data-t="try-again" type="button">Practice Again</button>' +
          "</div>";

        resultEl.classList.remove("hidden");
        const retryBtn = resultEl.querySelector('[data-t="try-again"]');
        if (retryBtn) retryBtn.onclick = resetTest;
      }

      function renderHistory() {
        const list = loadTypingHistory();
        if (list.length === 0) {
          histBoxEl.innerHTML = '<div style="font-size:12px;color:var(--win-muted);">Abhi tak koi typing test complete nahi hua hai.</div>';
          return;
        }
        let rows = list
          .map(function (h) {
            return (
              "<tr><td>" + OS.escapeHtml(h.date) + "</td>" +
              "<td>" + OS.escapeHtml(h.lesson) + "</td>" +
              "<td><strong>" + h.net + " WPM</strong></td>" +
              "<td>" + h.acc + "%</td>" +
              "<td>" + h.errors + "</td></tr>"
            );
          })
          .join("");
        histBoxEl.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
          '  <strong>Recent Typing Test History</strong>' +
          '  <button class="btn-secondary btn-sm" data-t="close-hist" type="button">Hide</button>' +
          "</div>" +
          '<table class="tally-table"><thead><tr><th>Date</th><th>Lesson</th><th>Net Speed</th><th>Accuracy</th><th>Errors</th></tr></thead><tbody>' +
          rows +
          "</tbody></table>";
        histBoxEl.querySelector('[data-t="close-hist"]').onclick = function () {
          showHistory = false;
          histBoxEl.classList.add("hidden");
        };
      }

      function resetTest() {
        stopTimer();
        running = false;
        finished = false;
        remainingSec = durationSec;
        baseWords = getActiveText().split(/\s+/).filter(Boolean);
        words = baseWords.slice();
        wordStates = [];
        currentIdx = 0;
        correctWords = 0;
        wrongWords = 0;
        correctChars = 0;
        wrongChars = 0;
        backspaceCount = 0;
        prevInputVal = "";
        inputEl.value = "";
        inputEl.disabled = false;
        resultEl.classList.add("hidden");
        renderPassage();
        updateStatsUI();
        setTimeout(function () { inputEl.focus(); }, 30);
      }

      inputEl.addEventListener("keydown", function (e) {
        if (finished) return;
        if (e.key === "Backspace") {
          if (!backspaceAllowed) {
            e.preventDefault();
            return;
          }
          backspaceCount++;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          if (inputEl.value.trim()) {
            submitWord(inputEl.value.trim());
          }
        }
      });

      function submitWord(typedWord) {
        const target = words[currentIdx] || "";
        if (typedWord === target) {
          wordStates[currentIdx] = "ok";
          correctWords++;
          correctChars += target.length + 1;
        } else {
          wordStates[currentIdx] = "err";
          wrongWords++;
          wrongChars += typedWord.length + 1;
        }
        currentIdx++;
        // Auto-append words so longer tests (5/10/15 min) never run out
        if (currentIdx >= words.length - 8 && baseWords.length > 0) {
          words = words.concat(baseWords);
        }
        inputEl.value = "";
        prevInputVal = "";
        renderPassage();
        updateStatsUI();
      }

      inputEl.addEventListener("input", function () {
        if (finished) return;
        const val = inputEl.value;

        // Touch-keyboard Backspace lock guard
        if (!backspaceAllowed && val.length < prevInputVal.length) {
          inputEl.value = prevInputVal;
          return;
        }

        if (!running && val.length > 0) {
          startTimer();
        }

        if (/\s$/.test(val)) {
          const typed = val.trim();
          if (typed.length > 0) {
            submitWord(typed);
          } else {
            inputEl.value = "";
            prevInputVal = "";
          }
          return;
        }

        prevInputVal = val;
        renderPassage();
        updateStatsUI();
      });

      langSel.onchange = function () {
        lang = langSel.value;
        lessonId = TYPING_LESSONS[lang][0].id;
        populateLessons();
        resetTest();
      };
      lessonSel.onchange = function () {
        lessonId = lessonSel.value;
        resetTest();
      };
      timeSel.onchange = function () {
        durationSec = Number(timeSel.value) || 60;
        resetTest();
      };
      bsBtn.onclick = function () {
        backspaceAllowed = !backspaceAllowed;
        bsBtn.textContent = "Backspace: " + (backspaceAllowed ? "ON" : "OFF");
        OS.toast("Backspace " + (backspaceAllowed ? "ON" : "LOCKED (OFF)"));
      };
      customBtn.onclick = function () {
        OS.prompt("Custom Typing Passage", "Apna English ya Hindi paragraph paste/likhein:", customText, "Yahaan text likhein...").then(function (txt) {
          if (txt && txt.trim()) {
            customText = txt.trim();
            lessonId = "custom";
            populateLessons();
            resetTest();
          }
        });
      };
      histBtn.onclick = function () {
        showHistory = !showHistory;
        if (showHistory) {
          renderHistory();
          histBoxEl.classList.remove("hidden");
        } else {
          histBoxEl.classList.add("hidden");
        }
      };
      resetBtn.onclick = resetTest;
      finishBtn.onclick = finishTest;

      populateLessons();
      resetTest();

      return {
        onClose: function () {
          stopTimer();
        }
      };
    }
  });

  /* =========================================================
     2. EXCEL SPREADSHEET APP (Formulas, GST, Templates, CSV)
     ========================================================= */
  const XL_COLS = 12; // A..L

  function colLetter(idx) {
    return String.fromCharCode(65 + idx);
  }

  function parseCellRef(ref) {
    const m = /^([A-Z]+)(\d+)$/i.exec(ref);
    if (!m) return null;
    const col = m[1].toUpperCase().charCodeAt(0) - 65;
    const row = parseInt(m[2], 10);
    return { col: col, row: row };
  }

  function splitTopArgs(str) {
    const args = [];
    let cur = "";
    let depth = 0;
    let inQuote = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '"') inQuote = !inQuote;
      if (!inQuote) {
        if (ch === "(") depth++;
        else if (ch === ")") depth--;
        else if (ch === "," && depth === 0) {
          args.push(cur.trim());
          cur = "";
          continue;
        }
      }
      cur += ch;
    }
    if (cur.trim() !== "") args.push(cur.trim());
    return args;
  }

  function expandRange(rangeStr) {
    const parts = rangeStr.split(":");
    if (parts.length !== 2) return [rangeStr.trim().toUpperCase()];
    const a = parseCellRef(parts[0].trim());
    const b = parseCellRef(parts[1].trim());
    if (!a || !b) return [];
    const r1 = Math.min(a.row, b.row);
    const r2 = Math.max(a.row, b.row);
    const c1 = Math.min(a.col, b.col);
    const c2 = Math.max(a.col, b.col);
    const out = [];
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        out.push(colLetter(c) + r);
      }
    }
    return out;
  }

  function formatCalcNumber(num) {
    if (!isFinite(num)) return "#ERR!";
    const rounded = Math.round(num * 1e6) / 1e6;
    return String(rounded);
  }

  function evaluateExcelCell(ref, cells, visited) {
    const key = ref.toUpperCase();
    const cell = cells[key];
    const raw = cell ? String(cell.raw == null ? "" : cell.raw) : "";
    if (!raw.startsWith("=")) return raw;

    const seen = visited ? new Set(visited) : new Set();
    if (seen.has(key)) return "#REF!";
    seen.add(key);

    return evaluateFormulaExpr(raw.slice(1).trim(), cells, seen);
  }

  function toNumber(val) {
    if (val === "" || val == null) return 0;
    const n = Number(String(val).replace(/,/g, ""));
    return isFinite(n) ? n : NaN;
  }

  function evaluateFormulaExpr(expr, cells, seen) {
    if (!expr) return "";

    // Handle IF(condition, trueVal, falseVal)
    const ifMatch = /^IF\s*\(([\s\S]+)\)$/i.exec(expr);
    if (ifMatch) {
      const args = splitTopArgs(ifMatch[1]);
      if (args.length < 2) return "#ERR!";
      const condRaw = args[0];
      const condOp = /(>=|<=|<>|!=|=|>|<)/.exec(condRaw);
      let passed = false;
      if (condOp) {
        const op = condOp[1];
        const leftRaw = condRaw.slice(0, condOp.index).trim();
        const rightRaw = condRaw.slice(condOp.index + op.length).trim();
        const leftVal = resolveAtom(leftRaw, cells, seen);
        const rightVal = resolveAtom(rightRaw, cells, seen);
        const ln = toNumber(leftVal);
        const rn = toNumber(rightVal);
        const bothNum = !isNaN(ln) && !isNaN(rn) && leftVal !== "" && rightVal !== "";
        const l = bothNum ? ln : String(leftVal);
        const r = bothNum ? rn : String(rightVal);
        if (op === ">=") passed = l >= r;
        else if (op === "<=") passed = l <= r;
        else if (op === ">") passed = l > r;
        else if (op === "<") passed = l < r;
        else if (op === "=" ) passed = l == r;
        else if (op === "!=" || op === "<>") passed = l != r;
      }
      const chosen = passed ? args[1] : (args[2] || '""');
      return resolveAtom(chosen, cells, seen);
    }

    let work = expr;

    // Resolve aggregate functions: SUM, AVERAGE, AVG, COUNT, MIN, MAX, ROUND
    const fnRegex = /\b(SUM|AVERAGE|AVG|COUNT|MIN|MAX|ROUND)\s*\(([^()]*)\)/i;
    let safety = 0;
    while (fnRegex.test(work) && safety < 25) {
      safety++;
      work = work.replace(fnRegex, function (_, fnName, inner) {
        const fn = fnName.toUpperCase();
        const args = splitTopArgs(inner);

        if (fn === "ROUND") {
          const v = Number(evaluateFormulaExpr(args[0] || "0", cells, seen));
          const d = parseInt(evaluateFormulaExpr(args[1] || "0", cells, seen), 10) || 0;
          if (!isFinite(v)) return "0";
          const f = Math.pow(10, Math.max(0, Math.min(6, d)));
          return String(Math.round(v * f) / f);
        }

        const nums = [];
        args.forEach(function (a) {
          if (/^[A-Z]+\d+:[A-Z]+\d+$/i.test(a)) {
            expandRange(a).forEach(function (cRef) {
              const v = evaluateExcelCell(cRef, cells, seen);
              if (v !== "" && !isNaN(Number(v))) nums.push(Number(v));
            });
          } else if (/^[A-Z]+\d+$/i.test(a)) {
            const v = evaluateExcelCell(a, cells, seen);
            if (v !== "" && !isNaN(Number(v))) nums.push(Number(v));
          } else {
            const v = Number(evaluateFormulaExpr(a, cells, seen));
            if (isFinite(v)) nums.push(v);
          }
        });

        if (fn === "COUNT") return String(nums.length);
        if (nums.length === 0) return "0";
        if (fn === "SUM") return String(nums.reduce(function (s, x) { return s + x; }, 0));
        if (fn === "AVERAGE" || fn === "AVG") {
          return String(nums.reduce(function (s, x) { return s + x; }, 0) / nums.length);
        }
        if (fn === "MIN") return String(Math.min.apply(null, nums));
        if (fn === "MAX") return String(Math.max.apply(null, nums));
        return "0";
      });
    }

    // Replace cell references (A1, B12, etc.)
    work = work.replace(/\b([A-Z]{1,2}\d{1,3})\b/gi, function (_, cRef) {
      const val = evaluateExcelCell(cRef, cells, seen);
      if (val === "#REF!" || val === "#ERR!") return "NaN";
      const n = toNumber(val);
      if (isNaN(n)) return "0";
      return n < 0 ? "(" + n + ")" : String(n);
    });

    // Replace percentages like 18% -> (18/100)
    work = work.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

    // Safe math validation
    if (!/^[0-9+\-*/().\s]+$/.test(work)) {
      return "#ERR!";
    }
    try {
      const result = new Function('"use strict"; return (' + work + ");")();
      return formatCalcNumber(result);
    } catch (e) {
      return "#ERR!";
    }
  }

  function resolveAtom(token, cells, seen) {
    const t = String(token || "").trim();
    if (/^"[\s\S]*"$/.test(t)) return t.slice(1, -1);
    if (/^'[\s\S]*'$/.test(t)) return t.slice(1, -1);
    if (/^[A-Z]{1,2}\d{1,3}$/i.test(t)) return evaluateExcelCell(t, cells, seen);
    return evaluateFormulaExpr(t, cells, seen);
  }

  function parseCSV(text) {
    const rows = [];
    let row = [];
    let cur = "";
    let inQuotes = false;
    const str = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (inQuotes) {
        if (ch === '"' && str[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(cur);
          cur = "";
        } else if (ch === "\n") {
          row.push(cur);
          rows.push(row);
          row = [];
          cur = "";
        } else {
          cur += ch;
        }
      }
    }
    if (cur.length > 0 || row.length > 0) {
      row.push(cur);
      rows.push(row);
    }
    return rows;
  }

  function toCSV(cells, rowCount) {
    let maxRow = 1;
    let maxCol = 1;
    Object.keys(cells).forEach(function (k) {
      if (!cells[k] || !cells[k].raw) return;
      const p = parseCellRef(k);
      if (p) {
        if (p.row > maxRow) maxRow = p.row;
        if (p.col + 1 > maxCol) maxCol = p.col + 1;
      }
    });
    const lines = [];
    const totalR = Math.min(rowCount, Math.max(maxRow, 1));
    for (let r = 1; r <= totalR; r++) {
      const cols = [];
      for (let c = 0; c < maxCol; c++) {
        const cell = cells[colLetter(c) + r];
        const raw = cell ? String(cell.raw || "") : "";
        if (raw.includes(",") || raw.includes('"') || raw.includes("\n")) {
          cols.push('"' + raw.replace(/"/g, '""') + '"');
        } else {
          cols.push(raw);
        }
      }
      lines.push(cols.join(","));
    }
    return lines.join("\n");
  }

  const EXCEL_TEMPLATES = {
    blank: [],
    gst: [
      ["Item Name", "Qty", "Rate", "Taxable Amt", "GST 18%", "Total"],
      ["USB Keyboard", "2", "450", "=B2*C2", "=D2*18%", "=D2+E2"],
      ["Optical Mouse", "3", "250", "=B3*C3", "=D3*18%", "=D3+E3"],
      ["OTG Adapter", "5", "70", "=B4*C4", "=D4*18%", "=D4+E4"],
      ["Mouse Pad", "4", "100", "=B5*C5", "=D5*18%", "=D5+E5"],
      ["Grand Total", "=SUM(B2:B5)", "", "=SUM(D2:D5)", "=SUM(E2:E5)", "=SUM(F2:F5)"]
    ],
    marksheet: [
      ["Student", "Hindi", "English", "Math", "Computer", "Total", "Percent", "Result"],
      ["Aman", "78", "72", "85", "92", "=SUM(B2:E2)", "=AVERAGE(B2:E2)", '=IF(G2>=33,"Pass","Fail")'],
      ["Riya", "84", "88", "79", "95", "=SUM(B3:E3)", "=AVERAGE(B3:E3)", '=IF(G3>=33,"Pass","Fail")'],
      ["Sohan", "28", "30", "25", "35", "=SUM(B4:E4)", "=AVERAGE(B4:E4)", '=IF(G4>=33,"Pass","Fail")'],
      ["Class Avg", "=AVERAGE(B2:B4)", "=AVERAGE(C2:C4)", "=AVERAGE(D2:D4)", "=AVERAGE(E2:E4)", "=AVERAGE(F2:F4)", "", ""]
    ],
    expense: [
      ["Date", "Category", "Description", "Income", "Expense", "Balance"],
      ["01/12", "Opening", "Cash in Hand", "15000", "0", "=D2-E2"],
      ["05/12", "Stock", "Shop Material", "0", "4500", "=F2+D3-E3"],
      ["10/12", "Sales", "Customer Payment", "6200", "0", "=F3+D4-E4"],
      ["15/12", "Bill", "Electricity & Net", "0", "1350", "=F4+D5-E5"],
      ["Total", "", "", "=SUM(D2:D5)", "=SUM(E2:E5)", "=D6-E6"]
    ]
  };

  OS.registerApp({
    id: "excel",
    title: "SmartPC Excel",
    shortTitle: "Excel",
    keywords: "excel spreadsheet sheet csv gst bill formula sum marksheet",
    icon: "X",
    color: "#15803d",
    width: 740,
    height: 390,
    defaultMaximized: true,
    singleInstance: true,
    mount: function (body, winObj, launchParams) {
      let rowCount = 28;
      let cells = {};
      let selected = { col: 0, row: 1 };
      let currentFileId = null;
      let currentFileName = "Sheet1.csv";

      body.innerHTML =
        '<div class="xl-wrap">' +
        '  <div class="xl-ribbon">' +
        '    <select data-x="tpl" title="Load Template">' +
        '      <option value="">Templates...</option>' +
        '      <option value="gst">GST Bill Sample</option>' +
        '      <option value="marksheet">Student Marksheet</option>' +
        '      <option value="expense">Monthly Cashbook</option>' +
        '      <option value="blank">Blank Sheet</option>' +
        "    </select>" +
        '    <button data-x="bold" type="button"><b>B</b></button>' +
        '    <button data-x="align" type="button">Align</button>' +
        '    <select data-x="fill" title="Cell Color">' +
        '      <option value="">Fill</option>' +
        '      <option value="#dcfce7">Green</option>' +
        '      <option value="#fef9c3">Yellow</option>' +
        '      <option value="#dbeafe">Blue</option>' +
        '      <option value="#fee2e2">Red</option>' +
        "    </select>" +
        '    <button data-x="qsum" type="button">&Sigma; SUM</button>' +
        '    <button data-x="qavg" type="button">AVG</button>' +
        '    <button data-x="qgst" type="button">+18% GST</button>' +
        '    <button data-x="addrow" type="button">+5 Rows</button>' +
        '    <button data-x="save" type="button" style="background:#16a34a;">Save</button>' +
        '    <button data-x="open" type="button">Open</button>' +
        '    <button data-x="export" type="button" style="background:#0284c7;">Export CSV</button>' +
        "  </div>" +

        '  <div class="xl-formula-bar">' +
        '    <div class="xl-cell-ref" data-x="ref">A1</div>' +
        '    <span style="font-weight:700;color:var(--win-muted);font-style:italic;">fx</span>' +
        '    <input class="xl-fx-input" data-x="fx" type="text" placeholder="Value ya formula likhein (jaise =SUM(B2:B5), =D2*18%, =IF(C2>50,&quot;Yes&quot;,&quot;No&quot;))">' +
        '    <button class="btn-primary btn-sm" data-x="apply" type="button">Apply</button>' +
        "  </div>" +

        '  <div class="xl-grid-wrap" data-x="gridwrap"></div>' +

        '  <div class="app-statusbar">' +
        '    <span data-x="file">Sheet1.csv</span>' +
        '    <span data-x="info">Formulas: =SUM, =AVERAGE, =COUNT, =MIN, =MAX, =IF, =ROUND, 18%</span>' +
        "  </div>" +
        "</div>";

      const refEl = body.querySelector('[data-x="ref"]');
      const fxInput = body.querySelector('[data-x="fx"]');
      const gridWrap = body.querySelector('[data-x="gridwrap"]');
      const fileEl = body.querySelector('[data-x="file"]');
      const tplSel = body.querySelector('[data-x="tpl"]');
      const fillSel = body.querySelector('[data-x="fill"]');

      function getSelectedRef() {
        return colLetter(selected.col) + selected.row;
      }

      function ensureCell(ref) {
        if (!cells[ref]) cells[ref] = { raw: "", bold: false, bg: "", align: "left" };
        return cells[ref];
      }

      function loadMatrix(matrix, isHeaderBold) {
        cells = {};
        if (matrix.length > rowCount) rowCount = Math.min(100, matrix.length + 5);
        for (let r = 0; r < matrix.length; r++) {
          for (let c = 0; c < Math.min(XL_COLS, matrix[r].length); c++) {
            const val = String(matrix[r][c] == null ? "" : matrix[r][c]);
            if (val !== "") {
              cells[colLetter(c) + (r + 1)] = {
                raw: val,
                bold: !!(isHeaderBold && r === 0),
                bg: isHeaderBold && r === 0 ? "#dcfce7" : "",
                align: "left"
              };
            }
          }
        }
        selected = { col: 0, row: 1 };
        renderGrid();
        syncFormulaBar();
      }

      function loadFileById(fid) {
        const node = OS.fs.getById(fid);
        if (!node || node.type !== "file") return;
        currentFileId = node.id;
        currentFileName = node.name;
        const rows = parseCSV(node.content || "");
        loadMatrix(rows, true);
        updateFileLabel();
        OS.toast("Loaded: " + node.name);
      }

      function updateFileLabel() {
        fileEl.textContent = currentFileName;
        winObj.setTitle("SmartPC Excel - " + currentFileName);
      }

      function syncFormulaBar() {
        const ref = getSelectedRef();
        refEl.textContent = ref;
        const cell = cells[ref];
        fxInput.value = cell ? cell.raw : "";
      }

      function commitFormulaBar(moveDown) {
        const ref = getSelectedRef();
        const val = fxInput.value;
        if (val === "" && !cells[ref]) {
          // nothing to store
        } else {
          const c = ensureCell(ref);
          c.raw = val;
        }
        if (moveDown && selected.row < rowCount) {
          selected.row += 1;
        }
        renderGrid();
        syncFormulaBar();
      }

      function renderGrid() {
        const selRef = getSelectedRef();
        let html = '<table class="xl-table"><thead><tr><th class="xl-row-hdr"></th>';
        for (let c = 0; c < XL_COLS; c++) {
          html += "<th>" + colLetter(c) + "</th>";
        }
        html += "</tr></thead><tbody>";

        for (let r = 1; r <= rowCount; r++) {
          html += '<tr><th class="xl-row-hdr">' + r + "</th>";
          for (let c = 0; c < XL_COLS; c++) {
            const ref = colLetter(c) + r;
            const cell = cells[ref];
            const disp = evaluateExcelCell(ref, cells);
            const styles = [];
            if (cell && cell.bold) styles.push("font-weight:700");
            if (cell && cell.bg) styles.push("background:" + cell.bg);
            if (cell && cell.align) styles.push("text-align:" + cell.align);
            else if (disp !== "" && !isNaN(Number(disp))) styles.push("text-align:right");
            const cls = ref === selRef ? ' class="selected"' : "";
            html +=
              '<td data-c="' + c + '" data-r="' + r + '"' + cls +
              (styles.length ? ' style="' + styles.join(";") + '"' : "") +
              ">" + OS.escapeHtml(disp) + "</td>";
          }
          html += "</tr>";
        }
        html += "</tbody></table>";
        gridWrap.innerHTML = html;
      }

      gridWrap.addEventListener("click", function (e) {
        const td = e.target.closest("td[data-c]");
        if (!td) return;
        // Commit previous formula input if user edited it
        const prevRef = getSelectedRef();
        const prevRaw = cells[prevRef] ? cells[prevRef].raw : "";
        if (fxInput.value !== prevRaw) {
          ensureCell(prevRef).raw = fxInput.value;
        }
        selected = { col: Number(td.dataset.c), row: Number(td.dataset.r) };
        renderGrid();
        syncFormulaBar();
      });

      gridWrap.addEventListener("dblclick", function (e) {
        const td = e.target.closest("td[data-c]");
        if (!td) return;
        fxInput.focus();
        fxInput.select();
      });

      fxInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          commitFormulaBar(true);
        } else if (e.key === "Tab") {
          e.preventDefault();
          commitFormulaBar(false);
          if (selected.col < XL_COLS - 1) selected.col++;
          renderGrid();
          syncFormulaBar();
        }
      });

      body.querySelector('[data-x="apply"]').onclick = function () {
        commitFormulaBar(false);
      };

      tplSel.onchange = function () {
        const key = tplSel.value;
        tplSel.value = "";
        if (!key || !EXCEL_TEMPLATES[key]) return;
        currentFileId = null;
        currentFileName = key === "blank" ? "Sheet1.csv" : key.toUpperCase() + "_Sheet.csv";
        loadMatrix(EXCEL_TEMPLATES[key], true);
        updateFileLabel();
        OS.toast("Template loaded");
      };

      body.querySelector('[data-x="bold"]').onclick = function () {
        const c = ensureCell(getSelectedRef());
        c.bold = !c.bold;
        renderGrid();
      };

      body.querySelector('[data-x="align"]').onclick = function () {
        const c = ensureCell(getSelectedRef());
        const order = ["left", "center", "right"];
        c.align = order[(order.indexOf(c.align || "left") + 1) % order.length];
        renderGrid();
      };

      fillSel.onchange = function () {
        const c = ensureCell(getSelectedRef());
        c.bg = fillSel.value;
        fillSel.value = "";
        renderGrid();
      };

      body.querySelector('[data-x="qsum"]').onclick = function () {
        const col = colLetter(selected.col);
        const endR = Math.max(2, selected.row - 1);
        fxInput.value = "=SUM(" + col + "2:" + col + endR + ")";
        commitFormulaBar(false);
      };

      body.querySelector('[data-x="qavg"]').onclick = function () {
        const col = colLetter(selected.col);
        const endR = Math.max(2, selected.row - 1);
        fxInput.value = "=AVERAGE(" + col + "2:" + col + endR + ")";
        commitFormulaBar(false);
      };

      body.querySelector('[data-x="qgst"]').onclick = function () {
        const prevCol = colLetter(Math.max(0, selected.col - 1));
        fxInput.value = "=" + prevCol + selected.row + "*18%";
        commitFormulaBar(false);
      };

      body.querySelector('[data-x="addrow"]').onclick = function () {
        rowCount = Math.min(100, rowCount + 5);
        renderGrid();
        OS.toast("Total rows: " + rowCount);
      };

      body.querySelector('[data-x="save"]').onclick = function () {
        commitFormulaBar(false);
        OS.prompt("Save Excel Sheet", "Documents folder mein file ka naam (.csv):", currentFileName).then(function (name) {
          if (!name || !name.trim()) return;
          const clean = name.trim().endsWith(".csv") ? name.trim() : name.trim() + ".csv";
          const saved = OS.fs.saveFile("documents", clean, toCSV(cells, rowCount), currentFileId);
          currentFileId = saved.id;
          currentFileName = saved.name;
          updateFileLabel();
          OS.toast("Saved in Documents: " + currentFileName);
        });
      };

      body.querySelector('[data-x="open"]').onclick = function () {
        const csvFiles = OS.fs.list("documents").filter(function (n) {
          return n.type === "file" && n.ext === "csv";
        });
        if (csvFiles.length === 0) {
          OS.toast("Documents mein koi saved .csv sheet nahi hai");
          return;
        }
        const names = csvFiles.map(function (f, i) { return (i + 1) + ". " + f.name; }).join("\n");
        OS.prompt("Open Sheet", "Number ya naam likhein:\n" + names, "1").then(function (ans) {
          if (!ans) return;
          const num = parseInt(ans, 10);
          let target = null;
          if (!isNaN(num) && num >= 1 && num <= csvFiles.length) {
            target = csvFiles[num - 1];
          } else {
            target = csvFiles.find(function (f) { return f.name.toLowerCase() === ans.trim().toLowerCase(); });
          }
          if (target) loadFileById(target.id);
          else OS.toast("File nahi mili");
        });
      };

      body.querySelector('[data-x="export"]').onclick = function () {
        commitFormulaBar(false);
        OS.downloadText(currentFileName, toCSV(cells, rowCount), "text/csv");
      };

      // Initial load
      if (launchParams && launchParams.fileId) {
        loadFileById(launchParams.fileId);
      } else {
        currentFileName = "GST_Bill_Sample.csv";
        loadMatrix(EXCEL_TEMPLATES.gst, true);
        updateFileLabel();
      }

      return {
        onRelaunch: function (params) {
          if (params && params.fileId) loadFileById(params.fileId);
        },
        onKeyDown: function (e) {
          if (document.activeElement === fxInput) return false;
          if (e.key === "ArrowUp") {
            e.preventDefault();
            if (selected.row > 1) selected.row--;
            renderGrid();
            syncFormulaBar();
            return true;
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (selected.row < rowCount) selected.row++;
            renderGrid();
            syncFormulaBar();
            return true;
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            if (selected.col > 0) selected.col--;
            renderGrid();
            syncFormulaBar();
            return true;
          }
          if (e.key === "ArrowRight") {
            e.preventDefault();
            if (selected.col < XL_COLS - 1) selected.col++;
            renderGrid();
            syncFormulaBar();
            return true;
          }
          if (e.key === "Delete" || e.key === "Backspace") {
            e.preventDefault();
            const ref = getSelectedRef();
            if (cells[ref]) cells[ref].raw = "";
            renderGrid();
            syncFormulaBar();
            return true;
          }
          if (e.key === "Enter" || e.key === "F2") {
            e.preventDefault();
            fxInput.focus();
            fxInput.select();
            return true;
          }
          return false;
        }
      };
    }
  });
})();
