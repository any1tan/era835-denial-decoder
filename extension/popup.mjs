import './app.mjs';
import {lookup} from './core.mjs';

const input = document.getElementById('mv3-code-search');
const notes = document.getElementById('mv3-code-notes');
const copy = document.getElementById('mv3-copy-appeal');
let currentNote = '';

function showCode() {
  notes.replaceChildren();
  currentNote = '';
  copy.disabled = true;
  copy.textContent = 'Copy Billing Note';
  if (!input.value.trim()) {
    notes.textContent = 'Enter a CARC, RARC, or adjustment group.';
    return;
  }
  try {
    const results = lookup(input.value);
    for (const [code, description] of results) {
      const row = document.createElement('p');
      const label = document.createElement('strong');
      label.textContent = code;
      row.append(label, description);
      notes.append(row);
    }
    currentNote = results.map(([code, description]) => `${code}: ${description}`).join('\n');
    copy.disabled = false;
  } catch (error) {
    notes.textContent = error.message;
  }
}

input.addEventListener('input', showCode);
for (const button of document.querySelectorAll('[data-group]')) {
  button.addEventListener('click', () => {
    input.value = button.dataset.group;
    showCode();
  });
}
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentNote);
    copy.textContent = 'Copied';
  } catch {
    copy.textContent = 'Select the text to copy';
  }
});
showCode();
