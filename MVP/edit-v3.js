
// async function loadForEdit(){ const params=new URLSearchParams(window.location.search); const id=params.get('id'); if(!id){ alert('No id'); return; } const res=await fetch('load-form.php?id='+encodeURIComponent(id)); if(!res.ok){ alert('Form not found'); return; } const form=await res.json(); document.getElementById('form-title').value = form.title||''; document.getElementById('form-desc').value = form.description||''; window.questions = form.questions||[]; render(); } function render(){ const root=document.getElementById('questions'); root.innerHTML=''; window.questions.forEach((q, idx)=>{ const el=document.createElement('div'); el.className='mb-4 p-4 border rounded bg-gray-50'; el.dataset.id=q.id; el.innerHTML = `<div class="flex justify-between items-start"><div><strong>Question ${idx+1}</strong></div><div class="space-x-2"><select class="q-type border p-1 rounded"><option value="short-text">Short answer</option><option value="paragraph">Paragraph</option><option value="multiple-choice">Multiple choice</option><option value="checkboxes">Checkboxes</option><option value="dropdown">Dropdown</option><option value="date">Date</option></select><button class="remove-q text-red-600">Remove</button></div></div><input class="q-text mt-2 w-full p-2 border rounded" placeholder="Question text" value="${escapeHtml(q.text)}"><div class="flex items-center mt-2"><label class="mr-2"><input class="q-required" type="checkbox" ${q.required?'checked':''}> Required</label></div><div class="q-options mt-2"></div>`; root.appendChild(el); const typeSel=el.querySelector('.q-type'); typeSel.value=q.type; const optionsContainer=el.querySelector('.q-options'); function renderOptions(){ optionsContainer.innerHTML=''; if(['multiple-choice','checkboxes','dropdown'].includes(q.type)){ q.options.forEach((opt, oi)=>{ const row=document.createElement('div'); row.className='flex items-center mb-2'; row.innerHTML=`<input class="opt-text flex-1 p-2 border rounded" placeholder="Option ${oi+1}" value="${escapeHtml(opt)}"><button class="remove-opt ml-2 text-red-600" ${q.options.length<=1?'disabled':''}>×</button>`; optionsContainer.appendChild(row); }); const addOpt=document.createElement('button'); addOpt.className='add-opt px-2 py-1 bg-blue-600 text-white rounded'; addOpt.textContent='Add option'; optionsContainer.appendChild(addOpt); addOpt.onclick=()=>{ q.options.push(''); render(); }; } else optionsContainer.innerHTML='<small class="text-gray-600">No options for this type.</small>'; } renderOptions(); el.querySelector('.remove-q').onclick=()=>{ window.questions = window.questions.filter(x=>x.id!==q.id); render(); }; typeSel.onchange=(e)=>{ q.type=e.target.value; if(['multiple-choice','checkboxes','dropdown'].includes(q.type) && (!q.options || q.options.length===0)) q.options=['','','','']; if(!['multiple-choice','checkboxes','dropdown'].includes(q.type)) q.options=[]; render(); }; el.querySelector('.q-text').oninput=(e)=>{ q.text=e.target.value; }; el.querySelector('.q-required').onchange=(e)=>{ q.required=e.target.checked; }; optionsContainer.addEventListener('input',(ev)=>{ if(ev.target.classList.contains('opt-text')){ const nodes=Array.from(optionsContainer.querySelectorAll('.opt-text')); const i=nodes.indexOf(ev.target); if(i>=0) q.options[i]=ev.target.value; } }); optionsContainer.addEventListener('click',(ev)=>{ if(ev.target.classList.contains('remove-opt')){ const btns=Array.from(optionsContainer.querySelectorAll('.remove-opt')); const i=btns.indexOf(ev.target); if(i>=0 && q.options.length>1){ q.options.splice(i,1); render(); } } }); }); } function escapeHtml(s){ return (s||'').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); } document.getElementById('add-question').onclick = ()=>{ window.questions.push({ id:'q_'+Date.now(), type:'short-text', text:'', required:false, options:[] }); render(); } document.getElementById('save-form').onclick = async ()=>{ const id = new URLSearchParams(window.location.search).get('id'); const payload = { id, title: document.getElementById('form-title').value, description: document.getElementById('form-desc').value, questions: window.questions }; const r = await fetch('save-form.php', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) }); const j = await r.json(); if(j.success){ alert('Saved'); location.href='history.html'; } else alert('Save failed'); } loadForEdit();

async function loadForEdit() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) {
    alert('No form id provided');
    return;
  }

  const res = await fetch('load-form.php?id=' + encodeURIComponent(id));
  if (!res.ok) {
    alert('Form not found');
    return;
  }

  const form = await res.json();
  document.getElementById('form-title').value = form.title || '';
  document.getElementById('form-desc').value = form.description || '';
  window.questions = form.questions || [];
  render();
}

function render() {
  const root = document.getElementById('questions');
  root.innerHTML = '';

  window.questions.forEach((q, idx) => {
    const el = document.createElement('div');
    el.className = 'mb-4 p-4 border rounded bg-gray-50';
    el.dataset.id = q.id;

    el.innerHTML = `
      <div class="flex justify-between items-start">
        <div><strong>Question ${idx + 1}</strong></div>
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
      <div class="flex items-center mt-2">
        <label class="mr-2">
          <input class="q-required" type="checkbox" ${q.required ? 'checked' : ''}> Required
        </label>
      </div>
      <div class="q-options mt-2"></div>
    `;

    root.appendChild(el);

    const typeSel = el.querySelector('.q-type');
    typeSel.value = q.type;

    const optionsContainer = el.querySelector('.q-options');

    function renderOptions() {
      optionsContainer.innerHTML = '';
      if (['multiple-choice', 'checkboxes', 'dropdown'].includes(q.type)) {
        q.options.forEach((opt, oi) => {
          const row = document.createElement('div');
          row.className = 'flex items-center mb-2';
          row.innerHTML = `
            <input class="opt-text flex-1 p-2 border rounded" placeholder="Option ${oi + 1}" value="${escapeHtml(opt)}">
            <button class="remove-opt ml-2 text-red-600" ${q.options.length <= 1 ? 'disabled' : ''}>×</button>
          `;
          optionsContainer.appendChild(row);
        });

        const addOpt = document.createElement('button');
        addOpt.className = 'add-opt px-2 py-1 bg-blue-600 text-white rounded';
        addOpt.textContent = 'Add option';
        optionsContainer.appendChild(addOpt);

        addOpt.onclick = () => {
          q.options.push('');
          render();
        };
      } else {
        optionsContainer.innerHTML = '<small class="text-gray-600">No options for this type.</small>';
      }
    }

    renderOptions();

    el.querySelector('.remove-q').onclick = () => {
      window.questions = window.questions.filter(x => x.id !== q.id);
      render();
    };

    typeSel.onchange = (e) => {
      q.type = e.target.value;
      if (['multiple-choice', 'checkboxes', 'dropdown'].includes(q.type) && (!q.options || q.options.length === 0)) {
        q.options = ['', ''];
      }
      if (!['multiple-choice', 'checkboxes', 'dropdown'].includes(q.type)) {
        q.options = [];
      }
      render();
    };

    el.querySelector('.q-text').oninput = (e) => {
      q.text = e.target.value;
    };

    el.querySelector('.q-required').onchange = (e) => {
      q.required = e.target.checked;
    };

    optionsContainer.addEventListener('input', (ev) => {
      if (ev.target.classList.contains('opt-text')) {
        const nodes = Array.from(optionsContainer.querySelectorAll('.opt-text'));
        const i = nodes.indexOf(ev.target);
        if (i >= 0) q.options[i] = ev.target.value;
      }
    });

    optionsContainer.addEventListener('click', (ev) => {
      if (ev.target.classList.contains('remove-opt')) {
        const btns = Array.from(optionsContainer.querySelectorAll('.remove-opt'));
        const i = btns.indexOf(ev.target);
        if (i >= 0 && q.options.length > 1) {
          q.options.splice(i, 1);
          render();
        }
      }
    });
  });
}

function escapeHtml(s) {
  return (s || '').toString().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById('add-question').onclick = () => {
    window.questions.push({
      id: 'q_' + Date.now(),
      type: 'short-text',
      text: '',
      required: false,
      options: []
    });
    render();
  };

  document.getElementById('save-form').onclick = async () => {
    const id = new URLSearchParams(window.location.search).get('id');
    const payload = {
      id,
      title: document.getElementById('form-title').value,
      description: document.getElementById('form-desc').value,
      questions: window.questions
    };
    const r = await fetch('save-form.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const j = await r.json();
    if (j.success) {
      alert('Changes saved successfully ✅');
      location.href = 'history.html';
    } else {
      alert('Save failed ❌');
    }
  };

  loadForEdit();
});