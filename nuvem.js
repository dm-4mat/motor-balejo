// Nuvem (Supabase): login e sincronização dos projetos entre aparelhos. Mesmo arquivo nos motores 4MAT e Kbalejo.
(()=>{
const css='#nvBtn{position:fixed;right:14px;bottom:14px;z-index:9000;border:0;border-radius:999px;padding:10px 14px;font:600 13px system-ui,sans-serif;background:#1f2328;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}\n#nvBtn.ok{background:#2f6b45}#nvBtn.sujo{background:#8a6a1f}#nvBtn.erro{background:#9b2c2c}\n#nvBox{position:fixed;inset:0;z-index:9001;background:rgba(0,0,0,.45);display:none;align-items:flex-end;justify-content:center}\n#nvBox.on{display:flex}\n#nvPan{background:#fff;color:#1f2328;width:min(520px,100%);max-height:85vh;overflow:auto;border-radius:16px 16px 0 0;padding:18px 18px 24px;font:14px system-ui,sans-serif}\n#nvPan h3{margin:0 0 4px;font-size:17px}#nvPan p{margin:6px 0;color:#555}\n#nvPan input{width:100%;box-sizing:border-box;padding:10px;margin:6px 0;border:1px solid #ccc;border-radius:8px;font-size:15px}\n#nvPan button{padding:9px 12px;border-radius:8px;border:1px solid #bbb;background:#f4f4f2;font:600 13px system-ui,sans-serif;cursor:pointer;margin:4px 6px 4px 0}\n#nvPan button.pri{background:#1f2328;color:#fff;border-color:#1f2328}\n#nvPan .lin{display:flex;align-items:center;gap:8px;border-top:1px solid #eee;padding:8px 0}\n#nvPan .lin div{flex:1;min-width:0}#nvPan .lin b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#nvPan .lin small{color:#777}#nvPan .atual{background:#f1f7f2}\n#nvMsg{min-height:18px;color:#9b2c2c;font-size:13px}';
const st0=document.createElement('style');st0.textContent=css;document.head.appendChild(st0);
const w0=document.createElement('div');w0.innerHTML='<button id="nvBtn" type="button" aria-haspopup="dialog">☁ Nuvem</button><div id="nvBox" role="dialog" aria-modal="true" aria-label="Projetos na nuvem"><div id="nvPan"></div></div>';while(w0.firstChild)document.body.appendChild(w0.firstChild);
const lib=document.createElement('script');lib.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
lib.onload=iniciar;lib.onerror=()=>{const b=document.getElementById('nvBtn');b.textContent='☁ sem conexão';b.className='erro'};document.head.appendChild(lib);
function iniciar(){
const URL_SB='https://zreyvkhjdhucfqlbfjwd.supabase.co',KEY='sb_publishable_j-OXklMepTLxpZX1nVgCqQ__g2X-Xm-';
const MOTOR=/balejo/i.test(location.hostname)?'kbalejo':'4mat';
const KEYS=MOTOR==='kbalejo'?['balejo3','balejoAmb','motorLay','motorAcab','balejoLinha']:['motor4mat3','motor4matAmb','motorLay','motorAcab','motor4matLinha'];
const LIMPA=KEYS.filter(k=>!/Acab|Linha/.test(k));
const CAMPOS=['cliente','projeto','pd'];
const ls={g:k=>{try{return localStorage.getItem(k)}catch(e){return null}},s:(k,v)=>{try{origSet.call(localStorage,k,v)}catch(e){}},r:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const origSet=Storage.prototype.setItem;
const btn=document.getElementById('nvBtn'),box=document.getElementById('nvBox'),pan=document.getElementById('nvPan');
if(!window.supabase){btn.textContent='☁ indisponível';btn.className='erro';return}
const sb=window.supabase.createClient(URL_SB,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'nuvem-'+MOTOR}});
let user=null,salvando=false,timer=null;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st=(t,c)=>{btn.textContent='☁ '+t;btn.className=c||''};
const campo=id=>document.getElementById(id);
// campos (cliente, projeto, pé-direito) acompanham o projeto
const lerCampos=()=>{const o={};CAMPOS.forEach(id=>{const e=campo(id);if(e)o[id]=e.value});return o};
const porCampos=o=>{if(!o)return;CAMPOS.forEach(id=>{const e=campo(id);if(e&&o[id]!=null&&o[id]!=='')e.value=o[id]})};
const snap=()=>{const k={};KEYS.forEach(x=>{const v=ls.g(x);if(v!=null)k[x]=v});return{v:1,keys:k,campos:lerCampos()}};
const nomeAtual=()=>((campo('projeto')||{}).value||'Projeto').trim()||'Projeto';
const cliAtual=()=>((campo('cliente')||{}).value||'').trim();
function aplicar(row){KEYS.forEach(k=>{if(/Acab|Linha/.test(k))return;ls.r(k)});const d=row.dados||{};Object.entries(d.keys||{}).forEach(([k,v])=>{if(KEYS.includes(k))ls.s(k,v)});
  ls.s('nuvemCampos',JSON.stringify(d.campos||{}));ls.s('nuvemProj',row.id);ls.s('nuvemVer',row.updated_at);ls.r('nuvemSujo');location.reload()}
async function salvar(forcar){if(!user||salvando)return;salvando=true;st('Salvando…','sujo');
  try{const id=ls.g('nuvemProj');const corpo={motor:MOTOR,nome:nomeAtual(),cliente:cliAtual(),dados:snap()};let r;
    if(id){if(!forcar){const{data:at}=await sb.from('projetos').select('updated_at').eq('id',id).maybeSingle();
        if(at&&ls.g('nuvemVer')&&at.updated_at!==ls.g('nuvemVer')){salvando=false;
          if(confirm('Este projeto foi salvo em outro aparelho depois da última sincronização.\n\nOK = substituir pela versão deste aparelho\nCancelar = abrir a versão da nuvem')){return salvar(true)}
          const{data:row}=await sb.from('projetos').select('*').eq('id',id).single();return aplicar(row)}
        if(!at){ls.r('nuvemProj')}}
      if(ls.g('nuvemProj'))r=await sb.from('projetos').update(corpo).eq('id',id).select('id,updated_at').single()}
    if(!r)r=await sb.from('projetos').insert(corpo).select('id,updated_at').single();
    if(r.error)throw r.error;ls.s('nuvemProj',r.data.id);ls.s('nuvemVer',r.data.updated_at);ls.r('nuvemSujo');st('Salvo','ok')}
  catch(e){st('Erro ao salvar','erro');console.warn('nuvem',e)}finally{salvando=false}}
const agenda=()=>{ls.s('nuvemSujo','1');if(!user)return;st('Alterado','sujo');clearTimeout(timer);timer=setTimeout(()=>salvar(),2500)};
Storage.prototype.setItem=function(k,v){origSet.call(this,k,v);if(this===localStorage&&KEYS.includes(k))agenda()};
CAMPOS.forEach(id=>{const e=campo(id);if(e)e.addEventListener('change',agenda)});
async function confere(){if(!user)return;const id=ls.g('nuvemProj');if(!id){st('Conectado','ok');return}
  const{data:row,error}=await sb.from('projetos').select('*').eq('id',id).maybeSingle();if(error){st('Sem conexão','erro');return}
  if(!row){ls.r('nuvemProj');ls.r('nuvemVer');st('Conectado','ok');return}
  if(row.updated_at===ls.g('nuvemVer')){if(ls.g('nuvemSujo'))salvar();else st('Salvo','ok');return}
  if(!ls.g('nuvemSujo')||confirm('Há uma versão mais nova deste projeto, salva em outro aparelho.\n\nOK = abrir a versão da nuvem\nCancelar = manter a deste aparelho e salvar por cima'))return aplicar(row);
  salvar(true)}
async function lista(){const{data,error}=await sb.from('projetos').select('id,nome,cliente,updated_at').eq('motor',MOTOR).order('updated_at',{ascending:false}).limit(100);return error?[]:data}
async function painel(){box.classList.add('on');
  if(!user){pan.innerHTML=`<h3>Projetos na nuvem</h3><p>Entre para salvar e abrir seus projetos em qualquer aparelho (celular e computador).</p>
    <input id="nvEmail" type="email" autocomplete="username" placeholder="E-mail"><input id="nvSenha" type="password" autocomplete="current-password" placeholder="Senha">
    <div id="nvMsg" role="status"></div><button class="pri" id="nvEntrar">Entrar</button><button id="nvCriar">Criar acesso</button><button id="nvFechar">Fechar</button>`;
    const msg=t=>{document.getElementById('nvMsg').textContent=t};const ev=()=>document.getElementById('nvEmail').value.trim(),sv=()=>document.getElementById('nvSenha').value;
    document.getElementById('nvEntrar').onclick=async()=>{msg('Entrando…');const{error}=await sb.auth.signInWithPassword({email:ev(),password:sv()});msg(error?(/confirm/i.test(error.message)?'Confirme o e-mail pelo link que chegou na sua caixa de entrada.':'E-mail ou senha incorretos.'):'')};
    document.getElementById('nvCriar').onclick=async()=>{if(sv().length<8)return msg('Use uma senha com pelo menos 8 caracteres.');msg('Criando…');
      const{data,error}=await sb.auth.signUp({email:ev(),password:sv(),options:{emailRedirectTo:location.origin+'/'}});
      msg(error?('Não foi possível criar: '+error.message):(data.session?'':'Pronto. Abra o e-mail de confirmação e depois toque em Entrar.'))};
    document.getElementById('nvFechar').onclick=()=>box.classList.remove('on');return}
  pan.innerHTML=`<h3>Projetos na nuvem</h3><p>${esc(user.email)} · <a href="#" id="nvSair">sair</a></p><p>As alterações são salvas sozinhas, alguns segundos depois de cada mudança.</p>
    <button class="pri" id="nvSalvar">Salvar agora</button><button id="nvNovo">Novo projeto</button><button id="nvFechar">Fechar</button><div id="nvLista"><p>Carregando…</p></div>`;
  document.getElementById('nvFechar').onclick=()=>box.classList.remove('on');
  document.getElementById('nvSair').onclick=async e=>{e.preventDefault();await sb.auth.signOut();ls.r('nuvemProj');ls.r('nuvemVer');box.classList.remove('on')};
  document.getElementById('nvSalvar').onclick=async()=>{await salvar();painel()};
  document.getElementById('nvNovo').onclick=async()=>{if(ls.g('nuvemSujo'))await salvar();if(!confirm('Começar um projeto novo? O atual continua salvo na nuvem.'))return;
    LIMPA.forEach(ls.r);['nuvemProj','nuvemVer','nuvemSujo'].forEach(ls.r);ls.s('nuvemCampos',JSON.stringify({cliente:'',projeto:'Novo projeto'}));location.reload()};
  const ps=await lista(),atual=ls.g('nuvemProj'),L=document.getElementById('nvLista');
  L.innerHTML=ps.length?ps.map(p=>`<div class="lin${p.id===atual?' atual':''}"><div><b>${esc(p.nome)}</b><small>${esc(p.cliente||'')} · ${new Date(p.updated_at).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}${p.id===atual?' · aberto':''}</small></div>
    ${p.id===atual?'':`<button data-a="${p.id}">Abrir</button>`}<button data-x="${p.id}" aria-label="Excluir ${esc(p.nome)}">Excluir</button></div>`).join(''):'<p>Nenhum projeto salvo ainda. O projeto aberto será salvo na primeira alteração.</p>';
  L.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{if(ls.g('nuvemSujo'))await salvar();const{data:row}=await sb.from('projetos').select('*').eq('id',b.dataset.a).single();if(row)aplicar(row)});
  L.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{const p=ps.find(x=>x.id===b.dataset.x);if(!confirm('Excluir da nuvem o projeto "'+(p?p.nome:'')+'"? Não dá para desfazer.'))return;
    await sb.from('projetos').delete().eq('id',b.dataset.x);if(b.dataset.x===ls.g('nuvemProj'))['nuvemProj','nuvemVer'].forEach(ls.r);painel()})}
btn.onclick=painel;box.addEventListener('click',e=>{if(e.target===box)box.classList.remove('on')});
// restaura cliente/projeto/pé-direito do projeto aberto
try{porCampos(JSON.parse(ls.g('nuvemCampos')||'null'))}catch(e){}
CAMPOS.forEach(id=>{const e=campo(id);if(e)e.addEventListener('change',()=>ls.s('nuvemCampos',JSON.stringify(lerCampos())))});
sb.auth.onAuthStateChange((ev,s)=>{const antes=user;user=s?s.user:null;if(!user){st('Entrar','');return}if(!antes){confere();if(box.classList.contains('on'))painel()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&user&&!salvando)confere()});
st('Entrar','');
}
})();
