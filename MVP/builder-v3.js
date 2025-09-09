// Builder v3 - supports multiple question types and required flag
const qRoot = document.getElementById('questions');
const addBtn = document.getElementById('add-question');
const saveBtn = document.getElementById('save-form');
const status = document.getElementById('status');

let questions = [];

function qId(){ return 'q_' + Date.now() + '_' + Math.floor(Math.random()*1000); }

function newQuestion(type='short-text'){
  const q = { id: qId(), type, text: '', required: false, options: [] };
  if (['multiple-choice','checkboxes','dropdown'].includes(type)) q.options = ['','','',''];
  return q;
}

function render(){
  qRoot.innerHTML = '';
  questions.forEach((q, idx) => {
    const el = document.createElement('div');
    el.className = 'mb-4 p-4 border rounded bg-gray-50 question-card';
    el.dataset.id = q.id;
    el.innerHTML = `
      <div class="flex justify-between items-start">
        <div><strong>Question ${idx+1}</strong></div>
        <div class="space-x-2">
          <select class="q-type border p-1 rounded">
            <option value="short-text">Short answer</option>
            <option value="paragraph">Paragraph</option>
            <option value="multiple-choice">Multiple choice</option>
            <option value="checkboxes">Checkboxes</option>
            <option value="dropdown">Dropdown</option>
            <option value="date">Date</option>
          </select>
          <button class="remove-q text-red-600">Remove</button>
        </div>
      </div>
      <input class="q-text mt-2 w-full p-2 border rounded" placeholder="Question text" value="${escapeHtml(q.text)}">
      <div class="flex items-center mt-2"><label class="mr-2"><input class="q-required" type="checkbox" ${q.required?'checked':''}> Required</label></div>
      <div class="q-options mt-2"></div>
    `;
    qRoot.appendChild(el);

    const typeSel = el.querySelector('.q-type');
    typeSel.value = q.type;
    const optionsContainer = el.querySelector('.q-options');

    function renderOptions(){
      optionsContainer.innerHTML = '';
      if (['multiple-choice','checkboxes','dropdown'].includes(q.type)){
        q.options.forEach((opt, oi) => {
          const row = document.createElement('div');
          row.className = 'flex items-center mb-2';
          row.innerHTML = `<input class="opt-text flex-1 p-2 border rounded" placeholder="Option ${oi+1}" value="${escapeHtml(opt)}"><button class="remove-opt ml-2 text-red-600" ${q.options.length<=1?'disabled':''}>×</button>`;
          optionsContainer.appendChild(row);
        });
        const addOpt = document.createElement('button');
        addOpt.className = 'add-opt px-2 py-1 bg-blue-600 text-white rounded';
        addOpt.textContent = 'Add option';
        optionsContainer.appendChild(addOpt);
        addOpt.onclick = ()=>{ q.options.push(''); render(); };
      } else {
        optionsContainer.innerHTML = '<small class="text-gray-600">No options for this type.</small>';
      }
    }
    renderOptions();

    // events
    el.querySelector('.remove-q').onclick = ()=>{ questions = questions.filter(x=>x.id!==q.id); render(); };
    el.querySelector('.q-type').onchange = (e)=>{
      q.type = e.target.value;
      if (['multiple-choice','checkboxes','dropdown'].includes(q.type) && (!q.options || q.options.length===0)) q.options = ['','','',''];
      if (!['multiple-choice','checkboxes','dropdown'].includes(q.type)) q.options = [];
      render();
    };
    el.querySelector('.q-text').oninput = (e)=>{ q.text = e.target.value; };
    el.querySelector('.q-required').onchange = (e)=>{ q.required = e.target.checked; };
    // delegate option events after rendering
    optionsContainer.addEventListener('input', (ev)=>{
      if (ev.target.classList.contains('opt-text')){
        const optNodes = Array.from(optionsContainer.querySelectorAll('.opt-text'));
        const i = optNodes.indexOf(ev.target);
        if (i>=0) q.options[i] = ev.target.value;
      }
    });
    optionsContainer.addEventListener('click', (ev)=>{
      if (ev.target.classList.contains('remove-opt')){
        const btns = Array.from(optionsContainer.querySelectorAll('.remove-opt'));
        const i = btns.indexOf(ev.target);
        if (i>=0 && q.options.length>1){ q.options.splice(i,1); render(); }
      }
    });
  });
}

function escapeHtml(s){ return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

addBtn.onclick = ()=>{ questions.push(newQuestion()); render(); };
saveBtn.onclick = async ()=>{
  const title = document.getElementById('form-title').value.trim();
  if (!title) return alert('Enter form title');
  if (questions.length===0) return alert('Add at least one question');
  for (const q of questions){
    if (!q.text.trim()) return alert('All questions must have text');
    if (['multiple-choice','checkboxes','dropdown'].includes(q.type) && q.options.length===0) return alert('Options required for choice-based questions');
  }
  const payload = { id: 'f_' + Date.now(), title, description: document.getElementById('form-desc').value || '', questions };
  status.textContent = 'Saving...';
  try {
    const res = await fetch('save-form.php', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    const j = await res.json();
    if (j.success){ status.textContent = 'Saved ✓'; setTimeout(()=>location.href='history.html',700); }
    else status.textContent = 'Save failed';
  } catch(e){ status.textContent = 'Error'; console.error(e); }
};

// start with one sample question
questions.push(newQuestion('short-text'));
render();