/* =========================================================
   SmartPC OS - Tally Accounting & GST App
   (Company, Ledgers, Stock, Vouchers F4-F9, GST Invoice, Reports)
   ========================================================= */
(function () {
  "use strict";

  const OS = window.SmartPC;
  if (!OS) return;

  const TALLY_STORAGE_KEY = "smartpc_tally_data_v1";

  const ASSET_GROUPS = [
    "Cash-in-Hand",
    "Bank Accounts",
    "Sundry Debtors",
    "Fixed Assets",
    "Current Assets"
  ];
  const LIABILITY_GROUPS = [
    "Capital Account",
    "Sundry Creditors",
    "Loans (Liability)",
    "Duties & Taxes",
    "Current Liabilities"
  ];
  const INCOME_GROUPS = [
    "Sales Accounts",
    "Direct Incomes",
    "Indirect Incomes"
  ];
  const EXPENSE_GROUPS = [
    "Purchase Accounts",
    "Direct Expenses",
    "Indirect Expenses"
  ];
  const ALL_GROUPS = ASSET_GROUPS.concat(LIABILITY_GROUPS, INCOME_GROUPS, EXPENSE_GROUPS);

  function fmtAmt(n) {
    const val = Number(n) || 0;
    return val.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function isoToday() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function createDefaultCompany(name, gstin, stateName, fy) {
    const compId = OS.uid("cmp");
    return {
      id: compId,
      name: name || "Smart Enterprises",
      gstin: gstin || "08AABCS1429B1Z5",
      state: stateName || "Rajasthan",
      fy: fy || "2026-27",
      ledgers: [
        { id: "led_cash", name: "Cash", group: "Cash-in-Hand", opening: 50000, openingType: "Dr" },
        { id: "led_bank", name: "Bank Account", group: "Bank Accounts", opening: 25000, openingType: "Dr" },
        { id: "led_capital", name: "Capital Account", group: "Capital Account", opening: 75000, openingType: "Cr" },
        { id: "led_sales", name: "Sales Account", group: "Sales Accounts", opening: 0, openingType: "Cr" },
        { id: "led_purchase", name: "Purchase Account", group: "Purchase Accounts", opening: 0, openingType: "Dr" },
        { id: "led_cgst", name: "CGST", group: "Duties & Taxes", opening: 0, openingType: "Cr" },
        { id: "led_sgst", name: "SGST", group: "Duties & Taxes", opening: 0, openingType: "Cr" },
        { id: "led_customer", name: "Walk-in Customer", group: "Sundry Debtors", opening: 0, openingType: "Dr" },
        { id: "led_supplier", name: "Main Supplier", group: "Sundry Creditors", opening: 0, openingType: "Cr" },
        { id: "led_rent", name: "Shop Rent", group: "Indirect Expenses", opening: 0, openingType: "Dr" },
        { id: "led_elec", name: "Electricity Expense", group: "Indirect Expenses", opening: 0, openingType: "Dr" }
      ],
      items: [
        { id: "itm_1", name: "USB Keyboard", unit: "Pcs", rate: 450, gstRate: 18, openingQty: 15 },
        { id: "itm_2", name: "Optical Mouse", unit: "Pcs", rate: 250, gstRate: 18, openingQty: 20 },
        { id: "itm_3", name: "OTG Cable", unit: "Pcs", rate: 80, gstRate: 12, openingQty: 30 }
      ],
      vouchers: []
    };
  }

  function loadTallyDB() {
    try {
      const raw = localStorage.getItem(TALLY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.companies) && parsed.companies.length > 0) {
          return parsed;
        }
      }
    } catch (e) {}
    const defComp = createDefaultCompany("Smart Enterprises", "08AABCS1429B1Z5", "Rajasthan", "2026-27");
    const db = { activeCompanyId: defComp.id, companies: [defComp] };
    saveTallyDB(db);
    return db;
  }

  function saveTallyDB(db) {
    try {
      localStorage.setItem(TALLY_STORAGE_KEY, JSON.stringify(db));
    } catch (e) {}
  }

  function ensureSystemLedgers(comp) {
    const needed = [
      { id: "led_cash", name: "Cash", group: "Cash-in-Hand", opening: 0, openingType: "Dr" },
      { id: "led_sales", name: "Sales Account", group: "Sales Accounts", opening: 0, openingType: "Cr" },
      { id: "led_purchase", name: "Purchase Account", group: "Purchase Accounts", opening: 0, openingType: "Dr" },
      { id: "led_cgst", name: "CGST", group: "Duties & Taxes", opening: 0, openingType: "Cr" },
      { id: "led_sgst", name: "SGST", group: "Duties & Taxes", opening: 0, openingType: "Cr" }
    ];
    needed.forEach(function (req) {
      if (!comp.ledgers.some(function (l) { return l.id === req.id; })) {
        comp.ledgers.push(req);
      }
    });
  }

  function computeLedgerBalances(comp) {
    const map = {};
    comp.ledgers.forEach(function (l) {
      const op = Number(l.opening) || 0;
      const signedOp = l.openingType === "Cr" ? -op : op;
      map[l.id] = {
        ledger: l,
        openingSigned: signedOp,
        drTotal: 0,
        crTotal: 0,
        closingSigned: signedOp
      };
    });

    comp.vouchers.forEach(function (v) {
      (v.entries || []).forEach(function (en) {
        const row = map[en.ledgerId];
        if (!row) return;
        const dr = Number(en.dr) || 0;
        const cr = Number(en.cr) || 0;
        row.drTotal += dr;
        row.crTotal += cr;
        row.closingSigned += dr - cr;
      });
    });
    return map;
  }

  function computeStockSummary(comp) {
    const map = {};
    comp.items.forEach(function (it) {
      map[it.id] = {
        item: it,
        opening: Number(it.openingQty) || 0,
        inward: 0,
        outward: 0,
        closing: Number(it.openingQty) || 0
      };
    });
    comp.vouchers.forEach(function (v) {
      if (!v.itemId || !map[v.itemId]) return;
      const qty = Number(v.qty) || 0;
      if (v.type === "Purchase") {
        map[v.itemId].inward += qty;
        map[v.itemId].closing += qty;
      } else if (v.type === "Sales") {
        map[v.itemId].outward += qty;
        map[v.itemId].closing -= qty;
      }
    });
    return map;
  }

  function computeFinancials(comp) {
    const balMap = computeLedgerBalances(comp);
    let totalIncome = 0;
    let totalExpense = 0;
    const incomeRows = [];
    const expenseRows = [];
    const assetRows = [];
    const liabRows = [];
    let openingDiff = 0;

    comp.ledgers.forEach(function (l) {
      const b = balMap[l.id];
      if (!b) return;
      openingDiff += b.openingSigned;
      const val = b.closingSigned;

      if (INCOME_GROUPS.includes(l.group)) {
        const inc = -val;
        if (Math.abs(inc) > 0.004) {
          incomeRows.push({ name: l.name, group: l.group, amount: inc });
          totalIncome += inc;
        }
      } else if (EXPENSE_GROUPS.includes(l.group)) {
        const exp = val;
        if (Math.abs(exp) > 0.004) {
          expenseRows.push({ name: l.name, group: l.group, amount: exp });
          totalExpense += exp;
        }
      } else if (ASSET_GROUPS.includes(l.group)) {
        if (Math.abs(val) > 0.004) {
          assetRows.push({ name: l.name, group: l.group, amount: val });
        }
      } else if (LIABILITY_GROUPS.includes(l.group)) {
        const liab = -val;
        if (Math.abs(liab) > 0.004) {
          liabRows.push({ name: l.name, group: l.group, amount: liab });
        }
      }
    });

    const netProfit = totalIncome - totalExpense;
    let totalAssets = assetRows.reduce(function (s, r) { return s + r.amount; }, 0);
    let totalLiab = liabRows.reduce(function (s, r) { return s + r.amount; }, 0);

    if (netProfit >= 0) {
      liabRows.push({ name: "Net Profit (P&L A/c)", group: "Profit & Loss", amount: netProfit });
      totalLiab += netProfit;
    } else {
      assetRows.push({ name: "Net Loss (P&L A/c)", group: "Profit & Loss", amount: -netProfit });
      totalAssets += -netProfit;
    }

    if (openingDiff > 0.004) {
      liabRows.push({ name: "Diff. in Opening Balances", group: "Adjustment", amount: openingDiff });
      totalLiab += openingDiff;
    } else if (openingDiff < -0.004) {
      assetRows.push({ name: "Diff. in Opening Balances", group: "Adjustment", amount: -openingDiff });
      totalAssets += -openingDiff;
    }

    return {
      balMap: balMap,
      incomeRows: incomeRows,
      expenseRows: expenseRows,
      totalIncome: totalIncome,
      totalExpense: totalExpense,
      netProfit: netProfit,
      assetRows: assetRows,
      liabRows: liabRows,
      totalAssets: totalAssets,
      totalLiab: totalLiab
    };
  }

  function buildInvoiceText(comp, v) {
    const sep = "==================================================";
    const line = "--------------------------------------------------";
    const party = comp.ledgers.find(function (l) { return l.id === v.partyId; });
    const item = comp.items.find(function (it) { return it.id === v.itemId; });
    const title = v.type === "Sales" ? "TAX INVOICE (SALES)" : "PURCHASE VOUCHER";

    return [
      sep,
      "  " + comp.name.toUpperCase(),
      "  State: " + comp.state + " | GSTIN: " + (comp.gstin || "N/A"),
      sep,
      "  " + title,
      "  Voucher No : " + v.vNo,
      "  Date       : " + v.date,
      "  Party Name : " + (party ? party.name : "Cash"),
      line,
      "  Particulars : " + (item ? item.name : (v.narration || v.type + " Entry")),
      item ? "  Quantity    : " + v.qty + " " + item.unit + "  x  Rs. " + fmtAmt(v.rate) : "",
      line,
      "  Taxable Amount : Rs. " + fmtAmt(v.taxable),
      "  CGST (" + (v.gstRate / 2) + "%)     : Rs. " + fmtAmt(v.cgst),
      "  SGST (" + (v.gstRate / 2) + "%)     : Rs. " + fmtAmt(v.sgst),
      line,
      "  GRAND TOTAL    : Rs. " + fmtAmt(v.total),
      sep,
      "  Narration: " + (v.narration || "Being " + v.type.toLowerCase() + " recorded"),
      "  Generated offline by SmartPC Tally",
      sep
    ]
      .filter(Boolean)
      .join("\n");
  }

  OS.registerApp({
    id: "tally",
    title: "SmartPC Tally",
    shortTitle: "Tally",
    keywords: "tally accounting gst voucher ledger balance sheet profit loss invoice",
    icon: "T",
    color: "#0d4a5a",
    width: 760,
    height: 400,
    defaultMaximized: true,
    singleInstance: true,
    mount: function (body) {
      let db = loadTallyDB();
      let view = "gateway"; // gateway, company, ledgers, stock, voucher, daybook, ledger_stmt, pnl, bs, invoice
      let voucherType = "Sales";
      let selectedLedgerId = "led_cash";
      let activeInvoiceVoucher = null;

      function getCompany() {
        let comp = db.companies.find(function (c) { return c.id === db.activeCompanyId; });
        if (!comp) {
          comp = db.companies[0];
          db.activeCompanyId = comp.id;
        }
        ensureSystemLedgers(comp);
        return comp;
      }

      body.innerHTML =
        '<div class="tally-wrap">' +
        '  <div class="tally-topbar">' +
        '    <div><span class="tally-brand">SmartPC Tally</span> &bull; <span data-tl="comp"></span></div>' +
        '    <div data-tl="period"></div>' +
        "  </div>" +
        '  <div class="tally-main">' +
        '    <div class="tally-workspace" data-tl="work"></div>' +
        '    <div class="tally-sidebar" data-tl="side"></div>' +
        "  </div>" +
        '  <div class="tally-statusbar">' +
        '    <span data-tl="crumb">Gateway of Tally</span>' +
        '    <span>Shortcuts: F3 Company | F4-F9 Vouchers | Esc Back</span>' +
        "  </div>" +
        "</div>";

      const compEl = body.querySelector('[data-tl="comp"]');
      const periodEl = body.querySelector('[data-tl="period"]');
      const workEl = body.querySelector('[data-tl="work"]');
      const sideEl = body.querySelector('[data-tl="side"]');
      const crumbEl = body.querySelector('[data-tl="crumb"]');

      function go(newView, vType) {
        view = newView;
        if (vType) voucherType = vType;
        render();
      }

      function renderSidebar() {
        const keys = [
          { key: "Esc", label: "Gateway", active: view === "gateway", act: function () { go("gateway"); } },
          { key: "F3", label: "Company", active: view === "company", act: function () { go("company"); } },
          { key: "F4", label: "Contra", active: view === "voucher" && voucherType === "Contra", act: function () { go("voucher", "Contra"); } },
          { key: "F5", label: "Payment", active: view === "voucher" && voucherType === "Payment", act: function () { go("voucher", "Payment"); } },
          { key: "F6", label: "Receipt", active: view === "voucher" && voucherType === "Receipt", act: function () { go("voucher", "Receipt"); } },
          { key: "F7", label: "Journal", active: view === "voucher" && voucherType === "Journal", act: function () { go("voucher", "Journal"); } },
          { key: "F8", label: "Sales GST", active: view === "voucher" && voucherType === "Sales", act: function () { go("voucher", "Sales"); } },
          { key: "F9", label: "Purchase", active: view === "voucher" && voucherType === "Purchase", act: function () { go("voucher", "Purchase"); } },
          { key: "DB", label: "Day Book", active: view === "daybook", act: function () { go("daybook"); } },
          { key: "PL", label: "Profit & Loss", active: view === "pnl", act: function () { go("pnl"); } },
          { key: "BS", label: "Balance Sheet", active: view === "bs", act: function () { go("bs"); } }
        ];
        sideEl.innerHTML = "";
        keys.forEach(function (k) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "tally-key-btn" + (k.active ? " active" : "");
          btn.innerHTML = '<span class="tkey">' + k.key + "</span><span>" + k.label + "</span>";
          btn.onclick = k.act;
          sideEl.appendChild(btn);
        });
      }

      function render() {
        const comp = getCompany();
        compEl.textContent = comp.name + " (" + comp.state + ")";
        periodEl.textContent = "FY " + comp.fy + " | GSTIN: " + (comp.gstin || "N/A");
        renderSidebar();

        if (view === "gateway") renderGateway(comp);
        else if (view === "company") renderCompany(comp);
        else if (view === "ledgers") renderLedgers(comp);
        else if (view === "stock") renderStock(comp);
        else if (view === "voucher") renderVoucher(comp);
        else if (view === "daybook") renderDayBook(comp);
        else if (view === "ledger_stmt") renderLedgerStatement(comp);
        else if (view === "pnl") renderPnL(comp);
        else if (view === "bs") renderBalanceSheet(comp);
        else if (view === "invoice") renderInvoiceView(comp);
      }

      /* ---------------- GATEWAY OF TALLY ---------------- */
      function renderGateway(comp) {
        crumbEl.textContent = "Gateway of Tally";
        const fin = computeFinancials(comp);
        const cashBal = fin.balMap.led_cash ? fin.balMap.led_cash.closingSigned : 0;
        const lastDate = comp.vouchers.length > 0 ? comp.vouchers[comp.vouchers.length - 1].date : "No Vouchers";

        workEl.innerHTML =
          '<div class="tally-gateway-grid">' +
          '  <div class="tally-panel">' +
          '    <div class="tally-panel-title"><span>Current Company Info</span><span>F3</span></div>' +
          '    <div style="font-size:12px;line-height:1.7;">' +
          '      <div><strong>Company:</strong> ' + OS.escapeHtml(comp.name) + "</div>" +
          '      <div><strong>State:</strong> ' + OS.escapeHtml(comp.state) + " | <strong>FY:</strong> " + OS.escapeHtml(comp.fy) + "</div>" +
          '      <div><strong>GSTIN:</strong> ' + OS.escapeHtml(comp.gstin || "Not Set") + "</div>" +
          '      <div><strong>Total Vouchers:</strong> ' + comp.vouchers.length + " (Last: " + OS.escapeHtml(lastDate) + ")</div>" +
          '      <div><strong>Cash Balance:</strong> Rs. ' + fmtAmt(Math.abs(cashBal)) + (cashBal >= 0 ? " Dr" : " Cr") + "</div>" +
          '      <div><strong>Net ' + (fin.netProfit >= 0 ? "Profit" : "Loss") + ":</strong> Rs. " + fmtAmt(Math.abs(fin.netProfit)) + "</div>" +
          "    </div>" +
          '    <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">' +
          '      <button class="btn-primary btn-sm" data-g="company" type="button">Create / Switch Company</button>' +
          '      <button class="btn-secondary btn-sm" data-g="sales" type="button">+ Quick GST Bill (F8)</button>' +
          "    </div>" +
          "  </div>" +

          '  <div class="tally-panel">' +
          '    <div class="tally-panel-title"><span>Gateway of Tally</span><span>Menu</span></div>' +
          '    <div style="font-size:10px;font-weight:700;color:#155e75;margin-bottom:3px;">MASTERS</div>' +
          '    <button class="tally-menu-item" data-g="ledgers" type="button">Ledgers (Create / View Balances)</button>' +
          '    <button class="tally-menu-item" data-g="stock" type="button">Stock Items &amp; Inventory Summary</button>' +
          '    <div style="font-size:10px;font-weight:700;color:#155e75;margin:6px 0 3px;">TRANSACTIONS</div>' +
          '    <button class="tally-menu-item" data-g="vouchers" type="button">Accounting &amp; GST Vouchers (F4 - F9)</button>' +
          '    <button class="tally-menu-item" data-g="daybook" type="button">Day Book &amp; Print GST Invoices</button>' +
          '    <div style="font-size:10px;font-weight:700;color:#155e75;margin:6px 0 3px;">REPORTS</div>' +
          '    <button class="tally-menu-item" data-g="ledger_stmt" type="button">Ledger Statement (Account Book)</button>' +
          '    <button class="tally-menu-item" data-g="pnl" type="button">Profit &amp; Loss A/c</button>' +
          '    <button class="tally-menu-item" data-g="bs" type="button">Balance Sheet</button>' +
          "  </div>" +
          "</div>";

        workEl.querySelector('[data-g="company"]').onclick = function () { go("company"); };
        workEl.querySelector('[data-g="sales"]').onclick = function () { go("voucher", "Sales"); };
        workEl.querySelector('[data-g="ledgers"]').onclick = function () { go("ledgers"); };
        workEl.querySelector('[data-g="stock"]').onclick = function () { go("stock"); };
        workEl.querySelector('[data-g="vouchers"]').onclick = function () { go("voucher", "Sales"); };
        workEl.querySelector('[data-g="daybook"]').onclick = function () { go("daybook"); };
        workEl.querySelector('[data-g="ledger_stmt"]').onclick = function () { go("ledger_stmt"); };
        workEl.querySelector('[data-g="pnl"]').onclick = function () { go("pnl"); };
        workEl.querySelector('[data-g="bs"]').onclick = function () { go("bs"); };
      }

      /* ---------------- COMPANY MANAGEMENT ---------------- */
      function renderCompany(comp) {
        crumbEl.textContent = "Gateway > Company Info (F3)";
        const rows = db.companies
          .map(function (c) {
            const active = c.id === comp.id;
            return (
              "<tr><td><strong>" + OS.escapeHtml(c.name) + "</strong>" + (active ? " (Active)" : "") + "</td>" +
              "<td>" + OS.escapeHtml(c.state) + "</td>" +
              "<td>" + OS.escapeHtml(c.gstin || "-") + "</td>" +
              "<td>" + OS.escapeHtml(c.fy) + "</td>" +
              '<td>' +
              (active ? "" : '<button class="btn-primary btn-sm" data-sw="' + c.id + '" type="button">Select</button> ') +
              (db.companies.length > 1 ? '<button class="btn-danger btn-sm" data-dc="' + c.id + '" type="button">Delete</button>' : "") +
              "</td></tr>"
            );
          })
          .join("");

        workEl.innerHTML =
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Create New Company</span><span>F3</span></div>' +
          '  <div class="tally-form-grid">' +
          '    <div class="tally-field"><label>Company Name</label><input data-cf="name" placeholder="e.g. Qadri Traders"></div>' +
          '    <div class="tally-field"><label>GSTIN (Optional)</label><input data-cf="gstin" placeholder="08XXXXX0000X1Z5"></div>' +
          '    <div class="tally-field"><label>State</label><input data-cf="state" value="Rajasthan"></div>' +
          '    <div class="tally-field"><label>Financial Year</label><input data-cf="fy" value="2026-27"></div>' +
          "  </div>" +
          '  <div style="margin-top:8px;"><button class="btn-primary btn-sm" data-cf="create" type="button">Create Company</button></div>' +
          "</div>" +
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Select / Manage Companies</span><span>Total: ' + db.companies.length + "</span></div>" +
          '  <table class="tally-table"><thead><tr><th>Name</th><th>State</th><th>GSTIN</th><th>FY</th><th>Action</th></tr></thead><tbody>' +
          rows +
          "</tbody></table>" +
          "</div>";

        workEl.querySelector('[data-cf="create"]').onclick = function () {
          const name = workEl.querySelector('[data-cf="name"]').value.trim();
          const gstin = workEl.querySelector('[data-cf="gstin"]').value.trim();
          const st = workEl.querySelector('[data-cf="state"]').value.trim() || "Rajasthan";
          const fy = workEl.querySelector('[data-cf="fy"]').value.trim() || "2026-27";
          if (!name) {
            OS.toast("Company ka naam likhein");
            return;
          }
          const created = createDefaultCompany(name, gstin, st, fy);
          db.companies.push(created);
          db.activeCompanyId = created.id;
          saveTallyDB(db);
          OS.toast("Company created: " + name);
          render();
        };

        workEl.querySelectorAll("[data-sw]").forEach(function (btn) {
          btn.onclick = function () {
            db.activeCompanyId = btn.getAttribute("data-sw");
            saveTallyDB(db);
            OS.toast("Company switched");
            render();
          };
        });

        workEl.querySelectorAll("[data-dc]").forEach(function (btn) {
          btn.onclick = function () {
            const cid = btn.getAttribute("data-dc");
            OS.confirm("Delete Company", "Kya aap is company ka saara data delete karna chahte hain?", "Delete").then(function (ok) {
              if (!ok) return;
              db.companies = db.companies.filter(function (c) { return c.id !== cid; });
              if (db.activeCompanyId === cid && db.companies[0]) {
                db.activeCompanyId = db.companies[0].id;
              }
              saveTallyDB(db);
              render();
            });
          };
        });
      }

      /* ---------------- LEDGERS MASTER ---------------- */
      function renderLedgers(comp) {
        crumbEl.textContent = "Gateway > Masters > Ledgers";
        const balMap = computeLedgerBalances(comp);
        const groupOpts = ALL_GROUPS.map(function (g) {
          return '<option value="' + OS.escapeHtml(g) + '">' + OS.escapeHtml(g) + "</option>";
        }).join("");

        const rows = comp.ledgers
          .map(function (l) {
            const b = balMap[l.id];
            const val = b ? b.closingSigned : 0;
            const balStr = fmtAmt(Math.abs(val)) + (val >= 0 ? " Dr" : " Cr");
            return (
              "<tr><td><strong>" + OS.escapeHtml(l.name) + "</strong></td>" +
              "<td>" + OS.escapeHtml(l.group) + "</td>" +
              "<td>" + fmtAmt(l.opening) + " " + l.openingType + "</td>" +
              "<td><strong>" + balStr + "</strong></td>" +
              '<td><button class="btn-secondary btn-sm" data-ls="' + l.id + '" type="button">Statement</button></td></tr>'
            );
          })
          .join("");

        workEl.innerHTML =
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Create New Ledger</span><span>Master</span></div>' +
          '  <div class="tally-form-grid">' +
          '    <div class="tally-field"><label>Ledger Name</label><input data-lf="name" placeholder="e.g. Rahul Traders / Salary"></div>' +
          '    <div class="tally-field"><label>Under Group</label><select data-lf="group">' + groupOpts + "</select></div>" +
          '    <div class="tally-field"><label>Opening Balance (Rs.)</label><input data-lf="op" type="number" value="0"></div>' +
          '    <div class="tally-field"><label>Dr / Cr</label><select data-lf="type"><option value="Dr">Dr</option><option value="Cr">Cr</option></select></div>' +
          "  </div>" +
          '  <div style="margin-top:8px;"><button class="btn-primary btn-sm" data-lf="add" type="button">Create Ledger</button></div>' +
          "</div>" +
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>List of Ledgers</span><span>Total: ' + comp.ledgers.length + "</span></div>" +
          '  <table class="tally-table"><thead><tr><th>Ledger Name</th><th>Group</th><th>Opening</th><th>Closing Bal</th><th>View</th></tr></thead><tbody>' +
          rows +
          "</tbody></table>" +
          "</div>";

        workEl.querySelector('[data-lf="add"]').onclick = function () {
          const name = workEl.querySelector('[data-lf="name"]').value.trim();
          const group = workEl.querySelector('[data-lf="group"]').value;
          const op = parseFloat(workEl.querySelector('[data-lf="op"]').value) || 0;
          const opType = workEl.querySelector('[data-lf="type"]').value;
          if (!name) {
            OS.toast("Ledger ka naam likhein");
            return;
          }
          comp.ledgers.push({
            id: OS.uid("led"),
            name: name,
            group: group,
            opening: Math.abs(op),
            openingType: opType
          });
          saveTallyDB(db);
          OS.toast("Ledger created: " + name);
          render();
        };

        workEl.querySelectorAll("[data-ls]").forEach(function (btn) {
          btn.onclick = function () {
            selectedLedgerId = btn.getAttribute("data-ls");
            go("ledger_stmt");
          };
        });
      }

      /* ---------------- STOCK ITEMS & INVENTORY ---------------- */
      function renderStock(comp) {
        crumbEl.textContent = "Gateway > Stock Summary";
        const stMap = computeStockSummary(comp);
        let grandVal = 0;
        const rows = comp.items
          .map(function (it) {
            const s = stMap[it.id];
            const val = s.closing * (Number(it.rate) || 0);
            grandVal += val;
            return (
              "<tr><td><strong>" + OS.escapeHtml(it.name) + "</strong></td>" +
              "<td>" + OS.escapeHtml(it.unit) + "</td>" +
              "<td>Rs. " + fmtAmt(it.rate) + "</td>" +
              "<td>" + it.gstRate + "%</td>" +
              "<td>" + s.opening + " / +" + s.inward + " / -" + s.outward + "</td>" +
              "<td><strong>" + s.closing + " " + OS.escapeHtml(it.unit) + "</strong></td>" +
              "<td>Rs. " + fmtAmt(val) + "</td></tr>"
            );
          })
          .join("");

        workEl.innerHTML =
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Create Stock Item</span><span>Inventory</span></div>' +
          '  <div class="tally-form-grid">' +
          '    <div class="tally-field"><label>Item Name</label><input data-sf="name" placeholder="e.g. White Oud 5ml / Keyboard"></div>' +
          '    <div class="tally-field"><label>Unit</label><input data-sf="unit" value="Pcs"></div>' +
          '    <div class="tally-field"><label>Default Rate (Rs.)</label><input data-sf="rate" type="number" value="100"></div>' +
          '    <div class="tally-field"><label>GST Rate (%)</label><select data-sf="gst"><option value="0">0%</option><option value="5">5%</option><option value="12">12%</option><option value="18" selected>18%</option><option value="28">28%</option></select></div>' +
          '    <div class="tally-field"><label>Opening Qty</label><input data-sf="qty" type="number" value="10"></div>' +
          "  </div>" +
          '  <div style="margin-top:8px;"><button class="btn-primary btn-sm" data-sf="add" type="button">Add Stock Item</button></div>' +
          "</div>" +
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Stock Summary</span><span>Total Value: Rs. ' + fmtAmt(grandVal) + "</span></div>" +
          '  <table class="tally-table"><thead><tr><th>Item</th><th>Unit</th><th>Rate</th><th>GST</th><th>Op / In / Out</th><th>Closing Stock</th><th>Value</th></tr></thead><tbody>' +
          rows +
          "</tbody></table>" +
          "</div>";

        workEl.querySelector('[data-sf="add"]').onclick = function () {
          const name = workEl.querySelector('[data-sf="name"]').value.trim();
          const unit = workEl.querySelector('[data-sf="unit"]').value.trim() || "Pcs";
          const rate = parseFloat(workEl.querySelector('[data-sf="rate"]').value) || 0;
          const gstRate = parseFloat(workEl.querySelector('[data-sf="gst"]').value) || 0;
          const qty = parseFloat(workEl.querySelector('[data-sf="qty"]').value) || 0;
          if (!name) {
            OS.toast("Stock item ka naam likhein");
            return;
          }
          comp.items.push({
            id: OS.uid("itm"),
            name: name,
            unit: unit,
            rate: rate,
            gstRate: gstRate,
            openingQty: qty
          });
          saveTallyDB(db);
          OS.toast("Stock Item added: " + name);
          render();
        };
      }

      /* ---------------- ACCOUNTING & GST VOUCHERS (F4 - F9) ---------------- */
      function renderVoucher(comp) {
        const isInvoice = voucherType === "Sales" || voucherType === "Purchase";
        const nextNo = voucherType.slice(0, 3).toUpperCase() + "-" + String(comp.vouchers.length + 1).padStart(3, "0");
        crumbEl.textContent = "Gateway > Accounting Vouchers > " + voucherType;

        const allLedgerOpts = comp.ledgers
          .map(function (l) {
            return '<option value="' + l.id + '">' + OS.escapeHtml(l.name) + " (" + OS.escapeHtml(l.group) + ")</option>";
          })
          .join("");

        const cashBankLedgers = comp.ledgers.filter(function (l) {
          return l.group === "Cash-in-Hand" || l.group === "Bank Accounts";
        });
        const cashBankOpts = (cashBankLedgers.length ? cashBankLedgers : comp.ledgers)
          .map(function (l) {
            return '<option value="' + l.id + '">' + OS.escapeHtml(l.name) + "</option>";
          })
          .join("");

        const partyLedgers = comp.ledgers.filter(function (l) {
          return (
            l.group === "Cash-in-Hand" ||
            l.group === "Bank Accounts" ||
            l.group === "Sundry Debtors" ||
            l.group === "Sundry Creditors"
          );
        });
        const partyOpts = (partyLedgers.length ? partyLedgers : comp.ledgers)
          .map(function (l) {
            return '<option value="' + l.id + '">' + OS.escapeHtml(l.name) + "</option>";
          })
          .join("");

        if (isInvoice) {
          const itemOpts =
            '<option value="">-- Direct Amount (No Stock Item) --</option>' +
            comp.items
              .map(function (it) {
                return '<option value="' + it.id + '">' + OS.escapeHtml(it.name) + " (Rs." + it.rate + ", GST " + it.gstRate + "%)</option>";
              })
              .join("");

          workEl.innerHTML =
            '<div class="tally-panel">' +
            '  <div class="tally-panel-title"><span>' + voucherType + ' Voucher (GST Invoice)</span><span>No: ' + nextNo + "</span></div>" +
            '  <div class="tally-form-grid">' +
            '    <div class="tally-field"><label>Date</label><input data-vf="date" type="date" value="' + isoToday() + '"></div>' +
            '    <div class="tally-field"><label>Party A/c Name</label><select data-vf="party">' + partyOpts + "</select></div>" +
            '    <div class="tally-field"><label>Stock Item (Optional)</label><select data-vf="item">' + itemOpts + "</select></div>" +
            '    <div class="tally-field"><label>Quantity</label><input data-vf="qty" type="number" min="1" value="1"></div>' +
            '    <div class="tally-field"><label>Rate / Taxable Amount (Rs.)</label><input data-vf="rate" type="number" min="0" value="0"></div>' +
            '    <div class="tally-field"><label>GST Rate (%)</label><select data-vf="gst"><option value="0">0% (Exempt)</option><option value="5">5% (2.5+2.5)</option><option value="12">12% (6+6)</option><option value="18" selected>18% (9+9)</option><option value="28">28% (14+14)</option></select></div>' +
            '    <div class="tally-field" style="grid-column:1/-1;"><label>Narration</label><input data-vf="narr" placeholder="e.g. Being goods sold on GST invoice"></div>' +
            "  </div>" +
            '  <div data-vf="calcbox" style="margin-top:10px;padding:8px 10px;background:#ecfeff;border:1px solid #67e8f9;border-radius:6px;font-size:12px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;"></div>' +
            '  <div style="margin-top:10px;display:flex;gap:8px;">' +
            '    <button class="btn-primary" data-vf="save" type="button">Save ' + voucherType + " Voucher (Accept)</button>" +
            '    <button class="btn-secondary" data-vf="save-inv" type="button">Save &amp; View GST Invoice</button>' +
            "  </div>" +
            "</div>";

          const itemSel = workEl.querySelector('[data-vf="item"]');
          const qtyIn = workEl.querySelector('[data-vf="qty"]');
          const rateIn = workEl.querySelector('[data-vf="rate"]');
          const gstSel = workEl.querySelector('[data-vf="gst"]');
          const calcBox = workEl.querySelector('[data-vf="calcbox"]');

          function recalc() {
            const qty = Math.max(1, parseFloat(qtyIn.value) || 1);
            const rate = Math.max(0, parseFloat(rateIn.value) || 0);
            const gstRate = parseFloat(gstSel.value) || 0;
            const taxable = itemSel.value ? qty * rate : rate;
            const gstTotal = (taxable * gstRate) / 100;
            const cgst = Math.round((gstTotal / 2) * 100) / 100;
            const sgst = Math.round((gstTotal / 2) * 100) / 100;
            const total = Math.round((taxable + cgst + sgst) * 100) / 100;
            calcBox.innerHTML =
              "<span>Taxable: <strong>Rs. " + fmtAmt(taxable) + "</strong></span>" +
              "<span>CGST (" + (gstRate / 2) + "%): <strong>Rs. " + fmtAmt(cgst) + "</strong></span>" +
              "<span>SGST (" + (gstRate / 2) + "%): <strong>Rs. " + fmtAmt(sgst) + "</strong></span>" +
              '<span style="color:#0f766e;font-size:13px;">Grand Total: <strong>Rs. ' + fmtAmt(total) + "</strong></span>";
            return { qty: qty, rate: rate, gstRate: gstRate, taxable: taxable, cgst: cgst, sgst: sgst, total: total };
          }

          itemSel.onchange = function () {
            const it = comp.items.find(function (x) { return x.id === itemSel.value; });
            if (it) {
              rateIn.value = String(it.rate);
              gstSel.value = String(it.gstRate);
            }
            recalc();
          };
          qtyIn.oninput = recalc;
          rateIn.oninput = recalc;
          gstSel.onchange = recalc;
          recalc();

          function commitInvoice(openAfter) {
            const m = recalc();
            if (m.total <= 0) {
              OS.toast("Amount 0 se zyada hona chahiye");
              return;
            }
            const partyId = workEl.querySelector('[data-vf="party"]').value;
            const date = workEl.querySelector('[data-vf="date"]').value || isoToday();
            const narr = workEl.querySelector('[data-vf="narr"]').value.trim();

            const entries = [];
            if (voucherType === "Sales") {
              entries.push({ ledgerId: partyId, dr: m.total, cr: 0 });
              entries.push({ ledgerId: "led_sales", dr: 0, cr: m.taxable });
              if (m.cgst > 0) entries.push({ ledgerId: "led_cgst", dr: 0, cr: m.cgst });
              if (m.sgst > 0) entries.push({ ledgerId: "led_sgst", dr: 0, cr: m.sgst });
            } else {
              entries.push({ ledgerId: "led_purchase", dr: m.taxable, cr: 0 });
              if (m.cgst > 0) entries.push({ ledgerId: "led_cgst", dr: m.cgst, cr: 0 });
              if (m.sgst > 0) entries.push({ ledgerId: "led_sgst", dr: m.sgst, cr: 0 });
              entries.push({ ledgerId: partyId, dr: 0, cr: m.total });
            }

            const v = {
              id: OS.uid("vch"),
              vNo: nextNo,
              type: voucherType,
              date: date,
              partyId: partyId,
              itemId: itemSel.value || null,
              qty: m.qty,
              rate: m.rate,
              taxable: m.taxable,
              gstRate: m.gstRate,
              cgst: m.cgst,
              sgst: m.sgst,
              total: m.total,
              narration: narr,
              entries: entries
            };
            comp.vouchers.push(v);
            saveTallyDB(db);
            OS.toast(voucherType + " voucher saved: " + v.vNo);
            if (openAfter) {
              activeInvoiceVoucher = v;
              go("invoice");
            } else {
              render();
            }
          }

          workEl.querySelector('[data-vf="save"]').onclick = function () { commitInvoice(false); };
          workEl.querySelector('[data-vf="save-inv"]').onclick = function () { commitInvoice(true); };
        } else {
          // F4 Contra, F5 Payment, F6 Receipt, F7 Journal
          const drLabel =
            voucherType === "Payment"
              ? "Particulars / Expense / Party (Dr)"
              : voucherType === "Receipt"
              ? "Account Received In - Cash/Bank (Dr)"
              : voucherType === "Contra"
              ? "Deposit To - Cash/Bank (Dr)"
              : "Debit Account (Dr)";
          const crLabel =
            voucherType === "Payment"
              ? "Paid From - Cash/Bank (Cr)"
              : voucherType === "Receipt"
              ? "Received From - Party/Income (Cr)"
              : voucherType === "Contra"
              ? "Withdraw From - Cash/Bank (Cr)"
              : "Credit Account (Cr)";

          const drOpts = voucherType === "Receipt" || voucherType === "Contra" ? cashBankOpts : allLedgerOpts;
          const crOpts = voucherType === "Payment" || voucherType === "Contra" ? cashBankOpts : allLedgerOpts;

          workEl.innerHTML =
            '<div class="tally-panel">' +
            '  <div class="tally-panel-title"><span>' + voucherType + ' Voucher Entry</span><span>No: ' + nextNo + "</span></div>" +
            '  <div class="tally-form-grid">' +
            '    <div class="tally-field"><label>Date</label><input data-vf="date" type="date" value="' + isoToday() + '"></div>' +
            '    <div class="tally-field"><label>' + drLabel + '</label><select data-vf="dr">' + drOpts + "</select></div>" +
            '    <div class="tally-field"><label>' + crLabel + '</label><select data-vf="cr">' + crOpts + "</select></div>" +
            '    <div class="tally-field"><label>Amount (Rs.)</label><input data-vf="amt" type="number" min="0" value="0"></div>' +
            '    <div class="tally-field" style="grid-column:1/-1;"><label>Narration</label><input data-vf="narr" placeholder="Being ' + voucherType.toLowerCase() + ' entry passed"></div>' +
            "  </div>" +
            '  <div style="margin-top:10px;">' +
            '    <button class="btn-primary" data-vf="save" type="button">Save ' + voucherType + " Voucher (Accept)</button>" +
            "  </div>" +
            "</div>";

          workEl.querySelector('[data-vf="save"]').onclick = function () {
            const drId = workEl.querySelector('[data-vf="dr"]').value;
            const crId = workEl.querySelector('[data-vf="cr"]').value;
            const amt = Math.round((parseFloat(workEl.querySelector('[data-vf="amt"]').value) || 0) * 100) / 100;
            const date = workEl.querySelector('[data-vf="date"]').value || isoToday();
            const narr = workEl.querySelector('[data-vf="narr"]').value.trim();

            if (amt <= 0) {
              OS.toast("Amount 0 se zyada dalein");
              return;
            }
            if (drId === crId) {
              OS.toast("Debit aur Credit ledger alag-alag hone chahiye");
              return;
            }

            comp.vouchers.push({
              id: OS.uid("vch"),
              vNo: nextNo,
              type: voucherType,
              date: date,
              partyId: voucherType === "Payment" ? drId : crId,
              itemId: null,
              qty: 0,
              rate: 0,
              taxable: amt,
              gstRate: 0,
              cgst: 0,
              sgst: 0,
              total: amt,
              narration: narr,
              entries: [
                { ledgerId: drId, dr: amt, cr: 0 },
                { ledgerId: crId, dr: 0, cr: amt }
              ]
            });
            saveTallyDB(db);
            OS.toast(voucherType + " saved: " + nextNo);
            render();
          };
        }
      }

      /* ---------------- DAY BOOK ---------------- */
      function renderDayBook(comp) {
        crumbEl.textContent = "Gateway > Display > Day Book";
        const rows = comp.vouchers
          .slice()
          .reverse()
          .map(function (v) {
            const drE = (v.entries || []).find(function (e) { return e.dr > 0; });
            const crE = (v.entries || []).find(function (e) { return e.cr > 0; });
            const drL = drE ? comp.ledgers.find(function (l) { return l.id === drE.ledgerId; }) : null;
            const crL = crE ? comp.ledgers.find(function (l) { return l.id === crE.ledgerId; }) : null;
            const desc = (drL ? drL.name : "-") + " Dr / " + (crL ? crL.name : "-") + " Cr";
            const canInv = v.type === "Sales" || v.type === "Purchase";

            return (
              "<tr><td>" + OS.escapeHtml(v.date) + "</td>" +
              "<td><strong>" + OS.escapeHtml(v.vNo) + "</strong></td>" +
              "<td>" + OS.escapeHtml(v.type) + "</td>" +
              "<td>" + OS.escapeHtml(desc) + "</td>" +
              "<td><strong>Rs. " + fmtAmt(v.total) + "</strong></td>" +
              "<td>" +
              (canInv ? '<button class="btn-primary btn-sm" data-inv="' + v.id + '" type="button">Invoice</button> ' : "") +
              '<button class="btn-danger btn-sm" data-delv="' + v.id + '" type="button">Del</button>' +
              "</td></tr>"
            );
          })
          .join("");

        workEl.innerHTML =
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Day Book (All Vouchers)</span><span>Total: ' + comp.vouchers.length + "</span></div>" +
          (comp.vouchers.length === 0
            ? '<div style="padding:18px;text-align:center;color:#475569;">Abhi koi voucher entry nahi hai. Right-side se F4–F9 dabakar entry karein.</div>'
            : '<table class="tally-table"><thead><tr><th>Date</th><th>No.</th><th>Type</th><th>Particulars</th><th>Amount</th><th>Action</th></tr></thead><tbody>' +
              rows +
              "</tbody></table>") +
          "</div>";

        workEl.querySelectorAll("[data-inv]").forEach(function (btn) {
          btn.onclick = function () {
            const vid = btn.getAttribute("data-inv");
            activeInvoiceVoucher = comp.vouchers.find(function (x) { return x.id === vid; }) || null;
            if (activeInvoiceVoucher) go("invoice");
          };
        });

        workEl.querySelectorAll("[data-delv]").forEach(function (btn) {
          btn.onclick = function () {
            const vid = btn.getAttribute("data-delv");
            OS.confirm("Delete Voucher", "Is voucher entry ko delete karein?", "Delete").then(function (ok) {
              if (!ok) return;
              comp.vouchers = comp.vouchers.filter(function (x) { return x.id !== vid; });
              saveTallyDB(db);
              OS.toast("Voucher deleted");
              render();
            });
          };
        });
      }

      /* ---------------- LEDGER STATEMENT ---------------- */
      function renderLedgerStatement(comp) {
        crumbEl.textContent = "Gateway > Display > Ledger Statement";
        if (!comp.ledgers.some(function (l) { return l.id === selectedLedgerId; })) {
          selectedLedgerId = comp.ledgers[0].id;
        }
        const ledger = comp.ledgers.find(function (l) { return l.id === selectedLedgerId; });
        const opts = comp.ledgers
          .map(function (l) {
            return '<option value="' + l.id + '"' + (l.id === selectedLedgerId ? " selected" : "") + ">" + OS.escapeHtml(l.name) + "</option>";
          })
          .join("");

        let drSum = ledger.openingType === "Dr" ? Number(ledger.opening) || 0 : 0;
        let crSum = ledger.openingType === "Cr" ? Number(ledger.opening) || 0 : 0;
        const lines = [];

        if (Number(ledger.opening) > 0) {
          lines.push(
            "<tr><td>Opening</td><td>-</td><td>Opening Balance</td><td>" +
            (ledger.openingType === "Dr" ? fmtAmt(ledger.opening) : "") +
            "</td><td>" +
            (ledger.openingType === "Cr" ? fmtAmt(ledger.opening) : "") +
            "</td></tr>"
          );
        }

        comp.vouchers.forEach(function (v) {
          (v.entries || []).forEach(function (en) {
            if (en.ledgerId !== selectedLedgerId) return;
            drSum += Number(en.dr) || 0;
            crSum += Number(en.cr) || 0;
            lines.push(
              "<tr><td>" + OS.escapeHtml(v.date) + "</td><td>" + OS.escapeHtml(v.vNo) + "</td>" +
              "<td>" + OS.escapeHtml(v.type + (v.narration ? " - " + v.narration : "")) + "</td>" +
              "<td>" + (en.dr > 0 ? fmtAmt(en.dr) : "") + "</td>" +
              "<td>" + (en.cr > 0 ? fmtAmt(en.cr) : "") + "</td></tr>"
            );
          });
        });

        const diff = drSum - crSum;
        const closingStr = "Rs. " + fmtAmt(Math.abs(diff)) + (diff >= 0 ? " Dr" : " Cr");

        workEl.innerHTML =
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Ledger Account Statement</span><span>Closing: ' + closingStr + "</span></div>" +
          '  <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px;">' +
          '    <label style="font-size:11px;font-weight:700;">Select Ledger:</label>' +
          '    <select data-st="led" style="padding:5px 8px;border:1px solid #94a3b8;border-radius:4px;">' + opts + "</select>" +
          "  </div>" +
          '  <table class="tally-table"><thead><tr><th>Date</th><th>Vch No</th><th>Particulars</th><th>Debit (Rs.)</th><th>Credit (Rs.)</th></tr></thead><tbody>' +
          (lines.length ? lines.join("") : '<tr><td colspan="5" style="text-align:center;">Koi transaction nahi mila.</td></tr>') +
          '<tr style="font-weight:700;background:#e0f2fe;"><td colspan="3">Total</td><td>' + fmtAmt(drSum) + "</td><td>" + fmtAmt(crSum) + "</td></tr>" +
          "</tbody></table>" +
          "</div>";

        workEl.querySelector('[data-st="led"]').onchange = function (e) {
          selectedLedgerId = e.target.value;
          render();
        };
      }

      /* ---------------- PROFIT & LOSS A/C ---------------- */
      function renderPnL(comp) {
        crumbEl.textContent = "Gateway > Profit & Loss A/c";
        const fin = computeFinancials(comp);

        const expHtml = fin.expenseRows
          .map(function (r) {
            return "<tr><td>" + OS.escapeHtml(r.name) + '</td><td style="text-align:right;">' + fmtAmt(r.amount) + "</td></tr>";
          })
          .join("");
        const incHtml = fin.incomeRows
          .map(function (r) {
            return "<tr><td>" + OS.escapeHtml(r.name) + '</td><td style="text-align:right;">' + fmtAmt(r.amount) + "</td></tr>";
          })
          .join("");

        const grandTotal = Math.max(fin.totalIncome, fin.totalExpense);

        workEl.innerHTML =
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Profit &amp; Loss Account</span><span>FY ' + OS.escapeHtml(comp.fy) + "</span></div>" +
          '  <div class="tally-gateway-grid">' +
          '    <div>' +
          '      <table class="tally-table"><thead><tr><th>Expenses (Dr)</th><th style="text-align:right;">Amount (Rs.)</th></tr></thead><tbody>' +
          expHtml +
          (fin.netProfit >= 0
            ? '<tr style="font-weight:700;color:#15803d;"><td>Net Profit</td><td style="text-align:right;">' + fmtAmt(fin.netProfit) + "</td></tr>"
            : "") +
          '<tr style="font-weight:800;background:#e0f2fe;"><td>Total</td><td style="text-align:right;">' + fmtAmt(grandTotal) + "</td></tr>" +
          "      </tbody></table>" +
          "    </div>" +
          '    <div>' +
          '      <table class="tally-table"><thead><tr><th>Income (Cr)</th><th style="text-align:right;">Amount (Rs.)</th></tr></thead><tbody>' +
          incHtml +
          (fin.netProfit < 0
            ? '<tr style="font-weight:700;color:#dc2626;"><td>Net Loss</td><td style="text-align:right;">' + fmtAmt(-fin.netProfit) + "</td></tr>"
            : "") +
          '<tr style="font-weight:800;background:#e0f2fe;"><td>Total</td><td style="text-align:right;">' + fmtAmt(grandTotal) + "</td></tr>" +
          "      </tbody></table>" +
          "    </div>" +
          "  </div>" +
          "</div>";
      }

      /* ---------------- BALANCE SHEET ---------------- */
      function renderBalanceSheet(comp) {
        crumbEl.textContent = "Gateway > Balance Sheet";
        const fin = computeFinancials(comp);

        const liabHtml = fin.liabRows
          .map(function (r) {
            return "<tr><td>" + OS.escapeHtml(r.name) + '</td><td style="text-align:right;">' + fmtAmt(r.amount) + "</td></tr>";
          })
          .join("");
        const assetHtml = fin.assetRows
          .map(function (r) {
            return "<tr><td>" + OS.escapeHtml(r.name) + '</td><td style="text-align:right;">' + fmtAmt(r.amount) + "</td></tr>";
          })
          .join("");

        workEl.innerHTML =
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>Balance Sheet</span><span>As on ' + OS.todayStr() + "</span></div>" +
          '  <div class="tally-gateway-grid">' +
          '    <div>' +
          '      <table class="tally-table"><thead><tr><th>Liabilities</th><th style="text-align:right;">Amount (Rs.)</th></tr></thead><tbody>' +
          liabHtml +
          '<tr style="font-weight:800;background:#e0f2fe;"><td>Total</td><td style="text-align:right;">' + fmtAmt(fin.totalLiab) + "</td></tr>" +
          "      </tbody></table>" +
          "    </div>" +
          '    <div>' +
          '      <table class="tally-table"><thead><tr><th>Assets</th><th style="text-align:right;">Amount (Rs.)</th></tr></thead><tbody>' +
          assetHtml +
          '<tr style="font-weight:800;background:#e0f2fe;"><td>Total</td><td style="text-align:right;">' + fmtAmt(fin.totalAssets) + "</td></tr>" +
          "      </tbody></table>" +
          "    </div>" +
          "  </div>" +
          "</div>";
      }

      /* ---------------- GST INVOICE PREVIEW & EXPORT ---------------- */
      function renderInvoiceView(comp) {
        crumbEl.textContent = "Gateway > GST Tax Invoice";
        if (!activeInvoiceVoucher) {
          go("daybook");
          return;
        }
        const txt = buildInvoiceText(comp, activeInvoiceVoucher);
        const fname = "Invoice_" + activeInvoiceVoucher.vNo + ".txt";

        workEl.innerHTML =
          '<div class="tally-panel">' +
          '  <div class="tally-panel-title"><span>GST Tax Invoice Preview</span><span>' + OS.escapeHtml(activeInvoiceVoucher.vNo) + "</span></div>" +
          '  <pre style="background:#f8fafc;border:1px solid #cbd5e1;padding:10px;border-radius:6px;font-family:ui-monospace,monospace;font-size:12px;overflow-x:auto;line-height:1.5;">' +
          OS.escapeHtml(txt) +
          "</pre>" +
          '  <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">' +
          '    <button class="btn-primary btn-sm" data-iv="export" type="button">Export Invoice to Phone (.txt)</button>' +
          '    <button class="btn-secondary btn-sm" data-iv="savepc" type="button">Save in SmartPC Documents</button>' +
          '    <button class="btn-secondary btn-sm" data-iv="back" type="button">Back to Day Book</button>' +
          "  </div>" +
          "</div>";

        workEl.querySelector('[data-iv="export"]').onclick = function () {
          OS.downloadText(fname, txt, "text/plain");
        };
        workEl.querySelector('[data-iv="savepc"]').onclick = function () {
          OS.fs.saveFile("documents", fname, txt);
          OS.toast("Saved in Documents: " + fname);
        };
        workEl.querySelector('[data-iv="back"]').onclick = function () {
          go("daybook");
        };
      }

      render();

      return {
        onKeyDown: function (e) {
          if (e.key === "F3") { e.preventDefault(); go("company"); return true; }
          if (e.key === "F4") { e.preventDefault(); go("voucher", "Contra"); return true; }
          if (e.key === "F5") { e.preventDefault(); go("voucher", "Payment"); return true; }
          if (e.key === "F6") { e.preventDefault(); go("voucher", "Receipt"); return true; }
          if (e.key === "F7") { e.preventDefault(); go("voucher", "Journal"); return true; }
          if (e.key === "F8") { e.preventDefault(); go("voucher", "Sales"); return true; }
          if (e.key === "F9") { e.preventDefault(); go("voucher", "Purchase"); return true; }
          if (e.key === "Escape" && view !== "gateway") {
            e.preventDefault();
            go("gateway");
            return true;
          }
          return false;
        }
      };
    }
  });
})();
