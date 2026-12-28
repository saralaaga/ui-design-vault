/* UI Design Vault — index filters. No dependencies. */
(function () {
  "use strict";

  var list = document.getElementById("entry-list");
  if (!list) return;

  var rows = Array.prototype.slice.call(list.querySelectorAll(".entry-row"));
  var statusButtons = Array.prototype.slice.call(document.querySelectorAll("[data-status]"));
  var tagButtons = Array.prototype.slice.call(document.querySelectorAll("[data-tag]"));
  var search = document.getElementById("search");
  var resultLine = document.getElementById("result-line");
  var empty = document.getElementById("empty");

  var state = { status: "all", tag: "all", query: "" };

  function normalize(value) {
    return (value || "").toString().trim().toLowerCase();
  }

  function apply() {
    var visible = 0;
    rows.forEach(function (row) {
      var matchStatus = state.status === "all" || row.getAttribute("data-status") === state.status;
      var tags = (row.getAttribute("data-tags") || "").split(/\s+/);
      var matchTag = state.tag === "all" || tags.indexOf(state.tag) !== -1;
      var matchQuery = !state.query || (row.getAttribute("data-search") || "").indexOf(state.query) !== -1;
      var show = matchStatus && matchTag && matchQuery;
      row.hidden = !show;
      if (show) visible += 1;
    });

    if (resultLine) {
      resultLine.textContent = String(visible).padStart(2, "0") + " / " + String(rows.length).padStart(2, "0") + " entries";
    }
    if (empty) empty.hidden = visible !== 0;
  }

  function setPressed(buttons, active) {
    buttons.forEach(function (button) {
      var on = button === active;
      button.classList.toggle("is-active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  statusButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      state.status = button.getAttribute("data-status");
      setPressed(statusButtons, button);
      apply();
    });
  });

  tagButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      state.tag = button.getAttribute("data-tag");
      setPressed(tagButtons, button);
      apply();
    });
  });

  if (search) {
    search.addEventListener("input", function () {
      state.query = normalize(search.value);
      apply();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
    var target = event.target;
    var editing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
    if (editing || !search) return;
    event.preventDefault();
    search.focus();
  });

  apply();
})();
