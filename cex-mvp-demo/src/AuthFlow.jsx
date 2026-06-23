import { useState } from 'react'
import { Check, ChevronLeft, Eye, EyeOff, FileCheck2, KeyRound, LockKeyhole, Mail, ShieldCheck, Upload } from 'lucide-react'

const steps=['创建账户','验证邮箱','设置密码','身份认证']
const DEMO_EMAIL='demo@nexora.exchange'
const DEMO_PASSWORD='Nexora@2026'

function Progress({ step }){
  return <ol className="auth-progress">{steps.map((label,index)=><li className={index<step?'done':index===step?'active':''} key={label}><span>{index<step?<Check size={15}/>:index+1}</span><div><strong>{label}</strong><small>{['填写邮箱或手机号','输入 6 位验证码','创建登录密码','可跳过，稍后完成'][index]}</small></div></li>)}</ol>
}

function AuthInput({ label, icon:Icon, ...props }){
  return <label className="auth-field"><span>{label}</span><div>{Icon?<Icon size={16}/>:null}<input {...props}/></div></label>
}

function RegisterForm({ onNext, switchMode }){
  const [email,setEmail]=useState('')
  const [agreed,setAgreed]=useState(false)
  const [referral,setReferral]=useState('')
  const [error,setError]=useState('')
  const submit=e=>{e.preventDefault();if(!email.includes('@'))return setError('请输入有效的邮箱地址');if(!agreed)return setError('请阅读并同意用户协议');onNext({email,referral})}
  return <form className="auth-form" onSubmit={submit}><div className="auth-title"><h1>创建个人账户</h1><p>使用邮箱注册，验证后再设置登录密码。</p></div>
    <AuthInput label="邮箱地址" icon={Mail} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/>
    <AuthInput label="推荐码（选填）" value={referral} onChange={e=>setReferral(e.target.value)} placeholder="输入推荐码"/>
    <label className="auth-agree"><input type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)}/><span>我已阅读并同意《用户协议》与《隐私政策》</span></label>
    {error?<p className="auth-error">{error}</p>:null}<button className="auth-primary" type="submit">下一步</button><div className="auth-divider"><span>或</span></div><div className="social-auth"><button type="button" onClick={()=>setError('Google 登录为演示入口，请使用邮箱完成当前体验。')}>G&nbsp; 使用 Google 继续</button><button type="button" onClick={()=>setError('Apple 登录为演示入口，请使用邮箱完成当前体验。')}>&nbsp; 使用 Apple 继续</button></div><button className="auth-link" type="button" onClick={switchMode}>已有账户？登录</button>
  </form>
}

function LoginForm({ onLogin, switchMode, savedAccount }){
  const [email,setEmail]=useState(savedAccount?.email || DEMO_EMAIL)
  const [password,setPassword]=useState(savedAccount?.password || DEMO_PASSWORD)
  const [code,setCode]=useState('')
  const [stage,setStage]=useState('password')
  const [error,setError]=useState('')
  const submit=e=>{e.preventDefault();if(stage==='password'){const demoValid=email===DEMO_EMAIL&&password===DEMO_PASSWORD;const savedValid=email===savedAccount?.email&&password===savedAccount?.password;if(!demoValid&&!savedValid)return setError('账户或密码不正确');setStage('totp');setError('');return}if(code!=='123456')return setError('请输入演示验证码 123456');onLogin({email,name:email===savedAccount?.email?savedAccount.name:'演示用户',kycStatus:email===savedAccount?.email?savedAccount.kycStatus:'approved'})}
  return <form className="auth-form" onSubmit={submit}><div className="auth-title"><h1>{stage==='password'?'登录账户':'双因素验证'}</h1><p>{stage==='password'?'使用演示账户继续完整 CEX 流程。':'输入身份验证器中的 6 位动态验证码。'}</p></div>
    {stage==='password'?<><AuthInput label="邮箱地址" icon={Mail} value={email} onChange={e=>setEmail(e.target.value)}/><AuthInput label="密码" icon={LockKeyhole} type="password" value={password} onChange={e=>setPassword(e.target.value)}/><div className="demo-credentials"><strong>演示账户</strong><span>{DEMO_EMAIL}</span><span>{DEMO_PASSWORD}</span></div></>:<><AuthInput label="TOTP 验证码" icon={KeyRound} inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))} placeholder="输入 123456"/><button className="auth-back" type="button" onClick={()=>setStage('password')}><ChevronLeft size={14}/>返回密码登录</button></>}
    {error?<p className="auth-error">{error}</p>:null}<button className="auth-primary" type="submit">{stage==='password'?'继续':'验证并登录'}</button><button className="auth-link" type="button" onClick={switchMode}>没有账户？立即注册</button>
  </form>
}

function SecurityStep({ account, onNext, onBack }){
  const [emailCode,setEmailCode]=useState('')
  const [sent,setSent]=useState(false)
  const [error,setError]=useState('')
  const submit=e=>{e.preventDefault();if(emailCode!=='639218')return setError('请输入演示邮箱验证码 639218');onNext()}
  return <form className="auth-form" onSubmit={submit}><div className="auth-title"><h1>验证邮箱</h1><p>请输入发送至邮箱的 6 位验证码。</p></div>
    <div className="verify-target"><Mail size={17}/><span>验证码将发送至<strong>{account.email}</strong></span></div>
    <label className="auth-field"><span>邮箱验证码</span><div><input value={emailCode} maxLength={6} inputMode="numeric" onChange={e=>setEmailCode(e.target.value.replace(/\D/g,''))} placeholder="输入 639218"/><button type="button" className="send-code" onClick={()=>setSent(true)}>{sent?'已发送':'发送验证码'}</button></div></label>
    {error?<p className="auth-error">{error}</p>:null}<div className="auth-actions"><button type="button" onClick={onBack}>返回</button><button className="auth-primary" type="submit">验证邮箱</button></div>
  </form>
}

function PasswordStep({ onNext, onBack }){
  const [password,setPassword]=useState('')
  const [visible,setVisible]=useState(false)
  const [error,setError]=useState('')
  const submit=e=>{e.preventDefault();if(password.length<8||!/[a-z]/.test(password)||!/[A-Z]/.test(password)||!/[0-9!@#$%^&*]/.test(password))return setError('密码需至少 8 位，并包含大小写字母和数字或特殊字符');onNext(password)}
  return <form className="auth-form" onSubmit={submit}><div className="auth-title"><h1>创建密码</h1><p>设置用于登录 NEXORA 的安全密码。</p></div><label className="auth-field"><span>登录密码</span><div><LockKeyhole size={16}/><input aria-label="登录密码" type={visible?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="至少 8 位，包含大小写与数字"/><button type="button" aria-label="显示密码" onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={15}/>:<Eye size={15}/>}</button></div></label><div className="password-rules">{['至少 8 个字符','包含大写和小写字母','包含数字或特殊字符'].map((x,i)=><span className={(i===0?password.length>=8:i===1?/[a-z]/.test(password)&&/[A-Z]/.test(password):/[0-9!@#$%^&*]/.test(password))?'ok':''} key={x}><Check size={12}/>{x}</span>)}</div>{error?<p className="auth-error">{error}</p>:null}<div className="auth-actions"><button type="button" onClick={onBack}>返回</button><button className="auth-primary" type="submit">创建账户</button></div></form>
}

function KycStep({ onSubmit, onBack, onSkip }){
  const [form,setForm]=useState({country:'中国',name:'',idNumber:'',front:false,back:false})
  const [error,setError]=useState('')
  const update=(key,value)=>setForm(f=>({...f,[key]:value}))
  const submit=e=>{e.preventDefault();if(!form.name||form.idNumber.length<8||!form.front)return setError('请完成姓名、证件号码和证件正面上传');onSubmit(form)}
  return <form className="auth-form kyc-form" onSubmit={submit}><div className="auth-title"><h1>KYC 身份认证</h1><p>提交身份资料以解锁充值、交易与提现。</p></div>
    <label className="auth-field"><span>国家 / 地区</span><div><select value={form.country} onChange={e=>update('country',e.target.value)}><option>中国</option><option>新加坡</option><option>香港</option></select></div></label>
    <AuthInput label="法定姓名" value={form.name} onChange={e=>update('name',e.target.value)} placeholder="请输入证件上的姓名"/>
    <AuthInput label="证件号码" value={form.idNumber} onChange={e=>update('idNumber',e.target.value)} placeholder="请输入身份证或护照号码"/>
    <div className="upload-grid">{[['front','证件正面（必填）'],['back','证件反面（选填）']].map(([key,label])=><button type="button" className={form[key]?'upload-box uploaded':'upload-box'} onClick={()=>update(key,true)} key={key}>{form[key]?<FileCheck2 size={24}/>:<Upload size={24}/>}<strong>{form[key]?'已上传':label}</strong><small>JPG / PNG，最大 10MB</small></button>)}</div>
    {error?<p className="auth-error">{error}</p>:null}<div className="auth-actions"><button type="button" onClick={onBack}>返回</button><button className="auth-primary" type="submit">提交审核</button></div><button className="auth-link" type="button" onClick={onSkip}>暂时跳过，稍后认证</button>
  </form>
}

function ReviewStep({ onApprove }){
  const [progress,setProgress]=useState(false)
  const approve=()=>{setProgress(true);setTimeout(onApprove,700)}
  return <div className="auth-form review-state"><div className="review-icon"><ShieldCheck size={34}/></div><h1>等待审核</h1><p>资料已提交。正式环境通常需要 1-3 个工作日；Demo 可立即完成模拟审核。</p><div className="review-timeline"><span className="done">资料提交</span><span className="done">真实性校验</span><span className={progress?'active':''}>合规审核</span></div><button className="auth-primary" onClick={approve} disabled={progress}>{progress?'正在完成审核…':'完成模拟审核'}</button></div>
}

function WelcomeStep({ account, onComplete, kycSkipped }){
  const checks=['邮箱已验证','TOTP 已启用',kycSkipped?'KYC 待完成':'KYC 已通过','演示资产已发放']
  return <div className="auth-form welcome-state"><div className="review-icon success"><Check size={36}/></div><h1>账户已准备好</h1><p>{account.name || account.email}，{kycSkipped?'你可以查看行情、充值和交易，完成 KYC 后即可提现。':'你的身份认证与安全设置已完成。'}</p><div className="welcome-checks">{checks.map(x=><span key={x}><Check size={13}/>{x}</span>)}</div><button className="auth-primary" onClick={onComplete}>进入 NEXORA 交易所</button></div>
}

export default function AuthFlow({ onAuthenticated }){
  const [mode,setMode]=useState('register')
  const [step,setStep]=useState(0)
  const [account,setAccount]=useState({})
  const [kyc,setKyc]=useState(null)
  const [savedAccount,setSavedAccount]=useState(()=>{try{return JSON.parse(localStorage.getItem('nexora-account-v1'))}catch{return null}})
  const register=data=>{setAccount({...data,name:''});setStep(1)}
  const login=data=>onAuthenticated({...data,onboarded:true})
  const completeRegistration=()=>{const completed={...account,name:kyc?.name||account.email,kycStatus:kyc?.skipped?'not_started':'approved',onboarded:true};localStorage.setItem('nexora-account-v1',JSON.stringify(completed));setSavedAccount(completed);onAuthenticated(completed)}
  return <div className="auth-shell"><header className="auth-header"><div className="auth-brand">NEXORA</div><span>{mode==='register'?'已有账户？':'没有账户？'}<button onClick={()=>{setMode(mode==='register'?'login':'register');setStep(0)}}>{mode==='register'?'登录':'注册'}</button></span></header>
    <main className="auth-main">{mode==='register'?<><aside><Progress step={Math.min(step,3)}/><div className="auth-trust"><ShieldCheck size={18}/><strong>安全与合规优先</strong><p>所有数据仅保存在本地浏览器，用于产品 Demo。</p></div></aside><section className="auth-stage">{step===0?<RegisterForm onNext={register} switchMode={()=>setMode('login')}/>:step===1?<SecurityStep account={account} onNext={()=>setStep(2)} onBack={()=>setStep(0)}/>:step===2?<PasswordStep onNext={password=>{setAccount(a=>({...a,password}));setStep(3)}} onBack={()=>setStep(1)}/>:step===3&&!kyc?<KycStep onSubmit={data=>setKyc(data)} onBack={()=>setStep(2)} onSkip={()=>{setKyc({skipped:true});setStep(4)}}/>:step===3?<ReviewStep onApprove={()=>setStep(4)}/>:<WelcomeStep account={{...account,name:kyc?.name}} kycSkipped={kyc?.skipped} onComplete={completeRegistration}/>}</section></>:<section className="auth-stage login-stage"><LoginForm savedAccount={savedAccount} onLogin={login} switchMode={()=>setMode('register')}/></section>}</main>
  </div>
}
