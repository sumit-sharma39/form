async function loadResponses(){
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) { document.getElementById('resp-root').innerHTML = '<p>No id</p>'; return; }
  const r = await fetch('get-responses.php?id=' + encodeURIComponent(id));
  const arr = await r.json();
  if (!arr || arr.length===0) { document.getElementById('resp-root').innerHTML = '<p>No responses yet.</p>'; return; }
  let html = '<h2 class="text-xl font-bold mb-4">Responses</h2>';
  arr.forEach((sub,i) => {
    html += `<div class="p-3 mb-3 border rounded"><div class="text-xs text-gray-500">Submitted: ${escapeHtml(sub.submittedAt)}</div>`;
    sub.answers.forEach(a => {
      html += `<div class="mt-2"><div class="font-medium">${escapeHtml(a.question)}</div><div class="text-sm">${escapeHtml(Array.isArray(a.answer)?a.answer.join(', '):a.answer)}</div></div>`;
    });
    html += '</div>';
  });
  document.getElementById('resp-root').innerHTML = html;
}
function escapeHtml(s){ return (s||'').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
loadResponses();