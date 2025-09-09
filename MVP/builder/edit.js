async function loadForEdit(){
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) { alert('No id'); return; }
  const res = await fetch('load-form.php?id=' + encodeURIComponent(id));
  const form = await res.json();
  if (!form || !form.id) { alert('Form not found'); return; }
  document.getElementById('form-title').value = form.title || '';
  document.getElementById('form-desc').value = form.description || '';
  window.questions = form.questions || [];
  render();
}

function render() {
  const qdiv = document.getElementById('questions');
  qdiv.innerHTML = '';
  window.questions.forEach((q, idx) => {
    const el = document.createElement('div');
    el.className = 'p-4 mb-3 border rounded';
    el.dataset.id = q.id;
    let html = `<div class="flex justify-between"><strong>Question ${idx+1}</strong><button class="remove-q text-red-600">Remove</button></div>`;
    html += `<input class="q-text w-full p-2 border rounded mt-2" value="${escapeHtml(q.text)}">`;
    html += `<div class="mt-2">`;
    q.options.forEach((opt, oi) => {
      html += `<div class="flex items-center mb-2"><input class="opt-text flex-1 p-2 border rounded" value="${escapeHtml(opt)}"><button class="remove-opt ml-2 text-red-600">×</button></div>`;
    });
    html += `</div><div><button class="add-opt px-2 py-1 bg-blue-600 text-white rounded mt-2">Add option</button></div>`;
    el.innerHTML = html;
    qdiv.appendChild(el);
  });
  attach();
}

function attach() {
  document.querySelectorAll('.remove-q').forEach(btn => btn.onclick = (e)=>{
    const id = e.target.closest('[data-id]').dataset.id;
    window.questions = window.questions.filter(x=>x.id!==id);
    render();
  });
  document.querySelectorAll('.q-text').forEach(inp => inp.oninput = (e)=>{
    const id = e.target.closest('[data-id]').dataset.id;
    const q = window.questions.find(x=>x.id===id);
    q.text = e.target.value;
  });
  document.querySelectorAll('.add-opt').forEach(btn => btn.onclick = (e)=>{
    const id = e.target.closest('[data-id]').dataset.id;
    const q = window.questions.find(x=>x.id===id);
    q.options.push('');
    render();
  });
  document.querySelectorAll('.opt-text').forEach(inp => inp.oninput = (e)=>{
    const id = e.target.closest('[data-id]').dataset.id;
    const q = window.questions.find(x=>x.id===id);
    const idx = Array.from(e.target.closest('div').parentNode.querySelectorAll('.opt-text')).indexOf(e.target);
    q.options[idx] = e.target.value;
  });
  document.querySelectorAll('.remove-opt').forEach(btn => btn.onclick = (e)=>{
    const id = e.target.closest('[data-id]').dataset.id;
    const q = window.questions.find(x=>x.id===id);
    const idx = Array.from(e.target.closest('div').parentNode.querySelectorAll('.remove-opt')).indexOf(btn);
    if (q.options.length>1) { q.options.splice(idx,1); render(); }
  });
}

document.getElementById('add-question').onclick = ()=>{ window.questions.push({ id:'q_'+Date.now(), text:'', options:['','','',''] }); render(); }
document.getElementById('save-form').onclick = async ()=>{
  const id = new URLSearchParams(window.location.search).get('id');
  const payload = { id, title: document.getElementById('form-title').value, description: document.getElementById('form-desc').value, questions: window.questions };
  const r = await fetch('save-form.php', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  const j = await r.json();
  if (j.success) { alert('Saved'); location.href='history.html'; } else alert('Save failed');
}

loadForEdit();