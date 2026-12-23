/* =========================================================
   SmartPC OS - Core Desktop, Window Manager, VFS & Bridge
   ========================================================= */
(function () {
  "use strict";

  const STORAGE_KEYS = {
    SETTINGS: "smartpc_settings_v1",
    FS: "smartpc_fs_v1"
  };

  const WALLPAPERS = ["wp-blue", "wp-teal", "wp-purple", "wp-sunset", "wp-dark"];
  const THEMES = ["win11", "win10", "dark"];

  const DEFAULT_SETTINGS = {
    username: "SmartPC User",
    pin: "",
    theme: "win11",
    wallpaper: "wp-blue",
    customWallpaper: ""
  };

  const SYSTEM_FOLDERS = [
    { id: "desktop", name: "Desktop", icon: "&#x1F5A5;" },
    { id: "documents", name: "Documents", icon: "&#x1F4C2;" },
    { id: "downloads", name: "Downloads", icon: "&#x2B07;" },
    { id: "pictures", name: "Pictures", icon: "&#x1F5BC;" },
    { id: "recycle", name: "Recycle Bin", icon: "&#x1F5D1;" }
  ];

  function todayStr() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return dd + "/" + mm + "/" + d.getFullYear();
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function createDefaultFS() {
    const t = todayStr();
    return [
      {
        id: "file_welcome",
        name: "Welcome_SmartPC.txt",
        type: "file",
        parentId: "documents",
        ext: "txt",
        content:
          "Welcome to SmartPC OS!\n\n" +
          "Aapke mukhya offline computer apps:\n" +
          "1. Excel - Formulas, GST billing aur CSV export\n" +
          "2. Tally - Company, Ledgers, Vouchers (F4-F9), GST Invoice, P&L aur Balance Sheet\n" +
          "3. Sonma Typing - English & Hindi typing test, Live WPM aur Accuracy\n" +
          "4. Normal PC Tools - This PC, Recycle Bin, Notepad, Calculator, Paint, Media Player aur Settings\n\n" +
          "Tip: OTG cable se USB Keyboard & Mouse lagakar ise bilkul laptop ki tarah chalayein!",
        deletedFrom: null,
        updatedAt: t
      },
      {
        id: "file_sample_sheet",
        name: "Shop_Bill_Sample.csv",
        type: "file",
        parentId: "documents",
        ext: "csv",
        content:
          "Item,Qty,Rate,Amount,GST 18%,Total\n" +
          "Keyboard,2,450,=B2*C2,=D2*18%,=D2+E2\n" +
          "USB Mouse,3,250,=B3*C3,=D3*18%,=D3+E3\n" +
          "OTG Cable,4,80,=B4*C4,=D4*18%,=D4+E4\n" +
          "Grand Total,,,=SUM(D2:D4),=SUM(E2:E4),=SUM(F2:F4)",
        deletedFrom: null,
        updatedAt: t
      },
      {
        id: "folder_mywork",
        name: "My Work",
        type: "folder",
        parentId: "documents",
        ext: "",
        content: "",
        deletedFrom: null,
        updatedAt: t
      }
    ];
  }

  /* ================= STATE ================= */
  const state = {
    settings: Object.assign({}, DEFAULT_SETTINGS, safeParse(STORAGE_KEYS.SETTINGS, {})),
    fs: safeParse(STORAGE_KEYS.FS, null) || createDefaultFS(),
    apps: {},
    appOrder: [],
    windows: {},
    windowOrder: [],
    focusedWinId: null,
    zCounter: 20,
    calDate: new Date(),
    modalResolve: null,
    fsListeners: []
  };

  if (!localStorage.getItem(STORAGE_KEYS.FS)) {
    safeSave(STORAGE_KEYS.FS, state.fs);
  }

  /* ================= TOAST & MODAL ================= */
  function toast(message, duration) {
    const container = document.getElementById("os-toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "os-toast";
    el.textContent = String(message || "");
    container.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, duration || 2600);
  }

  function showModal(opts) {
    return new Promise(function (resolve) {
      const backdrop = document.getElementById("os-modal-backdrop");
      const titleEl = document.getElementById("os-modal-title");
      const msgEl = document.getElementById("os-modal-message");
      const inputEl = document.getElementById("os-modal-input");
      const cancelBtn = document.getElementById("os-modal-cancel");
      const okBtn = document.getElementById("os-modal-ok");

      titleEl.textContent = opts.title || "SmartPC";
      msgEl.textContent = opts.message || "";

      if (opts.type === "prompt") {
        inputEl.classList.remove("hidden");
        inputEl.value = opts.defaultValue || "";
        inputEl.placeholder = opts.placeholder || "";
        cancelBtn.classList.remove("hidden");
      } else if (opts.type === "confirm") {
        inputEl.classList.add("hidden");
        cancelBtn.classList.remove("hidden");
      } else {
        inputEl.classList.add("hidden");
        cancelBtn.classList.add("hidden");
      }

      okBtn.textContent = opts.okText || "OK";
      backdrop.classList.remove("hidden");

      if (opts.type === "prompt") {
        setTimeout(function () {
          inputEl.focus();
          inputEl.select();
        }, 40);
      }

      function cleanup(val) {
        backdrop.classList.add("hidden");
        okBtn.onclick = null;
        cancelBtn.onclick = null;
        inputEl.onkeydown = null;
        state.modalResolve = null;
        resolve(val);
      }

      state.modalResolve = function () {
        cleanup(opts.type === "prompt" ? null : false);
      };

      okBtn.onclick = function () {
        if (opts.type === "prompt") {
          cleanup(inputEl.value);
        } else {
          cleanup(true);
        }
      };

      cancelBtn.onclick = function () {
        cleanup(opts.type === "prompt" ? null : false);
      };

      inputEl.onkeydown = function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          okBtn.click();
        } else if (e.key === "Escape") {
          e.preventDefault();
          cancelBtn.click();
        }
      };
    });
  }

  /* ================= VIRTUAL FILE SYSTEM ================= */
  function saveFS() {
    safeSave(STORAGE_KEYS.FS, state.fs);
    renderDesktopIcons();
    state.fsListeners.forEach(function (fn) {
      try { fn(); } catch (e) {}
    });
  }

  const fsAPI = {
    getSystemFolders: function () {
      return SYSTEM_FOLDERS.slice();
    },
    list: function (parentId) {
      return state.fs
        .filter(function (item) {
          return item.parentId === parentId;
        })
        .sort(function (a, b) {
          if (a.type !== b.type) return a.type === "folder" ? -1 : 1;
          return a.name.localeCompare(b.name);
        });
    },
    getById: function (id) {
      return state.fs.find(function (item) {
        return item.id === id;
      }) || null;
    },
    createFolder: function (parentId, name) {
      const clean = String(name || "New Folder").trim() || "New Folder";
      const node = {
        id: uid("fld"),
        name: clean,
        type: "folder",
        parentId: parentId || "documents",
        ext: "",
        content: "",
        deletedFrom: null,
        updatedAt: todayStr()
      };
      state.fs.push(node);
      saveFS();
      return node;
    },
    saveFile: function (parentId, name, content, existingId) {
      const clean = String(name || "Untitled.txt").trim() || "Untitled.txt";
      const dot = clean.lastIndexOf(".");
      const ext = dot > -1 ? clean.slice(dot + 1).toLowerCase() : "txt";

      if (existingId) {
        const existing = fsAPI.getById(existingId);
        if (existing) {
          existing.name = clean;
          existing.ext = ext;
          existing.content = String(content == null ? "" : content);
          existing.updatedAt = todayStr();
          saveFS();
          return existing;
        }
      }

      const same = state.fs.find(function (n) {
        return n.parentId === (parentId || "documents") && n.type === "file" && n.name.toLowerCase() === clean.toLowerCase();
      });
      if (same) {
        same.content = String(content == null ? "" : content);
        same.ext = ext;
        same.updatedAt = todayStr();
        saveFS();
        return same;
      }

      const node = {
        id: uid("fil"),
        name: clean,
        type: "file",
        parentId: parentId || "documents",
        ext: ext,
        content: String(content == null ? "" : content),
        deletedFrom: null,
        updatedAt: todayStr()
      };
      state.fs.push(node);
      saveFS();
      return node;
    },
    rename: function (id, newName) {
      const node = fsAPI.getById(id);
      const clean = String(newName || "").trim();
      if (!node || !clean) return false;
      node.name = clean;
      if (node.type === "file") {
        const dot = clean.lastIndexOf(".");
        node.ext = dot > -1 ? clean.slice(dot + 1).toLowerCase() : "";
      }
      node.updatedAt = todayStr();
      saveFS();
      return true;
    },
    moveToRecycle: function (id) {
      const node = fsAPI.getById(id);
      if (!node) return false;
      if (node.parentId === "recycle") {
        return fsAPI.deletePermanent(id);
      }
      node.deletedFrom = node.parentId;
      node.parentId = "recycle";
      node.updatedAt = todayStr();
      saveFS();
      return true;
    },
    restore: function (id) {
      const node = fsAPI.getById(id);
      if (!node || node.parentId !== "recycle") return false;
      const target = node.deletedFrom || "documents";
      const validParent =
        SYSTEM_FOLDERS.some(function (f) { return f.id === target; }) ||
        state.fs.some(function (f) { return f.id === target && f.type === "folder"; });
      node.parentId = validParent ? target : "documents";
      node.deletedFrom = null;
      node.updatedAt = todayStr();
      saveFS();
      return true;
    },
    deletePermanent: function (id) {
      const toRemove = new Set([id]);
      let added = true;
      while (added) {
        added = false;
        state.fs.forEach(function (item) {
          if (toRemove.has(item.parentId) && !toRemove.has(item.id)) {
            toRemove.add(item.id);
            added = true;
          }
        });
      }
      state.fs = state.fs.filter(function (item) {
        return !toRemove.has(item.id);
      });
      saveFS();
      return true;
    },
    emptyRecycle: function () {
      const recycled = state.fs.filter(function (n) { return n.parentId === "recycle"; });
      recycled.forEach(function (n) { fsAPI.deletePermanent(n.id); });
    },
    openNode: function (node) {
      if (!node) return;
      if (node.type === "folder") {
        openApp("files", { folderId: node.id });
        return;
      }
      if (node.ext === "csv") {
        openApp("excel", { fileId: node.id });
      } else if (node.ext === "png" || node.ext === "jpg" || node.ext === "jpeg") {
        openApp("media", { dataUrl: node.content, title: node.name, mediaType: "image" });
      } else {
        openApp("notepad", { fileId: node.id });
      }
    },
    onChange: function (fn) {
      state.fsListeners.push(fn);
      return function () {
        state.fsListeners = state.fsListeners.filter(function (x) { return x !== fn; });
      };
    }
  };

  /* ================= EXPORT / DOWNLOAD TO PHONE ================= */
  function downloadText(fileName, content, mimeType) {
    const safeMime = mimeType || "text/plain";
    if (window.AndroidBridge && typeof window.AndroidBridge.saveTextFile === "function") {
      window.AndroidBridge.saveTextFile(fileName, String(content || ""), safeMime);
      return;
    }
    try {
      const blob = new Blob([String(content || "")], { type: safeMime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast("Downloaded: " + fileName);
    } catch (e) {
      toast("Export failed");
    }
  }

  function downloadBase64(fileName, dataUrl, mimeType) {
    const safeMime = mimeType || "image/png";
    if (window.AndroidBridge && typeof window.AndroidBridge.saveBase64File === "function") {
      window.AndroidBridge.saveBase64File(fileName, String(dataUrl || ""), safeMime);
      return;
    }
    try {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast("Downloaded: " + fileName);
    } catch (e) {
      toast("Export failed");
    }
  }

  /* ================= SETTINGS & PERSONALIZATION ================= */
  function applySettings() {
    document.body.setAttribute("data-theme", state.settings.theme || "win11");
    document.body.setAttribute("data-wallpaper", state.settings.wallpaper || "wp-blue");

    const desktop = document.getElementById("desktop");
    if (desktop) {
      if (state.settings.customWallpaper) {
        desktop.style.backgroundImage = "url('" + state.settings.customWallpaper + "')";
      } else {
        desktop.style.backgroundImage = "";
      }
    }

    const uname = state.settings.username || "SmartPC User";
    const sUser = document.getElementById("start-username");
    const lUser = document.getElementById("lock-username");
    if (sUser) sUser.textContent = uname;
    if (lUser) lUser.textContent = uname;

    document.querySelectorAll(".qp-chip[data-set-theme]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-set-theme") === state.settings.theme);
    });
  }

  function updateSettings(partial) {
    Object.assign(state.settings, partial || {});
    safeSave(STORAGE_KEYS.SETTINGS, state.settings);
    applySettings();
  }

  function nextWallpaper() {
    const idx = WALLPAPERS.indexOf(state.settings.wallpaper);
    const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
    updateSettings({ wallpaper: next, customWallpaper: "" });
    toast("Wallpaper changed");
  }

  function cycleTheme() {
    const idx = THEMES.indexOf(state.settings.theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    updateSettings({ theme: next });
    toast("Theme: " + next.toUpperCase());
  }

  /* ================= POPUPS & MENUS ================= */
  function closeAllPopups() {
    ["start-menu", "quick-panel", "calendar-popup", "context-menu"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
    const startBtn = document.getElementById("btn-start");
    if (startBtn) startBtn.classList.remove("active");
  }

  function togglePopup(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const wasHidden = el.classList.contains("hidden");
    closeAllPopups();
    if (wasHidden) {
      el.classList.remove("hidden");
      if (id === "start-menu") {
        const startBtn = document.getElementById("btn-start");
        if (startBtn) startBtn.classList.add("active");
        const search = document.getElementById("start-search");
        if (search) {
          search.value = "";
          renderStartMenu("");
        }
      } else if (id === "calendar-popup") {
        renderCalendar();
      } else if (id === "quick-panel") {
        updateBattery();
      }
    }
  }

  /* ================= APP REGISTRY & DESKTOP ICONS ================= */
  function registerApp(appDef) {
    if (!appDef || !appDef.id) return;
    state.apps[appDef.id] = appDef;
    if (state.appOrder.indexOf(appDef.id) === -1) {
      state.appOrder.push(appDef.id);
    }
  }

  function renderDesktopIcons() {
    const grid = document.getElementById("desktop-icons");
    if (!grid) return;
    grid.innerHTML = "";

    state.appOrder.forEach(function (appId) {
      const app = state.apps[appId];
      if (!app || app.hideOnDesktop) return;
      const item = document.createElement("div");
      item.className = "desktop-icon";
      item.innerHTML =
        '<div class="desktop-icon-glyph" style="background:' + (app.color || "#2563eb") + '">' +
        (app.icon || "PC") +
        "</div>" +
        '<div class="desktop-icon-label">' + escapeHtml(app.title) + "</div>";
      item.onclick = function (e) {
        e.stopPropagation();
        closeAllPopups();
        openApp(app.id);
      };
      grid.appendChild(item);
    });

    // Also render user files/folders saved on Desktop
    const desktopNodes = fsAPI.list("desktop");
    desktopNodes.forEach(function (node) {
      const item = document.createElement("div");
      item.className = "desktop-icon";
      const glyph = node.type === "folder" ? "&#x1F4C1;" : (node.ext === "csv" ? "&#x1F4CA;" : "&#x1F4C4;");
      const bg = node.type === "folder" ? "#d97706" : (node.ext === "csv" ? "#15803d" : "#475569");
      item.innerHTML =
        '<div class="desktop-icon-glyph" style="background:' + bg + '">' + glyph + "</div>" +
        '<div class="desktop-icon-label">' + escapeHtml(node.name) + "</div>";
      item.onclick = function (e) {
        e.stopPropagation();
        closeAllPopups();
        fsAPI.openNode(node);
      };
      grid.appendChild(item);
    });
  }

  function renderStartMenu(filterText) {
    const pinnedEl = document.getElementById("start-pinned");
    const allEl = document.getElementById("start-all");
    if (!pinnedEl || !allEl) return;

    const q = String(filterText || "").trim().toLowerCase();
    pinnedEl.innerHTML = "";
    allEl.innerHTML = "";

    const matched = state.appOrder
      .map(function (id) { return state.apps[id]; })
      .filter(function (app) {
        if (!app) return false;
        if (!q) return true;
        return app.title.toLowerCase().includes(q) || (app.keywords || "").toLowerCase().includes(q);
      });

    matched.slice(0, 8).forEach(function (app) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "start-tile";
      btn.innerHTML =
        '<span class="start-tile-badge" style="background:' + (app.color || "#2563eb") + '">' +
        (app.icon || "PC") +
        "</span><span>" + escapeHtml(app.shortTitle || app.title) + "</span>";
      btn.onclick = function () {
        closeAllPopups();
        openApp(app.id);
      };
      pinnedEl.appendChild(btn);
    });

    matched.forEach(function (app) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "start-list-item";
      btn.innerHTML =
        '<span class="start-tile-badge" style="width:22px;height:22px;font-size:11px;background:' +
        (app.color || "#2563eb") + '">' + (app.icon || "PC") + "</span>" +
        "<span>" + escapeHtml(app.title) + "</span>";
      btn.onclick = function () {
        closeAllPopups();
        openApp(app.id);
      };
      allEl.appendChild(btn);
    });
  }

  /* ================= WINDOW MANAGER ================= */
  function openApp(appId, launchParams) {
    const app = state.apps[appId];
    if (!app) {
      toast("App not found: " + appId);
      return null;
    }

    // Reuse existing single-instance window if requested
    if (app.singleInstance) {
      const existingId = state.windowOrder.find(function (wid) {
        return state.windows[wid] && state.windows[wid].appId === appId;
      });
      if (existingId) {
        const winObj = state.windows[existingId];
        winObj.minimized = false;
        winObj.el.classList.remove("minimized");
        focusWindow(existingId);
        if (typeof winObj.onRelaunch === "function" && launchParams) {
          winObj.onRelaunch(launchParams);
        }
        renderTaskbar();
        return existingId;
      }
    }

    const layer = document.getElementById("windows-layer");
    const layerW = layer.clientWidth || window.innerWidth;
    const layerH = layer.clientHeight || (window.innerHeight - 44);

    const winId = uid("win");
    const offset = (state.windowOrder.length % 5) * 18;
    const defaultW = Math.min(app.width || 620, layerW - 16);
    const defaultH = Math.min(app.height || 360, layerH - 12);
    const left = Math.max(6, Math.min(layerW - defaultW - 6, Math.round((layerW - defaultW) / 2) + offset - 20));
    const top = Math.max(4, Math.min(layerH - defaultH - 4, Math.round((layerH - defaultH) / 2) + offset - 15));

    const el = document.createElement("div");
    el.className = "os-window";
    el.style.width = defaultW + "px";
    el.style.height = defaultH + "px";
    el.style.left = left + "px";
    el.style.top = top + "px";
    el.dataset.winId = winId;

    el.innerHTML =
      '<div class="win-titlebar">' +
      '  <div class="win-title-left">' +
      '    <span class="win-title-icon">' + (app.icon || "PC") + "</span>" +
      '    <span class="win-title-text">' + escapeHtml(app.title) + "</span>" +
      "  </div>" +
      '  <div class="win-controls">' +
      '    <button class="win-ctrl-btn min" title="Minimize" type="button">&#x2013;</button>' +
      '    <button class="win-ctrl-btn max" title="Maximize" type="button">&#x25A1;</button>' +
      '    <button class="win-ctrl-btn close" title="Close" type="button">&#x2715;</button>' +
      "  </div>" +
      "</div>" +
      '<div class="win-body"></div>' +
      '<div class="win-resize-handle"></div>';

    layer.appendChild(el);

    const winObj = {
      id: winId,
      appId: appId,
      title: app.title,
      icon: app.icon || "PC",
      el: el,
      bodyEl: el.querySelector(".win-body"),
      titleEl: el.querySelector(".win-title-text"),
      minimized: false,
      maximized: false,
      onClose: null,
      onKeyDown: null,
      onRelaunch: null,
      setTitle: function (newTitle) {
        winObj.title = newTitle;
        winObj.titleEl.textContent = newTitle;
        renderTaskbar();
      }
    };

    state.windows[winId] = winObj;
    state.windowOrder.push(winId);

    // Controls
    el.addEventListener("pointerdown", function () {
      closeAllPopups();
      focusWindow(winId);
    });

    el.querySelector(".win-ctrl-btn.min").onclick = function (e) {
      e.stopPropagation();
      minimizeWindow(winId);
    };
    el.querySelector(".win-ctrl-btn.max").onclick = function (e) {
      e.stopPropagation();
      toggleMaximize(winId);
    };
    el.querySelector(".win-ctrl-btn.close").onclick = function (e) {
      e.stopPropagation();
      closeWindow(winId);
    };

    // Drag titlebar
    const titlebar = el.querySelector(".win-titlebar");
    titlebar.addEventListener("dblclick", function () {
      toggleMaximize(winId);
    });
    setupDrag(titlebar, el, winObj);
    setupResize(el.querySelector(".win-resize-handle"), el, winObj);

    // Default maximize for productivity apps or small screens
    if (app.defaultMaximized || layerH < 360) {
      winObj.maximized = true;
      el.classList.add("maximized");
    }

    focusWindow(winId);
    renderTaskbar();

    // Mount App UI
    try {
      const api = app.mount(winObj.bodyEl, winObj, launchParams || {});
      if (api && typeof api.onClose === "function") winObj.onClose = api.onClose;
      if (api && typeof api.onKeyDown === "function") winObj.onKeyDown = api.onKeyDown;
      if (api && typeof api.onRelaunch === "function") winObj.onRelaunch = api.onRelaunch;
    } catch (err) {
      winObj.bodyEl.innerHTML =
        '<div style="padding:16px;color:#dc2626;">App load error: ' + escapeHtml(err.message) + "</div>";
    }

    return winId;
  }

  function setupDrag(handle, winEl, winObj) {
    let dragging = false;
    let startX = 0, startY = 0, origL = 0, origT = 0;

    handle.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".win-ctrl-btn")) return;
      if (winObj.maximized) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origL = winEl.offsetLeft;
      origT = winEl.offsetTop;
      try { handle.setPointerCapture(e.pointerId); } catch (err) {}
    });

    handle.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      const layer = document.getElementById("windows-layer");
      const maxL = (layer.clientWidth || window.innerWidth) - 80;
      const maxT = (layer.clientHeight || window.innerHeight - 44) - 40;
      const nl = Math.max(-winEl.offsetWidth + 80, Math.min(maxL, origL + (e.clientX - startX)));
      const nt = Math.max(0, Math.min(maxT, origT + (e.clientY - startY)));
      winEl.style.left = nl + "px";
      winEl.style.top = nt + "px";
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);
  }

  function setupResize(handle, winEl, winObj) {
    let resizing = false;
    let startX = 0, startY = 0, origW = 0, origH = 0;

    handle.addEventListener("pointerdown", function (e) {
      if (winObj.maximized) return;
      e.stopPropagation();
      resizing = true;
      startX = e.clientX;
      startY = e.clientY;
      origW = winEl.offsetWidth;
      origH = winEl.offsetHeight;
      try { handle.setPointerCapture(e.pointerId); } catch (err) {}
    });

    handle.addEventListener("pointermove", function (e) {
      if (!resizing) return;
      const nw = Math.max(280, origW + (e.clientX - startX));
      const nh = Math.max(200, origH + (e.clientY - startY));
      winEl.style.width = nw + "px";
      winEl.style.height = nh + "px";
    });

    function endResize(e) {
      if (!resizing) return;
      resizing = false;
      try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    handle.addEventListener("pointerup", endResize);
    handle.addEventListener("pointercancel", endResize);
  }

  function focusWindow(winId) {
    const winObj = state.windows[winId];
    if (!winObj) return;
    state.zCounter += 1;
    winObj.el.style.zIndex = String(state.zCounter);
    state.focusedWinId = winId;

    Object.keys(state.windows).forEach(function (id) {
      state.windows[id].el.classList.toggle("focused", id === winId);
    });
    renderTaskbar();
  }

  function minimizeWindow(winId) {
    const winObj = state.windows[winId];
    if (!winObj) return;
    winObj.minimized = true;
    winObj.el.classList.add("minimized");
    if (state.focusedWinId === winId) {
      state.focusedWinId = null;
      const topVisible = state.windowOrder
        .filter(function (id) { return state.windows[id] && !state.windows[id].minimized; })
        .sort(function (a, b) {
          return Number(state.windows[b].el.style.zIndex || 0) - Number(state.windows[a].el.style.zIndex || 0);
        })[0];
      if (topVisible) focusWindow(topVisible);
    }
    renderTaskbar();
  }

  function toggleMaximize(winId) {
    const winObj = state.windows[winId];
    if (!winObj) return;
    winObj.maximized = !winObj.maximized;
    winObj.el.classList.toggle("maximized", winObj.maximized);
    focusWindow(winId);
  }

  function closeWindow(winId) {
    const winObj = state.windows[winId];
    if (!winObj) return;
    if (typeof winObj.onClose === "function") {
      try { winObj.onClose(); } catch (e) {}
    }
    winObj.el.remove();
    delete state.windows[winId];
    state.windowOrder = state.windowOrder.filter(function (id) { return id !== winId; });
    if (state.focusedWinId === winId) {
      state.focusedWinId = null;
      const topVisible = state.windowOrder
        .filter(function (id) { return state.windows[id] && !state.windows[id].minimized; })
        .sort(function (a, b) {
          return Number(state.windows[b].el.style.zIndex || 0) - Number(state.windows[a].el.style.zIndex || 0);
        })[0];
      if (topVisible) focusWindow(topVisible);
    }
    renderTaskbar();
  }

  function minimizeAllWindows() {
    state.windowOrder.forEach(function (id) {
      const w = state.windows[id];
      if (w) {
        w.minimized = true;
        w.el.classList.add("minimized");
      }
    });
    state.focusedWinId = null;
    renderTaskbar();
  }

  function renderTaskbar() {
    const wrap = document.getElementById("taskbar-apps");
    if (!wrap) return;
    wrap.innerHTML = "";
    state.windowOrder.forEach(function (id) {
      const w = state.windows[id];
      if (!w) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tb-app-btn" + (state.focusedWinId === id && !w.minimized ? " active" : "");
      btn.innerHTML = "<span>" + w.icon + "</span><span>" + escapeHtml(w.title) + "</span>";
      btn.onclick = function () {
        closeAllPopups();
        if (w.minimized) {
          w.minimized = false;
          w.el.classList.remove("minimized");
          focusWindow(id);
        } else if (state.focusedWinId === id) {
          minimizeWindow(id);
        } else {
          focusWindow(id);
        }
      };
      wrap.appendChild(btn);
    });
  }

  /* ================= CLOCK, CALENDAR & BATTERY ================= */
  function updateClock() {
    const now = new Date();
    const hours = now.getHours();
    const mins = String(now.getMinutes()).padStart(2, "0");
    const secs = String(now.getSeconds()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const h12 = hours % 12 || 12;

    const timeShort = h12 + ":" + mins + " " + ampm;
    const time24 = String(hours).padStart(2, "0") + ":" + mins;
    const dateShort = todayStr();
    const dateLong = now.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    const elTrayClock = document.getElementById("tray-clock");
    const elTrayDate = document.getElementById("tray-date");
    const elLockTime = document.getElementById("lock-time");
    const elLockDate = document.getElementById("lock-date");
    const elCalClock = document.getElementById("cal-clock-big");
    const elCalDate = document.getElementById("cal-date-big");

    if (elTrayClock) elTrayClock.textContent = timeShort;
    if (elTrayDate) elTrayDate.textContent = dateShort;
    if (elLockTime) elLockTime.textContent = time24;
    if (elLockDate) elLockDate.textContent = dateLong;
    if (elCalClock) elCalClock.textContent = h12 + ":" + mins + ":" + secs + " " + ampm;
    if (elCalDate) elCalDate.textContent = dateLong;
  }

  function updateBattery() {
    let pct = 100;
    if (window.AndroidBridge && typeof window.AndroidBridge.getBatteryLevel === "function") {
      try {
        pct = window.AndroidBridge.getBatteryLevel();
      } catch (e) {}
    }
    const label = pct + "%";
    const tb = document.getElementById("tray-battery");
    const qb = document.getElementById("qp-battery");
    if (tb) tb.textContent = label;
    if (qb) qb.textContent = label;
  }

  function renderCalendar() {
    const label = document.getElementById("cal-month-label");
    const daysEl = document.getElementById("cal-days");
    if (!label || !daysEl) return;

    const y = state.calDate.getFullYear();
    const m = state.calDate.getMonth();
    const now = new Date();

    label.textContent = state.calDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    daysEl.innerHTML = "";

    const firstDay = new Date(y, m, 1).getDay();
    const totalDays = new Date(y, m + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const blank = document.createElement("div");
      daysEl.appendChild(blank);
    }
    for (let d = 1; d <= totalDays; d++) {
      const cell = document.createElement("div");
      cell.className = "cal-day";
      if (d === now.getDate() && m === now.getMonth() && y === now.getFullYear()) {
        cell.classList.add("today");
      }
      cell.textContent = String(d);
      daysEl.appendChild(cell);
    }
  }

  /* ================= LOCK / RESTART / SHUTDOWN ================= */
  function lockPC() {
    closeAllPopups();
    const ls = document.getElementById("lock-screen");
    const pinWrap = document.getElementById("lock-pin-wrap");
    const pinInput = document.getElementById("lock-pin-input");
    const errEl = document.getElementById("lock-error");
    errEl.classList.add("hidden");
    pinInput.value = "";
    if (state.settings.pin) {
      pinWrap.classList.remove("hidden");
    } else {
      pinWrap.classList.add("hidden");
    }
    ls.classList.remove("hidden");
    if (state.settings.pin) {
      setTimeout(function () { pinInput.focus(); }, 60);
    }
  }

  function unlockPC() {
    const ls = document.getElementById("lock-screen");
    const pinInput = document.getElementById("lock-pin-input");
    const errEl = document.getElementById("lock-error");
    if (state.settings.pin && pinInput.value !== state.settings.pin) {
      errEl.classList.remove("hidden");
      pinInput.value = "";
      pinInput.focus();
      return;
    }
    errEl.classList.add("hidden");
    ls.classList.add("hidden");
  }

  function restartPC() {
    closeAllPopups();
    const boot = document.getElementById("boot-screen");
    boot.classList.remove("hidden", "fade-out");
    setTimeout(function () {
      location.reload();
    }, 600);
  }

  function shutDownPC() {
    closeAllPopups();
    showModal({
      type: "confirm",
      title: "Shut Down SmartPC",
      message: "Kya aap SmartPC band karna chahte hain?",
      okText: "Shut Down"
    }).then(function (ok) {
      if (!ok) return;
      if (window.AndroidBridge && typeof window.AndroidBridge.exitApp === "function") {
        window.AndroidBridge.exitApp();
      } else {
        lockPC();
      }
    });
  }

  /* ================= DESKTOP CONTEXT MENU ================= */
  function openContextMenu(x, y) {
    closeAllPopups();
    const menu = document.getElementById("context-menu");
    if (!menu) return;
    menu.classList.remove("hidden");
    const mw = menu.offsetWidth || 185;
    const mh = menu.offsetHeight || 210;
    const left = Math.min(window.innerWidth - mw - 8, Math.max(8, x));
    const top = Math.min(window.innerHeight - 44 - mh - 8, Math.max(8, y));
    menu.style.left = left + "px";
    menu.style.top = top + "px";
  }

  function bindGlobalEvents() {
    const desktop = document.getElementById("desktop");

    // Click empty desktop closes popups
    desktop.addEventListener("click", function (e) {
      if (!e.target.closest(".start-menu") && !e.target.closest(".taskbar") &&
          !e.target.closest(".quick-panel") && !e.target.closest(".calendar-popup") &&
          !e.target.closest(".context-menu")) {
        closeAllPopups();
      }
    });

    // Right click on desktop
    desktop.addEventListener("contextmenu", function (e) {
      if (e.target.closest(".os-window") || e.target.closest(".taskbar")) return;
      e.preventDefault();
      openContextMenu(e.clientX, e.clientY);
    });

    // Long press on touch screen for context menu
    let pressTimer = null;
    desktop.addEventListener("touchstart", function (e) {
      if (e.target.closest(".os-window") || e.target.closest(".taskbar") || e.target.closest(".desktop-icon")) return;
      const touch = e.touches[0];
      if (!touch) return;
      pressTimer = setTimeout(function () {
        openContextMenu(touch.clientX, touch.clientY);
      }, 520);
    }, { passive: true });

    ["touchend", "touchmove", "touchcancel"].forEach(function (ev) {
      desktop.addEventListener(ev, function () {
        if (pressTimer) {
          clearTimeout(pressTimer);
          pressTimer = null;
        }
      }, { passive: true });
    });

    // Context menu actions
    document.querySelectorAll(".ctx-item").forEach(function (btn) {
      btn.onclick = function () {
        const action = btn.getAttribute("data-ctx");
        closeAllPopups();
        if (action === "refresh") {
          renderDesktopIcons();
          toast("Desktop refreshed");
        } else if (action === "new-folder") {
          showModal({
            type: "prompt",
            title: "New Folder",
            message: "Desktop folder ka naam likhein:",
            defaultValue: "New Folder"
          }).then(function (name) {
            if (name && name.trim()) {
              fsAPI.createFolder("desktop", name.trim());
              toast("Folder created");
            }
          });
        } else if (action === "new-file") {
          showModal({
            type: "prompt",
            title: "New Text Document",
            message: "File ka naam likhein (.txt):",
            defaultValue: "Notes.txt"
          }).then(function (name) {
            if (name && name.trim()) {
              const fn = name.trim().endsWith(".txt") ? name.trim() : name.trim() + ".txt";
              const node = fsAPI.saveFile("desktop", fn, "");
              openApp("notepad", { fileId: node.id });
            }
          });
        } else if (action === "next-wallpaper") {
          nextWallpaper();
        } else if (action === "cycle-theme") {
          cycleTheme();
        } else if (action === "open-settings") {
          openApp("settings");
        }
      };
    });

    // Taskbar & Menus
    document.getElementById("btn-start").onclick = function (e) {
      e.stopPropagation();
      togglePopup("start-menu");
    };
    document.getElementById("btn-tb-search").onclick = function (e) {
      e.stopPropagation();
      togglePopup("start-menu");
      setTimeout(function () {
        const inp = document.getElementById("start-search");
        if (inp) inp.focus();
      }, 40);
    };
    document.getElementById("start-search").addEventListener("input", function (e) {
      renderStartMenu(e.target.value);
    });
    document.getElementById("btn-quick-panel").onclick = function (e) {
      e.stopPropagation();
      togglePopup("quick-panel");
    };
    document.getElementById("btn-tray-clock").onclick = function (e) {
      e.stopPropagation();
      togglePopup("calendar-popup");
    };
    document.getElementById("btn-show-desktop").onclick = function () {
      closeAllPopups();
      minimizeAllWindows();
    };

    // Quick Panel buttons
    document.querySelectorAll(".qp-chip[data-set-theme]").forEach(function (btn) {
      btn.onclick = function () {
        updateSettings({ theme: btn.getAttribute("data-set-theme") });
      };
    });
    document.getElementById("qp-wallpaper").onclick = nextWallpaper;
    document.getElementById("qp-settings").onclick = function () {
      closeAllPopups();
      openApp("settings");
    };
    document.getElementById("qp-lock").onclick = lockPC;

    // Power buttons
    document.getElementById("btn-power-lock").onclick = lockPC;
    document.getElementById("btn-power-restart").onclick = restartPC;
    document.getElementById("btn-power-shutdown").onclick = shutDownPC;

    // Lock screen unlock
    document.getElementById("btn-unlock").onclick = unlockPC;
    document.getElementById("lock-pin-input").addEventListener("keydown", function (e) {
      if (e.key === "Enter") unlockPC();
    });

    // Calendar navigation
    document.getElementById("cal-prev").onclick = function () {
      state.calDate = new Date(state.calDate.getFullYear(), state.calDate.getMonth() - 1, 1);
      renderCalendar();
    };
    document.getElementById("cal-next").onclick = function () {
      state.calDate = new Date(state.calDate.getFullYear(), state.calDate.getMonth() + 1, 1);
      renderCalendar();
    };

    // Global Keyboard shortcuts for OTG keyboard
    window.addEventListener("keydown", function (e) {
      if (state.modalResolve) {
        if (e.key === "Escape") state.modalResolve();
        return;
      }
      if (state.focusedWinId && state.windows[state.focusedWinId]) {
        const w = state.windows[state.focusedWinId];
        if (!w.minimized && typeof w.onKeyDown === "function") {
          const handled = w.onKeyDown(e);
          if (handled) return;
        }
      }
      if (e.key === "Escape") {
        closeAllPopups();
      }
    });
  }

  /* ================= ANDROID BACK BUTTON HANDLER ================= */
  window.handleAndroidBack = function () {
    if (state.modalResolve) {
      state.modalResolve();
      return true;
    }
    const anyPopupOpen = ["start-menu", "quick-panel", "calendar-popup", "context-menu"].some(function (id) {
      const el = document.getElementById(id);
      return el && !el.classList.contains("hidden");
    });
    if (anyPopupOpen) {
      closeAllPopups();
      return true;
    }
    if (state.focusedWinId && state.windows[state.focusedWinId] && !state.windows[state.focusedWinId].minimized) {
      closeWindow(state.focusedWinId);
      return true;
    }
    return false;
  };

  /* ================= BOOT & INIT ================= */
  function init() {
    applySettings();
    renderDesktopIcons();
    renderStartMenu("");
    bindGlobalEvents();
    updateClock();
    updateBattery();

    setInterval(updateClock, 1000);
    setInterval(updateBattery, 30000);

    setTimeout(function () {
      const boot = document.getElementById("boot-screen");
      if (boot) {
        boot.classList.add("fade-out");
        setTimeout(function () {
          boot.classList.add("hidden");
          if (state.settings.pin) {
            lockPC();
          }
        }, 420);
      }
    }, 950);
  }

  document.addEventListener("DOMContentLoaded", init);

  /* ================= PUBLIC API ================= */
  window.SmartPC = {
    registerApp: registerApp,
    openApp: openApp,
    closeWindow: closeWindow,
    fs: fsAPI,
    toast: toast,
    alert: function (title, message) {
      return showModal({ type: "alert", title: title, message: message });
    },
    confirm: function (title, message, okText) {
      return showModal({ type: "confirm", title: title, message: message, okText: okText || "Yes" });
    },
    prompt: function (title, message, defaultValue, placeholder) {
      return showModal({
        type: "prompt",
        title: title,
        message: message,
        defaultValue: defaultValue || "",
        placeholder: placeholder || ""
      });
    },
    downloadText: downloadText,
    downloadBase64: downloadBase64,
    getSettings: function () {
      return Object.assign({}, state.settings);
    },
    updateSettings: updateSettings,
    wallpapers: WALLPAPERS,
    themes: THEMES,
    nextWallpaper: nextWallpaper,
    cycleTheme: cycleTheme,
    lockPC: lockPC,
    restartPC: restartPC,
    shutDownPC: shutDownPC,
    escapeHtml: escapeHtml,
    todayStr: todayStr,
    uid: uid,
    resetAllData: function () {
      localStorage.clear();
      restartPC();
    }
  };
})();
