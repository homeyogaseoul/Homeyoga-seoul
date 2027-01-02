/* =============================================================
   홈요가 서울 · 오피스 요가 서울 — app.js
   -------------------------------------------------------------
   · 의존성 없는 순수 JavaScript (빌드 도구 없음)
   · 라우팅: 해시 기반 (#home/passes, #office/survey ...)
   · 설정값: js/config.js (window.HOMEYOGA_CONFIG)
   ============================================================= */
(function () {
  "use strict";

  var CFG = window.HOMEYOGA_CONFIG || {};
  var CONTACT = Object.assign({
    PHONE_DISPLAY: "010-2423-5758",
    PHONE_E164: "+821024235758",
    SMS_NUMBER: "01024235758",
    EMAIL: "homeyogaseoul@gmail.com",
    INSTAGRAM: "@homeyogaseoul",
    INSTAGRAM_URL: "https://instagram.com/homeyogaseoul",
    BANK: "신한은행",
    ACCOUNT_NUMBER: "110-338-883708",
    ACCOUNT_HOLDER: "맹나래"
  }, CFG.CONTACT || {});

  var DEMO = Object.assign({ name: "체험회원", code: "0000" }, CFG.DEMO_MEMBER || {});

  /* ------------------------------------------------------------
     라우팅 정보
  ------------------------------------------------------------ */
  var BRANDS = {
    home: { eyebrow: "HOME YOGA SEOUL", name: "홈요가 서울" },
    office: { eyebrow: "OFFICE YOGA SEOUL", name: "오피스 요가 서울" }
  };

  var ROUTES = {
    "home/passes": { tab: "home", page: "passes", title: "수강권 안내" },
    "home/mine": { tab: "home", page: "mine", title: "마이페이지" },
    "home/apply": { tab: "home", page: "apply", title: "신규 신청" },
    "home/info": { tab: "home", page: "info", title: "안내" },
    "office/programs": { tab: "office", page: "programs", title: "프로그램" },
    "office/places": { tab: "office", page: "places", title: "함께한 곳" },
    "office/survey": { tab: "office", page: "survey", title: "사후 만족도 조사" },
    "office/inquiry": { tab: "office", page: "inquiry", title: "기업 문의 · 제안서 요청" }
  };

  var DEFAULT_ROUTE = { home: "home/passes", office: "office/programs" };
  var lastRoute = { home: "home/passes", office: "office/programs" };
  var currentRoute = null;
  var pendingSection = null;

  /* ------------------------------------------------------------
     수강권 데이터
     ※ 수강권 회차는 4 · 8 · 10 · 20회만 운영합니다.
  ------------------------------------------------------------ */
  var TICKET_TYPES = {
    "1:1": {
      key: "1:1",
      label: "1:1",
      name: "1:1 개인 레슨",
      sub: "나를 위한 개인 레슨",
      desc: "강사와 둘이서, 내 몸과 컨디션에 맞춰 진행하는 방문 레슨입니다."
    },
    "2:1": {
      key: "2:1",
      label: "2:1",
      name: "2:1 함께하는 레슨",
      sub: "둘이 함께하는 레슨",
      desc: "친구·가족·동료와 함께, 둘의 흐름에 맞춰 진행하는 방문 레슨입니다."
    }
  };
  var SESSIONS = [4, 8, 10, 20];
  var SESSION_TAGS = { 4: "가볍게 시작", 8: "꾸준한 루틴", 10: "집중 관리", 20: "오래 함께" };

  /* ------------------------------------------------------------
     작은 도우미들
  ------------------------------------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  var toastTimer = null;
  function toast(message) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove("is-show"); }, 2400);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) { /* 아래 fallback 시도 */ }
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.left = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  /* sms: 링크 — iOS는 &body=, 그 외는 ?body= 형식을 씁니다. */
  function buildSmsHref(body) {
    var number = CONTACT.SMS_NUMBER;
    var sep = isIOS() ? "&" : "?";
    return "sms:" + number + sep + "body=" + encodeURIComponent(body);
  }

  function buildMailtoHref(to, subject, body) {
    return "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function showError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }
  function hideError(el) {
    if (!el) return;
    el.textContent = "";
    el.hidden = true;
  }

  /* ------------------------------------------------------------
     라우터
  ------------------------------------------------------------ */
  function parseHash() {
    var raw = (location.hash || "").replace(/^#\/?/, "").trim();
    if (raw && ROUTES[raw]) return raw;
    return null;
  }

  function navigate(route) {
    if (!ROUTES[route]) route = "home/passes";
    if (parseHash() === route) {
      renderRoute(route);
    } else {
      location.hash = route;
    }
  }

  function renderRoute(route, opts) {
    if (!ROUTES[route]) route = "home/passes";
    var target = ROUTES[route];
    var brand = BRANDS[target.tab];
    currentRoute = route;
    lastRoute[target.tab] = route;

    /* 상단 탭 */
    $all(".top-tab").forEach(function (btn) {
      var on = btn.getAttribute("data-tab") === target.tab;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
      btn.tabIndex = on ? 0 : -1;
    });

    /* 탭 패널 + 하위 페이지 */
    $all(".tab-panel").forEach(function (panel) {
      var isTab = panel.getAttribute("data-tab") === target.tab;
      panel.hidden = !isTab;
      $all(".page", panel).forEach(function (pageEl) {
        pageEl.hidden = !(isTab && pageEl.getAttribute("data-page") === target.page);
      });
    });

    /* 하단 탭 네비게이션 */
    $all(".nav-group").forEach(function (group) {
      group.hidden = group.getAttribute("data-nav-group") !== target.tab;
    });
    $all(".nav-item").forEach(function (btn) {
      var on = btn.getAttribute("data-route") === route;
      btn.classList.toggle("is-active", on);
      if (on) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    /* 헤더 브랜드 · 문서 제목 */
    var eyebrow = $("#brand-eyebrow");
    var name = $("#brand-name");
    if (eyebrow) eyebrow.textContent = brand.eyebrow;
    if (name) name.textContent = brand.name;
    document.title = target.title + " · " + brand.name;

    if (pendingSection) {
      scrollToPendingSection();
    } else if (!opts || !opts.noScroll) {
      window.scrollTo(0, 0);
    }
  }

  /* 약관 섹션으로 바로 이동 (약관 보기 링크) */
  function scrollToPendingSection() {
    var id = pendingSection;
    pendingSection = null;
    var el = document.getElementById(id);
    if (!el) return;
    window.requestAnimationFrame(function () {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function initSectionLinks() {
    document.addEventListener("click", function (ev) {
      var link = ev.target.closest("[data-goto-section]");
      if (!link) return;
      var route = (link.getAttribute("href") || "").replace(/^#\/?/, "");
      if (!ROUTES[route]) return;
      ev.preventDefault();
      pendingSection = link.getAttribute("data-goto-section");
      navigate(route);
    });
  }

  function initRouting() {
    if (!parseHash()) {
      var initial = "home/passes";
      try { history.replaceState(null, "", "#" + initial); } catch (err) { /* 무시 */ }
      renderRoute(initial, { noScroll: true });
    } else {
      renderRoute(parseHash(), { noScroll: true });
    }

    window.addEventListener("hashchange", function () {
      renderRoute(parseHash() || "home/passes");
    });

    $all(".top-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tab = btn.getAttribute("data-tab");
        var target = ROUTES[currentRoute];
        if (target && target.tab === tab) return;
        navigate(lastRoute[tab] || DEFAULT_ROUTE[tab]);
      });
      btn.addEventListener("keydown", function (ev) {
        if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
        ev.preventDefault();
        var other = btn.getAttribute("data-tab") === "home" ? "office" : "home";
        var otherBtn = $('.top-tab[data-tab="' + other + '"]');
        if (otherBtn) { otherBtn.focus(); otherBtn.click(); }
      });
    });

    $all(".nav-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigate(btn.getAttribute("data-route"));
      });
    });
  }

  /* ------------------------------------------------------------
     수강권 안내 (탭 1 · 로그인 없음)
  ------------------------------------------------------------ */
  var activePassType = null;

  function passCardHtml(typeKey, session, index) {
    var type = TICKET_TYPES[typeKey];
    return '' +
      '<article class="pass-card" style="--i:' + index + '">' +
        '<div class="pass-card-head">' +
          '<span class="pass-count">' + session + '회</span>' +
          '<span class="pass-tag">' + escapeHtml(SESSION_TAGS[session] || "") + '</span>' +
        '</div>' +
        '<p class="pass-name">' + escapeHtml(type.name) + ' · ' + session + '회 수강권</p>' +
        '<p class="pass-note">방문 지역·회차에 따라 맞춤 안내</p>' +
        '<button type="button" class="btn btn-outline btn-sm btn-block js-apply" data-type="' + typeKey + '" data-sessions="' + session + '">신청하기</button>' +
      '</article>';
  }

  function renderPassPanel(typeKey) {
    var type = TICKET_TYPES[typeKey];
    var panel = $("#pass-panel");
    var title = $("#pass-panel-title");
    var desc = $("#pass-panel-desc");
    var grid = $("#pass-grid");
    if (!panel || !grid) return;

    title.textContent = type.name + " 수강권";
    desc.textContent = type.desc;
    grid.innerHTML = SESSIONS.map(function (n, i) { return passCardHtml(typeKey, n, i); }).join("");
    panel.hidden = false;
    // 다시 열 때마다 카드가 차례로 펼쳐지는 애니메이션 재시작
    grid.classList.remove("is-replay");
    void grid.offsetWidth;
    grid.classList.add("is-replay");
  }

  function syncPassTypeButtons() {
    var hint = $("#pass-hint");
    $all(".type-btn").forEach(function (btn) {
      var on = btn.getAttribute("data-pass-type") === activePassType;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (hint) hint.hidden = activePassType !== null;
  }

  function initPasses() {
    $all(".type-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var type = btn.getAttribute("data-pass-type");
        if (activePassType === type) {
          activePassType = null;
          $("#pass-panel").hidden = true;
        } else {
          activePassType = type;
          renderPassPanel(type);
        }
        syncPassTypeButtons();
      });
    });

    // "신청하기" → 신규 신청 탭으로 종류·회차가 선택된 상태로 이동
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".js-apply");
      if (!btn) return;
      var type = btn.getAttribute("data-type");
      var sessions = btn.getAttribute("data-sessions");
      var typeRadio = $('#apply-form input[name="apply-type"][value="' + type + '"]');
      var sessRadio = $('#apply-form input[name="apply-sessions"][value="' + sessions + '"]');
      if (typeRadio) typeRadio.checked = true;
      if (sessRadio) sessRadio.checked = true;
      var result = $("#apply-result");
      if (result) result.hidden = true;
      navigate("home/apply");
    });
  }

  /* ------------------------------------------------------------
     내 수강권 (탭 1 · 선택 로그인 / 데모)
  ------------------------------------------------------------ */
  var AUTO_KEY = "hy_member_autologin_v1";

  var DEMO_MEMBER_DATA = {
    demo: true,
    name: "체험회원",
    typeName: "1:1 개인 방문 레슨",
    total: 10,
    used: 2,
    remaining: 8,
    validUntil: "2027년 2월 28일",
    records: [
      { date: "2026.12.01 (화)", title: "수강권 등록", note: "1:1 10회 수강권 등록", delta: "등록" },
      { date: "2026.12.15 (화)", title: "정기 레슨", note: "코어 · 하체 밸런스", delta: "-1회" },
      { date: "2026.12.22 (화)", title: "정기 레슨", note: "목 · 어깨 스트레칭 중심", delta: "-1회" }
    ]
  };

  function saveAutoLogin(data) {
    try { localStorage.setItem(AUTO_KEY, JSON.stringify(data)); } catch (err) { /* 무시 */ }
  }
  function clearAutoLogin() {
    try { localStorage.removeItem(AUTO_KEY); } catch (err) { /* 무시 */ }
  }
  function loadAutoLogin() {
    try {
      var raw = localStorage.getItem(AUTO_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (data && typeof data.name === "string" && typeof data.code === "string") return data;
    } catch (err) { /* 무시 */ }
    return null;
  }

  function renderDemoMember() {
    var m = DEMO_MEMBER_DATA;
    var result = $("#mine-result");
    if (!result) return;
    var pct = m.total > 0 ? Math.round((m.remaining / m.total) * 100) : 0;
    var recordsHtml = m.records.map(function (r) {
      return '' +
        '<li class="record-item">' +
          '<span class="record-date">' + escapeHtml(r.date) + '</span>' +
          '<div class="record-body">' +
            '<p class="record-title">' + escapeHtml(r.title) + '</p>' +
            '<p class="record-note">' + escapeHtml(r.note) + '</p>' +
          '</div>' +
          '<span class="record-delta' + (r.delta === "등록" ? " is-register" : "") + '">' + escapeHtml(r.delta) + '</span>' +
        '</li>';
    }).join("");

    result.innerHTML = '' +
      '<div class="member-head">' +
        '<div class="avatar" aria-hidden="true">' + escapeHtml(m.name.slice(0, 1)) + '</div>' +
        '<div class="member-id">' +
          '<h2 class="member-name">' + escapeHtml(m.name) + ' 님</h2>' +
          '<p class="member-type">' + escapeHtml(m.typeName) + '</p>' +
        '</div>' +
        '<span class="badge badge-demo">체험용 데모</span>' +
      '</div>' +
      '<div class="balance-card">' +
        '<div class="balance-top">' +
          '<span class="balance-label">잔여 횟수</span>' +
          '<span class="balance-expire">유효기간 ' + escapeHtml(m.validUntil) + '까지</span>' +
        '</div>' +
        '<p class="balance-value' + (m.remaining <= 2 ? " is-low" : "") + '"><strong>' + m.remaining + '</strong><span> / ' + m.total + '회</span></p>' +
        '<div class="meter" role="img" aria-label="총 ' + m.total + '회 중 ' + m.remaining + '회 남음"><span style="width:' + pct + '%"></span></div>' +
        '<div class="balance-meta">' +
          '<span>총 ' + m.total + '회 중 ' + m.used + '회 사용</span>' +
          '<span>잔여 2회 이하일 때 재등록을 안내드립니다.</span>' +
        '</div>' +
      '</div>' +
      '<h3 class="section-mini-title">최근 수업 기록</h3>' +
      '<ul class="record-list">' + recordsHtml + '</ul>' +
      '<p class="fine-print">체험용 데모 화면입니다. 실제 회원 정보가 아닙니다. 구글 시트 연동 후 실제 수강권 정보가 표시됩니다.</p>' +
      '<button type="button" class="btn btn-ghost btn-block" id="mine-close">닫기</button>';

    result.hidden = false;
    var closeBtn = $("#mine-close", result);
    if (closeBtn) closeBtn.addEventListener("click", function () { result.hidden = true; });
  }

  /* 향후 Google Sheets / Apps Script 웹앱 연동용 조회 함수
     기대 응답: { ok: true, member: { name, typeName, total, used, remaining, validUntil, records: [{date,title,note,delta}] } } */
  async function queryMember(name, code) {
    var url = new URL(CFG.MEMBER_API_URL, location.href);
    url.searchParams.set("name", name);
    url.searchParams.set("code", code);
    var res = await fetch(url.toString(), { method: "GET" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    var data = await res.json();
    if (!data || data.ok === false || !data.member) return null;
    return data.member;
  }

  function setMineLoading(loading) {
    var btn = $("#mine-submit");
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? "확인 중…" : "내 수강권 확인";
  }

  async function runMemberQuery(name, code, opts) {
    var errorEl = $("#mine-error");
    var pendingEl = $("#mine-pending");
    var resultEl = $("#mine-result");
    hideError(errorEl);
    if (pendingEl) pendingEl.hidden = true;
    if (!CFG.MEMBER_API_URL) {
      if (resultEl) resultEl.hidden = true;
      if (pendingEl) pendingEl.hidden = false;
      return;
    }
    if (!opts || !opts.silent) setMineLoading(true);
    try {
      var member = await queryMember(name, code);
      if (!member) {
        if (resultEl) resultEl.hidden = true;
        showError(errorEl, "등록된 수강권 정보를 찾을 수 없습니다. 이름과 연락처 뒷 4자리를 다시 확인해 주세요.");
      } else {
        renderDemoMemberFor(member);
      }
    } catch (err) {
      if (resultEl) resultEl.hidden = true;
      showError(errorEl, "지금은 수강권 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setMineLoading(false);
    }
  }

  /* API가 실제 회원 데이터를 돌려줄 때의 렌더링 (데모와 같은 레이아웃, 배지 없음) */
  function renderDemoMemberFor(member) {
    var result = $("#mine-result");
    if (!result) return;
    var total = Number(member.total) || 0;
    var used = Number(member.used) || 0;
    var remaining = member.remaining != null ? Number(member.remaining) : Math.max(total - used, 0);
    var records = Array.isArray(member.records) ? member.records : [];
    var pct = total > 0 ? Math.round((remaining / total) * 100) : 0;
    var recordsHtml = records.map(function (r) {
      var delta = r.delta != null ? String(r.delta) : "";
      return '' +
        '<li class="record-item">' +
          '<span class="record-date">' + escapeHtml(r.date || "") + '</span>' +
          '<div class="record-body">' +
            '<p class="record-title">' + escapeHtml(r.title || "") + '</p>' +
            '<p class="record-note">' + escapeHtml(r.note || "") + '</p>' +
          '</div>' +
          '<span class="record-delta' + (delta === "등록" ? " is-register" : "") + '">' + escapeHtml(delta) + '</span>' +
        '</li>';
    }).join("");

    result.innerHTML = '' +
      '<div class="member-head">' +
        '<div class="avatar" aria-hidden="true">' + escapeHtml(String(member.name || "").slice(0, 1)) + '</div>' +
        '<div class="member-id">' +
          '<h2 class="member-name">' + escapeHtml(member.name || "") + ' 님</h2>' +
          '<p class="member-type">' + escapeHtml(member.typeName || "") + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="balance-card">' +
        '<div class="balance-top">' +
          '<span class="balance-label">잔여 횟수</span>' +
          '<span class="balance-expire">' + (member.validUntil ? "유효기간 " + escapeHtml(member.validUntil) + "까지" : "") + '</span>' +
        '</div>' +
        '<p class="balance-value' + (remaining <= 2 ? " is-low" : "") + '"><strong>' + remaining + '</strong><span> / ' + total + '회</span></p>' +
        '<div class="meter" role="img" aria-label="총 ' + total + '회 중 ' + remaining + '회 남음"><span style="width:' + pct + '%"></span></div>' +
        '<div class="balance-meta">' +
          '<span>총 ' + total + '회 중 ' + used + '회 사용</span>' +
          '<span>잔여 2회 이하일 때 재등록을 안내드립니다.</span>' +
        '</div>' +
      '</div>' +
      '<h3 class="section-mini-title">최근 수업 기록</h3>' +
      (recordsHtml ? '<ul class="record-list">' + recordsHtml + '</ul>' : '<p class="fine-print">표시할 수업 기록이 없습니다.</p>') +
      '<button type="button" class="btn btn-ghost btn-block" id="mine-close">닫기</button>';

    result.hidden = false;
    var closeBtn = $("#mine-close", result);
    if (closeBtn) closeBtn.addEventListener("click", function () { result.hidden = true; });
  }

  function initMine() {
    var form = $("#mine-form");
    if (!form) return;
    var nameInput = $("#mine-name");
    var codeInput = $("#mine-code");
    var autoInput = $("#mine-auto");
    var errorEl = $("#mine-error");
    var pendingEl = $("#mine-pending");
    var resultEl = $("#mine-result");
    var demoBtn = $("#mine-demo-btn");

    function fillAndShowDemo() {
      nameInput.value = DEMO.name;
      codeInput.value = DEMO.code;
      hideError(errorEl);
      if (pendingEl) pendingEl.hidden = true;
      renderDemoMember();
      if (resultEl) resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = nameInput.value.trim();
      var code = codeInput.value.trim();
      hideError(errorEl);
      if (pendingEl) pendingEl.hidden = true;
      if (!name || !code) {
        if (resultEl) resultEl.hidden = true;
        showError(errorEl, "이름과 연락처 뒷 4자리(또는 회원 코드)를 입력해 주세요.");
        return;
      }
      if (autoInput.checked) saveAutoLogin({ name: name, code: code });
      else clearAutoLogin();

      if (name === DEMO.name && code === DEMO.code) {
        renderDemoMember();
        if (resultEl) resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      runMemberQuery(name, code);
    });

    if (demoBtn) demoBtn.addEventListener("click", fillAndShowDemo);

    /* 자동 로그인 복원 */
    var saved = loadAutoLogin();
    if (saved) {
      nameInput.value = saved.name;
      codeInput.value = saved.code;
      autoInput.checked = true;
      if (saved.name === DEMO.name && saved.code === DEMO.code) {
        renderDemoMember();
      } else if (CFG.MEMBER_API_URL) {
        runMemberQuery(saved.name, saved.code, { silent: true });
      }
    }
  }

  /* ------------------------------------------------------------
     신규 신청 (탭 1 · 로그인 없음)
  ------------------------------------------------------------ */
  function buildApplySummary(d) {
    var type = TICKET_TYPES[d.type] || TICKET_TYPES["1:1"];
    var lines = [
      "[홈요가 서울 · 신규 수강권 신청]",
      "",
      "· 레슨 종류: " + type.name,
      "· 횟수: " + d.sessions + "회",
      "· 성함: " + (d.name || "(미입력)"),
      "· 연락처: " + (d.phone || "(미입력)"),
      "· 방문 희망 지역: " + (d.area || "(미입력)"),
      "· 희망 요일·시간대: " + (d.time || "(미입력)"),
      "· 요청 메모: " + (d.memo || "(미입력)"),
      "",
      "입금 계좌: " + CONTACT.BANK + " " + CONTACT.ACCOUNT_NUMBER + " (예금주 " + CONTACT.ACCOUNT_HOLDER + ")",
      "계좌이체 및 카드 결제 모두 가능합니다."
    ];
    return lines.join("\n");
  }

  function initApply() {
    var form = $("#apply-form");
    if (!form) return;
    var errorEl = $("#apply-error");
    var resultEl = $("#apply-result");
    var summaryEl = $("#apply-summary-text");
    var smsEl = $("#apply-sms");
    var mailEl = $("#apply-mailto");
    var copyEl = $("#apply-copy");
    var nameInput = $("#apply-name");
    var phoneInput = $("#apply-phone");
    var termsInput = $("#apply-terms");

    form.addEventListener("input", function () {
      if (resultEl && !resultEl.hidden) resultEl.hidden = true;
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      hideError(errorEl);
      var typeRadio = form.querySelector('input[name="apply-type"]:checked');
      var sessRadio = form.querySelector('input[name="apply-sessions"]:checked');
      var data = {
        type: typeRadio ? typeRadio.value : "1:1",
        sessions: sessRadio ? sessRadio.value : "4",
        name: nameInput.value.trim(),
        phone: phoneInput.value.trim(),
        area: $("#apply-area").value.trim(),
        time: $("#apply-time").value.trim(),
        memo: $("#apply-memo").value.trim()
      };

      if (!data.name || !data.phone) {
        showError(errorEl, "성함과 연락처를 입력해 주세요.");
        (data.name ? phoneInput : nameInput).focus();
        return;
      }

      if (termsInput && !termsInput.checked) {
        showError(errorEl, "수강 약관·환불 규정을 확인해 주세요.");
        termsInput.focus();
        return;
      }

      var text = buildApplySummary(data);
      summaryEl.textContent = text;
      smsEl.setAttribute("href", buildSmsHref(text));
      mailEl.setAttribute("href", buildMailtoHref(CONTACT.EMAIL, "홈요가 서울 신규 수강권 신청", text));
      copyEl.setAttribute("data-summary-copy", "apply");

      resultEl.hidden = false;
      resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    if (copyEl) {
      copyEl.addEventListener("click", async function () {
        var ok = await copyText(summaryEl.textContent);
        toast(ok ? "신청 내용을 복사했습니다." : "복사하지 못했어요. 내용을 길게 눌러 직접 복사해 주세요.");
      });
    }
  }

  /* ------------------------------------------------------------
     오피스 요가 서울 · 기업 문의 (탭 2 · 로그인 없음)
  ------------------------------------------------------------ */
  var interestProgram = null;

  function buildInquirySummary(d) {
    var lines = [
      "[오피스 요가 서울 · 기업 문의]",
      "",
      "· 담당자 성함: " + (d.contactName || "(미입력)"),
      "· 회사명: " + (d.company || "(미입력)"),
      "· 연락처: " + (d.phone || "(미입력)"),
      "· 예상 인원: " + (d.headcount || "(미입력)"),
      "· 희망 시간대: " + (d.time || "(미입력)"),
      "· 장소(매트 유무): " + (d.place || "(미입력)")
    ];
    if (d.interest) lines.push("· 관심 프로그램: " + d.interest);
    lines.push("");
    lines.push("맞춤 견적과 제안서를 요청드립니다.");
    return lines.join("\n");
  }

  function syncInterestChip() {
    var chip = $("#inquiry-interest");
    var nameEl = $("#inquiry-interest-name");
    if (!chip || !nameEl) return;
    if (interestProgram) {
      nameEl.textContent = interestProgram;
      chip.hidden = false;
    } else {
      chip.hidden = true;
      nameEl.textContent = "";
    }
  }

  function initInquiry() {
    var form = $("#inquiry-form");
    if (!form) return;
    var errorEl = $("#inquiry-error");
    var resultEl = $("#inquiry-result");
    var summaryEl = $("#inquiry-summary-text");
    var mailEl = $("#inquiry-mailto");
    var smsEl = $("#inquiry-sms");
    var copyEl = $("#inquiry-copy");
    var nameInput = $("#inq-contact-name");
    var companyInput = $("#inq-company");
    var phoneInput = $("#inq-phone");

    // 프로그램 카드의 "이 프로그램 문의 →"
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".js-program-inquiry");
      if (!btn) return;
      interestProgram = btn.getAttribute("data-program");
      syncInterestChip();
      if (resultEl) resultEl.hidden = true;
      navigate("office/inquiry");
    });

    var clearBtn = $("#inquiry-interest-clear");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        interestProgram = null;
        syncInterestChip();
        if (resultEl) resultEl.hidden = true;
      });
    }

    form.addEventListener("input", function () {
      if (resultEl && !resultEl.hidden) resultEl.hidden = true;
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      hideError(errorEl);
      var data = {
        contactName: nameInput.value.trim(),
        company: companyInput.value.trim(),
        phone: phoneInput.value.trim(),
        headcount: $("#inq-headcount").value.trim(),
        time: $("#inq-time").value.trim(),
        place: $("#inq-place").value.trim(),
        interest: interestProgram
      };

      if (!data.contactName || !data.company || !data.phone) {
        showError(errorEl, "담당자 성함, 회사명, 연락처를 입력해 주세요.");
        if (!data.contactName) nameInput.focus();
        else if (!data.company) companyInput.focus();
        else phoneInput.focus();
        return;
      }

      var text = buildInquirySummary(data);
      summaryEl.textContent = text;
      mailEl.setAttribute("href", buildMailtoHref(CONTACT.EMAIL, "오피스 요가 서울 기업 문의 — " + data.company, text));
      smsEl.setAttribute("href", buildSmsHref(text));

      resultEl.hidden = false;
      resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    if (copyEl) {
      copyEl.addEventListener("click", async function () {
        var ok = await copyText(summaryEl.textContent);
        toast(ok ? "문의 내용을 복사했습니다." : "복사하지 못했어요. 내용을 길게 눌러 직접 복사해 주세요.");
      });
    }
  }

  /* ------------------------------------------------------------
     공통: 계좌 복사 버튼 · 설정값 동기화
  ------------------------------------------------------------ */
  function initCopyButtons() {
    document.addEventListener("click", async function (ev) {
      var btn = ev.target.closest("[data-copy]");
      if (!btn) return;
      var ok = await copyText(btn.getAttribute("data-copy"));
      toast(ok ? (btn.getAttribute("data-copy-msg") || "복사했습니다.") : "복사하지 못했어요. 직접 선택해 복사해 주세요.");
    });
  }

  function syncConfigToDom() {
    var survey = $("#survey-link");
    if (survey && CFG.SURVEY_URL) survey.setAttribute("href", CFG.SURVEY_URL);

    var accEl = $("#account-number");
    if (accEl) accEl.textContent = CONTACT.ACCOUNT_NUMBER;
    $all('[data-copy="110-338-883708"]').forEach(function (btn) {
      btn.setAttribute("data-copy", CONTACT.ACCOUNT_NUMBER);
    });
  }

  /* ------------------------------------------------------------
     시작
  ------------------------------------------------------------ */
  function init() {
    syncConfigToDom();
    initRouting();
    initSectionLinks();
    initPasses();
    initMine();
    initApply();
    initInquiry();
    initCopyButtons();
    syncInterestChip();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
