async function load() {
  const el = document.getElementById('forms-list');
  el.innerHTML = 'Loading...';
  try {
    const res = await fetch('list-forms.php');
    const arr = await res.json();
    if (!arr || arr.length === 0) { el.innerHTML = '<p>No forms yet.</p>'; return; }
    el.innerHTML = '';
    arr.forEach(f => {
      const d = document.createElement('div');
      d.className = 'p-4 mb-3 border rounded flex justify-between items-center';
      d.innerHTML = `<div>
        <div class="font-semibold">${escapeHtml(f.title)}</div>
        <div class="text-sm text-gray-600">${escapeHtml(f.description || '')}</div>
        <div class="text-xs text-gray-500">ID: ${f.id}</div>
      </div>
      <div class="space-x-2">
        <a class="px-3 py-1 bg-blue-600 text-white rounded" href="form-viewer.html?id=${encodeURIComponent(f.id)}">Open</a>
        <a class="px-3 py-1 bg-gray-600 text-white rounded" href="responses.html?id=${encodeURIComponent(f.id)}">Responses</a>
        <a class="px-3 py-1 bg-green-600 text-white rounded" href="form-edit.html?id=${encodeURIComponent(f.id)}">Edit</a>
      </div>`;
      el.appendChild(d);
    });
  } catch(e) { el.innerHTML = '<p>Error loading forms</p>'; console.error(e); }
}
function escapeHtml(s){ return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
load();