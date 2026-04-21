import { performConversion, detectDefaultUnit } from './converter.js';
import * as History from './storage.js';

// --- Global DOM Elements ---
const dom = {
  app: document.getElementById('converter-app'),
  input: document.getElementById('temp-input'),
  unitFrom: document.getElementById('unit-from'),
  unitTo: document.getElementById('unit-to'),
  output: document.getElementById('result-output'),
  validationMsg: document.getElementById('temp-validation'),
  scaleIndicator: document.getElementById('scale-indicator'),
  historyList: document.getElementById('history-list'),
  clearBtn: document.getElementById('clear-history')
};

// --- Core App Logic (UX Orchestration) ---

const updateDynamicUI = (celsiusValue) => {
  // 1. Clamp temperature between reasonable visual limits (-20C to 40C)
  const minVisualTemp = -20;
  const maxVisualTemp = 40;
  
  const clampedTemp = Math.max(minVisualTemp, Math.min(maxVisualTemp, celsiusValue));
  
  // 2. Calculate visual scale percentage (0% for minVisualTemp, 100% for maxVisualTemp)
  const percentage = ((clampedTemp - minVisualTemp) / (maxVisualTemp - minVisualTemp)) * 100;
  
  // 3. Drive OKLCH Hue (Dynamic Accent)
  // Retrieve token hues from CSS variables
  const computedTokens = getComputedStyle(document.documentElement);
  const hueCold = parseInt(computedTokens.getPropertyValue('--hue-cold'));
  const hueHot = parseInt(computedTokens.getPropertyValue('--hue-hot'));
  
  // Calculate dynamic hue based on percentage (Cold -> Hot)
  const dynamicHue = hueCold - (percentage / 100) * (hueCold - hueHot);
  
  // Update CSS Variables to repaint the UI (アクセント & Indicator)
  dom.app.style.setProperty('--dynamic-temp-hue', dynamicHue);
  dom.scaleIndicator.style.insetInlineStart = `${percentage}%`;
};

const handleConversion = (saveToHistory = false) => {
  const value = dom.input.value;
  const fromUnit = dom.unitFrom.value;
  const toUnit = dom.unitTo.value;

  const { result, normalizedC, validation } = performConversion(value, fromUnit, toUnit);

  // 1. A11y & Validation Handling
  if (!validation.valid) {
    dom.validationMsg.hidden = false;
    dom.validationMsg.textContent = validation.msg;
    dom.input.setAttribute('aria-invalid', 'true');
    dom.output.textContent = "??";
    return;
  } else {
    dom.validationMsg.hidden = true;
    dom.input.removeAttribute('aria-invalid');
  }

  // 2. Output handling (Real-time update)
  dom.output.textContent = result;

  // 3. UX handling (OKLCH Repaint & Scale Update)
  if (result !== "--") {
    updateDynamicUI(normalizedC);

    // 4. Save to history (Only called on blurred input or unit change, not on typing)
    if (saveToHistory) {
      const entry = History.saveConversion(value, fromUnit, result, toUnit);
      if (entry) renderHistoryEntry(entry);
    }
  }
};

// --- History UI Rendering ---

const renderHistoryEntry = (entry) => {
  // Remove "empty" message if it exists
  const emptyMsg = dom.historyList.querySelector('.history-empty');
  if (emptyMsg) emptyMsg.remove();
  dom.clearBtn.hidden = false;

  const li = document.createElement('li');
  // Optional chaining check for clean code
  li.id = entry?.id; 
  li.innerHTML = `
    <span><strong>${entry.from}</strong> ${String.fromCharCode(8594)} ${entry.to}</span>
    <span class="history-time" aria-hidden="true">${entry.timestamp}</span>
  `;
  
  // Insert at the top of the visual list
  dom.historyList.prepend(li);
};

const loadAndRenderHistory = () => {
  dom.historyList.innerHTML = ''; // Clear previous render
  const history = History.getAllHistory();
  
  if (history.length === 0) {
    dom.historyList.innerHTML = '<li class="history-empty">No conversions yet.</li>';
    dom.clearBtn.hidden = true;
    return;
  }
  
  history.forEach(renderHistoryEntry);
  dom.clearBtn.hidden = false;
};

// --- Initialization Orchestration ---

const initApp = async () => {
  // 1. Geo-Detection (Functional Enhancement)
  const defaultUnit = await detectDefaultUnit();
  if (defaultUnit === 'F') {
    dom.unitFrom.value = 'F';
    dom.unitTo.value = 'C';
  }

  // 2. Event Binding (Instant Validation - Input event)
  // Conversion triggers on every keystroke/arrow in input
  dom.input.addEventListener('input', () => handleConversion(false));
  // Conversion *saves* when user leaves the field or changes units
  dom.input.addEventListener('blur', () => handleConversion(true)); 
  dom.unitFrom.addEventListener('change', () => handleConversion(true));
  dom.unitTo.addEventListener('change', () => handleConversion(true));

  // History Actions
  dom.clearBtn.addEventListener('click', () => {
    History.clearAllHistory();
    loadAndRenderHistory();
  });

  // 3. Pre-load stored history
  loadAndRenderHistory();
};

// Run after DOM is ready
window.addEventListener('DOMContentLoaded', initApp);