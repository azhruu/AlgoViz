/* AlgoViz — complexity comparison tables: click a column header to sort
   that table by the case, type in the filter to find an algorithm, or
   click an algorithm's name to open it in the visualizer. */
"use strict";

(function () {
  var filter = document.getElementById("complexityFilter");
  var empty = document.getElementById("complexityEmpty");
  var tables = Array.prototype.slice.call(
    document.querySelectorAll(".complexity-table[data-sortable]"));

  /* Filter: hide rows whose algorithm name does not contain the query,
     and hide a table's heading when none of its rows match. */
  function applyFilter() {
    var query = filter.value.trim().toLowerCase();
    var anyVisible = false;
    tables.forEach(function (table) {
      var rows = Array.prototype.slice.call(table.tBodies[0].rows);
      var tableVisible = false;
      rows.forEach(function (row) {
        var name = row.cells[0].textContent.trim().toLowerCase();
        var show = !query || name.indexOf(query) !== -1;
        row.hidden = !show;
        if (show) { tableVisible = true; anyVisible = true; }
      });
      var heading = table.closest(".table-wrap").previousElementSibling;
      if (heading && heading.tagName === "H3") heading.hidden = !tableVisible;
      table.closest(".table-wrap").hidden = !tableVisible;
    });
    empty.hidden = anyVisible;
  }
  if (filter) filter.addEventListener("input", applyFilter);

  /* Sort: each sortable header carries data-sort naming its column;
     the cells in that column carry data-rank, a numeric band
     (1 = O(1) up to 6 = exponential), so sorting is by growth rate,
     not by the text of the Big-O string. Clicking again reverses it. */
  tables.forEach(function (table) {
    var headers = Array.prototype.slice.call(
      table.querySelectorAll("thead th[data-sort]"));
    headers.forEach(function (th) {
      th.classList.add("sortable");
      th.addEventListener("click", function () {
        var col = Array.prototype.indexOf.call(th.parentNode.children, th);
        var ascending = th.getAttribute("aria-sort") !== "ascending";
        headers.forEach(function (h) { h.removeAttribute("aria-sort"); });
        th.setAttribute("aria-sort", ascending ? "ascending" : "descending");
        var rows = Array.prototype.slice.call(table.tBodies[0].rows);
        rows.sort(function (a, b) {
          var ra = parseInt(a.cells[col].getAttribute("data-rank"), 10);
          var rb = parseInt(b.cells[col].getAttribute("data-rank"), 10);
          return ascending ? ra - rb : rb - ra;
        });
        rows.forEach(function (row) { table.tBodies[0].appendChild(row); });
      });
    });
  });

  /* Jump: pick the algorithm in the visualizer's dropdown (and, for
     graph rows, the traversal too), rebuild it, and scroll to it. */
  document.querySelectorAll(".complexity-jump").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var algo = document.getElementById("algoSelect");
      if (!algo) return;
      algo.value = btn.getAttribute("data-algo");
      algo.dispatchEvent(new Event("change"));
      var traversal = btn.getAttribute("data-traversal");
      if (traversal) {
        var traversalSelect = document.getElementById("graphTraversalSelect");
        if (traversalSelect) {
          traversalSelect.value = traversal;
          traversalSelect.dispatchEvent(new Event("change"));
        }
      }
      document.getElementById("visualizer").scrollIntoView({ behavior: "smooth" });
    });
  });
})();
