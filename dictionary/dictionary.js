(() => {
  'use strict';
  const form=document.querySelector('#dictionary-form'), success=document.querySelector('#dictionary-success'), status=document.querySelector('#dictionary-status'), submit=form.querySelector('button[type=submit]'), contact=form.elements.contact, type=form.elements.contact_type, hint=document.querySelector('#contact-hint'), pdf=document.querySelector('#dictionary-pdf'), title=document.querySelector('#selected-level');

  let requestID=null,lastPayload=null,inFlight=false;
  function getHandle(){let value=contact.value.trim();if(type.value==='telegram')value=value.replace(/^(?:https?:\/\/)?(?:www\.)?t\.me\//i,'');else value=value.replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i,'');return value.replace(/^@/,'').replace(/\/$/,'');}
  function verifyContact(){const h=getHandle();const valid=type.value==='telegram'?/^[a-z][a-z0-9_]{4,31}$/i.test(h):/^[a-z0-9._]{1,30}$/i.test(h);contact.setCustomValidity(valid?'':'Укажите корректный ник или ссылку на профиль.');return valid;}
  function contactHint(){hint.textContent=type.value==='telegram'?'Ник или ссылка t.me на ваш профиль.':'Ник или ссылка на профиль Instagram.';if(contact.value)verifyContact();else contact.setCustomValidity('');}
  type.addEventListener('change',contactHint);contact.addEventListener('input',verifyContact);
  function setStatus(message,type){status.textContent=message;if(type)status.dataset.type=type;else delete status.dataset.type;}
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(inFlight||!verifyContact()||!form.reportValidity()){form.reportValidity();return;}
    const level=Number(form.elements.dictionary_level.value);if(!Number.isInteger(level)||level<1||level>6)return;
    const payload={name:form.elements.name.value.trim(),contact_type:type.value,contact:getHandle(),dictionary_level:level,current_level:form.elements.current_level.value,goal:form.elements.goal.value,privacy:form.elements.privacy.checked,lesson_interest:form.elements.lesson_interest.checked,_honey:form.elements._honey.value};
    const fingerprint=JSON.stringify(payload);if(!requestID||fingerprint!==lastPayload)requestID=crypto.randomUUID();lastPayload=fingerprint;inFlight=true;submit.disabled=true;submit.textContent='Сохраняем…';setStatus('Почти готово. Сохраняем анкету.');
    try{const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,request_id:requestID}),credentials:'omit',cache:'no-store'});const result=await response.json();const url=new URL(result.pdf_url);if(!response.ok||result.ok!==true||result.level!==level||url.origin!=='https://drive.google.com'||!/^\/file\/d\/[A-Za-z0-9_-]+\/view$/.test(url.pathname)||url.search||url.hash)throw new Error('Unconfirmed');
      pdf.href=url.href;title.textContent='HSK '+level;form.hidden=true;form.closest('.dict-panel').querySelector('.dict-panel-head').hidden=true;success.hidden=false;success.focus();setStatus('');
    }catch{setStatus('Не удалось подтвердить сохранение анкеты. Ваши ответы остались в форме. Попробуйте ещё раз.','error');}finally{inFlight=false;submit.disabled=false;submit.textContent='Получить словарь ↗';}
  });
  document.querySelector('#dictionary-new').addEventListener('click',()=>{success.hidden=true;pdf.removeAttribute('href');form.hidden=false;document.querySelector('.dict-panel-head').hidden=false;form.querySelectorAll('input[name=dictionary_level]').forEach(x=>x.checked=false);requestID=null;lastPayload=null;form.querySelector('input[name=dictionary_level]').focus();});
})();
