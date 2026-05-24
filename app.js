/* 경조화환 주문 자동화 — 재현 데모 (더미 데이터)
   위험 DOM 패턴 없이 createElement 기반으로 구성. */
"use strict";

/* ---------- helpers ---------- */
function el(tag, attrs, kids) {
  var n = document.createElement(tag);
  if (attrs) {
    for (var k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
  }
  if (kids) kids.forEach(function (c) {
    n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return n;
}
function $(id) { return document.getElementById(id); }
function won(n) { return n.toLocaleString("ko-KR") + "원"; }
function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

/* ---------- dummy data ---------- */
var STAFF = [
  { empno: "1001", birth: "1988-03-15", name: "김민수", dept: "인사팀" },
  { empno: "1002", birth: "1992-07-22", name: "이서연", dept: "영업팀" },
  { empno: "1003", birth: "1985-11-08", name: "박지훈", dept: "생산팀" }
];
var TYPES = [
  { k: "조의",  label: "조의 (부고)",        wreath: "근조화환 3단",  amount: 150000, vendor: "블루밍플라워",  ribbon: "삼가 고인의 명복을 빕니다" },
  { k: "결혼",  label: "결혼 (본인·자녀)",   wreath: "축하화환 3단",  amount: 100000, vendor: "블루밍플라워",  ribbon: "결혼을 진심으로 축하합니다" },
  { k: "출산",  label: "출산",               wreath: "축하 꽃바구니", amount: 50000,  vendor: "그린플로리스트", ribbon: "순산을 진심으로 축하합니다" },
  { k: "회갑",  label: "회갑·칠순",          wreath: "축하화환 2단",  amount: 100000, vendor: "블루밍플라워",  ribbon: "만수무강을 기원합니다" }
];
var RELS = ["본인", "배우자", "부모", "배우자의 부모", "자녀", "형제·자매"];

var apps = [
  { date: "2026-05-04 09:12", name: "정유진", dept: "영업팀", type: "조의", rel: "배우자의 부모", place: "서울추모공원 2호실", wreath: "근조화환 3단", amount: 150000, vendor: "블루밍플라워", status: "발주완료" },
  { date: "2026-05-11 14:03", name: "한지민", dept: "인사팀", type: "결혼", rel: "자녀",           place: "더채플앳청담",     wreath: "축하화환 3단", amount: 100000, vendor: "블루밍플라워", status: "발주완료" },
  { date: "2026-05-18 10:47", name: "오세훈", dept: "생산팀", type: "출산", rel: "본인",           place: "-",                wreath: "축하 꽃바구니", amount: 50000,  vendor: "그린플로리스트", status: "발주완료" }
];

var currentUser = null;
var selectedType = TYPES[0];

/* ---------- KPI ---------- */
function renderKPIs() {
  var row = $("kpiRow");
  clear(row);
  var data = [
    { num: "2", unit: "분", lab: "건당 처리시간 (기존 30분)", green: true },
    { num: "0", unit: "건", lab: "오기재·누락 (휴먼에러)", green: true },
    { num: "3", unit: "채널", lab: "발주·담당·결재 동시 알림" },
    { num: String(apps.length), unit: "건", lab: "이번 달 누적 신청", id: "kpiCount" }
  ];
  data.forEach(function (d) {
    var num = el("div", { class: "num" }, [d.num, el("small", { text: d.unit })]);
    if (d.id) num.setAttribute("data-k", d.id);
    var card = el("div", { class: "kpi" + (d.green ? " green" : "") }, [
      num, el("div", { class: "lab", text: d.lab })
    ]);
    row.appendChild(card);
  });
}
function bumpKpiCount() {
  var n = document.querySelector('[data-k="kpiCount"]');
  if (n) { clear(n); n.appendChild(document.createTextNode(String(apps.length))); n.appendChild(el("small", { text: "건" })); }
}

/* ---------- selects / form ---------- */
function fillSelects() {
  var t = $("inType");
  TYPES.forEach(function (o, i) { t.appendChild(el("option", { value: String(i), text: o.label })); });
  var r = $("inRel");
  RELS.forEach(function (o) { r.appendChild(el("option", { value: o, text: o })); });
  t.addEventListener("change", function () { selectedType = TYPES[+t.value]; renderAutoRow(); });
  renderAutoRow();
}
function renderAutoRow() {
  var row = $("autoRow");
  clear(row);
  var chips = [
    ["화환 자동 배정", selectedType.wreath],
    ["거래처", selectedType.vendor],
    ["지원 금액", won(selectedType.amount)]
  ];
  chips.forEach(function (c) {
    row.appendChild(el("span", { class: "chip" }, [c[0] + " ", el("b", { text: c[1] })]));
  });
}

/* ---------- step dots ---------- */
function setStep(n) {
  var dots = $("stepDots");
  clear(dots);
  for (var i = 1; i <= 3; i++) dots.appendChild(el("i", i <= n ? { class: "on" } : {}));
}

/* ---------- sheet ---------- */
function renderSheet(highlightFirst) {
  var body = $("sheetBody");
  clear(body);
  if (!apps.length) { body.appendChild(el("tr", {}, [el("td", { colspan: "8", class: "empty", text: "신청 내역이 없습니다" })])); return; }
  apps.slice().reverse().forEach(function (a, idx) {
    var st = el("td", {}, [el("span", { class: "tag-st", text: a.status })]);
    var tr = el("tr", idx === 0 && highlightFirst ? { class: "row-new" } : {}, [
      el("td", { text: a.date.slice(5) }),
      el("td", { text: a.name }),
      el("td", { text: a.type }),
      el("td", { text: a.rel }),
      el("td", { text: a.place }),
      el("td", { text: a.wreath }),
      el("td", { class: "num", text: won(a.amount) }),
      st
    ]);
    body.appendChild(tr);
  });
}

/* ---------- settlement ---------- */
function splitAmount(total) {
  var supply = Math.round(total / 1.1);
  return { supply: supply, vat: total - supply };
}
function renderSettle() {
  var body = $("settleBody");
  clear(body);
  var sumS = 0, sumV = 0, sumT = 0;
  apps.forEach(function (a) {
    var s = splitAmount(a.amount);
    sumS += s.supply; sumV += s.vat; sumT += a.amount;
    body.appendChild(el("tr", {}, [
      el("td", { text: a.date.slice(5, 10) }),
      el("td", { text: a.name }),
      el("td", { text: a.type }),
      el("td", { text: a.vendor }),
      el("td", { text: "복리후생비" }),
      el("td", { class: "num", text: s.supply.toLocaleString("ko-KR") }),
      el("td", { class: "num", text: s.vat.toLocaleString("ko-KR") }),
      el("td", { class: "num", text: a.amount.toLocaleString("ko-KR") })
    ]));
  });
  $("sumSupply").textContent = sumS.toLocaleString("ko-KR");
  $("sumVat").textContent = sumV.toLocaleString("ko-KR");
  $("sumTotal").textContent = sumT.toLocaleString("ko-KR");
  $("settleCount").textContent = String(apps.length);
  $("settleAmt").textContent = won(sumT);
}

/* ---------- mails ---------- */
function buildMail(ic, title, body) {
  return el("div", { class: "mail" }, [
    el("div", { class: "ic", text: ic }),
    el("div", { class: "mc" }, [
      el("div", { class: "mt" }, [el("span", { text: title }), el("span", { class: "mst", text: "대기" })]),
      el("div", { class: "mb", text: body })
    ])
  ]);
}
function renderMails(app) {
  var box = $("mails");
  clear(box);
  var t = app ? app.type : selectedType.k;
  var tp = TYPES.filter(function (x) { return x.k === t; })[0] || selectedType;
  var place = app ? app.place : "-";
  var mails = [
    buildMail("🏭", tp.vendor + " · 발주", tp.wreath + " 1개 · 배송지 " + place + " · 리본 「" + tp.ribbon + "」"),
    buildMail("👤", "담당자 · 접수 확인", (app ? app.name : "신청자") + "님 신청 접수 및 발주 처리 완료"),
    buildMail("✅", "팀장 · 전자결재 요청", "복리후생비 " + won(tp.amount) + " 지출 결재 상신")
  ];
  mails.forEach(function (m) { box.appendChild(m); });
  return box;
}
function fireMails() {
  var box = $("mails");
  var cards = box.querySelectorAll(".mail");
  cards.forEach(function (card, i) {
    setTimeout(function () {
      card.className = "mail sent";
      var st = card.querySelector(".mst");
      if (st) st.textContent = "발송 완료";
    }, 350 + i * 480);
  });
}

/* ---------- toast ---------- */
function toast(msg, em) {
  var t = $("toast");
  clear(t);
  t.appendChild(document.createTextNode(msg + " "));
  if (em) t.appendChild(el("span", { class: "em", text: em }));
  t.hidden = false;
  requestAnimationFrame(function () { t.className = "toast show"; });
  setTimeout(function () { t.className = "toast"; }, 3200);
}

/* ---------- actions ---------- */
function doLogin() {
  var no = $("inEmpno").value.trim();
  var bd = $("inBirth").value.trim();
  var hit = STAFF.filter(function (s) { return s.empno === no && s.birth === bd; })[0];
  if (!hit) { $("loginErr").hidden = false; return; }
  $("loginErr").hidden = true;
  currentUser = hit;
  $("step-login").className = "step-card locked";
  $("step-form").className = "step-card";
  var who = $("whoLine");
  clear(who);
  who.appendChild(document.createTextNode("✔ 검증 완료 — "));
  who.appendChild(el("b", { text: hit.name + " (" + hit.dept + " · 사번 " + hit.empno + ")" }));
  setStep(2);
  renderMails(null);
  $("step-form").scrollIntoView({ behavior: "smooth", block: "center" });
}

function doSubmit() {
  var place = $("inPlace").value.trim() || "-";
  var date = $("inDate").value || new Date().toISOString().slice(0, 10);
  var now = date + " " + new Date().toTimeString().slice(0, 5);
  var app = {
    date: now, name: currentUser.name, dept: currentUser.dept,
    type: selectedType.k, rel: $("inRel").value, place: place,
    wreath: selectedType.wreath, amount: selectedType.amount,
    vendor: selectedType.vendor, status: "신청완료"
  };
  apps.push(app);
  renderSheet(true);
  renderSettle();
  bumpKpiCount();
  renderMails(app);
  fireMails();
  toast("신청 완료 · 시트 적재 + 자동 발주·결재 알림", "전송됨");

  $("step-form").className = "step-card locked";
  $("step-done").className = "step-card done-card";
  $("step-done").style.display = "block";
  setStep(3);
  $("step-done").scrollIntoView({ behavior: "smooth", block: "center" });
}

function doReset() {
  currentUser = null;
  $("inEmpno").value = ""; $("inBirth").value = ""; $("inPlace").value = "";
  $("fileName").textContent = "파일을 선택하세요";
  $("fileFake").className = "file-fake";
  $("step-done").className = "step-card locked done-card";
  $("step-done").style.display = "none";
  $("step-form").className = "step-card locked";
  $("step-login").className = "step-card";
  setStep(1);
  renderMails(null);
  $("step-login").scrollIntoView({ behavior: "smooth", block: "center" });
}

function exportCsv() {
  var head = ["일자", "신청자", "구분", "거래처", "계정과목", "공급가", "세액", "합계"];
  var lines = [head.join(",")];
  apps.forEach(function (a) {
    var s = splitAmount(a.amount);
    lines.push(["2026-" + a.date.slice(5, 10), a.name, a.type, a.vendor, "복리후생비", s.supply, s.vat, a.amount].join(","));
  });
  var csv = "﻿" + lines.join("\r\n");
  var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  var url = URL.createObjectURL(blob);
  var a = el("a", { href: url, download: "경조화환_세금계산서리스트_2026-05.csv" });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast("세금계산서 발행 리스트 추출 완료", "CSV");
}

/* ---------- init ---------- */
function init() {
  renderKPIs();
  fillSelects();
  setStep(1);
  renderSheet(false);
  renderSettle();
  renderMails(null);

  $("btnLogin").addEventListener("click", doLogin);
  $("inBirth").addEventListener("keydown", function (e) { if (e.key === "Enter") doLogin(); });
  $("btnSubmit").addEventListener("click", doSubmit);
  $("btnReset").addEventListener("click", doReset);
  $("btnCsv").addEventListener("click", exportCsv);
  $("btnFile").addEventListener("click", function () {
    var names = { "조의": "부고장_샘플.pdf", "결혼": "청첩장_샘플.jpg", "출산": "출생증명_샘플.pdf", "회갑": "초대장_샘플.jpg" };
    $("fileName").textContent = names[selectedType.k] || "증빙_샘플.pdf";
    $("fileFake").className = "file-fake has";
  });
}
document.addEventListener("DOMContentLoaded", init);
