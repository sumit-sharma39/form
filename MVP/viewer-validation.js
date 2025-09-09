// viewer-validation.js
(function(){
  function isEmail(val){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim()); }
  function isName(val){ return /^[A-Za-z][A-Za-z\s'\-]{1,49}$/.test(val.trim()); }
  function isMobile(val){ return /^\+?\d{10,15}$/.test(val.replace(/\s+/g,'')); }

  function getFieldTypeFromLabel(label){
    const t = (label||'').toLowerCase();
    if(t.includes('email')) return 'email';
    if(t.includes('mobile') || t.includes('phone') || t.includes('contact')) return 'mobile';
    if(t.includes('first name')) return 'firstName';
    if(t.includes('last name') || t.includes('surname')) return 'lastName';
    return null;
  }

  function ensureErrorContainer(fieldEl){
    let err = fieldEl.querySelector('.field-error');
    if(!err){
      err = document.createElement('div');
      err.className = 'field-error text-red-600 text-sm mt-1';
      fieldEl.appendChild(err);
    }
    return err;
  }

  function validateField(wrapper){
    const labelEl = wrapper.querySelector('label');
    const label = labelEl ? labelEl.textContent.trim() : '';
    const input = wrapper.querySelector('input, select, textarea');
    if(!input) return true;
    const errEl = ensureErrorContainer(wrapper);
    errEl.textContent = '';

    const val = (input.type==='checkbox' || input.type==='radio')
      ? (wrapper.querySelector('input:checked') ? 'checked' : '')
      : (input.value || '');

    // Required check if marked (simple heuristic: look for asterisk or required attribute)
    const isRequired = input.required || (label.includes('*')) || wrapper.innerHTML.toLowerCase().includes('required');
    if(isRequired && (!val || val.trim()==='')){
      errEl.textContent = 'This field is required.';
      return false;
    }

    const kind = getFieldTypeFromLabel(label);
    if(kind==='email' && val && !isEmail(val)){ errEl.textContent = 'Enter a valid email address.'; return false; }
    if((kind==='firstName' || kind==='lastName') && val && !isName(val)){ errEl.textContent = 'Use letters, spaces, apostrophes, or hyphens (2–50 chars).'; return false; }
    if(kind==='mobile' && val && !isMobile(val)){ errEl.textContent = 'Enter a valid mobile number (10–15 digits, optional +).'; return false; }

    return true;
  }

  function setupValidation(){
    const formEl = document.getElementById('fill-form') || document.body;
    // decorate each field wrapper
    const wrappers = formEl.querySelectorAll('.mb-4');
    wrappers.forEach(w=>ensureErrorContainer(w));

    // live validation
    formEl.addEventListener('input', e=>{
      const w = e.target.closest('.mb-4');
      if(w) validateField(w);
    });

    // intercept submit button
    const submitBtn = document.getElementById('submit');
    if(submitBtn){
      submitBtn.addEventListener('click', function(e){
        let ok = true;
        const wrappers = formEl.querySelectorAll('.mb-4');
        wrappers.forEach(w=>{ if(!validateField(w)) ok=false; });
        if(!ok){
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      }, true); // capture to run before original handler
    }
  }

  // Hook after loadForm renders
  if(typeof window.loadForm === 'function'){
    const orig = window.loadForm;
    window.loadForm = async function(){
      const res = await orig();
      try { setupValidation(); } catch(e){ console.error(e); }
      return res;
    };
  } else {
    // Fallback if loadForm not found
    window.addEventListener('DOMContentLoaded', setupValidation);
  }
})();