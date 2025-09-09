// Builder script - creates MCQ-style questions with 4 default options each
let questions = [];
const questionsDiv = document.getElementById('questions');
const addQuestionBtn = document.getElementById('add-question');
const saveFormBtn = document.getElementById('save-form');
const statusSpan = document.getElementById('status');

function createQuestionObj() {
  return { id: 'q_' + Date.now() + '_' + Math.floor(Math.random()*1000), text: '', options: ['', '','', ''], required: true };
}

function render() {
  questionsDiv.innerHTML = '';
  questions.forEach((q, qi) => {
    const el = document.createElement('div');
    el.className = 'question-card p-4 mb-4 border rounded bg-gray-50';
    el.dataset.id = q.id;
    let inner = `<div class="flex justify-between items-start">
      <div><strong>Question ${qi+1}</strong></div>
      <div class="space-x-2">
        <button class="btn-remove text-red-600">Remove</button>
      </div>
    </div>
    <input class="q-text w-full p-2 border rounded mt-2" placeholder="Enter question" value="${escapeHtml(q.text)}">
    <div class="options mt-3">`;
    q.options.forEach((opt, oi) => {
      inner += `<div class="flex items-center mb-2 option-row">
        <input class="opt-text flex-1 p-2 border rounded" placeholder="Option ${oi+1}" value="${escapeHtml(opt)}">
        <button class="remove-opt ml-2 text-red-600" ${q.options.length<=1?'disabled':''}>×</button>
      </div>`;
    });
    inner += `</div>
    <div class="mt-2"><button class="add-opt px-2 py-1 bg-blue-500 text-white rounded">Add option</button></div>`;
    el.innerHTML = inner;
    questionsDiv.appendChild(el);
  });
  attachEvents();
}

function attachEvents() {
  document.querySelectorAll('.btn-remove').forEach(btn => {
    btn.onclick = (e) => {
      const id = e.target.closest('.question-card').dataset.id;
      questions = questions.filter(q => q.id !== id);
      render();
    }
  });
  document.querySelectorAll('.q-text').forEach(inp => {
    inp.oninput = (e) => {
      const id = e.target.closest('.question-card').dataset.id;
      const q = questions.find(x => x.id === id);
      q.text = e.target.value;
    }
  });
  document.querySelectorAll('.add-opt').forEach(btn => {
    btn.onclick = (e) => {
      const id = e.target.closest('.question-card').dataset.id;
      const q = questions.find(x => x.id === id);
      q.options.push('');
      render();
    }
  });
  document.querySelectorAll('.opt-text').forEach((inp, idx) => {
    inp.oninput = (e) => {
      const id = e.target.closest('.question-card').dataset.id;
      const q = questions.find(x => x.id === id);
      const optionIndex = Array.from(e.target.closest('.options').querySelectorAll('.opt-text')).indexOf(e.target);
      q.options[optionIndex] = e.target.value;
    }
  });
  document.querySelectorAll('.remove-opt').forEach((btn, idx) => {
    btn.onclick = (e) => {
      const id = e.target.closest('.question-card').dataset.id;
      const q = questions.find(x => x.id === id);
      const optionIndex = Array.from(e.target.closest('.options').querySelectorAll('.remove-opt')).indexOf(e.target);
      if (q.options.length > 1) {
        q.options.splice(optionIndex, 1);
        render();
      }
    }
  });
}

function escapeHtml(s){ return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

addQuestionBtn.onclick = () => {
  questions.push(createQuestionObj());
  render();
}

saveFormBtn.onclick = async () => {
  const title = document.getElementById('form-title').value.trim();
  if (!title) return alert('Please enter a form title');
  // minimal validation
  if (questions.length === 0) return alert('Add at least one question');
  for (const q of questions) {
    if (!q.text.trim()) return alert('All questions must have text');
    if (q.options.length === 0) return alert('Each question must have at least one option');
  }
  const payload = { id: 'f_' + Date.now(), title, description: document.getElementById('form-desc').value || '', questions };
  statusSpan.textContent = 'Saving...';
  try {
    const res = await fetch('save-form.php', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload)});
    const j = await res.json();
    if (j.success) {
      statusSpan.textContent = 'Saved ✓';
      // show link
      setTimeout(()=>{ statusSpan.textContent = ''; }, 2000);
      location.href = 'history.html';
    } else {
      statusSpan.textContent = 'Save failed';
    }
  } catch (e) {
    statusSpan.textContent = 'Error';
    console.error(e);
  }
}

// start with one question
questions.push(createQuestionObj());
render();