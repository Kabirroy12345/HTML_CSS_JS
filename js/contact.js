/* ==========================================================================
   js/contact.js — Contact, Reservations & Catering Form Validation + Drafts
   ========================================================================== */

(function (LTS) {
  "use strict";

  const { escapeHtml, showToast } = LTS.UI;
  const DRAFT_KEY = "lts_contact_draft_v1";

  let activeMode = "message";

  function setFieldValidity(fieldId, isValid, errorMsg) {
    const input = document.getElementById(fieldId);
    if (!input) return isValid;
    const field = input.closest(".field");
    const errorEl = field ? field.querySelector(".field-error") : null;

    if (field) {
      field.classList.toggle("is-invalid", !isValid);
      field.classList.toggle("is-valid", isValid);
    }
    if (errorEl) {
      errorEl.textContent = isValid ? "" : errorMsg;
    }
    return isValid;
  }

  function validateForm() {
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const phone = document.getElementById("contact-phone").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    const phoneOk = !phone || /^[\d\s()+-]{7,18}$/.test(phone);

    let ok = true;
    ok = setFieldValidity("contact-name", name.length >= 2, "Enter your full name (min 2 chars).") && ok;
    ok = setFieldValidity("contact-email", emailOk, "Enter a valid email address.") && ok;
    ok = setFieldValidity("contact-phone", phoneOk, "Enter a valid phone number or leave blank.") && ok;
    ok = setFieldValidity("contact-message", message.length >= 10, "Message must be at least 10 characters.") && ok;

    if (activeMode === "reservation") {
      const dateVal = document.getElementById("res-date").value;
      const guestsVal = Number(document.getElementById("res-guests").value);
      const todayStr = new Date().toISOString().split("T")[0];
      ok = setFieldValidity("res-date", Boolean(dateVal && dateVal >= todayStr), "Pick today or a future date.") && ok;
      ok = setFieldValidity("res-guests", guestsVal >= 1 && guestsVal <= 20, "Party size must be 1–20.") && ok;
    }

    return ok;
  }

  function saveDraft() {
    try {
      const draft = {
        mode: activeMode,
        name: document.getElementById("contact-name").value,
        email: document.getElementById("contact-email").value,
        phone: document.getElementById("contact-phone").value,
        topic: document.getElementById("contact-topic").value,
        message: document.getElementById("contact-message").value,
        resDate: document.getElementById("res-date").value,
        resGuests: document.getElementById("res-guests").value
      };
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (_err) {}
  }

  function restoreDraft() {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft.mode) switchMode(draft.mode);
      if (draft.name) document.getElementById("contact-name").value = draft.name;
      if (draft.email) document.getElementById("contact-email").value = draft.email;
      if (draft.phone) document.getElementById("contact-phone").value = draft.phone;
      if (draft.topic) document.getElementById("contact-topic").value = draft.topic;
      if (draft.message) document.getElementById("contact-message").value = draft.message;
      if (draft.resDate) document.getElementById("res-date").value = draft.resDate;
      if (draft.resGuests) document.getElementById("res-guests").value = draft.resGuests;
      updateCharCount();
    } catch (_err) {}
  }

  function switchMode(mode) {
    activeMode = mode;
    document.querySelectorAll("[data-contact-mode]").forEach((btn) => {
      const active = btn.dataset.contactMode === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const resFields = document.getElementById("reservation-fields");
    if (resFields) {
      resFields.hidden = mode !== "reservation";
    }
    const submitLabel = document.getElementById("contact-submit-btn");
    if (submitLabel) {
      submitLabel.textContent =
        mode === "reservation"
          ? "Request Table Reservation"
          : mode === "catering"
            ? "Send Catering Inquiry"
            : "Send Message";
    }
  }

  function updateCharCount() {
    const textarea = document.getElementById("contact-message");
    const counter = document.getElementById("message-char-count");
    if (textarea && counter) {
      counter.textContent = `${textarea.value.length} / 500`;
    }
  }

  function renderSubmissions() {
    const list = document.getElementById("submissions-log");
    if (!list) return;
    const records = LTS.Store.getState().contactSubmissions;
    if (records.length === 0) {
      list.innerHTML = `<p class="text-muted" style="margin:0;font-size:0.88rem;">No messages or reservations submitted yet.</p>`;
      return;
    }

    list.innerHTML = records
      .map(
        (rec) => `
        <article class="panel" style="padding:0.9rem;margin-bottom:0.65rem;">
          <div class="flex-between" style="margin-bottom:0.35rem;">
            <span class="badge badge--brand" style="text-transform:capitalize;">${escapeHtml(rec.mode)}</span>
            <button type="button" class="btn btn--sm" data-delete-msg="${escapeHtml(rec.id)}" style="background:transparent;color:var(--text-muted);padding:0.15rem 0.4rem;">Delete</button>
          </div>
          <strong>${escapeHtml(rec.name)}</strong>
          <div class="text-muted" style="font-size:0.78rem;margin-bottom:0.4rem;">
            ${escapeHtml(rec.email)}${rec.resDate ? ` • Table for ${escapeHtml(rec.resGuests)} on ${escapeHtml(rec.resDate)}` : ""}
          </div>
          <p style="margin:0;font-size:0.88rem;">${escapeHtml(rec.message)}</p>
        </article>
      `
      )
      .join("");

    list.querySelectorAll("[data-delete-msg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        LTS.Store.removeContactSubmission(btn.dataset.deleteMsg);
        renderSubmissions();
        showToast("Removed saved inquiry");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const dateInput = document.getElementById("res-date");
    if (dateInput && !dateInput.value) {
      dateInput.min = new Date().toISOString().split("T")[0];
    }

    document.querySelectorAll("[data-contact-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchMode(btn.dataset.contactMode);
        saveDraft();
      });
    });

    form.addEventListener("input", () => {
      updateCharCount();
      saveDraft();
    });

    const resetBtn = document.getElementById("contact-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        window.localStorage.removeItem(DRAFT_KEY);
        form.querySelectorAll(".field").forEach((f) => f.classList.remove("is-valid", "is-invalid"));
        form.querySelectorAll(".field-error").forEach((e) => (e.textContent = ""));
        window.setTimeout(updateCharCount, 0);
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validateForm()) {
        showToast("Please fix the highlighted form fields.", "error");
        return;
      }

      const payload = {
        mode: activeMode,
        name: document.getElementById("contact-name").value.trim(),
        email: document.getElementById("contact-email").value.trim(),
        phone: document.getElementById("contact-phone").value.trim(),
        topic: document.getElementById("contact-topic").value,
        message: document.getElementById("contact-message").value.trim(),
        resDate: activeMode === "reservation" ? document.getElementById("res-date").value : "",
        resGuests: activeMode === "reservation" ? document.getElementById("res-guests").value : ""
      };

      LTS.Store.addContactSubmission(payload);
      window.localStorage.removeItem(DRAFT_KEY);
      form.reset();
      form.querySelectorAll(".field").forEach((f) => f.classList.remove("is-valid", "is-invalid"));
      updateCharCount();
      renderSubmissions();
      showToast("Inquiry received! Saved to your local activity log.", "success");
    });

    restoreDraft();
    updateCharCount();
    renderSubmissions();
  });
})(window.LTS = window.LTS || {});
