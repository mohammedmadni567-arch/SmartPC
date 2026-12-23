/* =========================================================
   SmartPC OS - Basic Computer Apps
   (This PC, Recycle Bin, Notepad, Calculator, Paint, Media, Settings)
   ========================================================= */
(function () {
  "use strict";

  const OS = window.SmartPC;
  if (!OS) return;

  /* =========================================================
     1. THIS PC (FILE MANAGER) & RECYCLE BIN
     ========================================================= */
  function mountFileManager(body, winObj, launchParams, defaultFolder) {
    let currentFolder = (launchParams && launchParams.folderId) || defaultFolder || "documents";
    let selectedId = null;
    let folderHistory = [];

    body.innerHTML =
      '<div class="app-toolbar">' +
      '  <button class="btn-secondary btn-sm" data-fm="up" type="button">&uarr; Up</button>' +
      '  <div class="fm-path-bar" data-fm="path">This PC</div>' +
      '  <button class="btn-primary btn-sm" data-fm="new-folder" type="button">+ Folder</button>' +
      '  <button class="btn-secondary btn-sm" data-fm="new-file" type="button">+ Text</button>' +
      '  <button class="btn-secondary btn-sm" data-fm="open" type="button">Open</button>' +
      '  <button class="btn-secondary btn-sm" data-fm="rename" type="button">Rename</button>' +
      '  <button class="btn-secondary btn-sm" data-fm="export" type="button">Export</button>' +
      '  <button class="btn-secondary btn-sm hidden" data-fm="restore" type="button">Restore</button>' +
      '  <button class="btn-danger btn-sm" data-fm="delete" type="button">Delete</button>' +
      '  <button class="btn-danger btn-sm hidden" data-fm="empty" type="button">Empty Bin</button>' +
      "</div>" +
      '<div class="fm-layout">' +
      '  <div class="fm-sidebar" data-fm="sidebar"></div>' +
      '  <div class="fm-content"><div class="fm-grid" data-fm="grid"></div></div>' +
      "</div>" +
      '<div class="app-statusbar">' +
      '  <span data-fm="count">0 items</span>' +
      '  <span>Tap to select, tap again or click Open</span>' +
      "</div>";

    const sidebarEl = body.querySelector('[data-fm="sidebar"]');
    const gridEl = body.querySelector('[data-fm="grid"]');
    const pathEl = body.querySelector('[data-fm="path"]');
    const countEl = body.querySelector('[data-fm="count"]');
    const btnNewFolder = body.querySelector('[data-fm="new-folder"]');
    const btnNewFile = body.querySelector('[data-fm="new-file"]');
    const btnOpen = body.querySelector('[data-fm="open"]');
    const btnRename = body.querySelector('[data-fm="rename"]');
    const btnExport = body.querySelector('[data-fm="export"]');
    const btnRestore = body.querySelector('[data-fm="restore"]');
    const btnDelete = body.querySelector('[data-fm="delete"]');
    const btnEmpty = body.querySelector('[data-fm="empty"]');

    function getFolderName(id) {
      const sys = OS.fs.getSystemFolders().find(function (f) { return f.id === id; });
      if (sys) return sys.name;
      const node = OS.fs.getById(id);
      return node ? node.name : "Documents";
    }

    function getFullPath(id) {
      const parts = [];
      let cur = id;
      let guard = 0;
      while (cur && guard < 12) {
        guard++;
        const sys = OS.fs.getSystemFolders().find(function (f) { return f.id === cur; });
        if (sys) {
          parts.unshift(sys.name);
          break;
        }
        const node = OS.fs.getById(cur);
        if (!node) break;
        parts.unshift(node.name);
        cur = node.parentId;
      }
      return "This PC > " + (parts.join(" > ") || "Documents");
    }

    function renderSidebar() {
      sidebarEl.innerHTML = "";
      OS.fs.getSystemFolders().forEach(function (sf) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "fm-side-btn" + (currentFolder === sf.id ? " active" : "");
        btn.innerHTML = sf.icon + " " + OS.escapeHtml(sf.name);
        btn.onclick = function () {
          folderHistory = [];
          currentFolder = sf.id;
          selectedId = null;
          render();
        };
        sidebarEl.appendChild(btn);
      });
    }

    function render() {
      const isRecycle = currentFolder === "recycle";
      renderSidebar();
      pathEl.textContent = getFullPath(currentFolder);
      winObj.setTitle(isRecycle ? "Recycle Bin" : "This PC - " + getFolderName(currentFolder));

      btnNewFolder.classList.toggle("hidden", isRecycle);
      btnNewFile.classList.toggle("hidden", isRecycle);
      btnRename.classList.toggle("hidden", isRecycle);
      btnExport.classList.toggle("hidden", isRecycle);
      btnRestore.classList.toggle("hidden", !isRecycle);
      btnEmpty.classList.toggle("hidden", !isRecycle);
      btnDelete.textContent = isRecycle ? "Delete Forever" : "Delete";

      const items = OS.fs.list(currentFolder);
      if (selectedId && !items.some(function (x) { return x.id === selectedId; })) {
        selectedId = null;
      }
      countEl.textContent = items.length + (items.length === 1 ? " item" : " items");
      gridEl.innerHTML = "";

      if (items.length === 0) {
        gridEl.innerHTML =
          '<div style="grid-column:1/-1;padding:26px;text-align:center;color:var(--win-muted);">' +
          (isRecycle ? "Recycle Bin khali hai." : "Yeh folder abhi khali hai. Upar + Folder ya + Text se naya banayein.") +
          "</div>";
        return;
      }

      items.forEach(function (node) {
        const card = document.createElement("div");
        card.className = "fm-item" + (selectedId === node.id ? " selected" : "");
        const icon =
          node.type === "folder"
            ? "&#x1F4C1;"
            : node.ext === "csv"
            ? "&#x1F4CA;"
            : node.ext === "png" || node.ext === "jpg"
            ? "&#x1F5BC;"
            : "&#x1F4C4;";
        card.innerHTML =
          '<div class="fm-item-icon">' + icon + "</div>" +
          '<div class="fm-item-name">' + OS.escapeHtml(node.name) + "</div>";

        card.onclick = function () {
          if (selectedId === node.id) {
            openSelected();
          } else {
            selectedId = node.id;
            render();
          }
        };
        card.ondblclick = function () {
          selectedId = node.id;
          openSelected();
        };
        gridEl.appendChild(card);
      });
    }

    function openSelected() {
      if (!selectedId) {
        OS.toast("Pehle koi file ya folder select karein");
        return;
      }
      const node = OS.fs.getById(selectedId);
      if (!node) return;
      if (currentFolder === "recycle") {
        OS.toast("Recycle Bin se open karne ke liye pehle Restore karein");
        return;
      }
      if (node.type === "folder") {
        folderHistory.push(currentFolder);
        currentFolder = node.id;
        selectedId = null;
        render();
      } else {
        OS.fs.openNode(node);
      }
    }

    body.querySelector('[data-fm="up"]').onclick = function () {
      if (folderHistory.length > 0) {
        currentFolder = folderHistory.pop();
        selectedId = null;
        render();
        return;
      }
      const curNode = OS.fs.getById(currentFolder);
      if (curNode && curNode.parentId) {
        currentFolder = curNode.parentId;
        selectedId = null;
        render();
      }
    };

    btnNewFolder.onclick = function () {
      OS.prompt("New Folder", "Folder ka naam likhein:", "New Folder").then(function (name) {
        if (name && name.trim()) {
          OS.fs.createFolder(currentFolder, name.trim());
          OS.toast("Folder bana diya gaya");
        }
      });
    };

    btnNewFile.onclick = function () {
      OS.prompt("New Text File", "File ka naam likhein (.txt):", "Note.txt").then(function (name) {
        if (name && name.trim()) {
          const clean = name.trim().includes(".") ? name.trim() : name.trim() + ".txt";
          const created = OS.fs.saveFile(currentFolder, clean, "");
          selectedId = created.id;
          OS.toast("File ban gayi");
        }
      });
    };

    btnOpen.onclick = openSelected;

    btnRename.onclick = function () {
      if (!selectedId) {
        OS.toast("Rename ke liye file/folder select karein");
        return;
      }
      const node = OS.fs.getById(selectedId);
      if (!node) return;
      OS.prompt("Rename", "Naya naam likhein:", node.name).then(function (name) {
        if (name && name.trim()) {
          OS.fs.rename(node.id, name.trim());
          OS.toast("Naam badal diya gaya");
        }
      });
    };

    btnExport.onclick = function () {
      if (!selectedId) {
        OS.toast("Export karne ke liye koi file select karein");
        return;
      }
      const node = OS.fs.getById(selectedId);
      if (!node || node.type !== "file") {
        OS.toast("Sirf files ko phone mein export kar sakte hain");
        return;
      }
      if (node.ext === "png" || node.ext === "jpg") {
        OS.downloadBase64(node.name, node.content, "image/png");
      } else {
        const mime = node.ext === "csv" ? "text/csv" : "text/plain";
        OS.downloadText(node.name, node.content, mime);
      }
    };

    btnRestore.onclick = function () {
      if (!selectedId) {
        OS.toast("Restore karne ke liye item select karein");
        return;
      }
      OS.fs.restore(selectedId);
      selectedId = null;
      OS.toast("Item wapas restore ho gaya");
    };

    btnDelete.onclick = function () {
      if (!selectedId) {
        OS.toast("Delete karne ke liye item select karein");
        return;
      }
      const node = OS.fs.getById(selectedId);
      if (!node) return;
      if (currentFolder === "recycle") {
        OS.confirm("Permanent Delete", '"' + node.name + '" ko hamesha ke liye delete karein?', "Delete").then(function (ok) {
          if (ok) {
            OS.fs.deletePermanent(node.id);
            selectedId = null;
            OS.toast("Permanently deleted");
          }
        });
      } else {
        OS.fs.moveToRecycle(node.id);
        selectedId = null;
        OS.toast("Recycle Bin mein bhej diya gaya");
      }
    };

    btnEmpty.onclick = function () {
      const items = OS.fs.list("recycle");
      if (items.length === 0) {
        OS.toast("Recycle Bin pehle se khali hai");
        return;
      }
      OS.confirm("Empty Recycle Bin", "Saari " + items.length + " files hamesha ke liye delete karein?", "Empty Bin").then(function (ok) {
        if (ok) {
          OS.fs.emptyRecycle();
          selectedId = null;
          OS.toast("Recycle Bin khali ho gaya");
        }
      });
    };

    const unsub = OS.fs.onChange(render);
    render();

    return {
      onRelaunch: function (params) {
        if (params && params.folderId) {
          currentFolder = params.folderId;
          selectedId = null;
          render();
        }
      },
      onClose: function () {
        unsub();
      }
    };
  }

  OS.registerApp({
    id: "files",
    title: "This PC",
    shortTitle: "This PC",
    keywords: "file manager explorer folder documents",
    icon: "&#x1F4BB;",
    color: "#0284c7",
    width: 660,
    height: 360,
    singleInstance: true,
    mount: function (body, winObj, params) {
      return mountFileManager(body, winObj, params, "documents");
    }
  });

  OS.registerApp({
    id: "recycle",
    title: "Recycle Bin",
    shortTitle: "Recycle Bin",
    keywords: "trash bin delete restore",
    icon: "&#x1F5D1;",
    color: "#475569",
    width: 620,
    height: 350,
    singleInstance: true,
    mount: function (body, winObj, params) {
      return mountFileManager(body, winObj, params, "recycle");
    }
  });

  /* =========================================================
     2. NOTEPAD
     ========================================================= */
  OS.registerApp({
    id: "notepad",
    title: "Notepad",
    shortTitle: "Notepad",
    keywords: "text editor notes write txt",
    icon: "&#x1F4DD;",
    color: "#2563eb",
    width: 580,
    height: 350,
    mount: function (body, winObj, launchParams) {
      let currentFileId = null;
      let currentFileName = "Untitled.txt";
      let wrapEnabled = true;

      body.innerHTML =
        '<div class="app-toolbar">' +
        '  <button class="btn-secondary btn-sm" data-np="new" type="button">New</button>' +
        '  <button class="btn-primary btn-sm" data-np="save" type="button">Save</button>' +
        '  <button class="btn-secondary btn-sm" data-np="saveas" type="button">Save As</button>' +
        '  <button class="btn-secondary btn-sm" data-np="export" type="button">Export .txt</button>' +
        '  <button class="btn-secondary btn-sm" data-np="wrap" type="button">Wrap: ON</button>' +
        "</div>" +
        '<textarea class="np-textarea" placeholder="Yahaan apna text ya notes likhein..."></textarea>' +
        '<div class="app-statusbar">' +
        '  <span data-np="file">Untitled.txt</span>' +
        '  <span data-np="stats">Lines: 1 | Words: 0 | Chars: 0</span>' +
        "</div>";

      const ta = body.querySelector(".np-textarea");
      const fileLabel = body.querySelector('[data-np="file"]');
      const statsLabel = body.querySelector('[data-np="stats"]');
      const wrapBtn = body.querySelector('[data-np="wrap"]');

      function updateStatus() {
        const text = ta.value;
        const lines = text ? text.split("\n").length : 1;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        statsLabel.textContent = "Lines: " + lines + " | Words: " + words + " | Chars: " + text.length;
        fileLabel.textContent = currentFileName;
        winObj.setTitle("Notepad - " + currentFileName);
      }

      function loadFileById(fid) {
        const node = OS.fs.getById(fid);
        if (node && node.type === "file") {
          currentFileId = node.id;
          currentFileName = node.name;
          ta.value = node.content || "";
          updateStatus();
        }
      }

      function saveNow(forceAsk) {
        if (!forceAsk && currentFileId) {
          const saved = OS.fs.saveFile("documents", currentFileName, ta.value, currentFileId);
          currentFileId = saved.id;
          currentFileName = saved.name;
          updateStatus();
          OS.toast("Saved: " + currentFileName);
          return;
        }
        OS.prompt("Save Document", "Documents folder mein kis naam se save karein?", currentFileName).then(function (name) {
          if (!name || !name.trim()) return;
          const clean = name.trim().includes(".") ? name.trim() : name.trim() + ".txt";
          const saved = OS.fs.saveFile("documents", clean, ta.value, forceAsk ? null : currentFileId);
          currentFileId = saved.id;
          currentFileName = saved.name;
          updateStatus();
          OS.toast("Saved in Documents: " + currentFileName);
        });
      }

      ta.addEventListener("input", updateStatus);

      body.querySelector('[data-np="new"]').onclick = function () {
        currentFileId = null;
        currentFileName = "Untitled.txt";
        ta.value = "";
        updateStatus();
      };
      body.querySelector('[data-np="save"]').onclick = function () { saveNow(false); };
      body.querySelector('[data-np="saveas"]').onclick = function () { saveNow(true); };
      body.querySelector('[data-np="export"]').onclick = function () {
        OS.downloadText(currentFileName, ta.value, "text/plain");
      };
      wrapBtn.onclick = function () {
        wrapEnabled = !wrapEnabled;
        ta.style.whiteSpace = wrapEnabled ? "pre-wrap" : "pre";
        wrapBtn.textContent = "Wrap: " + (wrapEnabled ? "ON" : "OFF");
      };

      if (launchParams && launchParams.fileId) {
        loadFileById(launchParams.fileId);
      } else {
        updateStatus();
      }

      return {
        onKeyDown: function (e) {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            saveNow(false);
            return true;
          }
          return false;
        }
      };
    }
  });

  /* =========================================================
     3. CALCULATOR
     ========================================================= */
  OS.registerApp({
    id: "calculator",
    title: "Calculator",
    shortTitle: "Calculator",
    keywords: "calc math numbers addition gst",
    icon: "&#x1F5A9;",
    color: "#0f766e",
    width: 310,
    height: 360,
    mount: function (body) {
      let current = "0";
      let previous = null;
      let operator = null;
      let resetNext = false;

      body.innerHTML =
        '<div class="calc-wrap">' +
        '  <div class="calc-display">' +
        '    <div class="calc-expr" data-c="expr"></div>' +
        '    <div class="calc-val" data-c="val">0</div>' +
        "  </div>" +
        '  <div class="calc-grid">' +
        '    <button class="calc-btn fn" data-k="C" type="button">C</button>' +
        '    <button class="calc-btn fn" data-k="BS" type="button">&#x232B;</button>' +
        '    <button class="calc-btn op" data-k="%" type="button">%</button>' +
        '    <button class="calc-btn op" data-k="/" type="button">&divide;</button>' +
        '    <button class="calc-btn" data-k="7" type="button">7</button>' +
        '    <button class="calc-btn" data-k="8" type="button">8</button>' +
        '    <button class="calc-btn" data-k="9" type="button">9</button>' +
        '    <button class="calc-btn op" data-k="*" type="button">&times;</button>' +
        '    <button class="calc-btn" data-k="4" type="button">4</button>' +
        '    <button class="calc-btn" data-k="5" type="button">5</button>' +
        '    <button class="calc-btn" data-k="6" type="button">6</button>' +
        '    <button class="calc-btn op" data-k="-" type="button">&minus;</button>' +
        '    <button class="calc-btn" data-k="1" type="button">1</button>' +
        '    <button class="calc-btn" data-k="2" type="button">2</button>' +
        '    <button class="calc-btn" data-k="3" type="button">3</button>' +
        '    <button class="calc-btn op" data-k="+" type="button">+</button>' +
        '    <button class="calc-btn" data-k="SIGN" type="button">&plusmn;</button>' +
        '    <button class="calc-btn" data-k="0" type="button">0</button>' +
        '    <button class="calc-btn" data-k="." type="button">.</button>' +
        '    <button class="calc-btn eq" data-k="=" type="button">=</button>' +
        "  </div>" +
        "</div>";

      const exprEl = body.querySelector('[data-c="expr"]');
      const valEl = body.querySelector('[data-c="val"]');

      function formatNum(n) {
        if (!isFinite(n)) return "Error";
        return String(Math.round(n * 1e10) / 1e10);
      }

      function compute(a, op, b) {
        if (op === "+") return a + b;
        if (op === "-") return a - b;
        if (op === "*") return a * b;
        if (op === "/") return b === 0 ? NaN : a / b;
        return b;
      }

      function renderCalc() {
        valEl.textContent = current;
        const opSym = operator === "*" ? "×" : operator === "/" ? "÷" : operator || "";
        exprEl.textContent = previous !== null && operator ? previous + " " + opSym : "";
      }

      function pressKey(k) {
        if (current === "Error" && k !== "C") {
          current = "0";
          previous = null;
          operator = null;
        }
        if (/^[0-9]$/.test(k)) {
          if (resetNext || current === "0") {
            current = k;
            resetNext = false;
          } else if (current.length < 16) {
            current += k;
          }
        } else if (k === ".") {
          if (resetNext) {
            current = "0.";
            resetNext = false;
          } else if (!current.includes(".")) {
            current += ".";
          }
        } else if (k === "C") {
          current = "0";
          previous = null;
          operator = null;
          resetNext = false;
        } else if (k === "BS") {
          if (!resetNext) {
            current = current.length > 1 ? current.slice(0, -1) : "0";
            if (current === "-") current = "0";
          }
        } else if (k === "SIGN") {
          if (current !== "0") {
            current = current.startsWith("-") ? current.slice(1) : "-" + current;
          }
        } else if (k === "%") {
          const n = parseFloat(current) || 0;
          if (previous !== null && (operator === "+" || operator === "-")) {
            current = formatNum((previous * n) / 100);
          } else {
            current = formatNum(n / 100);
          }
        } else if (["+", "-", "*", "/"].includes(k)) {
          const curNum = parseFloat(current) || 0;
          if (previous !== null && operator && !resetNext) {
            const res = compute(previous, operator, curNum);
            current = formatNum(res);
            previous = isFinite(res) ? res : null;
          } else {
            previous = curNum;
          }
          operator = k;
          resetNext = true;
        } else if (k === "=") {
          if (previous !== null && operator) {
            const curNum = parseFloat(current) || 0;
            const res = compute(previous, operator, curNum);
            current = formatNum(res);
            previous = null;
            operator = null;
            resetNext = true;
          }
        }
        renderCalc();
      }

      body.querySelectorAll(".calc-btn").forEach(function (btn) {
        btn.onclick = function () {
          pressKey(btn.getAttribute("data-k"));
        };
      });

      return {
        onKeyDown: function (e) {
          if (/^[0-9.+\-*/%]$/.test(e.key)) {
            e.preventDefault();
            pressKey(e.key);
            return true;
          }
          if (e.key === "Enter" || e.key === "=") {
            e.preventDefault();
            pressKey("=");
            return true;
          }
          if (e.key === "Backspace") {
            e.preventDefault();
            pressKey("BS");
            return true;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            pressKey("C");
            return true;
          }
          return false;
        }
      };
    }
  });

  /* =========================================================
     4. PAINT (DRAWING STUDIO)
     ========================================================= */
  OS.registerApp({
    id: "paint",
    title: "Paint",
    shortTitle: "Paint",
    keywords: "draw sketch canvas image png",
    icon: "&#x1F3A8;",
    color: "#db2777",
    width: 660,
    height: 370,
    mount: function (body) {
      const COLORS = ["#0f172a", "#dc2626", "#16a34a", "#2563eb", "#ca8a04", "#9333ea", "#ea580c", "#0891b2", "#ffffff"];
      let tool = "brush";
      let color = "#0f172a";
      let size = 4;
      let drawing = false;
      let lastX = 0;
      let lastY = 0;

      body.innerHTML =
        '<div class="app-toolbar">' +
        '  <button class="btn-primary btn-sm" data-pt="brush" type="button">Brush</button>' +
        '  <button class="btn-secondary btn-sm" data-pt="eraser" type="button">Eraser</button>' +
        '  <label style="font-size:11px;display:flex;align-items:center;gap:4px;">Size <input data-pt="size" type="range" min="1" max="28" value="4" style="width:70px;"></label>' +
        '  <div data-pt="swatches" style="display:flex;align-items:center;gap:5px;"></div>' +
        '  <input data-pt="picker" type="color" value="#0f172a" title="Custom Color" style="width:26px;height:24px;border:none;background:none;cursor:pointer;">' +
        '  <button class="btn-secondary btn-sm" data-pt="clear" type="button">Clear</button>' +
        '  <button class="btn-secondary btn-sm" data-pt="savepc" type="button">Save to PC</button>' +
        '  <button class="btn-primary btn-sm" data-pt="export" type="button">Export PNG</button>' +
        "</div>" +
        '<div class="paint-canvas-wrap">' +
        '  <canvas class="paint-canvas" width="760" height="420"></canvas>' +
        "</div>";

      const canvas = body.querySelector(".paint-canvas");
      const ctx = canvas.getContext("2d");
      const swatchesWrap = body.querySelector('[data-pt="swatches"]');
      const brushBtn = body.querySelector('[data-pt="brush"]');
      const eraserBtn = body.querySelector('[data-pt="eraser"]');
      const sizeInput = body.querySelector('[data-pt="size"]');
      const colorPicker = body.querySelector('[data-pt="picker"]');

      function fillWhite() {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      fillWhite();

      function fitCanvasCSS() {
        const wrap = body.querySelector(".paint-canvas-wrap");
        const maxW = Math.max(240, wrap.clientWidth - 20);
        const maxH = Math.max(150, wrap.clientHeight - 20);
        const ratio = Math.min(maxW / canvas.width, maxH / canvas.height, 1);
        canvas.style.width = Math.round(canvas.width * ratio) + "px";
        canvas.style.height = Math.round(canvas.height * ratio) + "px";
      }
      setTimeout(fitCanvasCSS, 40);

      function renderSwatches() {
        swatchesWrap.innerHTML = "";
        COLORS.forEach(function (c) {
          const sw = document.createElement("button");
          sw.type = "button";
          sw.className = "paint-swatch" + (c === color && tool === "brush" ? " active" : "");
          sw.style.background = c;
          sw.onclick = function () {
            color = c;
            tool = "brush";
            colorPicker.value = c;
            updateToolButtons();
            renderSwatches();
          };
          swatchesWrap.appendChild(sw);
        });
      }

      function updateToolButtons() {
        brushBtn.className = tool === "brush" ? "btn-primary btn-sm" : "btn-secondary btn-sm";
        eraserBtn.className = tool === "eraser" ? "btn-primary btn-sm" : "btn-secondary btn-sm";
      }

      function getCoords(e) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: (e.clientX - rect.left) * (canvas.width / rect.width),
          y: (e.clientY - rect.top) * (canvas.height / rect.height)
        };
      }

      canvas.addEventListener("pointerdown", function (e) {
        drawing = true;
        const p = getCoords(e);
        lastX = p.x;
        lastY = p.y;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (tool === "eraser" ? size * 2 : size) / 2, 0, Math.PI * 2);
        ctx.fillStyle = tool === "eraser" ? "#ffffff" : color;
        ctx.fill();
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      });

      canvas.addEventListener("pointermove", function (e) {
        if (!drawing) return;
        const p = getCoords(e);
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
        ctx.lineWidth = tool === "eraser" ? size * 2 : size;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
        lastX = p.x;
        lastY = p.y;
      });

      function stopDraw(e) {
        if (!drawing) return;
        drawing = false;
        try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      canvas.addEventListener("pointerup", stopDraw);
      canvas.addEventListener("pointercancel", stopDraw);

      brushBtn.onclick = function () { tool = "brush"; updateToolButtons(); renderSwatches(); };
      eraserBtn.onclick = function () { tool = "eraser"; updateToolButtons(); renderSwatches(); };
      sizeInput.oninput = function () { size = Number(sizeInput.value) || 4; };
      colorPicker.oninput = function () { color = colorPicker.value; tool = "brush"; updateToolButtons(); renderSwatches(); };
      body.querySelector('[data-pt="clear"]').onclick = function () {
        fillWhite();
        OS.toast("Canvas saaf ho gaya");
      };
      body.querySelector('[data-pt="savepc"]').onclick = function () {
        OS.prompt("Save Drawing", "Pictures folder mein file naam likhein:", "Drawing.png").then(function (name) {
          if (!name || !name.trim()) return;
          const clean = name.trim().endsWith(".png") ? name.trim() : name.trim() + ".png";
          OS.fs.saveFile("pictures", clean, canvas.toDataURL("image/png"));
          OS.toast("Saved in Pictures: " + clean);
        });
      };
      body.querySelector('[data-pt="export"]').onclick = function () {
        const fname = "SmartPC_Paint_" + Date.now() + ".png";
        OS.downloadBase64(fname, canvas.toDataURL("image/png"), "image/png");
      };

      renderSwatches();
    }
  });

  /* =========================================================
     5. MEDIA PLAYER
     ========================================================= */
  OS.registerApp({
    id: "media",
    title: "Media Player",
    shortTitle: "Media",
    keywords: "music audio video photo gallery player",
    icon: "&#x25B6;",
    color: "#7c3aed",
    width: 600,
    height: 360,
    mount: function (body, winObj, launchParams) {
      let activeObjectUrl = null;

      body.innerHTML =
        '<div class="app-toolbar">' +
        '  <label class="btn-primary btn-sm" style="cursor:pointer;">Open Audio / Video / Photo<input data-mp="file" type="file" accept="audio/*,video/*,image/*" class="hidden"></label>' +
        '  <span data-mp="name" style="font-size:11px;color:var(--win-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Koi file select nahi hai</span>' +
        "</div>" +
        '<div class="media-stage" data-mp="stage">' +
        '  <div style="color:#94a3b8;text-align:center;font-size:13px;">Upar button dabakar phone se koi bhi Audio, Video ya Photo chala sakte hain.</div>' +
        "</div>";

      const fileInput = body.querySelector('[data-mp="file"]');
      const nameEl = body.querySelector('[data-mp="name"]');
      const stageEl = body.querySelector('[data-mp="stage"]');

      function revokeCurrent() {
        if (activeObjectUrl) {
          try { URL.revokeObjectURL(activeObjectUrl); } catch (e) {}
          activeObjectUrl = null;
        }
      }

      function showMedia(url, mime, title) {
        stageEl.innerHTML = "";
        nameEl.textContent = title || "Media";
        winObj.setTitle("Media Player - " + (title || "Media"));

        if (mime.startsWith("video/")) {
          const v = document.createElement("video");
          v.src = url;
          v.controls = true;
          v.autoplay = true;
          stageEl.appendChild(v);
        } else if (mime.startsWith("audio/")) {
          const box = document.createElement("div");
          box.style.textAlign = "center";
          box.style.color = "#e2e8f0";
          box.innerHTML = '<div style="font-size:44px;margin-bottom:8px;">&#x1F3B5;</div><div style="margin-bottom:12px;font-weight:700;">' + OS.escapeHtml(title) + "</div>";
          const a = document.createElement("audio");
          a.src = url;
          a.controls = true;
          a.autoplay = true;
          box.appendChild(a);
          stageEl.appendChild(box);
        } else {
          const img = document.createElement("img");
          img.src = url;
          img.alt = title || "Image";
          stageEl.appendChild(img);
        }
      }

      fileInput.onchange = function () {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        revokeCurrent();
        activeObjectUrl = URL.createObjectURL(f);
        showMedia(activeObjectUrl, f.type || "image/*", f.name);
      };

      if (launchParams && launchParams.dataUrl) {
        showMedia(launchParams.dataUrl, launchParams.mediaType === "image" ? "image/png" : "image/*", launchParams.title || "Image");
      }

      return {
        onClose: function () {
          revokeCurrent();
        }
      };
    }
  });

  /* =========================================================
     6. SETTINGS (CONTROL PANEL)
     ========================================================= */
  OS.registerApp({
    id: "settings",
    title: "Settings",
    shortTitle: "Settings",
    keywords: "control panel theme wallpaper pin password reset",
    icon: "&#x2699;",
    color: "#334155",
    width: 600,
    height: 365,
    singleInstance: true,
    mount: function (body) {
      const s = OS.getSettings();

      body.innerHTML =
        '<div class="set-scroll">' +
        '  <div class="set-card">' +
        '    <h4>User Profile &amp; Lock PIN</h4>' +
        '    <div class="set-row">' +
        '      <input class="set-input" data-st="username" value="' + OS.escapeHtml(s.username) + '" placeholder="User Name">' +
        '      <input class="set-input" data-st="pin" type="password" inputmode="numeric" maxlength="12" value="' + OS.escapeHtml(s.pin) + '" placeholder="PIN (Khali = No Lock)">' +
        '      <button class="btn-primary btn-sm" data-st="save-user" type="button">Save Profile</button>' +
        '      <button class="btn-secondary btn-sm" data-st="clear-pin" type="button">Remove PIN</button>' +
        "    </div>" +
        "  </div>" +

        '  <div class="set-card">' +
        '    <h4>Desktop Theme</h4>' +
        '    <div class="set-row">' +
        '      <button class="btn-secondary btn-sm" data-st-theme="win11" type="button">Windows 11 Modern</button>' +
        '      <button class="btn-secondary btn-sm" data-st-theme="win10" type="button">Windows 10 Classic</button>' +
        '      <button class="btn-secondary btn-sm" data-st-theme="dark" type="button">Dark Pro Studio</button>' +
        "    </div>" +
        "  </div>" +

        '  <div class="set-card">' +
        '    <h4>Desktop Wallpaper</h4>' +
        '    <div class="set-row">' +
        '      <button class="btn-secondary btn-sm" data-st-wp="wp-blue" type="button">Royal Blue</button>' +
        '      <button class="btn-secondary btn-sm" data-st-wp="wp-teal" type="button">Deep Teal</button>' +
        '      <button class="btn-secondary btn-sm" data-st-wp="wp-purple" type="button">Night Purple</button>' +
        '      <button class="btn-secondary btn-sm" data-st-wp="wp-sunset" type="button">Sunset</button>' +
        '      <button class="btn-secondary btn-sm" data-st-wp="wp-dark" type="button">Midnight Dark</button>' +
        '      <label class="btn-primary btn-sm" style="cursor:pointer;">Gallery Photo<input data-st="wp-file" type="file" accept="image/*" class="hidden"></label>' +
        "    </div>" +
        "  </div>" +

        '  <div class="set-card">' +
        '    <h4>System Info &amp; Storage</h4>' +
        '    <div style="font-size:12px;color:var(--win-muted);margin-bottom:8px;">SmartPC OS v1.0 &bull; Offline Android APK &bull; OTG Keyboard &amp; Mouse Ready</div>' +
        '    <div class="set-row">' +
        '      <button class="btn-secondary btn-sm" data-st="backup" type="button">Backup Data (.json)</button>' +
        '      <button class="btn-danger btn-sm" data-st="reset" type="button">Factory Reset SmartPC</button>' +
        "    </div>" +
        "  </div>" +
        "</div>";

      const unameInput = body.querySelector('[data-st="username"]');
      const pinInput = body.querySelector('[data-st="pin"]');

      function highlightActive() {
        const cur = OS.getSettings();
        body.querySelectorAll("[data-st-theme]").forEach(function (b) {
          b.className = b.getAttribute("data-st-theme") === cur.theme ? "btn-primary btn-sm" : "btn-secondary btn-sm";
        });
        body.querySelectorAll("[data-st-wp]").forEach(function (b) {
          const active = !cur.customWallpaper && b.getAttribute("data-st-wp") === cur.wallpaper;
          b.className = active ? "btn-primary btn-sm" : "btn-secondary btn-sm";
        });
      }

      body.querySelector('[data-st="save-user"]').onclick = function () {
        OS.updateSettings({
          username: unameInput.value.trim() || "SmartPC User",
          pin: pinInput.value.trim()
        });
        OS.toast("Profile aur PIN save ho gaya");
      };

      body.querySelector('[data-st="clear-pin"]').onclick = function () {
        pinInput.value = "";
        OS.updateSettings({ pin: "" });
        OS.toast("Lock Screen PIN hata diya gaya");
      };

      body.querySelectorAll("[data-st-theme]").forEach(function (b) {
        b.onclick = function () {
          OS.updateSettings({ theme: b.getAttribute("data-st-theme") });
          highlightActive();
          OS.toast("Theme applied");
        };
      });

      body.querySelectorAll("[data-st-wp]").forEach(function (b) {
        b.onclick = function () {
          OS.updateSettings({ wallpaper: b.getAttribute("data-st-wp"), customWallpaper: "" });
          highlightActive();
          OS.toast("Wallpaper applied");
        };
      });

      body.querySelector('[data-st="wp-file"]').onchange = function (e) {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function () {
          const img = new Image();
          img.onload = function () {
            const c = document.createElement("canvas");
            const maxW = 1280;
            const scale = Math.min(1, maxW / img.width);
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            const dataUrl = c.toDataURL("image/jpeg", 0.78);
            OS.updateSettings({ customWallpaper: dataUrl });
            highlightActive();
            OS.toast("Custom wallpaper set ho gaya");
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(f);
      };

      body.querySelector('[data-st="backup"]').onclick = function () {
        const dump = {};
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith("smartpc_")) {
            dump[k] = localStorage.getItem(k);
          }
        }
        OS.downloadText("SmartPC_Backup_" + Date.now() + ".json", JSON.stringify(dump, null, 2), "application/json");
      };

      body.querySelector('[data-st="reset"]').onclick = function () {
        OS.confirm("Factory Reset", "Kya aap SmartPC ka saara data (Files, Excel, Tally, Typing history) reset karna chahte hain?", "Reset").then(function (ok) {
          if (ok) OS.resetAllData();
        });
      };

      highlightActive();
    }
  });
})();
