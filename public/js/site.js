
{
  const f=document.getElementById('f'),ok=document.getElementById('ok');
  const v=id=>document.getElementById(id).value.trim();
  if(f)f.addEventListener('submit',e=>{
    e.preventDefault();
    if(!v('nome')||!v('tel')){ok.className='ok show';ok.textContent='Preencha nome e telefone para continuar.';return}
    const txt=`Olá, Oncocenter! Meu nome é ${v('nome')}. Gostaria de agendar: ${v('tipo')}. Convênio: ${v('conv')||'particular'}. Telefone: ${v('tel')}.${v('msg')?' '+v('msg'):''}`;
    ok.className='ok show';ok.innerHTML='';
    const h=document.createElement('b');h.textContent='Sua mensagem está pronta.';
    const p=document.createElement('pre');p.textContent=txt;
    const s=document.createElement('p');s.textContent='Copie e envie para administracao@clinicaoncocenter.com.br ou ligue para (91) 3266-2060.';
    const b=document.createElement('button');b.type='button';b.className='btn ghost';b.textContent='Copiar mensagem';b.style.marginTop='10px';
    b.addEventListener('click',()=>{navigator.clipboard.writeText(txt).then(()=>{b.textContent='Copiada'}).catch(()=>{b.textContent='Selecione e copie o texto acima'})});
    ok.append(h,p,s,b);
  });
  document.querySelectorAll('.menu nav a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));
}

{
  const f=document.getElementById('fj'),ok=document.getElementById('okj');
  const v=id=>document.getElementById(id).value.trim();
  if(f)f.addEventListener('submit',e=>{
    e.preventDefault();
    if(!v('jn')||!v('jt')){ok.className='ok show';ok.textContent='Preencha nome e telefone para continuar.';return}
    const subj='Trabalhe conosco: '+v('ja')+' ('+v('jn')+')';
    const body='Olá, Oncocenter!\n\nMeu nome é '+v('jn')+' e tenho interesse em trabalhar na área de '+v('ja')+'.\nTelefone: '+v('jt')+(v('jm')?'\n\n'+v('jm'):'')+'\n\nSegue meu currículo em anexo.';
    ok.className='ok show';ok.innerHTML='';
    const b=document.createElement('b');b.textContent='Seu e-mail está pronto.';
    const p=document.createElement('p');p.textContent='Clique para abrir no seu e-mail, anexe o currículo em PDF e envie.';
    const a=document.createElement('a');a.className='btn';a.style.marginTop='10px';a.textContent='Abrir e-mail';
    a.href='mailto:administracao@clinicaoncocenter.com.br?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);
    ok.append(b,p,a);
  });
}

{
  const b=document.getElementById('cpaddr');
  if(b)b.addEventListener('click',()=>{navigator.clipboard.writeText('Av. Almirante Barroso, 986 - Marco, Belém - PA, 66095-000').then(()=>{b.textContent='Endereço copiado'}).catch(()=>{b.textContent='Av. Almirante Barroso, 986'})});
}

