async function loadForm(){
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) { document.getElementById('form-root').innerHTML = '<p>No form id.</p>'; return; }
  const res = await fetch('load-form.php?id=' + encodeURIComponent(id));
  const form = await res.json();
  renderForm(form);
}

function renderForm(form) {
  if (!form || !form.questions) { document.getElementById('form-root').innerHTML = '<p>Form not found</p>'; return; }
  let html = `<h2 class="text-xl font-bold mb-2">${escapeHtml(form.title)}</h2><p class="text-sm text-gray-600 mb-4">${escapeHtml(form.description || '')}</p><form id="fill-form"><div class="mb-4 p-3 border rounded">
  <div class="font-semibold mb-2">Your Details</div>
  <label class="block mb-1" for="name">Name</label>
  <input class="border p-2 w-full" type="text" id="name" name="name" required>
  <label class="block mt-3 mb-1" for="age">Age</label>
  <input class="border p-2 w-full" type="number" id="age" name="age" required>
  <label class="block mt-3 mb-1" for="phone">Phone Number</label>
  <input class="border p-2 w-full" type="tel" id="phone" name="phone" pattern="\d{10,15}" required>
  <label class="block mt-3 mb-1" for="email">Email Address</label>
  <input class="border p-2 w-full" type="email" id="email" name="email" required>
</div>
`;
  form.questions.forEach((q, qi) => {
    html += `<div class="mb-4"><div class="font-medium">${escapeHtml(q.text)}</div>`;
    html += `<div class="mt-2">`;
    q.options.forEach((opt, oi) => {
      html += `<label class="block"><input type="radio" name="${escapeHtml(q.id)}" value="${escapeHtml(opt)}"> ${escapeHtml(opt)}</label>`;
    });
    html += `</div></div>`;
  });
  html += `<div><button class="px-4 py-2 bg-blue-600 text-white rounded" type="button" id="submit-btn">Submit</button></div></form>`;
  document.getElementById('form-root').innerHTML = html;
  document.getElementById('submit-btn').onclick = submit;
  async function submit(){
    const formData = [];
    form.questions.forEach(q => {
      const sel = document.querySelector('input[name="'+q.id+'"]:checked');
      formData.push({ question: q.text, answer: sel ? sel.value : null });
    });
    const name=document.getElementById('name').value.trim();const age=document.getElementById('age').value.trim();const phone=document.getElementById('phone').value.trim();const email=document.getElementById('email').value.trim();const emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);if(!name||!/^[A-Za-z ]+$/.test(name)||!/^\d{1,3}$/.test(age)||!/^\d{10,15}$/.test(phone)||!emailOk){alert('Please enter valid Name/Age/Phone/Email');return;}const payload = { name, age, phone, email,  formId: form.id, submittedAt: new Date().toISOString(), answers: formData };
    const r = await fetch('submit-response.php', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    const j = await r.json();
    if (j.success) {
      document.getElementById('form-root').innerHTML = '<div class="p-4 bg-green-100 rounded">Thank you. Your response was saved.</div>';
    } else {
      alert('Save failed');
    }
  }
}

function escapeHtml(s){ return (s||'').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
loadForm();