/* =========================================================
   SmartPC - Authentic Win7 Simu OS Core
   (BIOS, 4-Orb Boot, Logon, Aero Glass, Live Flyouts,
    Direct Long-Press / 1-Click Mouse, VFS & Window Manager)
   ========================================================= */
(function () {
  "use strict";

  const STORAGE_KEYS = {
    SETTINGS: "smartpc_settings_w7simu_v4",
    FS: "smartpc_fs_v1"
  };

  const WALLPAPERS = ["wp-win7", "wp-nature", "wp-sunset", "wp-night", "wp-classic"];
  const AERO_COLORS = ["sky", "twilight", "sea", "leaf", "ruby", "graphite", "frost"];

  const DEFAULT_SETTINGS = {
    username: "Guest",
    pin: "",
    wallpaper: "wp-win7",
    customWallpaper: "",
    aero: "sky",
    winstyle: "aero",
    showGadgets: false,
    iconSize: "medium",
    showDesktopIcons: true,
    brightness: 100,
    powerPlan: "balanced",
    volume: 80,
    muted: false
  };

  const SYSTEM_FOLDERS = [
    { id: "computer", name: "Computer", iconKey: "files" },
    { id: "desktop", name: "Desktop", iconKey: "folder" },
    { id: "documents", name: "Documents", iconKey: "folder" },
    { id: "pictures", name: "Pictures", iconKey: "file_img" },
    { id: "music", name: "Music", iconKey: "media" },
    { id: "downloads", name: "Downloads", iconKey: "folder" },
    { id: "recycle", name: "Recycle Bin", iconKey: "recycle" }
  ];

  const DESKTOP_MAIN_ORDER = ["recycle", "files", "excel", "tally", "typing"];
  const TASKBAR_PINNED = ["files", "excel", "tally", "typing", "media"];
  const START_PINNED_ORDER = [
    "excel",
    "tally",
    "typing",
    "notepad",
    "calculator",
    "paint",
    "media",
    "sticky",
    "cmd"
  ];

  /* ================= AUTHENTIC WINDOWS 7 SVG ICONS ================= */
  const ICON_SVGS = {
    files:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="3" y="4" width="30" height="21" rx="2" fill="#1e3a5f" stroke="#dceeff" stroke-width="1.4"/>' +
      '<rect x="5" y="6" width="26" height="17" fill="#1a8cff"/>' +
      '<path d="M5,19 C13,13 22,17 31,10 L31,23 L5,23 Z" fill="#6bd6ff" opacity="0.55"/>' +
      '<rect x="14" y="25" width="8" height="4" fill="#94a3b8"/>' +
      '<ellipse cx="18" cy="30.5" rx="9" ry="2.2" fill="#e2e8f0" stroke="#64748b" stroke-width="0.8"/>' +
      "</svg>",

    drive:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M5,19 L10,11 L26,11 L31,19 Z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.2"/>' +
      '<rect x="5" y="19" width="26" height="9" rx="1.5" fill="#e2e8f0" stroke="#475569" stroke-width="1.3"/>' +
      '<rect x="8" y="22.5" width="10" height="2.2" fill="#1d70b8"/>' +
      '<circle cx="27" cy="23.5" r="1.5" fill="#22c55e"/>' +
      "</svg>",

    recycle:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M9,9 L27,9 L24.5,31 L11.5,31 Z" fill="#e0f2fe" fill-opacity="0.86" stroke="#64748b" stroke-width="1.4"/>' +
      '<ellipse cx="18" cy="9" rx="9.5" ry="2.5" fill="#bae6fd" stroke="#475569" stroke-width="1.1"/>' +
      '<line x1="14" y1="12.5" x2="14.7" y2="28.5" stroke="#64748b" stroke-width="1.2"/>' +
      '<line x1="18" y1="12.5" x2="18" y2="28.5" stroke="#64748b" stroke-width="1.2"/>' +
      '<line x1="22" y1="12.5" x2="21.3" y2="28.5" stroke="#64748b" stroke-width="1.2"/>' +
      "</svg>",

    notepad:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="7" y="5" width="22" height="27" rx="1.5" fill="#ffffff" stroke="#5b7a99" stroke-width="1.3"/>' +
      '<rect x="7" y="5" width="22" height="6" fill="#2b88d8"/>' +
      '<circle cx="11.5" cy="5.5" r="1.4" fill="#e2e8f0"/>' +
      '<circle cx="18" cy="5.5" r="1.4" fill="#e2e8f0"/>' +
      '<circle cx="24.5" cy="5.5" r="1.4" fill="#e2e8f0"/>' +
      '<line x1="10.5" y1="15.5" x2="25.5" y2="15.5" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<line x1="10.5" y1="20" x2="25.5" y2="20" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<line x1="10.5" y1="24.5" x2="21" y2="24.5" stroke="#94a3b8" stroke-width="1.4"/>' +
      "</svg>",

    calculator:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="7" y="4" width="22" height="28" rx="2.5" fill="#cbdcf0" stroke="#486a8f" stroke-width="1.4"/>' +
      '<rect x="10" y="7" width="16" height="6.5" rx="1" fill="#e8f6ff" stroke="#7da2ce" stroke-width="1"/>' +
      '<rect x="10" y="16" width="4" height="3.5" rx="0.6" fill="#ffffff" stroke="#7da2ce" stroke-width="0.7"/>' +
      '<rect x="16" y="16" width="4" height="3.5" rx="0.6" fill="#ffffff" stroke="#7da2ce" stroke-width="0.7"/>' +
      '<rect x="22" y="16" width="4" height="3.5" rx="0.6" fill="#93c5fd" stroke="#486a8f" stroke-width="0.7"/>' +
      '<rect x="10" y="21" width="4" height="3.5" rx="0.6" fill="#ffffff" stroke="#7da2ce" stroke-width="0.7"/>' +
      '<rect x="16" y="21" width="4" height="3.5" rx="0.6" fill="#ffffff" stroke="#7da2ce" stroke-width="0.7"/>' +
      '<rect x="22" y="21" width="4" height="3.5" rx="0.6" fill="#93c5fd" stroke="#486a8f" stroke-width="0.7"/>' +
      '<rect x="10" y="26" width="10" height="3.5" rx="0.6" fill="#ffffff" stroke="#7da2ce" stroke-width="0.7"/>' +
      '<rect x="22" y="26" width="4" height="3.5" rx="0.6" fill="#f59e0b" stroke="#b45309" stroke-width="0.7"/>' +
      "</svg>",

    paint:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M18,5 C10.5,5 5,10.5 5,17.5 C5,24.5 10.5,30 17.5,30 C20,30 21.5,28.5 21.5,26.8 C21.5,25.5 20.5,24.5 20.5,23.2 C20.5,21.8 21.8,21 23.5,21 L26,21 C29,21 31,18.8 31,15.8 C31,9.8 25.2,5 18,5 Z" fill="#fffbeb" stroke="#b45309" stroke-width="1.3"/>' +
      '<circle cx="12" cy="14" r="2.3" fill="#ef4444"/>' +
      '<circle cx="17.5" cy="10.5" r="2.3" fill="#eab308"/>' +
      '<circle cx="23.5" cy="12.5" r="2.3" fill="#22c55e"/>' +
      '<circle cx="11.5" cy="20.5" r="2.3" fill="#2563eb"/>' +
      "</svg>",

    media:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<circle cx="18" cy="18" r="14" fill="#1d70b8" stroke="#bae6fd" stroke-width="1.5"/>' +
      '<circle cx="18" cy="18" r="10.5" fill="none" stroke="#ff9800" stroke-width="2.2" stroke-dasharray="20 8"/>' +
      '<polygon points="15,12 25.5,18 15,24" fill="#ffffff"/>' +
      "</svg>",

    settings:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="4" y="6" width="28" height="22" rx="2" fill="#e2effa" stroke="#3c7fb1" stroke-width="1.4"/>' +
      '<rect x="4" y="6" width="28" height="5.5" fill="#1d70b8"/>' +
      '<rect x="8" y="15" width="7" height="3.5" fill="#16a34a"/>' +
      '<rect x="18" y="15" width="10" height="2" fill="#64748b"/>' +
      '<rect x="8" y="21" width="7" height="3.5" fill="#ea580c"/>' +
      '<rect x="18" y="21" width="10" height="2" fill="#64748b"/>' +
      "</svg>",

    personalize:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="4" y="6" width="24" height="18" rx="1.5" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.4"/>' +
      '<polygon points="4,24 14,14 21,20 28,13 28,24" fill="#0369a1"/>' +
      '<path d="M22,25 L31,16 L33,18 L24,27 Z" fill="#f59e0b" stroke="#78350f" stroke-width="0.8"/>' +
      '<circle cx="21" cy="28" r="2.8" fill="#ef4444"/>' +
      "</svg>",

    cmd:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="4" y="6" width="28" height="24" rx="2" fill="#111111" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<rect x="4" y="6" width="28" height="5" fill="#3b82f6"/>' +
      '<text x="8" y="22" fill="#f8fafc" font-family="Consolas,monospace" font-size="10" font-weight="700">C:\\_</text>' +
      "</svg>",

    sticky:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M6,6 L30,6 L30,24 L24,30 L6,30 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.3"/>' +
      '<polygon points="24,24 30,24 24,30" fill="#eab308"/>' +
      '<line x1="10" y1="13" x2="26" y2="13" stroke="#a16207" stroke-width="1.3"/>' +
      '<line x1="10" y1="18" x2="24" y2="18" stroke="#a16207" stroke-width="1.3"/>' +
      "</svg>",

    excel:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="11" y="5" width="20" height="26" rx="1.5" fill="#ffffff" stroke="#15803d" stroke-width="1.4"/>' +
      '<rect x="16" y="9" width="12" height="3" fill="#bbf7d0"/>' +
      '<rect x="16" y="14" width="12" height="3" fill="#dcfce7"/>' +
      '<rect x="16" y="19" width="12" height="3" fill="#bbf7d0"/>' +
      '<rect x="16" y="24" width="12" height="3" fill="#dcfce7"/>' +
      '<rect x="4" y="8" width="16" height="20" rx="1.5" fill="#217346"/>' +
      '<path d="M8.5,13 L15.5,23 M15.5,13 L8.5,23" stroke="#ffffff" stroke-width="2.6" stroke-linecap="square"/>' +
      "</svg>",

    tally:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="5" y="5" width="26" height="26" rx="2" fill="#0d4a5a" stroke="#67e8f9" stroke-width="1.4"/>' +
      '<rect x="9" y="9" width="18" height="4" fill="#fde047"/>' +
      '<rect x="16" y="13" width="4" height="14" fill="#fde047"/>' +
      '<line x1="9" y1="27" x2="27" y2="27" stroke="#67e8f9" stroke-width="1.5"/>' +
      "</svg>",

    typing:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="3" y="9" width="30" height="19" rx="2" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.4"/>' +
      '<rect x="6" y="12.5" width="4" height="3" fill="#f8fafc"/>' +
      '<rect x="11.5" y="12.5" width="4" height="3" fill="#f8fafc"/>' +
      '<rect x="17" y="12.5" width="4" height="3" fill="#f8fafc"/>' +
      '<rect x="22.5" y="12.5" width="4" height="3" fill="#f8fafc"/>' +
      '<rect x="28" y="12.5" width="2.5" height="3" fill="#38bdf8"/>' +
      '<rect x="6" y="17.5" width="4.5" height="3" fill="#f8fafc"/>' +
      '<rect x="12" y="17.5" width="4.5" height="3" fill="#f8fafc"/>' +
      '<rect x="18" y="17.5" width="4.5" height="3" fill="#f8fafc"/>' +
      '<rect x="24" y="17.5" width="6.5" height="3" fill="#f97316"/>' +
      '<rect x="10" y="22.5" width="16" height="2.8" fill="#cbd5e1"/>' +
      "</svg>",

    folder:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M4,8 L14,8 L16.5,11 L32,11 L32,29 L4,29 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.3"/>' +
      '<rect x="4" y="13" width="28" height="16" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/>' +
      "</svg>",

    file_txt:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M8,4 L22,4 L28,10 L28,32 L8,32 Z" fill="#ffffff" stroke="#64748b" stroke-width="1.3"/>' +
      '<polygon points="22,4 22,10 28,10" fill="#cbd5e1"/>' +
      '<line x1="12" y1="15" x2="24" y2="15" stroke="#1d70b8" stroke-width="1.5"/>' +
      '<line x1="12" y1="20" x2="24" y2="20" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<line x1="12" y1="25" x2="20" y2="25" stroke="#94a3b8" stroke-width="1.5"/>' +
      "</svg>",

    file_csv:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M8,4 L22,4 L28,10 L28,32 L8,32 Z" fill="#ffffff" stroke="#15803d" stroke-width="1.3"/>' +
      '<polygon points="22,4 22,10 28,10" fill="#bbf7d0"/>' +
      '<rect x="11" y="14" width="14" height="13" fill="none" stroke="#15803d" stroke-width="1.2"/>' +
      '<line x1="11" y1="18.5" x2="25" y2="18.5" stroke="#15803d" stroke-width="1.1"/>' +
      '<line x1="11" y1="23" x2="25" y2="23" stroke="#15803d" stroke-width="1.1"/>' +
      '<line x1="18" y1="14" x2="18" y2="27" stroke="#15803d" stroke-width="1.1"/>' +
      "</svg>",

    file_img:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="5" y="7" width="26" height="22" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4"/>' +
      '<circle cx="12" cy="13.5" r="2.5" fill="#f59e0b"/>' +
      '<polygon points="7,27 16,17 22,23 25.5,19.5 29,27" fill="#0284c7"/>' +
      "</svg>"
  };

  function getIconSvg(key) {
    return ICON_SVGS[key] || ICON_SVGS.file_txt;
  }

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
        name: "Welcome_Win7.txt",
        type: "file",
        parentId: "documents",
        ext: "txt",
        content:
          "Welcome to SmartPC - Windows 7 Ultimate Edition!\n\n" +
          "Aapke offline apps:\n" +
          "1. SmartPC Excel - Formulas, GST Billing & CSV Export\n" +
          "2. SmartPC Tally - Company, Ledgers, Vouchers (F4-F9), GST Invoice, P&L & Balance Sheet\n" +
          "3. Sonma Typing - English & Hindi Typing Test, Live WPM & Accuracy\n" +
          "4. Windows 7 Tools - Computer, Control Panel, Personalize (Aero Colors & Wallpapers), Command Prompt, Sticky Notes, Notepad, Calculator, Paint & Media Player",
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
    fsListeners: [],
    showingAllPrograms: false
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
    }, duration || 2400);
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
        cleanup(opts.type === "prompt" ? inputEl.value : true);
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
    getAll: function () {
      return state.fs.slice();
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
      return state.fs.find(function (item) { return item.id === id; }) || null;
    },
    createFolder: function (parentId, name) {
      const clean = String(name || "New Folder").trim() || "New Folder";
      const target = parentId === "computer" ? "documents" : (parentId || "documents");
      const node = {
        id: uid("fld"),
        name: clean,
        type: "folder",
        parentId: target,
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
      const target = parentId === "computer" ? "documents" : (parentId || "documents");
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
        return n.parentId === target && n.type === "file" && n.name.toLowerCase() === clean.toLowerCase();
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
        parentId: target,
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
        SYSTEM_FOLDERS.some(function (f) { return f.id === target && f.id !== "computer"; }) ||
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

  /* ================= EXPORT TO PHONE DOWNLOADS ================= */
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

  /* ================= SETTINGS, BRIGHTNESS, VOLUME & GADGETS ================= */
  function applyMediaVolume() {
    const effective = state.settings.muted ? 0 : Math.max(0, Math.min(1, (Number(state.settings.volume) || 0) / 100));
    document.querySelectorAll("audio, video").forEach(function (el) {
      try {
        el.volume = effective;
        el.muted = !!state.settings.muted;
      } catch (e) {}
    });
  }

  function updateContextDots() {
    const size = state.settings.iconSize || "medium";
    const show = state.settings.showDesktopIcons !== false;
    ["large", "medium", "small"].forEach(function (sz) {
      const el = document.querySelector('[data-dot="' + sz + '"]');
      if (el) el.innerHTML = size === sz ? "&#x2022;" : "";
    });
    const showEl = document.querySelector('[data-dot="show"]');
    if (showEl) showEl.innerHTML = show ? "&#x2713;" : "";
  }

  function applySettings() {
    document.body.setAttribute("data-wallpaper", state.settings.wallpaper || "wp-win7");
    document.body.setAttribute("data-aero", state.settings.aero || "sky");
    document.body.setAttribute("data-winstyle", state.settings.winstyle || "aero");
    document.body.setAttribute("data-iconsize", state.settings.iconSize || "medium");

    const desktop = document.getElementById("desktop");
    if (desktop) {
      if (state.settings.customWallpaper) {
        desktop.style.backgroundImage = "url('" + state.settings.customWallpaper + "')";
      } else {
        desktop.style.backgroundImage = "";
      }
    }

    const iconsGrid = document.getElementById("desktop-icons");
    if (iconsGrid) {
      iconsGrid.classList.toggle("hidden", state.settings.showDesktopIcons === false);
    }

    const gadgets = document.getElementById("desktop-gadgets");
    if (gadgets) {
      gadgets.classList.toggle("hidden", !state.settings.showGadgets);
    }

    // Live Brightness Overlay
    const bright = Math.max(35, Math.min(100, Number(state.settings.brightness) || 100));
    const dimOverlay = document.getElementById("brightness-overlay");
    if (dimOverlay) {
      const dimOpacity = ((100 - bright) / 65) * 0.62;
      dimOverlay.style.opacity = String(Math.max(0, Math.min(0.65, dimOpacity)));
    }
    const bSlider = document.getElementById("brightness-slider");
    const bVal = document.getElementById("bright-val");
    if (bSlider) bSlider.value = String(bright);
    if (bVal) bVal.textContent = bright + "%";

    // Power Plan Radio
    document.querySelectorAll('input[name="powerplan"]').forEach(function (r) {
      r.checked = r.value === (state.settings.powerPlan || "balanced");
    });

    // Volume Mixer UI
    const vol = Math.max(0, Math.min(100, Number(state.settings.volume != null ? state.settings.volume : 80)));
    const vSlider = document.getElementById("volume-slider");
    const vVal = document.getElementById("vol-val");
    const vMute = document.getElementById("btn-vol-mute");
    if (vSlider) vSlider.value = String(vol);
    if (vVal) vVal.textContent = state.settings.muted ? "Mute" : String(vol);
    if (vMute) vMute.classList.toggle("muted", !!state.settings.muted);
    applyMediaVolume();

    // Username
    const uname = state.settings.username || "Guest";
    const lUser = document.getElementById("lock-username");
    if (lUser) lUser.textContent = uname;

    updateContextDots();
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
    toast("Desktop background changed");
  }

  function toggleGadgets(forceState) {
    const next = typeof forceState === "boolean" ? forceState : !state.settings.showGadgets;
    updateSettings({ showGadgets: next });
    toast(next ? "Desktop Gadgets enabled" : "Desktop Gadgets hidden");
  }

  /* ================= POPUPS & TRAY FLYOUTS ================= */
  const ALL_POPUPS = [
    "start-menu",
    "ac-popup",
    "battery-popup",
    "volume-popup",
    "calendar-popup",
    "context-menu",
    "power-flyout",
    "ctx-sub-view",
    "ctx-sub-new"
  ];

  function closeAllPopups() {
    ALL_POPUPS.forEach(function (id) {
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
        state.showingAllPrograms = false;
        const search = document.getElementById("start-search");
        if (search) search.value = "";
        renderStartMenu("");
      } else if (id === "calendar-popup") {
        renderCalendar();
      } else if (id === "battery-popup") {
        updateBattery();
      }
    }
  }

  /* ================= APP REGISTRY & CLEAN DESKTOP ICONS ================= */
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

    // Keep desktop clean like Win7 Simu: Recycle Bin, Computer + Office Suite (Excel, Tally, Typing)
    DESKTOP_MAIN_ORDER.forEach(function (appId) {
      const app = state.apps[appId];
      if (!app) return;
      const item = document.createElement("div");
      item.className = "desktop-icon";
      item.innerHTML =
        '<div class="desktop-icon-glyph">' + getIconSvg(app.id) + "</div>" +
        '<div class="desktop-icon-label">' + escapeHtml(app.title) + "</div>";
      item.onclick = function (e) {
        e.stopPropagation();
        closeAllPopups();
        openApp(app.id);
      };
      grid.appendChild(item);
    });

    // User files/folders created on Desktop
    const desktopNodes = fsAPI.list("desktop");
    desktopNodes.forEach(function (node) {
      const item = document.createElement("div");
      item.className = "desktop-icon";
      const iconKey =
        node.type === "folder"
          ? "folder"
          : node.ext === "csv"
          ? "file_csv"
          : node.ext === "png" || node.ext === "jpg"
          ? "file_img"
          : "file_txt";
      item.innerHTML =
        '<div class="desktop-icon-glyph">' + getIconSvg(iconKey) + "</div>" +
        '<div class="desktop-icon-label">' + escapeHtml(node.name) + "</div>";
      item.onclick = function (e) {
        e.stopPropagation();
        closeAllPopups();
        fsAPI.openNode(node);
      };
      grid.appendChild(item);
    });
  }

  function makeStartProgBtn(iconKey, label, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "w7-prog-item";
    btn.innerHTML =
      '<span class="w7-prog-icon">' + getIconSvg(iconKey) + "</span>" +
      "<span>" + escapeHtml(label) + "</span>";
    btn.onclick = onClick;
    return btn;
  }

  function renderStartMenu(filterText) {
    const pinnedEl = document.getElementById("start-pinned-list");
    const allEl = document.getElementById("start-all-list");
    const allBtn = document.getElementById("btn-all-programs");
    const allLabel = document.getElementById("all-prog-label");
    if (!pinnedEl || !allEl) return;

    const q = String(filterText || "").trim().toLowerCase();
    pinnedEl.innerHTML = "";
    allEl.innerHTML = "";

    if (q) {
      pinnedEl.classList.remove("hidden");
      allEl.classList.add("hidden");
      if (allBtn) allBtn.classList.add("hidden");

      const matchedApps = state.appOrder
        .map(function (id) { return state.apps[id]; })
        .filter(function (app) {
          return app && (app.title.toLowerCase().includes(q) || (app.keywords || "").toLowerCase().includes(q));
        });

      const matchedFiles = state.fs.filter(function (node) {
        return node.parentId !== "recycle" && node.name.toLowerCase().includes(q);
      });

      if (matchedApps.length === 0 && matchedFiles.length === 0) {
        pinnedEl.innerHTML = '<div style="padding:10px;font-size:11.5px;color:#666666;">No items match your search.</div>';
        return;
      }

      matchedApps.forEach(function (app) {
        pinnedEl.appendChild(
          makeStartProgBtn(app.id, app.title, function () {
            closeAllPopups();
            openApp(app.id);
          })
        );
      });

      matchedFiles.forEach(function (node) {
        const key = node.type === "folder" ? "folder" : (node.ext === "csv" ? "file_csv" : "file_txt");
        pinnedEl.appendChild(
          makeStartProgBtn(key, node.name, function () {
            closeAllPopups();
            fsAPI.openNode(node);
          })
        );
      });
      return;
    }

    if (allBtn) allBtn.classList.remove("hidden");

    START_PINNED_ORDER.forEach(function (id) {
      const app = state.apps[id];
      if (!app) return;
      pinnedEl.appendChild(
        makeStartProgBtn(app.id, app.title, function () {
          closeAllPopups();
          openApp(app.id);
        })
      );
    });

    const sortedApps = state.appOrder
      .map(function (id) { return state.apps[id]; })
      .filter(Boolean)
      .sort(function (a, b) { return a.title.localeCompare(b.title); });

    sortedApps.forEach(function (app) {
      allEl.appendChild(
        makeStartProgBtn(app.id, app.title, function () {
          closeAllPopups();
          openApp(app.id);
        })
      );
    });

    pinnedEl.classList.toggle("hidden", state.showingAllPrograms);
    allEl.classList.toggle("hidden", !state.showingAllPrograms);
    if (allLabel) {
      allLabel.textContent = state.showingAllPrograms ? "Back" : "All Programs";
    }
    const arrow = allBtn ? allBtn.querySelector(".w7-all-arrow") : null;
    if (arrow) {
      arrow.innerHTML = state.showingAllPrograms ? "&#x25C2;" : "&#x25B8;";
    }
  }

  /* ================= WINDOW MANAGER ================= */
  function openApp(appId, launchParams) {
    const app = state.apps[appId];
    if (!app) {
      toast("Program not found: " + appId);
      return null;
    }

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
    const layerH = layer.clientHeight || (window.innerHeight - 40);

    const winId = uid("win");
    const offset = (state.windowOrder.length % 5) * 18;
    const defaultW = Math.min(app.width || 620, layerW - 16);
    const defaultH = Math.min(app.height || 340, layerH - 12);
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
      '    <span class="win-title-icon">' + getIconSvg(app.id) + "</span>" +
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

    const titlebar = el.querySelector(".win-titlebar");
    titlebar.addEventListener("dblclick", function () {
      toggleMaximize(winId);
    });
    setupDrag(titlebar, el, winObj);
    setupResize(el.querySelector(".win-resize-handle"), el, winObj);

    if (app.defaultMaximized || layerH < 325) {
      winObj.maximized = true;
      el.classList.add("maximized");
    }

    focusWindow(winId);
    renderTaskbar();

    try {
      const api = app.mount(winObj.bodyEl, winObj, launchParams || {});
      if (api && typeof api.onClose === "function") winObj.onClose = api.onClose;
      if (api && typeof api.onKeyDown === "function") winObj.onKeyDown = api.onKeyDown;
      if (api && typeof api.onRelaunch === "function") winObj.onRelaunch = api.onRelaunch;
      applyMediaVolume();
    } catch (err) {
      winObj.bodyEl.innerHTML =
        '<div style="padding:16px;color:#c62828;">App load error: ' + escapeHtml(err.message) + "</div>";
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
      const maxT = (layer.clientHeight || window.innerHeight - 40) - 34;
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

    const renderedWinIds = new Set();

    TASKBAR_PINNED.forEach(function (appId) {
      const app = state.apps[appId];
      if (!app) return;
      const runningId = state.windowOrder.find(function (wid) {
        return state.windows[wid] && state.windows[wid].appId === appId;
      });
      const w = runningId ? state.windows[runningId] : null;
      if (runningId) renderedWinIds.add(runningId);

      const isActive = !!(w && state.focusedWinId === runningId && !w.minimized);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.title = app.title;
      btn.className = "tb-app-btn" + (w ? " running" : "") + (isActive ? " active" : "");
      btn.innerHTML = '<span class="tb-app-icon">' + getIconSvg(app.id) + "</span>";
      btn.onclick = function () {
        closeAllPopups();
        if (!w) {
          openApp(app.id);
        } else if (w.minimized) {
          w.minimized = false;
          w.el.classList.remove("minimized");
          focusWindow(runningId);
        } else if (state.focusedWinId === runningId) {
          minimizeWindow(runningId);
        } else {
          focusWindow(runningId);
        }
      };
      wrap.appendChild(btn);
    });

    state.windowOrder.forEach(function (id) {
      if (renderedWinIds.has(id)) return;
      const w = state.windows[id];
      if (!w) return;
      const isActive = state.focusedWinId === id && !w.minimized;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.title = w.title;
      btn.className = "tb-app-btn running" + (isActive ? " active" : "");
      btn.innerHTML =
        '<span class="tb-app-icon">' + getIconSvg(w.appId) + "</span>" +
        "<span>" + escapeHtml(w.title) + "</span>";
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

  /* ================= CLOCK, ANALOG GADGET, CALENDAR & BATTERY ================= */
  function updateClock() {
    const now = new Date();
    const hours = now.getHours();
    const mins = now.getMinutes();
    const secs = now.getSeconds();
    const minsStr = String(mins).padStart(2, "0");
    const secsStr = String(secs).padStart(2, "0");
    const h24 = String(hours).padStart(2, "0");

    const timeTray = h24 + ":" + minsStr;
    const dateShort = todayStr();
    const dateLong = now.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    const dateGadget = now.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });

    const elTrayClock = document.getElementById("tray-clock");
    const elTrayDate = document.getElementById("tray-date");
    const elCalClock = document.getElementById("cal-clock-big");
    const elCalDate = document.getElementById("cal-date-big");
    const elGDate = document.getElementById("gadget-date");

    if (elTrayClock) elTrayClock.textContent = timeTray;
    if (elTrayDate) elTrayDate.textContent = dateShort;
    if (elCalClock) elCalClock.textContent = h24 + ":" + minsStr + ":" + secsStr;
    if (elCalDate) elCalDate.textContent = dateLong;
    if (elGDate) elGDate.textContent = dateGadget;

    const hrDeg = (hours % 12) * 30 + mins * 0.5;
    const minDeg = mins * 6 + secs * 0.1;
    const secDeg = secs * 6;
    const hEl = document.getElementById("gadget-hour");
    const mEl = document.getElementById("gadget-min");
    const sEl = document.getElementById("gadget-sec");
    if (hEl) hEl.setAttribute("transform", "rotate(" + hrDeg + " 50 50)");
    if (mEl) mEl.setAttribute("transform", "rotate(" + minDeg + " 50 50)");
    if (sEl) sEl.setAttribute("transform", "rotate(" + secDeg + " 50 50)");
  }

  function updateBattery() {
    let pct = 100;
    if (window.AndroidBridge && typeof window.AndroidBridge.getBatteryLevel === "function") {
      try {
        pct = window.AndroidBridge.getBatteryLevel();
      } catch (e) {}
    }
    pct = Math.max(1, Math.min(100, Number(pct) || 100));

    const popPct = document.getElementById("batt-pop-pct");
    const popFill = document.getElementById("batt-pop-fill");
    const trayBar = document.getElementById("tray-batt-bar");
    const gb = document.getElementById("gadget-batt");
    const gfill = document.getElementById("gadget-batt-fill");

    if (popPct) popPct.textContent = pct + "% remaining";
    if (popFill) {
      const h = Math.round((pct / 100) * 17);
      popFill.setAttribute("y", String(24 - h));
      popFill.setAttribute("height", String(h));
      popFill.setAttribute("fill", pct <= 20 ? "#ef4444" : "#22c55e");
    }
    if (trayBar) {
      const th = Math.max(2, Math.round((pct / 100) * 10));
      trayBar.setAttribute("y", String(16 - th));
      trayBar.setAttribute("height", String(th));
      trayBar.setAttribute("fill", pct <= 20 ? "#fca5a5" : "#86efac");
    }
    if (gb) gb.textContent = pct + "%";
    if (gfill) gfill.style.width = pct + "%";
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
      daysEl.appendChild(document.createElement("div"));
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

  /* ================= LOGON / LOCK / RESTART / SHUTDOWN ================= */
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
    location.reload();
  }

  function shutDownPC() {
    closeAllPopups();
    showModal({
      type: "confirm",
      title: "Shut down Windows",
      message: "Kya aap SmartPC Windows 7 band karna chahte hain?",
      okText: "Shut down"
    }).then(function (ok) {
      if (!ok) return;
      if (window.AndroidBridge && typeof window.AndroidBridge.exitApp === "function") {
        window.AndroidBridge.exitApp();
      } else {
        lockPC();
      }
    });
  }

  /* ================= DESKTOP CONTEXT MENU (NO RING, 1-CLICK MOUSE) ================= */
  function openContextMenu(x, y) {
    closeAllPopups();
    const menu = document.getElementById("context-menu");
    if (!menu) return;
    updateContextDots();
    menu.classList.remove("hidden");

    const mw = menu.offsetWidth || 192;
    const mh = menu.offsetHeight || 220;
    const left = Math.min(window.innerWidth - mw - 6, Math.max(6, x));
    const top = Math.min(window.innerHeight - 40 - mh - 6, Math.max(6, y));
    menu.style.left = left + "px";
    menu.style.top = top + "px";

    // Flip submenus to the left if near right edge
    const openLeft = left + mw + 172 > window.innerWidth;
    ["ctx-sub-view", "ctx-sub-new"].forEach(function (sid) {
      const sub = document.getElementById(sid);
      if (sub) {
        sub.classList.add("hidden");
        sub.classList.toggle("open-left", openLeft);
      }
    });
  }

  function bindGlobalEvents() {
    const desktop = document.getElementById("desktop");

    // Click empty desktop closes popups
    desktop.addEventListener("click", function (e) {
      if (!e.target.closest(".start-menu") && !e.target.closest(".taskbar") &&
          !e.target.closest(".w7-tray-flyout") && !e.target.closest(".context-menu")) {
        closeAllPopups();
      }
    });

    // Mouse: Instant single right-click opens context menu immediately
    desktop.addEventListener("contextmenu", function (e) {
      if (e.target.closest(".os-window") || e.target.closest(".taskbar")) return;
      e.preventDefault();
      openContextMenu(e.clientX, e.clientY);
    });

    // Touch: Clean direct long-press (NO ring animation)
    let pressTimer = null;
    desktop.addEventListener("touchstart", function (e) {
      if (e.target.closest(".os-window") || e.target.closest(".taskbar") ||
          e.target.closest(".desktop-icon") || e.target.closest(".w7-gadgets") ||
          e.target.closest(".context-menu") || e.target.closest(".start-menu") ||
          e.target.closest(".w7-tray-flyout")) return;
      const touch = e.touches[0];
      if (!touch) return;
      const tx = touch.clientX;
      const ty = touch.clientY;
      pressTimer = setTimeout(function () {
        pressTimer = null;
        openContextMenu(tx, ty);
      }, 380);
    }, { passive: true });

    ["touchend", "touchmove", "touchcancel"].forEach(function (ev) {
      desktop.addEventListener(ev, function () {
        if (pressTimer) {
          clearTimeout(pressTimer);
          pressTimer = null;
        }
      }, { passive: true });
    });

    // Context Menu Submenu toggles (works on both mouse hover and touch tap)
    document.querySelectorAll("[data-sub-toggle]").forEach(function (btn) {
      const key = btn.getAttribute("data-sub-toggle");
      const subId = "ctx-sub-" + key;
      const otherId = key === "view" ? "ctx-sub-new" : "ctx-sub-view";

      btn.addEventListener("mouseenter", function () {
        const sub = document.getElementById(subId);
        const other = document.getElementById(otherId);
        if (other) other.classList.add("hidden");
        if (sub) sub.classList.remove("hidden");
      });

      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const sub = document.getElementById(subId);
        const other = document.getElementById(otherId);
        if (other) other.classList.add("hidden");
        if (sub) sub.classList.toggle("hidden");
      });
    });

    // Context Menu Actions
    document.querySelectorAll(".ctx-item[data-ctx]").forEach(function (btn) {
      btn.onclick = function () {
        const action = btn.getAttribute("data-ctx");
        closeAllPopups();
        if (action === "view-large") {
          updateSettings({ iconSize: "large", showDesktopIcons: true });
        } else if (action === "view-medium") {
          updateSettings({ iconSize: "medium", showDesktopIcons: true });
        } else if (action === "view-small") {
          updateSettings({ iconSize: "small", showDesktopIcons: true });
        } else if (action === "toggle-icons") {
          updateSettings({ showDesktopIcons: state.settings.showDesktopIcons === false });
        } else if (action === "refresh") {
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
              toast("New folder created");
            }
          });
        } else if (action === "new-file") {
          showModal({
            type: "prompt",
            title: "New Text Document",
            message: "File ka naam likhein (.txt):",
            defaultValue: "New Text Document.txt"
          }).then(function (name) {
            if (name && name.trim()) {
              const fn = name.trim().endsWith(".txt") ? name.trim() : name.trim() + ".txt";
              const node = fsAPI.saveFile("desktop", fn, "");
              openApp("notepad", { fileId: node.id });
            }
          });
        } else if (action === "open-display") {
          togglePopup("battery-popup");
        } else if (action === "toggle-gadgets") {
          toggleGadgets();
        } else if (action === "open-personalize") {
          openApp("personalize");
        }
      };
    });

    // Start Orb
    document.getElementById("btn-start").onclick = function (e) {
      e.stopPropagation();
      togglePopup("start-menu");
    };

    // All Programs toggle
    document.getElementById("btn-all-programs").onclick = function (e) {
      e.stopPropagation();
      state.showingAllPrograms = !state.showingAllPrograms;
      renderStartMenu("");
    };

    // Start Menu Search
    const searchInput = document.getElementById("start-search");
    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        renderStartMenu(e.target.value);
      });
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          const first = document.querySelector("#start-pinned-list .w7-prog-item");
          if (first) {
            e.preventDefault();
            first.click();
          }
        }
      });
    }

    // Start Menu Right Glass Places
    document.querySelectorAll("[data-start-place]").forEach(function (btn) {
      btn.onclick = function () {
        const place = btn.getAttribute("data-start-place");
        closeAllPopups();
        if (place === "documents") openApp("files", { folderId: "documents" });
        else if (place === "pictures") openApp("files", { folderId: "pictures" });
        else if (place === "music") openApp("files", { folderId: "music" });
        else if (place === "computer") openApp("files", { folderId: "computer" });
        else if (place === "control") openApp("settings");
        else if (place === "personalize") openApp("personalize");
        else if (place === "cmd") openApp("cmd");
        else if (place === "help") {
          showModal({
            type: "alert",
            title: "SmartPC Windows 7 Help",
            message:
              "• Desktop par mouse se 1 right-click (ya touch long-press) se View, Refresh, New, Gadgets aur Personalize khulta hai.\n" +
              "• Battery icon se Screen Brightness aur Power Plan badal sakte hain.\n" +
              "• Start Menu ya Taskbar se Excel, Tally GST aur Sonma Typing 1 click mein chalayein."
          });
        }
      };
    });

    // Shut down split button & flyout
    document.getElementById("btn-power-shutdown").onclick = shutDownPC;
    document.getElementById("btn-power-arrow").onclick = function (e) {
      e.stopPropagation();
      const pf = document.getElementById("power-flyout");
      if (pf) pf.classList.toggle("hidden");
    };
    document.getElementById("btn-power-lock").onclick = lockPC;
    document.getElementById("btn-power-logoff").onclick = function () {
      toast("Logging off...");
      lockPC();
    };
    document.getElementById("btn-power-restart").onclick = restartPC;

    // Gadget close button
    const btnCloseGadgets = document.getElementById("btn-close-gadgets");
    if (btnCloseGadgets) {
      btnCloseGadgets.onclick = function (e) {
        e.stopPropagation();
        toggleGadgets(false);
      };
    }

    // Tray Flyout Triggers (Action Center Flag, Battery, Volume, Clock, Show Desktop)
    document.getElementById("btn-tray-ac").onclick = function (e) {
      e.stopPropagation();
      togglePopup("ac-popup");
    };
    document.getElementById("btn-tray-batt").onclick = function (e) {
      e.stopPropagation();
      togglePopup("battery-popup");
    };
    document.getElementById("btn-tray-vol").onclick = function (e) {
      e.stopPropagation();
      togglePopup("volume-popup");
    };
    document.getElementById("btn-tray-clock").onclick = function (e) {
      e.stopPropagation();
      togglePopup("calendar-popup");
    };
    document.getElementById("btn-show-desktop").onclick = function () {
      closeAllPopups();
      minimizeAllWindows();
    };

    // Action Center Links
    document.querySelectorAll("[data-ac]").forEach(function (btn) {
      btn.onclick = function () {
        const target = btn.getAttribute("data-ac");
        closeAllPopups();
        if (target === "control") openApp("settings");
        else openApp(target);
      };
    });

    // Battery Flyout Controls (Live Brightness Slider & Power Plans)
    const brightSlider = document.getElementById("brightness-slider");
    if (brightSlider) {
      brightSlider.addEventListener("input", function () {
        updateSettings({ brightness: Number(brightSlider.value) || 100 });
      });
    }
    document.querySelectorAll('input[name="powerplan"]').forEach(function (r) {
      r.onchange = function () {
        if (!r.checked) return;
        const plan = r.value;
        const nextBright = plan === "saver" ? 70 : 100;
        updateSettings({ powerPlan: plan, brightness: nextBright });
      };
    });

    // Volume Flyout Controls
    const volSlider = document.getElementById("volume-slider");
    if (volSlider) {
      volSlider.addEventListener("input", function () {
        const v = Number(volSlider.value) || 0;
        updateSettings({ volume: v, muted: v === 0 });
      });
    }
    const muteBtn = document.getElementById("btn-vol-mute");
    if (muteBtn) {
      muteBtn.onclick = function () {
        updateSettings({ muted: !state.settings.muted });
      };
    }

    // Lock Screen controls (1-click on Avatar OR Log on button)
    const avatarBtn = document.getElementById("btn-avatar-logon");
    if (avatarBtn) {
      avatarBtn.onclick = function () {
        if (!state.settings.pin) {
          unlockPC();
        } else {
          const inp = document.getElementById("lock-pin-input");
          if (inp) inp.focus();
        }
      };
    }
    document.getElementById("btn-unlock").onclick = unlockPC;
    document.getElementById("lock-pin-input").addEventListener("keydown", function (e) {
      if (e.key === "Enter") unlockPC();
    });
    const lockShut = document.getElementById("btn-lock-shutdown");
    if (lockShut) lockShut.onclick = shutDownPC;

    // Calendar navigation
    document.getElementById("cal-prev").onclick = function () {
      state.calDate = new Date(state.calDate.getFullYear(), state.calDate.getMonth() - 1, 1);
      renderCalendar();
    };
    document.getElementById("cal-next").onclick = function () {
      state.calDate = new Date(state.calDate.getFullYear(), state.calDate.getMonth() + 1, 1);
      renderCalendar();
    };

    // OTG Keyboard forwarding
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
    const anyPopupOpen = ALL_POPUPS.some(function (id) {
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

  /* ================= BIOS -> 4-ORB BOOT -> LOGON SEQUENCE ================= */
  function runBootSequence() {
    const bios = document.getElementById("bios-screen");
    const biosText = document.getElementById("bios-text");
    const boot = document.getElementById("boot-screen");
    let skipped = false;

    const lines = [
      "SmartPC BIOS v4.9.0 - Windows 7 Simulator",
      "Copyright (C) SmartPC Systems. All Rights Reserved.",
      "",
      "Main Processor : Octa-Core 64-bit Mobile CPU",
      "Memory Testing : 8192M OK",
      "Detecting Primary Master ... Local Disk (C:) 128 GB",
      "Detecting Secondary Slave ... Data & Export (D:) 64 GB",
      "USB OTG Keyboard & Mouse ... Ready",
      "",
      "Booting from Local Disk (C:)..."
    ];

    function startWin7Boot() {
      if (skipped) return;
      skipped = true;
      if (bios) bios.classList.add("hidden");
      if (boot) boot.classList.remove("hidden");

      setTimeout(function () {
        if (boot) {
          boot.classList.add("fade-out");
          setTimeout(function () {
            boot.classList.add("hidden");
            lockPC();
          }, 360);
        }
      }, 1950);
    }

    if (bios) {
      bios.onclick = startWin7Boot;
    }

    let idx = 0;
    const stepTimer = setInterval(function () {
      if (skipped) {
        clearInterval(stepTimer);
        return;
      }
      if (idx < lines.length) {
        if (biosText) biosText.textContent += lines[idx] + "\n";
        idx++;
      } else {
        clearInterval(stepTimer);
        setTimeout(startWin7Boot, 260);
      }
    }, 115);
  }

  /* ================= INIT ================= */
  function init() {
    applySettings();
    renderDesktopIcons();
    renderStartMenu("");
    renderTaskbar();
    bindGlobalEvents();
    updateClock();
    updateBattery();

    setInterval(updateClock, 1000);
    setInterval(updateBattery, 30000);

    runBootSequence();
  }

  document.addEventListener("DOMContentLoaded", init);

  /* ================= PUBLIC API ================= */
  window.SmartPC = {
    registerApp: registerApp,
    openApp: openApp,
    closeWindow: closeWindow,
    getIconSvg: getIconSvg,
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
    aeroColors: AERO_COLORS,
    nextWallpaper: nextWallpaper,
    toggleGadgets: toggleGadgets,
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
