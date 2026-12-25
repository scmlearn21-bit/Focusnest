/* Focusnest — one Era account (same Supabase project as Citenest, Tasknest and Slatenest) */
const ERA={url:'https://eocxwmapxzpodifcbndz.supabase.co',key:'sb_publishable_0G45RuhkTt8U9r2Ot3z_sg_17t1wC7L'};
let SB=null,USER=null;
function sbInit(){if(SB||!window.supabase)return;try{SB=window.supabase.createClient(ERA.url,ERA.key,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true}});
 EraAccount.init(SB,'focusnest',()=>{closeModal();render()});
 SB.auth.getSession().then(({data})=>setUser(data.session?data.session.user:null)).catch(()=>{});
 SB.auth.onAuthStateChange((e,s)=>setUser(s?s.user:null))}catch(e){SB=null}}
function setUser(u){const changed=(u&&u.id)!==(USER&&USER.id);USER=u;if(u){const nm=u.user_metadata&&(u.user_metadata.name||u.user_metadata.full_name);if(nm){if(!SU.f.name)SU.f.name=nm;if(!SU.cafe.name)SU.cafe.name=nm.split(' ')[0]}syncDown()}if(changed&&V!=='run')render()}
const userName=()=>USER?(USER.user_metadata&&(USER.user_metadata.name||USER.user_metadata.full_name))||USER.email:'';
function syncDown(){if(!USER)return;const r=(USER.user_metadata||{}).focusnest;if(!r)return syncUp();const l=LS.get('stats',{sec:0,n:0,stamps:[],log:[]});const m={sec:Math.max(l.sec||0,r.sec||0),n:Math.max(l.n||0,r.n||0),stamps:[...new Set([...(l.stamps||[]),...(r.stamps||[])])].slice(0,40),log:[...(l.log||[]),...(r.log||[])].filter((x,i,a)=>a.findIndex(y=>y.at===x.at)===i).sort((a,b)=>b.at-a.at).slice(0,12)};LS.set('stats',m)}
function syncUp(){if(!SB||!USER)return;SB.auth.updateUser({data:{focusnest:LS.get('stats',{})}}).catch(()=>{})}
function authModal(mode='in',msg=''){closeModal();if(mode==='up'&&SB)return EraAccount.start('signup');const d=document.createElement('div');d.className='modal';d.id='modal';
 const ok=!!SB;d.innerHTML=`<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="mh"><button class="mx" data-act="mclose" aria-label="Close">×</button>
 <div class="era">${logo(26)}<span>Era account</span></div><h2 id="mh">Sign in</h2><p class="mp">One account for Focusnest, Citenest, Tasknest and Slatenest.</p>
 ${ok?`<button class="gbtn" data-act="google"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6C12.3 13.4 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.3 5.7c4.3-4 7-9.9 7-17.1z"/><path fill="#FBBC05" d="M10.4 28.8c-.5-1.4-.8-3-.8-4.8s.3-3.3.8-4.8l-7.8-6C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.7 2.3-8.6 2.3-6.3 0-11.7-3.9-13.6-9.5l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>Continue with Google</button><div class="or"><span>or</span></div>
 <form id="authf" onsubmit="return false"><label for="a_email">Email</label><input id="a_email" type="email" autocomplete="email"><label for="a_pw">Password</label><input id="a_pw" type="password" autocomplete="current-password">
 <p class="merr" id="merr">${esc(msg)}</p><button class="b1 wide" data-act="signin">Sign in</button></form>
 <p class="mswap"><button class="lnk" data-act="authreset">Forgot password?</button></p>
 <p class="mswap">New here? <button class="lnk" data-act="authup">Create an account</button></p>`
 :`<p class="merr">Sign-in couldn't load here. Open Focusnest on its live site to use your Era account.</p>`}</div>`;
 document.body.appendChild(d);setTimeout(()=>{const f=d.querySelector('input');f&&f.focus()},30)}
function closeModal(){const m=$('#modal');if(m)m.remove()}
async function doAuth(){const em=$('#a_email').value.trim(),pw=$('#a_pw').value,er=$('#merr');er.textContent='';if(!em||!pw){er.textContent='Enter your email and password.';return}
 try{const r=await SB.auth.signInWithPassword({email:em,password:pw});if(r.error)throw r.error;EraAccount.clear();closeModal()}catch(e){er.textContent=(e&&e.message)||'Something went wrong. Try again.'}}
function userChip(){if(!USER)return`<button class="ghost" data-act="authin">Sign in</button>`;const nm=userName(),ini=initials(nm);return`<div class="dd" id="ud"><button class="av" data-act="ud" aria-label="Account">${esc(ini)}</button><div class="menu umenu"><div class="uinfo"><b>${esc(nm)}</b><span>${esc(USER.email||'')}</span><span>Your Era account works on Citenest, Tasknest and Slatenest too.</span></div><button data-act="signout"><b>Sign out</b></button></div></div>`}
