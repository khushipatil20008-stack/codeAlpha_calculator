const display = document.getElementById("display");
const exprPreview = document.getElementById("exprPreview");
const historyBox = document.getElementById("historyBox");
const buttons = document.querySelectorAll(".btn");
const copyBtn = document.getElementById("copyBtn");
const themeBtn = document.getElementById("themeBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const toast = document.getElementById("toast");

let current = "0";
let resetNext = false;
let history = [];

function showToast(msg) {
  toast.textContent = msg;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.textContent = "";
  }, 1500);
}

function updateDisplay() {
  display.value = current;
  exprPreview.textContent =
    current === "0" ? "" : current.replace(/\*/g, "×").replace(/\//g, "÷");
}

function renderHistory() {
  historyBox.innerHTML = "";
  history.slice(-6).reverse().forEach((item) => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.textContent = `${item.expr} = ${item.result}`;
    div.addEventListener("click", () => {
      current = item.result;
      resetNext = true;
      updateDisplay();
    });
    historyBox.appendChild(div);
  });
}

function appendValue(val) {
  const operators = ["+", "-", "*", "/"];
  const lastChar = current.slice(-1);

  if (resetNext && !operators.includes(val)) {
    current = val === "." ? "0." : val;
    resetNext = false;
    updateDisplay();
    return;
  }
  resetNext = false;

  if (operators.includes(val) && operators.includes(lastChar)) {
    current = current.slice(0, -1) + val;
  } else if (current === "Error") {
    current = operators.includes(val) ? "0" + val : val;
  } else if (current === "0" && !operators.includes(val) && val !== ".") {
    current = val;
  } else {
    current += val;
  }
  updateDisplay();
}

function clearDisplay() {
  current = "0";
  resetNext = false;
  updateDisplay();
}

function deleteLast() {
  if (current.length <= 1 || current === "Error") {
    clearDisplay();
    return;
  }
  current = current.slice(0, -1);
  updateDisplay();
}

function toggleSign() {
  if (current === "0" || current === "Error") return;
  const match = current.match(/(-?\d*\.?\d+)$/);
  if (!match) return;
  const numStr = match[0];
  const start = current.slice(0, current.length - numStr.length);
  const flipped = numStr.startsWith("-") ? numStr.slice(1) : "-" + numStr;
  current = start + flipped;
  updateDisplay();
}

function applyPercent() {
  const match = current.match(/(-?\d*\.?\d+)$/);
  if (!match || current === "Error") return;
  const val = Number(match[0]) / 100;
  const start = current.slice(0, current.length - match[0].length);
  current = start + String(Number(val.toFixed(10)));
  updateDisplay();
}

function calculate() {
  const exprShown = current.replace(/\*/g, "×").replace(/\//g, "÷");
  try {
    const sanitized = current.replace(/[^0-9+\-*/.]/g, "");
    const result = Function(`"use strict"; return (${sanitized})`)();
    if (!Number.isFinite(result)) {
      current = "Error";
    } else {
      current = String(Number(result.toFixed(10)));
      history.push({ expr: exprShown, result: current });
      renderHistory();
    }
  } catch {
    current = "Error";
  }
  resetNext = true;
  updateDisplay();
}

function highlightButton(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add("active-key");
  setTimeout(() => btn.classList.remove("active-key"), 140);
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = btn.dataset.value;
    const action = btn.dataset.action;

    if (action === "clear") return clearDisplay();
    if (action === "delete") return deleteLast();
    if (action === "percent") return applyPercent();
    if (action === "sign") return toggleSign();
    if (action === "calculate") return calculate();
    if (value) appendValue(value);
  });
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(display.value);
    showToast("Copied!");
  } catch {
    showToast("Copy failed");
  }
});

themeBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("berry-dark");
  themeBtn.textContent = isDark ? "Light Pink" : "Dark Berry";
});

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  renderHistory();
  showToast("History cleared");
});

document.addEventListener("keydown", (e) => {
  if ((e.key >= "0" && e.key <= "9") || ["+", "-", "*", "/", "."].includes(e.key)) {
    appendValue(e.key);
    highlightButton(`.btn[data-value="${e.key}"]`);
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calculate();
    highlightButton(`.btn[data-action="calculate"]`);
  } else if (e.key === "Backspace") {
    deleteLast();
    highlightButton(`.btn[data-action="delete"]`);
  } else if (e.key === "Escape") {
    clearDisplay();
    highlightButton(`.btn[data-action="clear"]`);
  } else if (e.key === "%") {
    applyPercent();
    highlightButton(`.btn[data-action="percent"]`);
  }
});

updateDisplay();