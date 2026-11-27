/* 와이어프레임 공통 셸: 스킵 링크, 상단 바, 단계 표시, 화면 노트, 탭 동작.
 * 각 페이지 <body>의 data-* 로 설정한다.
 *   data-screen="S-05"  data-title="원고 가져오기"  data-funcs="F-002, F-003"
 *   data-step="3"       (제작 흐름 단계 1~4, 선택)
 *   data-nav="none"     (상단 내비게이션 숨김, 로그인용)
 *   data-links='[{"to":"S-06-import-result.html","label":"가져오기 완료 → S-06"}]'
 */
(function () {
  var b = document.body, d = b.dataset;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); };
  var main = document.getElementById("main");

  var skip = '<a class="skip" href="#main">본문으로 건너뛰기</a>';
  var nav = "";
  if (d.nav !== "none") {
    nav = '<header class="sticky top-0 z-40 border-b-2 border-gray-500 bg-white">' +
      '<div class="mx-auto flex min-h-14 max-w-[1440px] items-center gap-3 px-6">' +
      '<a href="S-02-projects.html" class="flex min-h-11 items-center gap-2 font-bold"><span class="ph !h-8 !w-8" aria-hidden="true"></span>서비스 로고</a>' +
      '<nav aria-label="주요 메뉴" class="ml-2 items-center gap-1 flex">' +
      '<a class="btn btn-ghost' + (d.screen === "S-02" ? ' font-bold underline' : '') + '" href="S-02-projects.html"' + (d.screen === "S-02" ? ' aria-current="page"' : '') + '>프로젝트</a>' +
      '<a class="btn btn-ghost" href="S-04-brand.html">내 브랜드</a>' +
      '</nav>' +
      '<div class="ml-auto flex items-center gap-1">' +
      '<a class="btn btn-ghost" href="index.html">와이어프레임 목록</a>' +
      '<button class="btn btn-ghost" type="button" aria-haspopup="menu" aria-expanded="false">계정 ▾</button>' +
      '</div></div></header>';
  }
  b.insertAdjacentHTML("afterbegin", skip + nav);

  // 제작 흐름 단계(S-03~S-07)
  if (d.step && main) {
    var names = ["유형 선택", "브랜드", "원고 가져오기", "샘플 시안"];
    var cur = +d.step;
    var li = names.map(function (n, i) {
      var a = i + 1 === cur ? ' aria-current="step"' : "";
      return "<li" + a + "><span aria-hidden=\"true\">" + (i + 1) + "</span>" + n + (i + 1 < cur ? ' <span class="sr-only">(완료)</span>' : "") + "</li>";
    }).join("");
    main.insertAdjacentHTML("afterbegin",
      '<nav aria-label="제작 진행 단계" class="mb-6"><p class="mb-2 text-sm muted">새 제작 · ' + cur + ' / 4 단계</p><ol class="steps">' + li + "</ol></nav>");
  }

  // 화면 노트 (와이어프레임 메타)
  var links = [];
  try { links = JSON.parse(d.links || "[]"); } catch (e) {}
  var lis = links.map(function (l) { return '<li><a class="underline" href="' + esc(l.to) + '">' + esc(l.label) + "</a></li>"; }).join("");
  b.insertAdjacentHTML("beforeend",
    '<aside aria-label="화면 노트" class="mx-auto mt-10 max-w-[1440px] pb-12 px-6">' +
    '<details class="card-dashed"><summary class="min-h-11 cursor-pointer font-bold leading-[44px]">화면 노트 (와이어프레임 메타 · 구현 대상 아님)</summary>' +
    '<dl class="mt-2 grid gap-2 text-sm grid-cols-[120px_1fr]">' +
    "<dt class=\"font-bold\">화면</dt><dd>" + esc(d.screen) + " " + esc(d.title) + "</dd>" +
    "<dt class=\"font-bold\">연결 기능</dt><dd>" + esc(d.funcs || "-") + "</dd>" +
    "<dt class=\"font-bold\">이동</dt><dd>" + (lis ? '<ul class="list-inside list-disc">' + lis + "</ul>" : "-") + "</dd>" +
    "<dt class=\"font-bold\">노트</dt><dd>" + esc(d.note || "-") + "</dd>" +
    "</dl></details></aside>");

  // 탭 (aria-controls 기반)
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") n = tabs[0];
        if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    select(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0]);
  });

  // 비밀번호 보기 토글
  document.querySelectorAll("[data-toggle-pw]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var i = document.getElementById(btn.dataset.togglePw);
      var show = i.type === "password";
      i.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", show ? "true" : "false");
      btn.textContent = show ? "숨기기" : "보기";
    });
  });

  // 파일 선택 라벨 표시(가짜 동작)
  // ESC 로 닫을 수 있는 다이얼로그: data-close 링크가 있으면 이동
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var c = document.querySelector("[data-escape]");
      if (c) location.href = c.getAttribute("href");
    }
  });
})();
