// Kalkulator sederhana: hanya HTML/CSS/JS
(() => {
  const displayEl = document.getElementById('display');
  const keys = document.querySelectorAll('.btn');
  let expr = ''; // current expression string

  function updateDisplay(text) {
    displayEl.textContent = text ?? '0';
  }

  function safeEval(raw) {
    // replace the visible operator symbols with JS equivalents
    let s = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    // allow only digits, operators, parentheses, decimal point, spaces
    if (/[^0-9+\-*/().\s]/.test(s)) throw new Error('Invalid chars');
    // evaluate safely
    return Function('"use strict";return (' + s + ')')();
  }

  function appendValue(val) {
    const last = expr.slice(-1);
    const operators = ['+', '-', '*', '/'];

    if (operators.includes(val)) {
      // if expr empty and user presses '+' or '*' or '/', ignore. allow leading minus for negative.
      if (expr === '' && val !== '-') return;
      // replace last operator with new one (except allow minus after operator to indicate negative number)
      if (operators.includes(last)) {
        // if last is operator and val is '-' and last isn't '-', allow chaining like 5 * -3
        if (val === '-' && last !== '-') {
          expr += val;
        } else {
          expr = expr.slice(0, -1) + val;
        }
      } else {
        expr += val;
      }
    } else if (val === '.') {
      // prevent multiple decimals in current number
      const match = expr.match(/([0-9]*\.?[0-9]*)$/);
      if (match && match[0].includes('.')) return;
      expr += val;
    } else {
      expr += val;
    }
    updateDisplay(expr || '0');
  }

  function clearAll() {
    expr = '';
    updateDisplay('0');
  }

  function backspace() {
    expr = expr.slice(0, -1);
    updateDisplay(expr || '0');
  }

  function calculate() {
    if (!expr) return;
    try {
      const result = safeEval(expr);
      // format result: remove trailing .0
      const out = (Number.isFinite(result)) ? String(result) : 'Error';
      expr = out;
      updateDisplay(out);
    } catch (e) {
      updateDisplay('Error');
      expr = '';
    }
  }

  keys.forEach(k => {
    k.addEventListener('click', () => {
      const action = k.dataset.action;
      const value = k.dataset.value;
      if (action === 'clear') clearAll();
      else if (action === 'back') backspace();
      else if (action === 'equals') calculate();
      else if (value) appendValue(value);
    });
  });

  // keyboard support
  window.addEventListener('keydown', (e) => {
    if ((e.key >= '0' && e.key <= '9') || ['+','-','*','/','.','(',')'].includes(e.key)) {
      appendValue(e.key);
      e.preventDefault();
    } else if (e.key === 'Enter' || e.key === '=') {
      calculate();
      e.preventDefault();
    } else if (e.key === 'Backspace') {
      backspace();
      e.preventDefault();
    } else if (e.key === 'Escape') {
      clearAll();
      e.preventDefault();
    }
  });

  // init
  clearAll();
})();