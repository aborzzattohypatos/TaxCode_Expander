const {
  rowsToCsv: buildCsv,
  rowsToTsv: buildTsv,
  transformRows: expandRows,
} = window.taxCodeTransform;

const elements = {
  inputData: document.querySelector("#inputData"),
  transformButton: document.querySelector("#transformButton"),
  clearButton: document.querySelector("#clearButton"),
  copyButton: document.querySelector("#copyButton"),
  downloadButton: document.querySelector("#downloadButton"),
  inputCount: document.querySelector("#inputCount"),
  outputCount: document.querySelector("#outputCount"),
  skippedCount: document.querySelector("#skippedCount"),
  outputHead: document.querySelector("#outputHead"),
  outputBody: document.querySelector("#outputBody"),
  statusMessage: document.querySelector("#statusMessage"),
  errorMessage: document.querySelector("#errorMessage"),
};

let currentResult = null;

function setMessage({ status = "", error = "" } = {}) {
  elements.statusMessage.textContent = status;
  elements.errorMessage.textContent = error;
}

function resetSummary() {
  elements.inputCount.textContent = "0";
  elements.outputCount.textContent = "0";
  elements.skippedCount.textContent = "0";
}

function renderEmptyTable(message = "No transformed data yet.") {
  elements.outputHead.innerHTML = "";
  elements.outputBody.innerHTML = `<tr><td class="empty-state" colspan="8">${message}</td></tr>`;
}

function renderTable(columns, rows) {
  elements.outputHead.innerHTML = `
    <tr>${columns.map((column) => `<th scope="col">${column}</th>`).join("")}</tr>
  `;

  if (rows.length === 0) {
    renderEmptyTable("No rows matched the current input.");
    return;
  }

  elements.outputBody.innerHTML = rows
    .map(
      (row) =>
        `<tr>${columns
          .map((column) => `<td>${escapeHtml(row[column] ?? "")}</td>`)
          .join("")}</tr>`,
    )
    .join("");
}

function escapeHtml(value) {
  return `${value}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function updateSummary(summary) {
  elements.inputCount.textContent = `${summary.inputRowsProcessed}`;
  elements.outputCount.textContent = `${summary.outputRowsGenerated}`;
  elements.skippedCount.textContent = `${summary.skippedRows}`;
}

function updateActionState() {
  const hasOutput = Boolean(currentResult?.outputRows?.length);
  elements.copyButton.disabled = !hasOutput;
  elements.downloadButton.disabled = !hasOutput;
}

async function copyOutput() {
  if (!currentResult || currentResult.outputRows.length === 0) {
    return;
  }

  const tsv = buildTsv(currentResult.outputColumns, currentResult.outputRows);
  await navigator.clipboard.writeText(tsv);
  setMessage({ status: "Output copied as tab-separated text." });
}

function downloadCsv() {
  if (!currentResult || currentResult.outputRows.length === 0) {
    return;
  }

  const csv = buildCsv(currentResult.outputColumns, currentResult.outputRows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "tax-code-combinations.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setMessage({ status: "CSV download started." });
}

function clearAll() {
  elements.inputData.value = "";
  currentResult = null;
  resetSummary();
  renderEmptyTable();
  updateActionState();
  setMessage();
}

function handleTransform() {
  try {
    const result = expandRows(elements.inputData.value);
    currentResult = result;
    updateSummary(result.summary);
    renderTable(result.outputColumns, result.outputRows);
    updateActionState();

    const { inputRowsProcessed, outputRowsGenerated, skippedRows } = result.summary;
    setMessage({
      status: `Processed ${inputRowsProcessed} input row(s), generated ${outputRowsGenerated} output row(s), skipped ${skippedRows} row(s).`,
    });
  } catch (error) {
    currentResult = null;
    resetSummary();
    renderEmptyTable();
    updateActionState();
    setMessage({ error: error instanceof Error ? error.message : "Unable to transform the input." });
  }
}

elements.transformButton.addEventListener("click", handleTransform);
elements.clearButton.addEventListener("click", clearAll);
elements.copyButton.addEventListener("click", () => {
  copyOutput().catch(() => {
    setMessage({ error: "Copy failed. Please try again or copy from the table output." });
  });
});
elements.downloadButton.addEventListener("click", downloadCsv);

resetSummary();
renderEmptyTable();
updateActionState();
