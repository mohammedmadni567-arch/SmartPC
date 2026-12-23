/* =========================================================
   SmartPC - Authentic Win7 Simu Built-in Apps
   (Computer Explorer, Recycle Bin, Control Panel, Personalize,
    CMD, Sticky Notes, Notepad, Calculator, Paint, Media Player)
   ========================================================= */
(function () {
  "use strict";

  const OS = window.SmartPC;
  if (!OS) return;

  const STICKY_STORAGE_KEY = "smartpc_sticky_w7_v1";

  function smallIcon(key, px) {
    const s = px || 16;
    return (
      '<span style="width:' + s + "px;height:" + s + 'px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">' +
      OS.getIconSvg(key) +
      "</span>"
    );
  }

  /* =========================================================
     1. COMPUTER (WINDOWS 7 EXPLORER) & RECYCLE BIN
     ========================================================= */
  function mountFileManager(body, winObj, launchParams, defaultFolder) {
    let currentFolder = (launchParams && launchParams.folderId) || defaultFolder || "computer";
    let selectedId = null;
    let backStack = [];
    let forwardStack = [];

    body.innerHTML =
      '<div class="app-toolbar">' +
      '  <button class="w7-nav-round" data-fm="back" title="Back" type="button">&larr;</button>' +
      '  <button class="w7-nav-round" data-fm="fwd" title="Forward" type="button">&rarr;</button>' +
      '  <div class="fm-path-bar" data-fm="path">Computer</div>' +
      '  <button class="btn-primary btn-sm" data-fm="new-folder" type="button">New folder</button>' +
      '  <button class="btn-secondary btn-sm" data-fm="new-file" type="button">+ Text</button>' +
      '  <button class="btn-secondary btn-sm" data-fm="open" type="button">Open</button>' +
      '  <button class="btn-secondary btn-sm" data-fm="rename" type="button">Rename</button>' +
      '  <button class="btn-secondary btn-sm" data-fm="export" type="button">Export</button>' +
      '  <button class="btn-secondary btn-sm hidden" data-fm="restore" type="button">Restore</button>' +
      '  <button class="btn-danger btn-sm" data-fm="delete" type="button">Delete</button>' +
      '  <button class="btn-danger btn-sm hidden" data-fm="empty" type="button">Empty Recycle Bin</button>' +
      "</div>" +
      '<div class="fm-layout">' +
      '  <div class="fm-sidebar" data-fm="sidebar"></div>' +
      '  <div class="fm-content" data-fm="content"></div>' +
      "</div>" +
      '<div class="app-statusbar">' +
      '  <span data-fm="count">0 items</span>' +
      '  <span>SmartPC Windows 7 Explorer</span>' +
      "</div>";

    const sidebarEl = body.querySelector('[data-fm="sidebar"]');
    const contentEl = body.querySelector('[data-fm="content"]');
    const pathEl = body.querySelector('[data-fm="path"]');
    const countEl = body.querySelector('[data-fm="count"]');
    const btnBack = body.querySelector('[data-fm="back"]');
    const btnFwd = body.querySelector('[data-fm="fwd"]');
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
      if (id === "computer") return "Computer";
      if (id === "recycle") return "Recycle Bin";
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
      return "Computer > Local Disk (C:) > " + (parts.join(" > ") || "Documents");
    }

    function navigateTo(folderId) {
      if (folderId !== currentFolder) {
        backStack.push(currentFolder);
        forwardStack = [];
        currentFolder = folderId;
        selectedId = null;
        render();
      }
    }

    function renderSidebar() {
      sidebarEl.innerHTML = "";
      OS.fs.getSystemFolders().forEach(function (sf) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "fm-side-btn" + (currentFolder === sf.id ? " active" : "");
        btn.innerHTML = smallIcon(sf.iconKey || "folder", 16) + "<span>" + OS.escapeHtml(sf.name) + "</span>";
        btn.onclick = function () {
          navigateTo(sf.id);
        };
        sidebarEl.appendChild(btn);
      });
    }

    function renderComputerRoot() {
      const allFiles = OS.fs.getAll().filter(function (x) { return x.parentId !== "recycle"; });
      const usedPct = Math.min(82, 24 + allFiles.length * 2);
      const freeGB = (128 - (128 * usedPct) / 100).toFixed(1);

      contentEl.innerHTML =
        '<div class="w7-drive-section-title">Hard Disk Drives (2)</div>' +
        '<div class="w7-drive-grid">' +
        '  <div class="w7-drive-card" data-drive="documents">' +
        '    <div style="width:40px;height:40px;flex-shrink:0;">' + OS.getIconSvg("drive") + "</div>" +
        '    <div class="w7-drive-info">' +
        '      <div class="w7-drive-name">Local Disk (C:)</div>' +
        '      <div class="w7-drive-bar"><div class="w7-drive-fill" style="width:' + usedPct + '%"></div></div>' +
        '      <div class="w7-drive-meta">' + freeGB + " GB free of 128 GB</div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="w7-drive-card" data-drive="downloads">' +
        '    <div style="width:40px;height:40px;flex-shrink:0;">' + OS.getIconSvg("drive") + "</div>" +
        '    <div class="w7-drive-info">' +
        '      <div class="w7-drive-name">Data &amp; Export (D:)</div>' +
        '      <div class="w7-drive-bar"><div class="w7-drive-fill" style="width:18%"></div></div>' +
        '      <div class="w7-drive-meta">52.4 GB free of 64.0 GB</div>' +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<div class="w7-drive-section-title">Libraries &amp; Personal Folders</div>' +
        '<div class="fm-grid">' +
        '  <div class="fm-item" data-drive="documents"><div class="fm-item-icon">' + OS.getIconSvg("folder") + '</div><div class="fm-item-name">Documents</div></div>' +
        '  <div class="fm-item" data-drive="pictures"><div class="fm-item-icon">' + OS.getIconSvg("file_img") + '</div><div class="fm-item-name">Pictures</div></div>' +
        '  <div class="fm-item" data-drive="music"><div class="fm-item-icon">' + OS.getIconSvg("media") + '</div><div class="fm-item-name">Music</div></div>' +
        '  <div class="fm-item" data-drive="desktop"><div class="fm-item-icon">' + OS.getIconSvg("folder") + '</div><div class="fm-item-name">Desktop</div></div>' +
        '  <div class="fm-item" data-drive="downloads"><div class="fm-item-icon">' + OS.getIconSvg("folder") + '</div><div class="fm-item-name">Downloads</div></div>' +
        '  <div class="fm-item" data-drive="recycle"><div class="fm-item-icon">' + OS.getIconSvg("recycle") + '</div><div class="fm-item-name">Recycle Bin</div></div>' +
        "</div>";

      contentEl.querySelectorAll("[data-drive]").forEach(function (el) {
        el.onclick = function () {
          navigateTo(el.getAttribute("data-drive"));
        };
      });
      countEl.textContent = "2 drives, 6 libraries | " + allFiles.length + " saved items";
    }

    function render() {
      const isComputer = currentFolder === "computer";
      const isRecycle = currentFolder === "recycle";
      renderSidebar();
      pathEl.textContent = getFullPath(currentFolder);
      winObj.setTitle(isComputer ? "Computer" : isRecycle ? "Recycle Bin" : getFolderName(currentFolder));

      btnBack.style.opacity = backStack.length > 0 || !isComputer ? "1" : "0.45";
      btnFwd.style.opacity = forwardStack.length > 0 ? "1" : "0.45";

      btnNewFolder.classList.toggle("hidden", isComputer || isRecycle);
      btnNewFile.classList.toggle("hidden", isComputer || isRecycle);
      btnOpen.classList.toggle("hidden", isComputer);
      btnRename.classList.toggle("hidden", isComputer || isRecycle);
      btnExport.classList.toggle("hidden", isComputer || isRecycle);
      btnDelete.classList.toggle("hidden", isComputer);
      btnRestore.classList.toggle("hidden", !isRecycle);
      btnEmpty.classList.toggle("hidden", !isRecycle);
      btnDelete.textContent = isRecycle ? "Delete Forever" : "Delete";

      if (isComputer) {
        renderComputerRoot();
        return;
      }

      const items = OS.fs.list(currentFolder);
      if (selectedId && !items.some(function (x) { return x.id === selectedId; })) {
        selectedId = null;
      }
      countEl.textContent = items.length + (items.length === 1 ? " item" : " items");
      contentEl.innerHTML = '<div class="fm-grid" data-fm="grid"></div>';
      const gridEl = contentEl.querySelector('[data-fm="grid"]');

      if (items.length === 0) {
        gridEl.innerHTML =
          '<div style="grid-column:1/-1;padding:28px;text-align:center;color:var(--win-muted);">' +
          (isRecycle ? "Recycle Bin is empty." : "This folder is empty.") +
          "</div>";
        return;
      }

      items.forEach(function (node) {
        const card = document.createElement("div");
        card.className = "fm-item" + (selectedId === node.id ? " selected" : "");
        const iconKey =
          node.type === "folder"
            ? "folder"
            : node.ext === "csv"
            ? "file_csv"
            : node.ext === "png" || node.ext === "jpg"
            ? "file_img"
            : "file_txt";
        card.innerHTML =
          '<div class="fm-item-icon">' + OS.getIconSvg(iconKey) + "</div>" +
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
        OS.toast("Recycle Bin se kholne ke liye pehle Restore karein");
        return;
      }
      if (node.type === "folder") {
        navigateTo(node.id);
      } else {
        OS.fs.openNode(node);
      }
    }

    btnBack.onclick = function () {
      if (backStack.length > 0) {
        forwardStack.push(currentFolder);
        currentFolder = backStack.pop();
        selectedId = null;
        render();
        return;
      }
      if (currentFolder !== "computer") {
        forwardStack.push(currentFolder);
        const curNode = OS.fs.getById(currentFolder);
        currentFolder = curNode && curNode.parentId ? curNode.parentId : "computer";
        selectedId = null;
        render();
      }
    };

    btnFwd.onclick = function () {
      if (forwardStack.length > 0) {
        backStack.push(currentFolder);
        currentFolder = forwardStack.pop();
        selectedId = null;
        render();
      }
    };

    btnNewFolder.onclick = function () {
      OS.prompt("New Folder", "Folder ka naam likhein:", "New Folder").then(function (name) {
        if (name && name.trim()) {
          OS.fs.createFolder(currentFolder, name.trim());
          OS.toast("New folder created");
        }
      });
    };

    btnNewFile.onclick = function () {
      OS.prompt("New Text Document", "File ka naam likhein (.txt):", "New Text Document.txt").then(function (name) {
        if (name && name.trim()) {
          const clean = name.trim().includes(".") ? name.trim() : name.trim() + ".txt";
          const created = OS.fs.saveFile(currentFolder, clean, "");
          selectedId = created.id;
          OS.toast("Text file created");
        }
      });
    };

    btnOpen.onclick = openSelected;

    btnRename.onclick = function () {
      if (!selectedId) {
        OS.toast("Rename ke liye item select karein");
        return;
      }
      const node = OS.fs.getById(selectedId);
      if (!node) return;
      OS.prompt("Rename", "Naya naam likhein:", node.name).then(function (name) {
        if (name && name.trim()) {
          OS.fs.rename(node.id, name.trim());
          OS.toast("Renamed successfully");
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
      OS.toast("Item restored");
    };

    btnDelete.onclick = function () {
      if (!selectedId) {
        OS.toast("Delete karne ke liye item select karein");
        return;
      }
      const node = OS.fs.getById(selectedId);
      if (!node) return;
      if (currentFolder === "recycle") {
        OS.confirm("Delete Permanently", '"' + node.name + '" ko hamesha ke liye delete karein?', "Yes").then(function (ok) {
          if (ok) {
            OS.fs.deletePermanent(node.id);
            selectedId = null;
            OS.toast("Deleted permanently");
          }
        });
      } else {
        OS.fs.moveToRecycle(node.id);
        selectedId = null;
        OS.toast("Moved to Recycle Bin");
      }
    };

    btnEmpty.onclick = function () {
      const items = OS.fs.list("recycle");
      if (items.length === 0) {
        OS.toast("Recycle Bin is already empty");
        return;
      }
      OS.confirm("Empty Recycle Bin", "Saari " + items.length + " files hamesha ke liye delete karein?", "Yes").then(function (ok) {
        if (ok) {
          OS.fs.emptyRecycle();
          selectedId = null;
          OS.toast("Recycle Bin emptied");
        }
      });
    };

    const unsub = OS.fs.onChange(render);
    render();

    return {
      onRelaunch: function (params) {
        if (params && params.folderId) {
          navigateTo(params.folderId);
        }
      },
      onClose: function () {
        unsub();
      }
    };
  }

  OS.registerApp({
    id: "files",
    title: "Computer",
    shortTitle: "Computer",
    keywords: "my computer explorer drive c folder documents files music pictures",
    width: 660,
    height: 350,
    singleInstance: true,
    mount: function (body, winObj, params) {
      return mountFileManager(body, winObj, params, "computer");
    }
  });

  OS.registerApp({
    id: "recycle",
    title: "Recycle Bin",
    shortTitle: "Recycle Bin",
    keywords: "trash bin delete restore",
    width: 620,
    height: 340,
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
    width: 580,
    height: 345,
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
        '  <button class="btn-secondary btn-sm" data-np="wrap" type="button">Word Wrap: ON</button>' +
        "</div>" +
        '<textarea class="np-textarea" placeholder="Yahaan apna text ya notes likhein..."></textarea>' +
        '<div class="app-statusbar">' +
        '  <span data-np="file">Untitled.txt</span>' +
        '  <span data-np="stats">Ln 1 | Words: 0 | Chars: 0</span>' +
        "</div>";

      const ta = body.querySelector(".np-textarea");
      const fileLabel = body.querySelector('[data-np="file"]');
      const statsLabel = body.querySelector('[data-np="stats"]');
      const wrapBtn = body.querySelector('[data-np="wrap"]');

      function updateStatus() {
        const text = ta.value;
        const lines = text ? text.split("\n").length : 1;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        statsLabel.textContent = "Ln " + lines + " | Words: " + words + " | Chars: " + text.length;
        fileLabel.textContent = currentFileName;
        winObj.setTitle(currentFileName + " - Notepad");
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
        OS.prompt("Save As", "Documents folder mein kis naam se save karein?", currentFileName).then(function (name) {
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
        wrapBtn.textContent = "Word Wrap: " + (wrapEnabled ? "ON" : "OFF");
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
     3. WINDOWS 7 CALCULATOR
     ========================================================= */
  OS.registerApp({
    id: "calculator",
    title: "Calculator",
    shortTitle: "Calculator",
    keywords: "calc math numbers addition gst",
    width: 300,
    height: 350,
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
        '    <button class="calc-btn fn" data-k="BS" type="button">&larr;</button>' +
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
     4. PAINT
     ========================================================= */
  OS.registerApp({
    id: "paint",
    title: "Paint",
    shortTitle: "Paint",
    keywords: "draw sketch canvas image png",
    width: 660,
    height: 360,
    mount: function (body) {
      const COLORS = ["#000000", "#d13438", "#107c10", "#0078d7", "#ffb900", "#881798", "#ea580c", "#008272", "#ffffff"];
      let tool = "brush";
      let color = "#000000";
      let size = 4;
      let drawing = false;
      let lastX = 0;
      let lastY = 0;

      body.innerHTML =
        '<div class="app-toolbar">' +
        '  <button class="btn-primary btn-sm" data-pt="brush" type="button">Brush</button>' +
        '  <button class="btn-secondary btn-sm" data-pt="eraser" type="button">Eraser</button>' +
        '  <label style="font-size:11px;display:flex;align-items:center;gap:4px;">Size <input data-pt="size" type="range" min="1" max="28" value="4" style="width:70px;"></label>' +
        '  <div data-pt="swatches" style="display:flex;align-items:center;gap:4px;"></div>' +
        '  <input data-pt="picker" type="color" value="#000000" title="Edit colors" style="width:24px;height:22px;border:1px solid #999;background:none;cursor:pointer;">' +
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
        OS.toast("Canvas cleared");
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
     5. WINDOWS MEDIA PLAYER
     ========================================================= */
  OS.registerApp({
    id: "media",
    title: "Windows Media Player",
    shortTitle: "Media Player",
    keywords: "music audio video photo gallery wmp player",
    width: 600,
    height: 350,
    mount: function (body, winObj, launchParams) {
      let activeObjectUrl = null;

      body.innerHTML =
        '<div class="app-toolbar">' +
        '  <label class="btn-primary btn-sm" style="cursor:pointer;">Open Audio / Video / Photo<input data-mp="file" type="file" accept="audio/*,video/*,image/*" class="hidden"></label>' +
        '  <span data-mp="name" style="font-size:11px;color:var(--win-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">No media loaded</span>' +
        "</div>" +
        '<div class="media-stage" data-mp="stage">' +
        '  <div style="color:#bfdbfe;text-align:center;font-size:13px;">Windows Media Player &mdash; Upar button se phone ka koi bhi Audio, Video ya Photo chalayein.</div>' +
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

      function applyVol(el) {
        const st = OS.getSettings();
        try {
          el.volume = st.muted ? 0 : Math.max(0, Math.min(1, (Number(st.volume != null ? st.volume : 80)) / 100));
          el.muted = !!st.muted;
        } catch (e) {}
      }

      function showMedia(url, mime, title) {
        stageEl.innerHTML = "";
        nameEl.textContent = title || "Media";
        winObj.setTitle("Windows Media Player - " + (title || "Media"));

        if (mime.startsWith("video/")) {
          const v = document.createElement("video");
          v.src = url;
          v.controls = true;
          v.autoplay = true;
          applyVol(v);
          stageEl.appendChild(v);
        } else if (mime.startsWith("audio/")) {
          const box = document.createElement("div");
          box.style.textAlign = "center";
          box.style.color = "#ffffff";
          box.innerHTML =
            '<div style="margin-bottom:10px;">' + smallIcon("media", 52) + "</div>" +
            '<div style="margin-bottom:12px;font-weight:600;">' + OS.escapeHtml(title) + "</div>";
          const a = document.createElement("audio");
          a.src = url;
          a.controls = true;
          a.autoplay = true;
          applyVol(a);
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
     6. STICKY NOTES
     ========================================================= */
  OS.registerApp({
    id: "sticky",
    title: "Sticky Notes",
    shortTitle: "Sticky Notes",
    keywords: "sticky note yellow reminder memo",
    width: 320,
    height: 290,
    mount: function (body) {
      const COLORS = [
        { bg: "#fff799", bar: "#f5e663", name: "Yellow" },
        { bg: "#cceeff", bar: "#99dbff", name: "Blue" },
        { bg: "#d4f8c4", bar: "#aef095", name: "Green" },
        { bg: "#ffd6e7", bar: "#ffb3d1", name: "Pink" }
      ];
      let saved = { text: "Welcome to Windows 7 Sticky Notes!\nYahaan apne roz ke kaam ya reminders likh sakte hain.", colorIdx: 0 };
      try {
        const raw = localStorage.getItem(STICKY_STORAGE_KEY);
        if (raw) saved = Object.assign(saved, JSON.parse(raw));
      } catch (e) {}

      body.innerHTML =
        '<div class="sticky-wrap" data-sn="wrap">' +
        '  <div class="sticky-bar" data-sn="bar">' +
        '    <span style="font-size:11px;font-weight:700;color:#444;">Sticky Note</span>' +
        '    <div style="display:flex;gap:4px;" data-sn="colors"></div>' +
        "  </div>" +
        '  <textarea class="sticky-area" data-sn="area" placeholder="Take a note..."></textarea>' +
        "</div>";

      const wrap = body.querySelector('[data-sn="wrap"]');
      const bar = body.querySelector('[data-sn="bar"]');
      const area = body.querySelector('[data-sn="area"]');
      const colorsWrap = body.querySelector('[data-sn="colors"]');

      area.value = saved.text || "";

      function saveSticky() {
        try {
          localStorage.setItem(STICKY_STORAGE_KEY, JSON.stringify({ text: area.value, colorIdx: saved.colorIdx }));
        } catch (e) {}
      }

      function applyColor() {
        const c = COLORS[saved.colorIdx] || COLORS[0];
        wrap.style.background = c.bg;
        bar.style.background = c.bar;
      }

      COLORS.forEach(function (c, idx) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.title = c.name;
        dot.style.cssText = "width:14px;height:14px;border:1px solid #666;border-radius:2px;cursor:pointer;background:" + c.bg;
        dot.onclick = function () {
          saved.colorIdx = idx;
          applyColor();
          saveSticky();
        };
        colorsWrap.appendChild(dot);
      });

      area.addEventListener("input", saveSticky);
      applyColor();
    }
  });

  /* =========================================================
     7. COMMAND PROMPT (WINDOWS 7 CMD)
     ========================================================= */
  OS.registerApp({
    id: "cmd",
    title: "Command Prompt",
    shortTitle: "CMD",
    keywords: "command prompt cmd terminal dos console",
    width: 600,
    height: 340,
    mount: function (body, winObj) {
      const uname = (OS.getSettings().username || "Guest").replace(/\s+/g, "");
      const promptPrefix = "C:\\Users\\" + uname + ">";

      body.innerHTML =
        '<div class="cmd-wrap">' +
        '  <div class="cmd-output" data-cmd="out">Microsoft Windows [Version 6.1.7601]\nCopyright (c) SmartPC Win7 Simulator. All rights reserved.\n\nType "help" for available commands.\n</div>' +
        '  <div class="cmd-input-line">' +
        '    <span data-cmd="prompt">' + OS.escapeHtml(promptPrefix) + "</span>" +
        '    <input class="cmd-input" data-cmd="in" type="text" autocomplete="off" spellcheck="false">' +
        "  </div>" +
        "</div>";

      const outEl = body.querySelector('[data-cmd="out"]');
      const inEl = body.querySelector('[data-cmd="in"]');

      function printLine(txt) {
        outEl.textContent += txt + "\n";
        outEl.scrollTop = outEl.scrollHeight;
      }

      function runCmd(raw) {
        const line = String(raw || "").trim();
        printLine(promptPrefix + " " + line);
        if (!line) return;

        const parts = line.split(/\s+/);
        const cmd = parts[0].toLowerCase();
        const arg = parts.slice(1).join(" ");

        if (cmd === "help") {
          printLine(
            "HELP        Show available commands\n" +
            "DIR         List files in Documents\n" +
            "CLS         Clear screen\n" +
            "VER         Show Windows version\n" +
            "DATE / TIME Show current date or time\n" +
            "WHOAMI      Show current user\n" +
            "ECHO <msg>  Print text\n" +
            "Apps: EXCEL, TALLY, TYPING, CALC, NOTEPAD, PAINT, CONTROL, PERSONALIZE\n" +
            "EXIT        Close Command Prompt"
          );
        } else if (cmd === "cls") {
          outEl.textContent = "";
        } else if (cmd === "ver") {
          printLine("Microsoft Windows 7 Ultimate [Version 6.1.7601 - SmartPC Offline]");
        } else if (cmd === "whoami") {
          printLine("smartpc\\" + uname.toLowerCase());
        } else if (cmd === "date") {
          printLine("Current date: " + OS.todayStr());
        } else if (cmd === "time") {
          printLine("Current time: " + new Date().toLocaleTimeString("en-IN"));
        } else if (cmd === "echo") {
          printLine(arg);
        } else if (cmd === "dir") {
          const list = OS.fs.list("documents");
          printLine(" Directory of C:\\Users\\" + uname + "\\Documents\n");
          list.forEach(function (n) {
            const tag = n.type === "folder" ? "<DIR>   " : "        ";
            printLine(" " + n.updatedAt + "   " + tag + n.name);
          });
          printLine("               " + list.length + " item(s)");
        } else if (cmd === "excel") {
          OS.openApp("excel");
        } else if (cmd === "tally") {
          OS.openApp("tally");
        } else if (cmd === "typing") {
          OS.openApp("typing");
        } else if (cmd === "calc") {
          OS.openApp("calculator");
        } else if (cmd === "notepad") {
          OS.openApp("notepad");
        } else if (cmd === "paint") {
          OS.openApp("paint");
        } else if (cmd === "control") {
          OS.openApp("settings");
        } else if (cmd === "personalize") {
          OS.openApp("personalize");
        } else if (cmd === "exit") {
          OS.closeWindow(winObj.id);
        } else {
          printLine("'" + cmd + "' is not recognized as an internal or external command.");
        }
      }

      inEl.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          const val = inEl.value;
          inEl.value = "";
          runCmd(val);
        }
      });

      body.querySelector(".cmd-wrap").onclick = function () {
        inEl.focus();
      };
      setTimeout(function () { inEl.focus(); }, 40);
    }
  });

  /* =========================================================
     8. PERSONALIZE (WIN7 SIMU THEMES, AERO COLORS & WALLPAPERS)
     ========================================================= */
  OS.registerApp({
    id: "personalize",
    title: "Personalize",
    shortTitle: "Personalize",
    keywords: "personalize theme aero color glass wallpaper background gadgets classic icons",
    width: 630,
    height: 365,
    singleInstance: true,
    mount: function (body) {
      const AERO_SWATCHES = [
        { id: "sky", label: "Sky (Default)", hex: "#5cb3f2" },
        { id: "twilight", label: "Twilight Blue", hex: "#3862b8" },
        { id: "sea", label: "Sea Teal", hex: "#2ea89c" },
        { id: "leaf", label: "Leaf Green", hex: "#5db548" },
        { id: "ruby", label: "Ruby Red", hex: "#cc4452" },
        { id: "graphite", label: "Graphite", hex: "#646d78" },
        { id: "frost", label: "Frost Glass", hex: "#c7e2f7" }
      ];

      body.innerHTML =
        '<div class="set-scroll">' +
        '  <div class="cp-header">Change the visuals and sounds on your computer</div>' +

        '  <div class="set-card">' +
        '    <h4>Windows 7 Themes (Aero &amp; Classic)</h4>' +
        '    <div class="set-row">' +
        '      <button class="btn-secondary btn-sm" data-preset="aero-win7" type="button">Windows 7 Aero (Default)</button>' +
        '      <button class="btn-secondary btn-sm" data-preset="aero-nature" type="button">Nature Aero</button>' +
        '      <button class="btn-secondary btn-sm" data-preset="aero-sunset" type="button">Sunset Aero</button>' +
        '      <button class="btn-secondary btn-sm" data-preset="aero-night" type="button">Midnight Aero</button>' +
        '      <button class="btn-secondary btn-sm" data-preset="classic" type="button">Windows Classic</button>' +
        "    </div>" +
        "  </div>" +

        '  <div class="set-card">' +
        '    <h4>Window Color &amp; Aero Glass</h4>' +
        '    <div class="set-row" data-p="aero-row"></div>' +
        "  </div>" +

        '  <div class="set-card">' +
        '    <h4>Desktop Background (Wallpapers)</h4>' +
        '    <div class="set-row">' +
        '      <button class="btn-secondary btn-sm" data-wp="wp-win7" type="button">Windows 7 Harmony</button>' +
        '      <button class="btn-secondary btn-sm" data-wp="wp-nature" type="button">Nature Hills</button>' +
        '      <button class="btn-secondary btn-sm" data-wp="wp-sunset" type="button">Sunset Glow</button>' +
        '      <button class="btn-secondary btn-sm" data-wp="wp-night" type="button">Night Blue</button>' +
        '      <button class="btn-secondary btn-sm" data-wp="wp-classic" type="button">Classic Teal</button>' +
        '      <label class="btn-primary btn-sm" style="cursor:pointer;">Browse Gallery Photo<input data-p="wp-file" type="file" accept="image/*" class="hidden"></label>' +
        "    </div>" +
        "  </div>" +

        '  <div class="set-card">' +
        '    <h4>Desktop Icons &amp; Gadgets</h4>' +
        '    <div class="set-row">' +
        '      <button class="btn-secondary btn-sm" data-isz="large" type="button">Large Icons</button>' +
        '      <button class="btn-secondary btn-sm" data-isz="medium" type="button">Medium Icons</button>' +
        '      <button class="btn-secondary btn-sm" data-isz="small" type="button">Small Icons</button>' +
        '      <button class="btn-secondary btn-sm" data-p="gadgets" type="button">Toggle Gadgets</button>' +
        '      <button class="btn-secondary btn-sm" data-p="control" type="button">Control Panel</button>' +
        "    </div>" +
        "  </div>" +
        "</div>";

      const aeroRow = body.querySelector('[data-p="aero-row"]');

      function renderUI() {
        const cur = OS.getSettings();
        aeroRow.innerHTML = "";
        AERO_SWATCHES.forEach(function (sw) {
          const b = document.createElement("button");
          b.type = "button";
          b.title = sw.label;
          b.className = "pers-swatch" + (cur.aero === sw.id && cur.winstyle !== "classic" ? " active" : "");
          b.style.background = sw.hex;
          b.onclick = function () {
            OS.updateSettings({ aero: sw.id, winstyle: "aero" });
            renderUI();
            OS.toast("Aero color: " + sw.label);
          };
          aeroRow.appendChild(b);
        });

        body.querySelectorAll("[data-wp]").forEach(function (b) {
          const active = !cur.customWallpaper && b.getAttribute("data-wp") === cur.wallpaper;
          b.className = active ? "btn-primary btn-sm" : "btn-secondary btn-sm";
        });

        body.querySelectorAll("[data-isz]").forEach(function (b) {
          const active = (cur.iconSize || "medium") === b.getAttribute("data-isz");
          b.className = active ? "btn-primary btn-sm" : "btn-secondary btn-sm";
        });
      }

      body.querySelectorAll("[data-preset]").forEach(function (b) {
        b.onclick = function () {
          const p = b.getAttribute("data-preset");
          if (p === "aero-win7") OS.updateSettings({ winstyle: "aero", aero: "sky", wallpaper: "wp-win7", customWallpaper: "" });
          else if (p === "aero-nature") OS.updateSettings({ winstyle: "aero", aero: "leaf", wallpaper: "wp-nature", customWallpaper: "" });
          else if (p === "aero-sunset") OS.updateSettings({ winstyle: "aero", aero: "ruby", wallpaper: "wp-sunset", customWallpaper: "" });
          else if (p === "aero-night") OS.updateSettings({ winstyle: "aero", aero: "twilight", wallpaper: "wp-night", customWallpaper: "" });
          else if (p === "classic") OS.updateSettings({ winstyle: "classic", wallpaper: "wp-classic", customWallpaper: "" });
          renderUI();
          OS.toast("Theme applied");
        };
      });

      body.querySelectorAll("[data-wp]").forEach(function (b) {
        b.onclick = function () {
          OS.updateSettings({ wallpaper: b.getAttribute("data-wp"), customWallpaper: "" });
          renderUI();
          OS.toast("Wallpaper changed");
        };
      });

      body.querySelectorAll("[data-isz]").forEach(function (b) {
        b.onclick = function () {
          OS.updateSettings({ iconSize: b.getAttribute("data-isz"), showDesktopIcons: true });
          renderUI();
        };
      });

      body.querySelector('[data-p="wp-file"]').onchange = function (e) {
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
            OS.updateSettings({ customWallpaper: c.toDataURL("image/jpeg", 0.78) });
            renderUI();
            OS.toast("Custom desktop background set");
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(f);
      };

      body.querySelector('[data-p="gadgets"]').onclick = function () {
        OS.toggleGadgets();
      };
      body.querySelector('[data-p="control"]').onclick = function () {
        OS.openApp("settings");
      };

      renderUI();
    }
  });

  /* =========================================================
     9. CONTROL PANEL (AUTHENTIC WINDOWS 7 CONTROL PANEL)
     ========================================================= */
  OS.registerApp({
    id: "settings",
    title: "Control Panel",
    shortTitle: "Control Panel",
    keywords: "control panel settings user account password pin display brightness power backup reset",
    width: 630,
    height: 365,
    singleInstance: true,
    mount: function (body) {
      let tab = "home"; // home | user | display | system

      function renderCP() {
        const s = OS.getSettings();

        if (tab === "home") {
          body.innerHTML =
            '<div class="set-scroll">' +
            '  <div class="cp-header">Adjust your computer\'s settings</div>' +
            '  <div class="cp-grid">' +
            '    <button class="cp-item" data-cp="personalize" type="button">' +
            smallIcon("personalize", 32) +
            '      <div><div class="cp-item-title">Appearance and Personalization</div><div class="cp-item-desc">Change Windows 7 theme, Aero glass colors, wallpaper &amp; icon size</div></div>' +
            "    </button>" +
            '    <button class="cp-item" data-cp="display" type="button">' +
            smallIcon("files", 32) +
            '      <div><div class="cp-item-title">Display &amp; Power Options</div><div class="cp-item-desc">Adjust screen brightness, power plan (Balanced / Power saver)</div></div>' +
            "    </button>" +
            '    <button class="cp-item" data-cp="user" type="button">' +
            smallIcon("settings", 32) +
            '      <div><div class="cp-item-title">User Accounts &amp; Logon PIN</div><div class="cp-item-desc">Change account name, create or remove Windows logon password</div></div>' +
            "    </button>" +
            '    <button class="cp-item" data-cp="system" type="button">' +
            smallIcon("drive", 32) +
            '      <div><div class="cp-item-title">System and Security</div><div class="cp-item-desc">View Windows 7 system info, backup data &amp; factory reset</div></div>' +
            "    </button>" +
            '    <button class="cp-item" data-cp="gadgets" type="button">' +
            smallIcon("sticky", 32) +
            '      <div><div class="cp-item-title">Desktop Gadgets</div><div class="cp-item-desc">Show or hide Windows 7 Analog Clock &amp; Power meter</div></div>' +
            "    </button>" +
            '    <button class="cp-item" data-cp="cmd" type="button">' +
            smallIcon("cmd", 32) +
            '      <div><div class="cp-item-title">Administrative Tools (CMD)</div><div class="cp-item-desc">Open Windows 7 Command Prompt console</div></div>' +
            "    </button>" +
            "  </div>" +
            "</div>";

          body.querySelector('[data-cp="personalize"]').onclick = function () { OS.openApp("personalize"); };
          body.querySelector('[data-cp="display"]').onclick = function () { tab = "display"; renderCP(); };
          body.querySelector('[data-cp="user"]').onclick = function () { tab = "user"; renderCP(); };
          body.querySelector('[data-cp="system"]').onclick = function () { tab = "system"; renderCP(); };
          body.querySelector('[data-cp="gadgets"]').onclick = function () { OS.toggleGadgets(); };
          body.querySelector('[data-cp="cmd"]').onclick = function () { OS.openApp("cmd"); };
          return;
        }

        if (tab === "display") {
          body.innerHTML =
            '<div class="app-toolbar"><button class="btn-secondary btn-sm" data-cp="back" type="button">&larr; Control Panel Home</button><strong>Display &amp; Power Options</strong></div>' +
            '<div class="set-scroll">' +
            '  <div class="set-card">' +
            '    <h4>Screen Brightness &amp; Power Plan</h4>' +
            '    <div style="margin-bottom:8px;font-size:12px;">Screen Brightness: <strong data-dp="bval">' + (s.brightness || 100) + '%</strong></div>' +
            '    <input class="w7-slider" data-dp="bslider" type="range" min="35" max="100" value="' + (s.brightness || 100) + '" style="max-width:300px;margin-bottom:10px;">' +
            '    <div class="set-row">' +
            '      <button class="' + (s.powerPlan !== "saver" ? "btn-primary" : "btn-secondary") + ' btn-sm" data-dp="balanced" type="button">Balanced (100%)</button>' +
            '      <button class="' + (s.powerPlan === "saver" ? "btn-primary" : "btn-secondary") + ' btn-sm" data-dp="saver" type="button">Power Saver (70%)</button>' +
            "    </div>" +
            "  </div>" +
            "</div>";

          body.querySelector('[data-cp="back"]').onclick = function () { tab = "home"; renderCP(); };
          const bs = body.querySelector('[data-dp="bslider"]');
          const bv = body.querySelector('[data-dp="bval"]');
          bs.oninput = function () {
            const v = Number(bs.value) || 100;
            bv.textContent = v + "%";
            OS.updateSettings({ brightness: v });
          };
          body.querySelector('[data-dp="balanced"]').onclick = function () {
            OS.updateSettings({ powerPlan: "balanced", brightness: 100 });
            renderCP();
          };
          body.querySelector('[data-dp="saver"]').onclick = function () {
            OS.updateSettings({ powerPlan: "saver", brightness: 70 });
            renderCP();
          };
          return;
        }

        if (tab === "user") {
          body.innerHTML =
            '<div class="app-toolbar"><button class="btn-secondary btn-sm" data-cp="back" type="button">&larr; Control Panel Home</button><strong>User Accounts</strong></div>' +
            '<div class="set-scroll">' +
            '  <div class="set-card">' +
            '    <h4>Change Account Name &amp; Logon Password / PIN</h4>' +
            '    <div class="set-row">' +
            '      <input class="set-input" data-st="username" value="' + OS.escapeHtml(s.username) + '" placeholder="Account Name">' +
            '      <input class="set-input" data-st="pin" type="password" inputmode="numeric" maxlength="12" value="' + OS.escapeHtml(s.pin) + '" placeholder="PIN (Khali = No Password)">' +
            '      <button class="btn-primary btn-sm" data-st="save-user" type="button">Apply Changes</button>' +
            '      <button class="btn-secondary btn-sm" data-st="clear-pin" type="button">Remove Password</button>' +
            '      <button class="btn-secondary btn-sm" data-st="test-lock" type="button">Test Logon Screen</button>' +
            "    </div>" +
            "  </div>" +
            "</div>";

          body.querySelector('[data-cp="back"]').onclick = function () { tab = "home"; renderCP(); };
          const unameIn = body.querySelector('[data-st="username"]');
          const pinIn = body.querySelector('[data-st="pin"]');

          body.querySelector('[data-st="save-user"]').onclick = function () {
            OS.updateSettings({
              username: unameIn.value.trim() || "Guest",
              pin: pinIn.value.trim()
            });
            OS.toast("User account updated");
          };
          body.querySelector('[data-st="clear-pin"]').onclick = function () {
            pinIn.value = "";
            OS.updateSettings({ pin: "" });
            OS.toast("Logon password removed");
          };
          body.querySelector('[data-st="test-lock"]').onclick = function () {
            OS.lockPC();
          };
          return;
        }

        // System & Security tab
        body.innerHTML =
          '<div class="app-toolbar"><button class="btn-secondary btn-sm" data-cp="back" type="button">&larr; Control Panel Home</button><strong>System and Security</strong></div>' +
          '<div class="set-scroll">' +
          '  <div class="set-card">' +
          '    <h4>Windows Edition &amp; System Properties</h4>' +
          '    <div style="font-size:12px;line-height:1.7;">' +
          '      <div><strong>Edition:</strong> Windows 7 Ultimate (SmartPC Win7 Simulator)</div>' +
          '      <div><strong>Installed Office Apps:</strong> SmartPC Excel, SmartPC Tally GST, Sonma Typing</div>' +
          '      <div><strong>Controls:</strong> Mouse 1-Click Right Menu &bull; Touch Long-Press (No Ring) &bull; OTG Keyboard Ready</div>' +
          '      <div><strong>Export Folder:</strong> Phone Storage / Downloads / SmartPC</div>' +
          "    </div>" +
          "  </div>" +
          '  <div class="set-card">' +
          '    <h4>Backup and Restore</h4>' +
          '    <div class="set-row">' +
          '      <button class="btn-primary btn-sm" data-st="backup" type="button">Backup All Data (.json)</button>' +
          '      <button class="btn-danger btn-sm" data-st="reset" type="button">Factory Reset SmartPC</button>' +
          "    </div>" +
          "  </div>" +
          "</div>";

        body.querySelector('[data-cp="back"]').onclick = function () { tab = "home"; renderCP(); };
        body.querySelector('[data-st="backup"]').onclick = function () {
          const dump = {};
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith("smartpc_")) {
              dump[k] = localStorage.getItem(k);
            }
          }
          OS.downloadText("SmartPC_Win7_Backup_" + Date.now() + ".json", JSON.stringify(dump, null, 2), "application/json");
        };
        body.querySelector('[data-st="reset"]').onclick = function () {
          OS.confirm("Factory Reset", "Kya aap SmartPC ka saara data (Files, Excel, Tally, Typing history) reset karna chahte hain?", "Reset").then(function (ok) {
            if (ok) OS.resetAllData();
          });
        };
      }

      renderCP();
    }
  });
})();
