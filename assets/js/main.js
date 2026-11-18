/* 투자N 부동산 매수 검증 — 화면 동작 */
(function () {
  "use strict";

  var STORE_KEY = "tuzan-cases-v1";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function readCases() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch (e) { return []; }
  }
  function writeCases(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* 모바일 메뉴 */
  var menuBtn = $(".menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".gnb a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* 주소 입력 → 신청 화면 */
  $$("form[data-addr-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (f.querySelector("input").value || "").trim();
      location.href = "apply.html" + (v ? "?addr=" + encodeURIComponent(v) : "") + "#form";
    });
  });

  /* 일자별 검증 기록 */
  var tlTabs = $$("[data-tl-tab]");
  if (tlTabs.length) {
    var showTl = function (key, focus) {
      tlTabs.forEach(function (t) {
        var on = t.getAttribute("data-tl-tab") === key;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      $$("[data-tl-panel]").forEach(function (p) {
        p.hidden = p.getAttribute("data-tl-panel") !== key;
      });
    };
    tlTabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        var k = t.getAttribute("data-tl-tab");
        showTl(k);
        if (history.replaceState) history.replaceState(null, "", "#d" + k);
      });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        var n = tlTabs[(i + d + tlTabs.length) % tlTabs.length];
        showTl(n.getAttribute("data-tl-tab"), true);
      });
    });
    $$("[data-tl-go]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var k = a.getAttribute("data-tl-go");
        showTl(k);
        if (history.replaceState) history.replaceState(null, "", "#d" + k);
        var bar = $(".tl-bar");
        if (bar) bar.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    var h = (location.hash || "").replace("#d", "");
    showTl(["1112", "1114", "1116"].indexOf(h) > -1 ? h : "1112");

    /* 그날 남긴 현장 사진 */
    $$("[data-thumbs]").forEach(function (box) {
      var main = $(box.getAttribute("data-thumbs"));
      var cap = $(box.getAttribute("data-cap"));
      $$("button", box).forEach(function (b) {
        b.addEventListener("click", function () {
          $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true");
          main.src = b.getAttribute("data-src");
          main.alt = b.getAttribute("data-alt");
          if (cap) cap.textContent = b.getAttribute("data-alt");
        });
      });
    });
  }

  /* 내 검증: 이 브라우저에서 접수한 건 */
  var myBox = $("[data-my-cases]");
  if (myBox) {
    var cases = readCases();
    if (cases.length) {
      myBox.hidden = false;
      var ul = $("ul", myBox);
      ul.innerHTML = cases.slice().reverse().map(function (c) {
        return "<li><span class='no'>" + esc(c.no) + "</span><span>" + esc(c.addr) + " · " + esc(c.typeLabel) +
          "</span><span class='chip open'>" + esc(c.planLabel) + " 접수</span></li>";
      }).join("");
    }
  }

  /* 주소 아틀라스 */
  var atlasData = window.ATLAS_DATA;
  var atlasBtns = $$("[data-atlas]");
  if (atlasData && atlasBtns.length) {
    var showAtlas = function (key) {
      var d = atlasData[key];
      if (!d) return;
      atlasBtns.forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-atlas") === key ? "true" : "false"); });
      var img = $("#atlas-img");
      img.src = d.img; img.alt = d.alt;
      img.classList.toggle("square", !!d.square);
      $("#atlas-kind").textContent = d.kind;
      $("#atlas-title").textContent = d.title;
      $("#atlas-sub").textContent = d.sub;
      $("#atlas-floor").textContent = d.floor;
      $("#atlas-point").textContent = d.point;
      $("#atlas-docs").textContent = d.docs;
      $("#atlas-date").textContent = d.date;
      $("#atlas-note").textContent = d.note;
      var go = $("#atlas-go");
      go.href = d.href; go.querySelector("span").textContent = d.cta;
      if (history.replaceState) history.replaceState(null, "", "#" + key);
    };
    atlasBtns.forEach(function (b) {
      b.addEventListener("click", function () { showAtlas(b.getAttribute("data-atlas")); });
    });
    var ak = (location.hash || "").slice(1);
    showAtlas(atlasData[ak] ? ak : atlasBtns[0].getAttribute("data-atlas"));
  }

  /* 보고서 목차 강조 */
  var rLinks = $$(".r-nav a");
  if (rLinks.length && "IntersectionObserver" in window) {
    var map = {};
    rLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          rLinks.forEach(function (a) { a.classList.remove("on"); });
          var a = map[en.target.id];
          if (a) a.classList.add("on");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
  var printBtn = $("[data-print]");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

  /* 검증 신청 */
  var form = $("#apply-form");
  if (form) {
    var params = new URLSearchParams(location.search);
    var addrIn = $("#f-addr");
    if (params.get("addr")) addrIn.value = params.get("addr");
    var typeSel = $("#f-type");
    if (params.get("type") && typeSel.querySelector("option[value='" + params.get("type") + "']")) typeSel.value = params.get("type");
    var planParam = params.get("plan");

    var SOURCES = {
      base: [
        ["건축물대장", "자동 조회"], ["토지이용계획", "자동 조회"], ["실거래가 비교 사례", "자동 조회"],
        ["공시가격·공시지가", "자동 조회"], ["등기사항증명서", "업로드 또는 법무사 열람"]
      ],
      apt: [["관리비·장기수선충당금 내역", "고객 제출"]],
      villa: [["위반건축물 표기·대지권", "자동 조회"], ["전입세대·확정일자 현황", "고객 발급"]],
      officetel: [["건축물 용도(업무·주거)", "자동 조회"], ["전입세대·확정일자 현황", "고객 발급"]],
      house: [["무허가 증축 흔적", "현장 확인"], ["전입세대·확정일자 현황", "고객 발급"]],
      shop: [["임대차계약서 원본", "고객 제출"], ["상권·임대 사례", "자동 조회"], ["사업자등록 상태", "자동 조회"]],
      building: [["층별 임대차 현황", "고객 제출"], ["상권·임대 사례", "자동 조회"], ["주차·정화조·전기 용량", "대장·현장"]],
      auction: [["매각물건명세서", "법원 기록"], ["현황조사서·감정평가서", "법원 기록"], ["최근 낙찰가율 통계", "자동 조회"]]
    };
    var REC = { apt: "L1", villa: "L2", officetel: "L1", house: "L2", shop: "L3", building: "L3", auction: "L3" };

    var renderSide = function () {
      var t = typeSel.value;
      var list = SOURCES.base.slice();
      if (t === "auction") list = list.filter(function (x) { return x[0] !== "실거래가 비교 사례"; });
      if (SOURCES[t]) list = list.concat(SOURCES[t]);
      $("#src-list").innerHTML = list.map(function (x) {
        return "<li><span>" + esc(x[0]) + "</span><span class='how'>" + esc(x[1]) + "</span></li>";
      }).join("");
      var a = addrIn.value.trim();
      $("#addr-echo").textContent = a || "주소를 입력하면 여기에 표시됩니다";
      $$(".opt-card").forEach(function (c) {
        c.classList.toggle("recommended", c.querySelector("input").value === REC[t]);
      });
      var dateLab = $("#f-date-label");
      if (dateLab) dateLab.firstChild.textContent = t === "auction" ? "매각기일 " : "계약 예정일 ";
      var priceLab = $("#f-price-label");
      if (priceLab) priceLab.firstChild.textContent = t === "auction" ? "최저매각가격 " : "제시 가격 ";
    };
    typeSel.addEventListener("change", function () {
      renderSide();
      var rec = REC[typeSel.value];
      if (rec && !form.dataset.planTouched) {
        var r = form.querySelector("input[name=plan][value='" + rec + "']");
        if (r) r.checked = true;
      }
    });
    $$("input[name=plan]").forEach(function (r) {
      r.addEventListener("change", function () { form.dataset.planTouched = "1"; });
    });
    if (planParam) {
      var pr = form.querySelector("input[name=plan][value='" + planParam + "']");
      if (pr) { pr.checked = true; form.dataset.planTouched = "1"; }
    }
    addrIn.addEventListener("input", renderSide);
    renderSide();
    if (!planParam) {
      var r0 = form.querySelector("input[name=plan][value='" + REC[typeSel.value] + "']");
      if (r0) r0.checked = true;
    }
    if (params.get("kind") === "partner") {
      var memo = $("#f-memo");
      if (memo && !memo.value) memo.value = "제휴 문의: ";
    }

    var phone = $("#f-phone");
    phone.addEventListener("input", function () {
      var d = phone.value.replace(/\D/g, "").slice(0, 11);
      phone.value = d.length < 4 ? d : d.length < 8 ? d.slice(0, 3) + "-" + d.slice(3) : d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(-4);
    });

    var setErr = function (el, bad) {
      var f = el.closest(".f") || el.closest(".agree");
      if (f) f.classList.toggle("invalid", bad);
      return bad;
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = false, first = null;
      [["#f-addr", function (v) { return v.trim().length < 5; }],
       ["#f-type", function (v) { return !v; }],
       ["#f-name", function (v) { return v.trim().length < 2; }],
       ["#f-phone", function (v) { return !/^01\d-\d{3,4}-\d{4}$/.test(v.trim()); }]
      ].forEach(function (rule) {
        var el = $(rule[0]);
        var b = setErr(el, rule[1](el.value));
        if (b && !first) first = el;
        bad = bad || b;
      });
      var agree = $("#f-agree1"), agree2 = $("#f-agree2");
      var agBad = !(agree.checked && agree2.checked);
      $("#agree-err").hidden = !agBad;
      if (agBad && !first) first = agree;
      bad = bad || agBad;
      if (bad) { first.focus(); return; }

      var now = new Date();
      var pad = function (n) { return (n < 10 ? "0" : "") + n; };
      var no = "TN-" + String(now.getFullYear()).slice(2) + pad(now.getMonth() + 1) + pad(now.getDate()) + "-" +
        String(Math.floor(1000 + Math.random() * 9000));
      var plan = form.querySelector("input[name=plan]:checked");
      var rec = {
        no: no,
        at: now.toISOString(),
        addr: addrIn.value.trim(),
        type: typeSel.value,
        typeLabel: typeSel.options[typeSel.selectedIndex].text,
        plan: plan ? plan.value : "",
        planLabel: plan ? plan.getAttribute("data-label") : "",
        docs: $$("input[name=docs]:checked").map(function (c) { return c.value; })
      };
      var list = readCases(); list.push(rec); var saved = writeCases(list);
      $("#done-no").textContent = no;
      $("#done-summary").textContent = rec.addr + " · " + rec.typeLabel + " · " + rec.planLabel;
      $("#done-store").textContent = saved
        ? "접수 내용은 이 브라우저에만 저장했습니다. 내 검증 화면에서 다시 볼 수 있습니다."
        : "이 브라우저에서는 저장 공간을 쓸 수 없어 접수 내용을 보관하지 못했습니다.";
      form.hidden = true;
      var done = $("#done"); done.hidden = false;
      done.scrollIntoView({ behavior: "smooth", block: "start" });
      done.focus();
    });
  }

  var y = $("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
