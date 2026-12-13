/* ==========================================================================
   js/hours.js — Store Hours Live Clock, Day/Time Simulator & Crowd Chart
   ========================================================================== */

(function (LTS) {
  "use strict";

  const { escapeHtml } = LTS.UI;

  const CROWD_DATA = [
    { hour: 11, label: "11a", pct: 28 },
    { hour: 12, label: "12p", pct: 74 },
    { hour: 13, label: "1p", pct: 82 },
    { hour: 14, label: "2p", pct: 46 },
    { hour: 15, label: "3p", pct: 24 },
    { hour: 16, label: "4p", pct: 32 },
    { hour: 17, label: "5p", pct: 58 },
    { hour: 18, label: "6p", pct: 88 },
    { hour: 19, label: "7p", pct: 95 },
    { hour: 20, label: "8p", pct: 76 },
    { hour: 21, label: "9p", pct: 45 },
    { hour: 22, label: "10p", pct: 35 }
  ];

  function renderLiveStatusBanner() {
    const now = new Date();
    const status = LTS.UI.evaluateStoreStatus(now);
    const clockEl = document.getElementById("hours-live-clock");
    const badgeEl = document.getElementById("hours-status-badge");
    const msgEl = document.getElementById("hours-status-detail");
    const progressEl = document.getElementById("hours-day-progress");

    if (clockEl) {
      clockEl.textContent = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    }
    if (badgeEl) {
      badgeEl.textContent = status.isOpen ? "OPEN NOW" : "CLOSED";
      badgeEl.className = `badge ${status.isOpen ? "badge--veg" : "badge--brand"}`;
    }
    if (msgEl) {
      msgEl.textContent = `${status.todayRule.day}: ${status.todayRule.label} • ${status.detailText}`;
    }
    if (progressEl) {
      const hourFloat = now.getHours() + now.getMinutes() / 60;
      const span = status.todayRule.close - status.todayRule.open;
      const pct = status.isOpen
        ? Math.min(100, Math.max(0, ((hourFloat - status.todayRule.open) / span) * 100))
        : 0;
      progressEl.style.width = `${pct.toFixed(1)}%`;
    }
  }

  function renderScheduleTable() {
    const tbody = document.getElementById("schedule-table-body");
    if (!tbody) return;
    const todayIdx = new Date().getDay();

    tbody.innerHTML = LTS.DATA.STORE_SCHEDULE.map((row) => {
      const isToday = row.dayIndex === todayIdx;
      return `
        <tr class="${isToday ? "is-today" : ""}">
          <td>${escapeHtml(row.day)} ${isToday ? '<span class="badge badge--veg" style="margin-left:0.4rem;">Today</span>' : ""}</td>
          <td class="mono">${escapeHtml(row.label)}</td>
          <td>${escapeHtml(row.note)}</td>
          <td>${row.close === 23 ? "Extended Late Kitchen" : "Standard Kitchen"}</td>
        </tr>
      `;
    }).join("");
  }

  function renderCrowdChart() {
    const chart = document.getElementById("crowd-chart");
    if (!chart) return;
    const currentHour = new Date().getHours();
    chart.innerHTML = CROWD_DATA.map((bar) => {
      const isNow = bar.hour === currentHour;
      return `
        <div class="crowd-bar-col ${isNow ? "is-now" : ""}" title="${bar.label}: ${bar.pct}% typical dining room capacity">
          <div class="crowd-bar" style="height:${bar.pct}%;"></div>
          <span class="crowd-bar-label">${bar.label}</span>
        </div>
      `;
    }).join("");
  }

  function initTimeSimulator() {
    const daySelect = document.getElementById("sim-day");
    const timeInput = document.getElementById("sim-time");
    const outputEl = document.getElementById("sim-output");
    if (!daySelect || !timeInput || !outputEl) return;

    const evaluateSim = () => {
      const dayIndex = Number(daySelect.value);
      const [hh, mm] = (timeInput.value || "12:00").split(":").map(Number);
      const rule = LTS.DATA.STORE_SCHEDULE.find((r) => r.dayIndex === dayIndex);
      const floatHr = hh + (mm || 0) / 60;
      const open = floatHr >= rule.open && floatHr < rule.close;

      outputEl.innerHTML = open
        ? `<span class="badge badge--veg">OPEN</span> On <strong>${escapeHtml(rule.day)}</strong> at <span class="mono">${escapeHtml(timeInput.value)}</span>, our kitchen is serving (${escapeHtml(rule.label)}).`
        : `<span class="badge badge--brand">CLOSED</span> On <strong>${escapeHtml(rule.day)}</strong> at <span class="mono">${escapeHtml(timeInput.value)}</span>, we are closed. Regular hours: ${escapeHtml(rule.label)}.`;
    };

    daySelect.value = String(new Date().getDay());
    daySelect.addEventListener("change", evaluateSim);
    timeInput.addEventListener("input", evaluateSim);
    evaluateSim();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderLiveStatusBanner();
    window.setInterval(renderLiveStatusBanner, 1000);
    renderScheduleTable();
    renderCrowdChart();
    initTimeSimulator();
  });
})(window.LTS = window.LTS || {});
