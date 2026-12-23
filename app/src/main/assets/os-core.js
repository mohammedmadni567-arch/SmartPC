/* =========================================================
   SmartPC - Authentic Windows 10 OS Core, Icons & Window Mgr
   ========================================================= */
(function () {
  "use strict";

  const STORAGE_KEYS = {
    SETTINGS: "smartpc_settings_w10_v2",
    FS: "smartpc_fs_v1"
  };

  const WALLPAPERS = ["wp-win10", "wp-win10-light", "wp-blue", "wp-teal", "wp-dark"];

  const DEFAULT_SETTINGS = {
    username: "SmartPC User",
    pin: "",
    wallpaper: "wp-win10",
    customWallpaper: ""
  };

  const SYSTEM_FOLDERS = [
    { id: "desktop", name: "Desktop", iconKey: "files" },
    { id: "documents", name: "Documents", iconKey: "folder" },
    { id: "downloads", name: "Downloads", iconKey: "folder" },
    { id: "pictures", name: "Pictures", iconKey: "file_img" },
    { id: "recycle", name: "Recycle Bin", iconKey: "recycle" }
  ];

  const TASKBAR_PINNED = ["files", "excel", "tally", "typing"];

  /* ================= AUTHENTIC WINDOWS 10 SVG ICONS ================= */
  const ICON_SVGS = {
    files:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="3" y="5" width="30" height="20" rx="1.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>' +
      '<rect x="5" y="7" width="26" height="16" fill="#0078d7"/>' +
      '<polygon points="5,23 19,11 31,23" fill="#28a8ea" opacity="0.65"/>' +
      '<rect x="14" y="25" width="8" height="4" fill="#94a3b8"/>' +
      '<rect x="10" y="29" width="16" height="2.5" rx="1" fill="#e2e8f0"/>' +
      "</svg>",

    recycle:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M9,10 L27,10 L25,31 L11,31 Z" fill="#dbeafe" fill-opacity="0.88" stroke="#64748b" stroke-width="1.5"/>' +
      '<rect x="7" y="7" width="22" height="3.2" rx="1" fill="#94a3b8" stroke="#475569" stroke-width="1"/>' +
      '<rect x="14" y="4.5" width="8" height="2.5" rx="1" fill="#64748b"/>' +
      '<line x1="14" y1="13" x2="14.6" y2="28" stroke="#64748b" stroke-width="1.3"/>' +
      '<line x1="18" y1="13" x2="18" y2="28" stroke="#64748b" stroke-width="1.3"/>' +
      '<line x1="22" y1="13" x2="21.4" y2="28" stroke="#64748b" stroke-width="1.3"/>' +
      "</svg>",

    notepad:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="7" y="5" width="22" height="27" rx="1" fill="#ffffff" stroke="#64748b" stroke-width="1.4"/>' +
      '<rect x="7" y="5" width="22" height="6" fill="#0078d7"/>' +
      '<circle cx="11.5" cy="5.5" r="1.4" fill="#cbd5e1"/>' +
      '<circle cx="18" cy="5.5" r="1.4" fill="#cbd5e1"/>' +
      '<circle cx="24.5" cy="5.5" r="1.4" fill="#cbd5e1"/>' +
      '<line x1="11" y1="15.5" x2="25" y2="15.5" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<line x1="11" y1="20" x2="25" y2="20" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<line x1="11" y1="24.5" x2="21" y2="24.5" stroke="#94a3b8" stroke-width="1.5"/>' +
      "</svg>",

    calculator:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="7" y="4" width="22" height="28" rx="1.5" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/>' +
      '<rect x="10" y="7" width="16" height="6" fill="#bae6fd"/>' +
      '<rect x="10" y="15.5" width="4" height="3.5" fill="#e2e8f0"/>' +
      '<rect x="16" y="15.5" width="4" height="3.5" fill="#e2e8f0"/>' +
      '<rect x="22" y="15.5" width="4" height="3.5" fill="#38bdf8"/>' +
      '<rect x="10" y="20.5" width="4" height="3.5" fill="#e2e8f0"/>' +
      '<rect x="16" y="20.5" width="4" height="3.5" fill="#e2e8f0"/>' +
      '<rect x="22" y="20.5" width="4" height="3.5" fill="#38bdf8"/>' +
      '<rect x="10" y="25.5" width="10" height="3.5" fill="#e2e8f0"/>' +
      '<rect x="22" y="25.5" width="4" height="3.5" fill="#0078d7"/>' +
      "</svg>",

    paint:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M18,5 C10.5,5 5,10.5 5,17.5 C5,24.5 10.5,30 17.5,30 C20,30 21.5,28.5 21.5,26.8 C21.5,25.5 20.5,24.5 20.5,23.2 C20.5,21.8 21.8,21 23.5,21 L26,21 C29,21 31,18.8 31,15.8 C31,9.8 25.2,5 18,5 Z" fill="#fef3c7" stroke="#b45309" stroke-width="1.4"/>' +
      '<circle cx="12" cy="14" r="2.3" fill="#ef4444"/>' +
      '<circle cx="17.5" cy="10.5" r="2.3" fill="#eab308"/>' +
      '<circle cx="23.5" cy="12.5" r="2.3" fill="#22c55e"/>' +
      '<circle cx="11.5" cy="20.5" r="2.3" fill="#3b82f6"/>' +
      "</svg>",

    media:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<circle cx="18" cy="18" r="13.5" fill="#0078d7" stroke="#bae6fd" stroke-width="1.5"/>' +
      '<polygon points="14.5,11.5 26,18 14.5,24.5" fill="#ffffff"/>' +
      "</svg>",

    settings:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<path d="M15.6,4 L20.4,4 L21.2,8.1 C22.3,8.5 23.3,9 24.2,9.7 L28.1,8.3 L30.5,12.5 L27.3,15.2 C27.5,16.1 27.6,17 27.6,18 C27.6,19 27.5,19.9 27.3,20.8 L30.5,23.5 L28.1,27.7 L24.2,26.3 C23.3,27 22.3,27.5 21.2,27.9 L20.4,32 L15.6,32 L14.8,27.9 C13.7,27.5 12.7,27 11.8,26.3 L7.9,27.7 L5.5,23.5 L8.7,20.8 C8.5,19.9 8.4,19 8.4,18 C8.4,17 8.5,16.1 8.7,15.2 L5.5,12.5 L7.9,8.3 L11.8,9.7 C12.7,9 13.7,8.5 14.8,8.1 Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.3"/>' +
      '<circle cx="18" cy="18" r="5" fill="#0078d7" stroke="#ffffff" stroke-width="1.5"/>' +
      "</svg>",

    excel:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="11" y="5" width="20" height="26" rx="1" fill="#ffffff" stroke="#15803d" stroke-width="1.4"/>' +
      '<rect x="16" y="9" width="12" height="3" fill="#bbf7d0"/>' +
      '<rect x="16" y="14" width="12" height="3" fill="#dcfce7"/>' +
      '<rect x="16" y="19" width="12" height="3" fill="#bbf7d0"/>' +
      '<rect x="16" y="24" width="12" height="3" fill="#dcfce7"/>' +
      '<rect x="4" y="8" width="16" height="20" rx="1" fill="#217346"/>' +
      '<path d="M8.5,13 L15.5,23 M15.5,13 L8.5,23" stroke="#ffffff" stroke-width="2.6" stroke-linecap="square"/>' +
      "</svg>",

    tally:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="5" y="5" width="26" height="26" rx="1.5" fill="#0d4a5a" stroke="#67e8f9" stroke-width="1.4"/>' +
      '<rect x="9" y="9" width="18" height="4" fill="#fde047"/>' +
      '<rect x="16" y="13" width="4" height="14" fill="#fde047"/>' +
      '<line x1="9" y1="27" x2="27" y2="27" stroke="#67e8f9" stroke-width="1.5"/>' +
      "</svg>",

    typing:
      '<svg viewBox="0 0 36 36" aria-hidden="true">' +
      '<rect x="3" y="9" width="30" height="19" rx="1.5" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.4"/>' +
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
      '<line x1="12" y1="15" x2="24" y2="15" stroke="#0078d7" stroke-width="1.5"/>' +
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
    return dd + "-" + mm + "-" + d.getFullYear();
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
          "Welcome to SmartPC - Windows 10 Edition!\n\n" +
          "Aapke offline computer apps:\n" +
          "1. SmartPC Excel - Formulas, GST billing aur CSV export\n" +
          "2. SmartPC Tally - Company, Ledgers, Vouchers (F4-F9), GST Invoice, P&L aur Balance Sheet\n" +
          "3. Sonma Typing - English & Hindi typing test, Live WPM aur Accuracy\n" +
          "4. Windows 10 Tools - This PC, Recycle Bin, Notepad, Calculator, Paint, Media Player aur Settings\n\n" +
          "Tip: OTG cable se USB Keyboard aur Mouse lagakar ise bilkul real Windows 10 PC ki tarah chalayein!",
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
    }, duration || 2500);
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

  /* ================= SETTINGS & WALLPAPER ================= */
  function applySettings() {
    document.body.setAttribute("data-wallpaper", state.settings.wallpaper || "wp-win10");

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
    const railUser = document.getElementById("btn-rail-user");
    if (sUser) sUser.textContent = uname;
    if (lUser) lUser.textContent = uname;
    if (railUser) railUser.title = uname;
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

  /* ================= POPUPS & MENUS ================= */
  function closeAllPopups() {
    ["start-menu", "quick-panel", "calendar-popup", "context-menu", "power-flyout"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });
    const startBtn = document.getElementById("btn-start");
    if (startBtn) startBtn.classList.remove("active");
  }

  function openStartMenu(keepSearch) {
    closeAllPopups();
    const menu = document.getElementById("start-menu");
    const startBtn = document.getElementById("btn-start");
    const search = document.getElementById("start-search");
    if (menu) menu.classList.remove("hidden");
    if (startBtn) startBtn.classList.add("active");
    if (!keepSearch && search) {
      search.value = "";
      renderStartMenu("");
    }
  }

  function togglePopup(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const wasHidden = el.classList.contains("hidden");
    closeAllPopups();
    if (wasHidden) {
      if (id === "start-menu") {
        openStartMenu(false);
      } else {
        el.classList.remove("hidden");
        if (id === "calendar-popup") renderCalendar();
        else if (id === "quick-panel") updateBattery();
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
        '<div class="desktop-icon-glyph">' + getIconSvg(app.id) + "</div>" +
        '<div class="desktop-icon-label">' + escapeHtml(app.title) + "</div>";
      item.onclick = function (e) {
        e.stopPropagation();
        closeAllPopups();
        openApp(app.id);
      };
      grid.appendChild(item);
    });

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

  function renderStartMenu(filterText) {
    const allEl = document.getElementById("start-all");
    const headingEl = document.getElementById("start-list-heading");
    const officeTilesEl = document.getElementById("start-tiles-office");
    const toolsTilesEl = document.getElementById("start-tiles-tools");
    if (!allEl) return;

    const q = String(filterText || "").trim().toLowerCase();
    if (headingEl) headingEl.textContent = q ? "Search Results" : "All Apps";
    allEl.innerHTML = "";

    const matched = state.appOrder
      .map(function (id) { return state.apps[id]; })
      .filter(function (app) {
        if (!app) return false;
        if (!q) return true;
        return app.title.toLowerCase().includes(q) || (app.keywords || "").toLowerCase().includes(q);
      })
      .sort(function (a, b) {
        return a.title.localeCompare(b.title);
      });

    if (matched.length === 0) {
      allEl.innerHTML = '<div style="padding:10px 6px;font-size:11px;color:#999999;">No matching apps found.</div>';
    } else {
      matched.forEach(function (app) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "start-list-item";
        btn.innerHTML =
          '<span class="start-list-icon">' + getIconSvg(app.id) + "</span>" +
          "<span>" + escapeHtml(app.title) + "</span>";
        btn.onclick = function () {
          closeAllPopups();
          openApp(app.id);
        };
        allEl.appendChild(btn);
      });
    }

    // Render authentic Windows 10 Metro Tiles
    const officeDef = [
      { id: "excel", bg: "#217346" },
      { id: "tally", bg: "#0d4a5a" },
      { id: "typing", bg: "#d83b01" },
      { id: "files", bg: "#0078d7" },
      { id: "notepad", bg: "#0063b1" },
      { id: "calculator", bg: "#005a9e" }
    ];
    const toolsDef = [
      { id: "paint", bg: "#881798" },
      { id: "media", bg: "#5c2d91" },
      { id: "settings", bg: "#0078d7" }
    ];

    function fillTiles(container, list) {
      if (!container) return;
      container.innerHTML = "";
      list.forEach(function (t) {
        const app = state.apps[t.id];
        if (!app) return;
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "w10-tile";
        tile.style.background = t.bg;
        tile.innerHTML =
          '<span class="w10-tile-icon">' + getIconSvg(app.id) + "</span>" +
          '<span class="w10-tile-label">' + escapeHtml(app.shortTitle || app.title) + "</span>";
        tile.onclick = function () {
          closeAllPopups();
          openApp(app.id);
        };
        container.appendChild(tile);
      });
    }

    fillTiles(officeTilesEl, officeDef);
    fillTiles(toolsTilesEl, toolsDef);
  }

  /* ================= WINDOW MANAGER ================= */
  function openApp(appId, launchParams) {
    const app = state.apps[appId];
    if (!app) {
      toast("App not found: " + appId);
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

    if (app.defaultMaximized || layerH < 340) {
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
    } catch (err) {
      winObj.bodyEl.innerHTML =
        '<div style="padding:16px;color:#d13438;">App load error: ' + escapeHtml(err.message) + "</div>";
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
      const maxT = (layer.clientHeight || window.innerHeight - 40) - 36;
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

    // 1. Pinned Windows 10 Taskbar Icons (Explorer, Excel, Tally, Typing)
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

    // 2. Other Running App Windows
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
      title: "Shut down Windows",
      message: "Kya aap SmartPC Windows 10 band karna chahte hain?",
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

  /* ================= DESKTOP CONTEXT MENU ================= */
  function openContextMenu(x, y) {
    closeAllPopups();
    const menu = document.getElementById("context-menu");
    if (!menu) return;
    menu.classList.remove("hidden");
    const mw = menu.offsetWidth || 195;
    const mh = menu.offsetHeight || 190;
    const left = Math.min(window.innerWidth - mw - 6, Math.max(6, x));
    const top = Math.min(window.innerHeight - 40 - mh - 6, Math.max(6, y));
    menu.style.left = left + "px";
    menu.style.top = top + "px";
  }

  function bindGlobalEvents() {
    const desktop = document.getElementById("desktop");

    desktop.addEventListener("click", function (e) {
      if (!e.target.closest(".start-menu") && !e.target.closest(".taskbar") &&
          !e.target.closest(".quick-panel") && !e.target.closest(".calendar-popup") &&
          !e.target.closest(".context-menu")) {
        closeAllPopups();
      }
    });

    desktop.addEventListener("contextmenu", function (e) {
      if (e.target.closest(".os-window") || e.target.closest(".taskbar")) return;
      e.preventDefault();
      openContextMenu(e.clientX, e.clientY);
    });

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
        } else if (action === "next-wallpaper") {
          nextWallpaper();
        } else if (action === "open-settings") {
          openApp("settings");
        }
      };
    });

    // Start Button & Taskbar Search Box
    document.getElementById("btn-start").onclick = function (e) {
      e.stopPropagation();
      togglePopup("start-menu");
    };

    const searchInput = document.getElementById("start-search");
    if (searchInput) {
      searchInput.addEventListener("focus", function () {
        openStartMenu(true);
      });
      searchInput.addEventListener("input", function (e) {
        const menu = document.getElementById("start-menu");
        if (menu && menu.classList.contains("hidden")) {
          openStartMenu(true);
        }
        renderStartMenu(e.target.value);
      });
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          const firstItem = document.querySelector("#start-all .start-list-item");
          if (firstItem) {
            e.preventDefault();
            firstItem.click();
            searchInput.blur();
          }
        }
      });
    }

    // Start Menu Left Rail Buttons
    const railUser = document.getElementById("btn-rail-user");
    const railFiles = document.getElementById("btn-rail-files");
    const railSettings = document.getElementById("btn-rail-settings");
    const railPower = document.getElementById("btn-rail-power");
    const powerFlyout = document.getElementById("power-flyout");

    if (railUser) {
      railUser.onclick = function (e) {
        e.stopPropagation();
        if (powerFlyout) powerFlyout.classList.toggle("hidden");
      };
    }
    if (railFiles) {
      railFiles.onclick = function () {
        closeAllPopups();
        openApp("files", { folderId: "documents" });
      };
    }
    if (railSettings) {
      railSettings.onclick = function () {
        closeAllPopups();
        openApp("settings");
      };
    }
    if (railPower) {
      railPower.onclick = function (e) {
        e.stopPropagation();
        if (powerFlyout) powerFlyout.classList.toggle("hidden");
      };
    }

    // Action Center, Clock & Show Desktop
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

    // Action Center Tiles
    document.getElementById("qp-wallpaper").onclick = nextWallpaper;
    document.getElementById("qp-settings").onclick = function () {
      closeAllPopups();
      openApp("settings");
    };
    document.getElementById("qp-lock").onclick = lockPC;
    const qpShut = document.getElementById("qp-shutdown");
    if (qpShut) qpShut.onclick = shutDownPC;

    // Power Flyout Actions
    document.getElementById("btn-power-lock").onclick = lockPC;
    document.getElementById("btn-power-restart").onclick = restartPC;
    document.getElementById("btn-power-shutdown").onclick = shutDownPC;

    // Lock Screen
    document.getElementById("btn-unlock").onclick = unlockPC;
    document.getElementById("lock-pin-input").addEventListener("keydown", function (e) {
      if (e.key === "Enter") unlockPC();
    });

    // Calendar Navigation
    document.getElementById("cal-prev").onclick = function () {
      state.calDate = new Date(state.calDate.getFullYear(), state.calDate.getMonth() - 1, 1);
      renderCalendar();
    };
    document.getElementById("cal-next").onclick = function () {
      state.calDate = new Date(state.calDate.getFullYear(), state.calDate.getMonth() + 1, 1);
      renderCalendar();
    };

    // OTG Keyboard Global Forwarding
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
    const anyPopupOpen = ["start-menu", "quick-panel", "calendar-popup", "context-menu", "power-flyout"].some(function (id) {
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
    renderTaskbar();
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
        }, 380);
      }
    }, 900);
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
    nextWallpaper: nextWallpaper,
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
