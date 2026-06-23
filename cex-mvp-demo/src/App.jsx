import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownToLine, ArrowUpFromLine, BarChart3, Bell, BookOpen, ChevronDown, CircleDollarSign, ClipboardCheck, Gauge, GraduationCap, Home, LayoutDashboard, LockKeyhole, LogOut, Menu, Repeat2, Search, Settings2, ShieldCheck, ShoppingCart, WalletCards, X } from 'lucide-react'
import mvpFeatures from './data/mvp.json'
import AuthFlow from './AuthFlow'

const navItems = [
  ['总览', LayoutDashboard], ['市场', BarChart3], ['现货交易', Activity],
  ['资产', WalletCards], ['订单', ClipboardCheck], ['安全中心', LockKeyhole],
  ['MVP 功能地图', Gauge], ['运营后台', Settings2],
]

const markets = [
  { pair:'BTC/USDT', price:'66,842.35', change:'+1.28%', high:'67,310.00', low:'65,596.20' },
  { pair:'ETH/USDT', price:'3,214.80', change:'+0.76%', high:'3,246.50', low:'3,166.10' },
  { pair:'SOL/USDT', price:'143.62', change:'-0.42%', high:'146.10', low:'141.80' },
]

const sellRows=[['66,846.20','0.2850'],['66,845.30','0.1732'],['66,844.40','0.4106'],['66,843.60','0.2670'],['66,842.80','0.5103']]
const buyRows=[['66,842.30','0.3281'],['66,841.50','0.4826'],['66,840.60','0.2263'],['66,839.70','0.3550'],['66,838.80','0.6124']]
const chartPoints=[38,46,43,56,50,61,58,70,66,77,72,84,79,88,83,91,87,96,92,104,98,111,106,118,113,124,119,128,122,135,129,140,136,146,139,151,145,157,149,163]
const initialExchange={
  balances:{USDT:{available:11678.90,frozen:3007.00},BTC:{available:0.473456,frozen:0.015},ETH:{available:3,frozen:0.25},SOL:{available:18.5,frozen:0}},
  transactions:[{id:'TX-1002',type:'充值',asset:'USDT',amount:'+1,200.00',status:'已到账'},{id:'TX-1001',type:'提现',asset:'ETH',amount:'-0.50',status:'已批准'}],
  withdrawals:[{id:'WD-10482',user:'演示用户',asset:'12,500 USDT',amount:12500,risk:'高',status:'待复核'},{id:'WD-10481',user:'UID 294017',asset:'2.40 ETH',amount:2.4,risk:'中',status:'待复核'},{id:'WD-10479',user:'UID 602344',asset:'0.18 BTC',amount:.18,risk:'低',status:'待复核'}],
  orders:[{id:1,time:'12:45:21',side:'buy',pair:'BTC/USDT',asset:'BTC',price:'66,800.00',amount:'0.0100'},{id:2,time:'12:43:10',side:'buy',pair:'BTC/USDT',asset:'BTC',price:'66,500.00',amount:'0.0200'},{id:3,time:'12:40:05',side:'sell',pair:'BTC/USDT',asset:'BTC',price:'67,200.00',amount:'0.0150'}],
}

function IconButton({ label, children, onClick }){
  return <button className="icon-button" aria-label={label} onClick={onClick}>{children}</button>
}

function FeatureTooltip({ feature, compact=false }){
  if(!feature) return null
  return <div className={compact?'feature-tooltip compact':'feature-tooltip'} role="tooltip">
    <div className="tooltip-head"><span>{feature['MVP ID']}</span><strong>{feature['功能']}</strong></div>
    <section><h4><BookOpen size={14}/> 功能说明</h4><p>{feature['作用/范围']}</p></section>
    <section><h4><ShieldCheck size={14}/> 主要规则</h4><p>{feature['功能要求']}</p></section>
    {!compact ? <>
      <section><h4><Settings2 size={14}/> 开发与避坑</h4><p>{feature['开发要点']} {feature['避坑/注意']}</p></section>
      <section><h4><ClipboardCheck size={14}/> 验收要点</h4><p>{feature['验收标准']}</p></section>
      <div className="tooltip-meta"><span>{feature['计划周']}</span><span>{feature['负责人']}</span></div>
    </> : null}
  </div>
}

function HoverFeature({ feature, children, className='' }){
  return <div className={`hover-feature ${className}`} tabIndex={0} aria-label={`${feature?.['功能'] || '功能'}，聚焦查看说明`}>
    {children}<FeatureTooltip feature={feature} compact />
  </div>
}

function PriceChart({ market }){
  const points=chartPoints.map((value,i)=>`${18+i*(100/(chartPoints.length-1))},${188-value}`).join(' ')
  return <div className="chart-area" aria-label={`${market.pair} 模拟价格图`}>
    <div className="chart-grid" />
    <svg viewBox="0 0 120 190" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke="#2fd0a0" strokeWidth="1.4" vectorEffect="non-scaling-stroke"/>
      <polygon points={`${points} 118,190 18,190`} fill="url(#areaFill)"/>
      <defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2fd0a0" stopOpacity=".18"/><stop offset="1" stopColor="#2fd0a0" stopOpacity="0"/></linearGradient></defs>
    </svg>
    <div className="price-guide"><span>{market.price}</span></div>
    <div className="chart-labels"><span>06:00</span><span>12:00</span><span>18:00</span><span>今日</span></div>
  </div>
}

function OrderBook({ market }){
  const base=Number(market.price.replaceAll(',',''))
  const tick=base>10000?0.9:base>1000?0.12:0.02
  const sells=[5,4,3,2,1].map((n,i)=>[(base+n*tick).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),sellRows[i][1]])
  const buys=[1,2,3,4,5].map((n,i)=>[(base-n*tick).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),buyRows[i][1]])
  const asset=market.pair.split('/')[0]
  return <div className="orderbook panel">
    <div className="panel-title"><h3>订单簿</h3><span>0.01 <ChevronDown size={13}/></span></div>
    <div className="book-head"><span>价格(USDT)</span><span>数量({asset})</span></div>
    {sells.map((r,i)=><div className="book-row sell" key={r[0]} style={{'--depth':`${36+i*11}%`}}><span>{r[0]}</span><span>{r[1]}</span></div>)}
    <div className="mid-price">{market.price} <small>≈ ${market.price}</small></div>
    {buys.map((r,i)=><div className="book-row buy" key={r[0]} style={{'--depth':`${42+i*9}%`}}><span>{r[0]}</span><span>{r[1]}</span></div>)}
  </div>
}

function TradeTicket({ onOrder, balances, market }){
  const [side,setSide]=useState('buy')
  const [amount,setAmount]=useState('0.0100')
  const [price,setPrice]=useState('66842.35')
  const feature=mvpFeatures.find(f=>f['功能']==='限价单')
  const asset=market.pair.split('/')[0]
  const available=side==='buy'?balances.USDT.available:balances[asset]?.available||0
  const availableAsset=side==='buy'?'USDT':asset
  useEffect(()=>setPrice(market.price.replaceAll(',','')),[market.price])
  return <HoverFeature feature={feature} className="ticket-wrap">
    <div className="trade-ticket panel">
      <div className="ticket-tabs"><button className="active">限价单</button><button>市价单</button><button>止盈止损</button></div>
      <div className="side-switch"><button className={side==='buy'?'active buy':''} onClick={()=>setSide('buy')}>买入 {asset}</button><button className={side==='sell'?'active sell':''} onClick={()=>setSide('sell')}>卖出 {asset}</button></div>
      <div className="balance">可用 <strong>{available.toLocaleString('en-US',{minimumFractionDigits:side==='buy'?2:6})} {availableAsset}</strong></div>
      <label>价格 <span><input value={price} onChange={e=>setPrice(e.target.value)}/> USDT</span></label>
      <label>数量 <span><input value={amount} onChange={e=>setAmount(e.target.value)}/> {asset}</span></label>
      <input className="range" type="range" aria-label="交易金额比例" />
      <label>金额 <span><input value={(Number(price)*Number(amount)||0).toFixed(2)} readOnly/> USDT</span></label>
      <button className={`primary ${side}`} onClick={()=>onOrder({side,price,amount,asset,pair:market.pair})}>{side==='buy'?`买入 ${asset}`:`卖出 ${asset}`}</button>
    </div>
  </HoverFeature>
}

function OrdersTable({ orders, onCancel }){
  const feature=mvpFeatures.find(f=>f['功能']==='订单生命周期管理') || mvpFeatures[2]
  return <HoverFeature feature={feature} className="orders-wrap">
    <div className="orders panel">
      <div className="panel-title"><div><h3>当前委托</h3><small>{orders.length} 笔进行中</small></div><button className="text-button" onClick={()=>orders.forEach(o=>onCancel(o.id))}>全部撤单</button></div>
      <div className="table-scroll"><table><thead><tr><th>时间</th><th>交易对</th><th>方向</th><th>价格</th><th>数量</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>{orders.map(o=><tr key={o.id}><td>{o.time}</td><td>{o.pair||'BTC/USDT'}</td><td className={o.side}>{o.side==='buy'?'买入':'卖出'}</td><td>{o.price}</td><td>{o.amount}</td><td><span className="status">挂单中</span></td><td><button className="cancel" onClick={()=>onCancel(o.id)}>撤单</button></td></tr>)}</tbody></table></div>
    </div>
  </HoverFeature>
}

function PageHeader({ title, description, action }){
  return <div className="page-head"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

function OverviewPage({ onNavigate, balances }){
  const total=balances.USDT.available+balances.USDT.frozen+balances.BTC.available*66842.35+balances.ETH.available*3214.8+(balances.SOL?.available||0)*143.62
  const shortcuts=[['充值','链上充值','资产','充值'],['提现','链上提现','资产','提现'],['现货交易','限价单','现货交易'],['安全检查','2FA 双因素认证','安全中心']]
  return <main className="product-page">
    <PageHeader title="账户总览" description="资产、订单、安全与系统状态的统一入口。" action={<button className="page-primary" onClick={()=>onNavigate('现货交易')}>开始交易</button>}/>
    <section className="summary-strip">{[['总资产',`$${total.toLocaleString('en-US',{maximumFractionDigits:2})}`,'实时估值'],['USDT 可用',`$${balances.USDT.available.toLocaleString('en-US',{maximumFractionDigits:2})}`,`${balances.USDT.frozen.toFixed(2)} 已冻结`],['BTC 资产',balances.BTC.available.toFixed(6),'现货账户'],['安全等级','良好','2FA 已启用']].map(r=><div key={r[0]}><small>{r[0]}</small><strong>{r[1]}</strong><span>{r[2]}</span></div>)}</section>
    <section className="page-grid overview-grid">
      <div className="page-panel"><div className="page-panel-head"><h2>快捷操作</h2><span>账户闭环</span></div><div className="quick-actions">{shortcuts.map(([label,term,target,intent])=>{const f=mvpFeatures.find(x=>x['功能']===term)||mvpFeatures[0];return <HoverFeature feature={f} key={label}><button onClick={()=>onNavigate(target,intent)}><CircleDollarSign size={18}/><strong>{label}</strong><small>{f['作用/范围']}</small></button></HoverFeature>})}</div></div>
      <div className="page-panel"><div className="page-panel-head"><h2>资产分布</h2><button onClick={()=>onNavigate('资产')}>查看资产</button></div><div className="allocation"><div className="donut"><span>100%</span></div><div>{[['USDT','62.4%'],['BTC','28.1%'],['ETH','9.5%']].map(r=><p key={r[0]}><i/><span>{r[0]}</span><strong>{r[1]}</strong></p>)}</div></div></div>
      <div className="page-panel activity-panel"><div className="page-panel-head"><h2>最近活动</h2><span>实时更新</span></div>{[['充值到账','1,200 USDT','12:42'],['限价买入','0.015 BTC','11:58'],['安全设置','新增提现白名单','昨天']].map(r=><div className="activity-row" key={r[0]}><span><strong>{r[0]}</strong><small>{r[1]}</small></span><time>{r[2]}</time></div>)}</div>
      <div className="page-panel"><div className="page-panel-head"><h2>系统健康</h2><span className="live-dot">全部正常</span></div><div className="health-list">{['交易撮合','行情推送','充值扫描','提现处理'].map(x=><p key={x}><span>{x}</span><strong>正常</strong></p>)}</div></div>
    </section>
  </main>
}

function MarketsPage({ onTrade }){
  const [favorites,setFavorites]=useState(new Set(['BTC/USDT']))
  const [filter,setFilter]=useState('全部')
  const toggle=pair=>setFavorites(prev=>{const n=new Set(prev);n.has(pair)?n.delete(pair):n.add(pair);return n})
  const list=filter==='自选'?markets.filter(m=>favorites.has(m.pair)):markets
  return <main className="product-page">
    <PageHeader title="市场行情" description="查看实时价格、自选交易对并进入现货交易。"/>
    <div className="market-filter"><button className={filter==='全部'?'active':''} onClick={()=>setFilter('全部')}>全部市场</button><button className={filter==='自选'?'active':''} onClick={()=>setFilter('自选')}>我的自选</button></div>
    <section className="page-panel market-table"><div className="market-table-head"><span>自选 / 交易对</span><span>最新价</span><span>24h 涨跌</span><span>24h 最高</span><span>24h 最低</span><span>操作</span></div>{list.map(m=><HoverFeature feature={mvpFeatures.find(f=>f['功能']==='实时行情推送')} key={m.pair}><div className="market-line"><button className={favorites.has(m.pair)?'star active':'star'} onClick={()=>toggle(m.pair)}>★</button><strong>{m.pair}</strong><span>{m.price}</span><span className={m.change.startsWith('-')?'sell':'buy'}>{m.change}</span><span>{m.high}</span><span>{m.low}</span><button className="trade-link" onClick={()=>onTrade(m)}>交易</button></div></HoverFeature>)}</section>
  </main>
}

function AssetsPage({ notify, balances, transactions, onDeposit, onWithdraw, initialOperation=null, canWithdraw=true, onRequireKyc }){
  const [tab,setTab]=useState('资产')
  const [hidden,setHidden]=useState(false)
  const [operation,setOperation]=useState(initialOperation==='提现'&&!canWithdraw?'kyc-required':initialOperation)
  const [network,setNetwork]=useState('TRC20')
  const [amount,setAmount]=useState(initialOperation==='提现'?'100':'500')
  const [address,setAddress]=useState('TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE')
  const [error,setError]=useState('')
  const openOperation=type=>{setOperation(type==='提现'&&!canWithdraw?'kyc-required':type);setAmount(type==='充值'?'500':'100');setError('')}
  const submitOperation=e=>{e.preventDefault();const value=Number(amount);if(!Number.isFinite(value)||value<=0)return setError('请输入有效金额');if(operation==='提现'&&value>balances.USDT.available)return setError('可用余额不足');if(operation==='提现'&&address.length<20)return setError('请输入有效的提现地址');operation==='充值'?onDeposit(value,network):onWithdraw(value,address,network);notify(`${operation}申请已创建`);setOperation(null);setTab('流水')}
  return <main className="product-page">
    <PageHeader title="资产中心" description="管理托管资产、充值、提现及资金流水。" action={<button className="outline-action" onClick={()=>setHidden(v=>!v)}>{hidden?'显示金额':'隐藏金额'}</button>}/>
    <div className="asset-actions"><HoverFeature feature={mvpFeatures.find(f=>f['功能']==='链上充值')}><button onClick={()=>openOperation('充值')}>充值</button></HoverFeature><HoverFeature feature={mvpFeatures.find(f=>f['功能']==='链上提现')}><button onClick={()=>openOperation('提现')}>提现</button></HoverFeature><button onClick={()=>notify('内部划转已完成（Demo）')}>内部划转</button></div>
    <section className="page-panel asset-page-panel"><div className="asset-summary"><small>USDT 账户余额</small><strong>{hidden?'••••••':`$${(balances.USDT.available+balances.USDT.frozen).toLocaleString('en-US',{minimumFractionDigits:2})}`}</strong><span>{balances.USDT.frozen.toFixed(2)} USDT 已冻结</span></div><div className="asset-tabs"><button className={tab==='资产'?'active':''} onClick={()=>setTab('资产')}>币种资产</button><button className={tab==='流水'?'active':''} onClick={()=>setTab('流水')}>充提记录</button></div>{tab==='资产'?<div className="asset-table">{Object.entries(balances).map(([asset,b])=><div key={asset}><strong>{asset}</strong><span>{hidden?'••••':b.available.toFixed(asset==='USDT'?2:6)}</span><span>{hidden?'••••':b.frozen.toFixed(asset==='USDT'?2:6)}</span><button onClick={()=>openOperation('提现')}>提现</button></div>)}</div>:<div className="record-list">{transactions.map((r,i)=><div key={r.id||i}><strong>{r.type} · {r.asset}</strong><span>{r.amount}</span><em>{r.status}</em></div>)}</div>}</section>
    {operation?<div className="flow-modal-backdrop" onMouseDown={()=>setOperation(null)}>{operation==='kyc-required'?<div className="flow-modal kyc-required" role="dialog" aria-label="提现需要身份认证" onMouseDown={e=>e.stopPropagation()}><div className="flow-modal-head"><div><small>提现权限</small><h2>完成 KYC 后方可提现</h2></div><button type="button" aria-label="关闭" onClick={()=>setOperation(null)}><X size={18}/></button></div><p>当前账户可以查看行情、充值和交易。根据合规要求，提现前需要完成身份认证。</p><button className="auth-primary" type="button" onClick={onRequireKyc}>前往身份认证</button></div>:<form className="flow-modal" role="dialog" aria-label={`${operation} USDT`} onSubmit={submitOperation} onMouseDown={e=>e.stopPropagation()}><div className="flow-modal-head"><div><small>资产操作</small><h2>{operation} USDT</h2></div><button type="button" aria-label="关闭" onClick={()=>setOperation(null)}><X size={18}/></button></div><label>网络<select aria-label="网络" value={network} onChange={e=>setNetwork(e.target.value)}><option>TRC20</option><option>ERC20</option></select></label>{operation==='充值'?<div className="deposit-address"><small>充值地址</small><code>TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE</code><span>仅向该地址充值 USDT · {network}</span></div>:<label>提现地址<input aria-label="提现地址" value={address} onChange={e=>setAddress(e.target.value)}/></label>}<label>金额<input aria-label={`${operation}金额`} inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)}/><small>可用 {balances.USDT.available.toFixed(2)} USDT</small></label>{operation==='提现'?<div className="fee-preview"><span>网络手续费</span><strong>1.00 USDT</strong><span>预计到账</span><strong>{Math.max(0,Number(amount||0)-1).toFixed(2)} USDT</strong></div>:null}{error?<p className="auth-error">{error}</p>:null}<button className="auth-primary" type="submit">确认{operation}</button></form>}</div>:null}
  </main>
}

function OrdersPage({ orders, onCancel, onFill, notify }){
  const [tab,setTab]=useState('当前委托')
  const history=[{id:'TR-9021',time:'昨天 18:20',side:'buy',price:'65,820.00',amount:'0.0080'},{id:'TR-9018',time:'06-16 10:14',side:'sell',price:'67,410.00',amount:'0.0120'}]
  const rows=tab==='当前委托'?orders:history
  return <main className="product-page">
    <PageHeader title="订单中心" description="查询、筛选和管理当前委托及历史成交。" action={<button className="outline-action" onClick={()=>notify('订单记录已导出（Demo）')}>导出记录</button>}/>
    <div className="order-tabs">{['当前委托','历史委托','成交记录'].map(x=><button className={tab===x?'active':''} key={x} onClick={()=>setTab(x)}>{x}</button>)}</div>
    <section className="page-panel order-page-table"><table><thead><tr><th>时间</th><th>订单号</th><th>交易对</th><th>方向</th><th>价格</th><th>数量</th><th>状态 / 操作</th></tr></thead><tbody>{rows.map(o=><tr key={o.id}><td>{o.time}</td><td>{typeof o.id==='number'?`ORD-${o.id}`:o.id}</td><td>{o.pair||'BTC/USDT'}</td><td className={o.side}>{o.side==='buy'?'买入':'卖出'}</td><td>{o.price}</td><td>{o.amount}</td><td>{tab==='当前委托'?<><button className="approve" onClick={()=>onFill(o.id)}>模拟成交</button><button className="cancel" onClick={()=>onCancel(o.id)}>撤单</button></>:<span className="reconciled">已成交</span>}</td></tr>)}</tbody></table></section>
  </main>
}

function SecurityPage({ notify, kycStatus, onKycComplete }){
  const [settings,setSettings]=useState({totp:true,whitelist:true,antiPhishing:false,biometric:false})
  const [devices,setDevices]=useState([{name:'MacBook Pro · Shanghai',current:true},{name:'iPhone 16 Pro · Shanghai',current:false},{name:'Chrome · Singapore',current:false}])
  const [identity,setIdentity]=useState({name:'',id:''})
  const toggle=k=>setSettings(s=>({...s,[k]:!s[k]}))
  const remove=i=>{setDevices(d=>d.filter((_,idx)=>idx!==i));notify('设备会话已撤销')}
  const items=[['totp','TOTP 双因素认证','登录及敏感操作需要动态验证码','2FA 双因素认证'],['whitelist','提现地址白名单','仅允许向已审核地址提现','提现白名单'],['antiPhishing','防钓鱼码','在官方邮件中显示自定义安全码','防钓鱼码'],['biometric','生物识别登录','使用设备安全硬件快速解锁','生物识别登录']]
  return <main className="product-page">
    <PageHeader title="安全中心" description="保护登录、敏感操作和资产提现。"/>
    {kycStatus!=='approved'?<section className="kyc-upgrade"><div><ShieldCheck size={24}/><span><strong>身份认证待完成</strong><small>完成后解锁提现权限；查看行情、充值和交易不受影响。</small></span></div><form onSubmit={e=>{e.preventDefault();if(identity.name&&identity.id.length>=8)onKycComplete(identity);else notify('请填写姓名和有效证件号码')}}><input aria-label="认证姓名" placeholder="法定姓名" value={identity.name} onChange={e=>setIdentity(v=>({...v,name:e.target.value}))}/><input aria-label="认证证件号码" placeholder="证件号码" value={identity.id} onChange={e=>setIdentity(v=>({...v,id:e.target.value}))}/><button type="submit">完成身份认证</button></form></section>:null}
    <section className="security-score"><div><Gauge size={36}/><span><small>账户安全评分</small><strong>86 / 100</strong></span></div><p>建议启用防钓鱼码与生物识别，将评分提升至 100。</p></section>
    <section className="page-grid security-grid"><div className="page-panel"><div className="page-panel-head"><h2>安全设置</h2><span>4 项</span></div><div className="security-list">{items.map(([key,title,desc,term])=><HoverFeature feature={mvpFeatures.find(f=>f['功能']===term)||mvpFeatures[0]} key={key}><label><span><strong>{title}</strong><small>{desc}</small></span><input type="checkbox" checked={settings[key]} onChange={()=>toggle(key)}/><i/></label></HoverFeature>)}</div></div>
      <div className="page-panel"><div className="page-panel-head"><h2>登录设备</h2><span>{devices.length} 台</span></div>{devices.map((d,i)=><div className="device-row" key={d.name}><span><strong>{d.name}</strong><small>{d.current?'当前设备 · 刚刚':'最近活跃 · 2 小时前'}</small></span>{d.current?<em>当前</em>:<button onClick={()=>remove(i)}>退出</button>}</div>)}</div>
    </section>
  </main>
}

function ModeSwitch({ mode, onChange }){
  return <div className="mode-switch" aria-label="界面模式"><button className={mode==='lite'?'active':''} onClick={()=>onChange('lite')}>Lite 简版</button><button className={mode==='pro'?'active':''} onClick={()=>onChange('pro')}>Pro 专业版</button></div>
}

function LiteApp({ session, balances, transactions, kycApproved, onModeChange, onConvert, onDeposit, onWithdraw, onRequireKyc, onLogout, onFeedback }){
  const [tab,setTab]=useState('首页')
  const [action,setAction]=useState(null)
  const [asset,setAsset]=useState('BTC')
  const [amount,setAmount]=useState('500')
  const prices={BTC:66842.35,ETH:3214.8,SOL:143.62}
  const total=balances.USDT.available+balances.USDT.frozen+balances.BTC.available*prices.BTC+balances.ETH.available*prices.ETH
  const openAction=name=>{if(name==='提现'&&!kycApproved){setAction('KYC');return}setAmount(name==='充值'?'500':'100');setAction(name)}
  const estimated=(Number(amount||0)/prices[asset]).toFixed(6)
  const confirm=e=>{e.preventDefault();const value=Number(amount);if(!value||value<=0)return;if(action==='买币'||action==='卖币')onConvert({side:action==='买币'?'buy':'sell',asset,usdtAmount:value});if(action==='充值'){onDeposit(value,'TRC20');onFeedback('充值已到账，资产余额已更新')}if(action==='提现'){onWithdraw(value,'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE','TRC20');onFeedback('提现申请已提交，等待审核')}setAction(null)}
  const actions=[['买币',ShoppingCart],['卖币',Repeat2],['充值',ArrowDownToLine],['提现',ArrowUpFromLine]]
  return <div className="lite-shell"><header className="lite-header"><div className="lite-brand">NEXORA</div><ModeSwitch mode="lite" onChange={onModeChange}/><div className="lite-user"><span>{session.name||session.email}</span><button aria-label="退出登录" onClick={onLogout}><LogOut size={17}/></button></div></header><main className="lite-main">
    {tab==='首页'?<><section className="lite-balance"><div><small>总资产</small><strong>${total.toLocaleString('en-US',{maximumFractionDigits:2})}</strong><span>≈ ¥{(total*7.18).toLocaleString('zh-CN',{maximumFractionDigits:2})}</span></div><div className="lite-actions">{actions.map(([label,Icon])=><button key={label} onClick={()=>openAction(label)}><Icon/><strong>{label}</strong></button>)}</div></section><div className="lite-grid"><section className="lite-panel lite-trade"><div className="lite-panel-title"><h2>简单买币</h2><span>零基础快速交易</span></div><div className="lite-pair"><label>从<strong>USDT</strong></label><Repeat2 size={18}/><label>到<select value={asset} onChange={e=>setAsset(e.target.value)}><option>BTC</option><option>ETH</option><option>SOL</option></select></label></div><label className="lite-amount">输入购买金额<span><input aria-label="简易买币金额" value={amount} onChange={e=>setAmount(e.target.value)}/> USDT</span></label><div className="lite-estimate"><span>预计获得</span><strong>{estimated} {asset}</strong></div><button className="lite-primary" onClick={()=>setAction('买币')}>立即买入</button></section><section className="lite-panel lite-markets"><div className="lite-panel-title"><h2>热门行情</h2><button onClick={()=>setTab('行情')}>查看全部</button></div>{markets.map((m,i)=><div className="lite-market-row" key={m.pair}><span className={`coin coin-${i}`}>{m.pair[0]}</span><strong>{m.pair.split('/')[0]}</strong><span>${m.price}</span><em className={m.change.startsWith('-')?'sell':'buy'}>{m.change}</em></div>)}</section><section className="lite-panel lite-guide"><div className="lite-panel-title"><h2>新手指南</h2><GraduationCap size={18}/></div>{['了解数字资产基础','充值资金到你的账户','第一次购买 BTC','设置账户安全保护'].map((x,i)=><button key={x} onClick={()=>onFeedback(`指南已打开`)}><span>{i+1}</span><strong>{x}</strong><small>{i===0?'3 分钟阅读':'逐步操作指引'}</small></button>)}</section><section className="lite-panel lite-activity"><div className="lite-panel-title"><h2>最近活动</h2><button onClick={()=>setTab('资产')}>查看全部</button></div>{transactions.slice(0,4).map(t=><div className="lite-activity-row" key={t.id}><span><strong>{t.type}</strong><small>{t.asset} · {t.status}</small></span><em>{t.amount}</em></div>)}</section></div></>:tab==='行情'?<section className="lite-panel lite-full"><div className="lite-panel-title"><h1>市场行情</h1><span>选择币种开始交易</span></div>{markets.map((m,i)=><div className="lite-market-row large" key={m.pair}><span className={`coin coin-${i}`}>{m.pair[0]}</span><strong>{m.pair}</strong><span>${m.price}</span><em className={m.change.startsWith('-')?'sell':'buy'}>{m.change}</em><button onClick={()=>{setAsset(m.pair.split('/')[0]);setAction('买币')}}>买入</button></div>)}</section>:tab==='交易'?<section className="lite-panel lite-full lite-trade-page"><h1>简单交易</h1><p>选择币种和金额，系统会展示预计到账数量。</p><div className="lite-pair"><label>支付<strong>USDT</strong></label><Repeat2/><label>获得<select value={asset} onChange={e=>setAsset(e.target.value)}><option>BTC</option><option>ETH</option><option>SOL</option></select></label></div><label className="lite-amount">支付金额<span><input value={amount} onChange={e=>setAmount(e.target.value)}/> USDT</span></label><div className="lite-estimate"><span>预计获得</span><strong>{estimated} {asset}</strong></div><button className="lite-primary" onClick={()=>setAction('买币')}>预览买入</button></section>:<section className="lite-panel lite-full"><div className="lite-panel-title"><h1>我的资产</h1><strong>${total.toLocaleString('en-US',{maximumFractionDigits:2})}</strong></div>{Object.entries(balances).map(([name,b])=><div className="lite-asset-row" key={name}><strong>{name}</strong><span>可用 {b.available.toFixed(name==='USDT'?2:6)}</span><span>冻结 {b.frozen.toFixed(name==='USDT'?2:6)}</span></div>)}</section>}
  </main><nav className="lite-bottom">{[['首页',Home],['行情',BarChart3],['交易',Repeat2],['资产',WalletCards]].map(([name,Icon])=><button className={tab===name?'active':''} key={name} onClick={()=>setTab(name)}><Icon/><span>{name}</span></button>)}</nav>
  {action?<div className="flow-modal-backdrop" onMouseDown={()=>setAction(null)}>{action==='KYC'?<div className="flow-modal kyc-required" role="dialog" aria-label="提现需要身份认证" onMouseDown={e=>e.stopPropagation()}><div className="flow-modal-head"><div><small>提现权限</small><h2>完成 KYC 后方可提现</h2></div><button aria-label="关闭" onClick={()=>setAction(null)}><X/></button></div><p>你仍可查看行情、充值和交易。完成身份认证后即可提现。</p><button className="auth-primary" onClick={onRequireKyc}>切换 Pro 完成认证</button></div>:<form className="flow-modal lite-confirm" role="dialog" aria-label={`${action}确认`} onSubmit={confirm} onMouseDown={e=>e.stopPropagation()}><div className="flow-modal-head"><div><small>Lite 简易操作</small><h2>{action}</h2></div><button type="button" aria-label="关闭" onClick={()=>setAction(null)}><X/></button></div>{(action==='买币'||action==='卖币')?<><label>币种<select value={asset} onChange={e=>setAsset(e.target.value)}><option>BTC</option><option>ETH</option><option>SOL</option></select></label><label>金额<input aria-label={`${action}金额`} value={amount} onChange={e=>setAmount(e.target.value)}/><small>以 USDT 计价</small></label><div className="fee-preview"><span>预计获得</span><strong>{estimated} {asset}</strong><span>手续费</span><strong>0.10%</strong></div></>:<><label>网络<select><option>TRC20</option></select></label><label>金额<input aria-label={`${action}金额`} value={amount} onChange={e=>setAmount(e.target.value)}/><small>USDT</small></label></>}<button className="auth-primary" type="submit">确认{action}</button></form>}</div>:null}</div>
}

function FeatureMap(){
  const [query,setQuery]=useState('')
  const [module,setModule]=useState('全部')
  const [selected,setSelected]=useState(mvpFeatures[0])
  const [demoState,setDemoState]=useState({})
  const deferredQuery=useDeferredValue(query)
  const modules=useMemo(()=>['全部',...new Set(mvpFeatures.map(f=>f['模块']))],[])
  const filtered=useMemo(()=>mvpFeatures.filter(f=>(module==='全部'||f['模块']===module)&&(`${f['功能']} ${f['作用/范围']} ${f['MVP ID']}`.toLowerCase().includes(deferredQuery.toLowerCase()))),[module,deferredQuery])
  return <main className="feature-map">
    <div className="feature-map-head"><div><h1>MVP 功能地图</h1><p>40 项上线范围、系统能力与验收规则。悬停或聚焦任一功能查看完整说明。</p></div><div className="coverage"><strong>{filtered.length}</strong><span>/ 40 项</span></div></div>
    <div className="feature-toolbar"><div className="search-box"><Search size={16}/><input placeholder="搜索功能、ID 或说明" value={query} onChange={e=>setQuery(e.target.value)}/></div><select value={module} onChange={e=>setModule(e.target.value)}>{modules.map(m=><option key={m}>{m}</option>)}</select></div>
    <div className="feature-layout"><div className="feature-list">{filtered.map(f=><button key={f['MVP ID']} className={selected['MVP ID']===f['MVP ID']?'feature-row selected':'feature-row'} onMouseEnter={()=>setSelected(f)} onFocus={()=>setSelected(f)} onClick={()=>setSelected(f)}>
      <span className="feature-id">{f['MVP ID']}</span><span><strong>{f['功能']}</strong><small>{f['模块']} · {f['计划周']}</small></span><span className="owner">{f['负责人']}</span><FeatureTooltip feature={f}/>
    </button>)}</div>
    <aside className="feature-detail"><div className="detail-code">{selected['MVP ID']} · {selected['优先级']}</div><h2>{selected['功能']}</h2><p className="detail-lead">{selected['作用/范围']}</p>
      {[['主要规则',selected['功能要求']],['开发要点',selected['开发要点']],['避坑注意',selected['避坑/注意']],['依赖',selected['依赖']],['验收标准',selected['验收标准']]].map(([k,v])=><section key={k}><h3>{k}</h3><p>{v}</p></section>)}
      <div className="feature-demo"><h3>功能体验</h3><p>{demoState[selected['MVP ID']]?'模拟流程已执行，状态和审计记录已更新。可再次运行。':'运行一次安全的本地模拟，验证该功能的交互与结果反馈。'}</p><button onClick={()=>setDemoState(s=>({...s,[selected['MVP ID']]:true}))}>运行体验</button></div>
    </aside></div>
  </main>
}

function AdminConsole({ withdrawals, onWithdrawalDecision }){
  const [switches,setSwitches]=useState({trade:true,deposit:true,withdraw:true,cancelOnly:false})
  const [caseStatus,setCaseStatus]=useState('待处理')
  const featureFor=term=>mvpFeatures.find(f=>f['功能'].includes(term))||mvpFeatures.find(f=>f['模块'].includes(term))||mvpFeatures[0]
  const toggle=key=>setSwitches(s=>({...s,[key]:!s[key]}))
  return <main className="admin-console">
    <div className="admin-head"><div><span>运营控制台</span><h1>管理后台</h1><p>审核、风控、对账和应急开关。演示操作仅更新本地状态。</p></div><div className="admin-role"><ShieldCheck size={16}/><span>超级管理员 · 双人复核模式</span></div></div>
    <section className="admin-kpis">
      {[['待审 KYC','18','AI 辅助 KYC 实名认证'],['待审提现','3','提现处理'],['风险案件','7','风控系统 P0 能力包'],['账务差异','0','资产负债实时平衡检查']].map(([label,value,term])=><HoverFeature feature={featureFor(term)} key={label} className="admin-kpi"><div><small>{label}</small><strong>{value}</strong><span>查看详情</span></div></HoverFeature>)}
    </section>
    <section className="admin-grid">
      <HoverFeature feature={featureFor('提现处理')} className="admin-panel-span">
        <div className="admin-panel">
          <div className="admin-panel-title"><div><h2>提现审批队列</h2><p>高风险、大额和新设备提现进入人工复核</p></div><button className="outline-action">查看全部</button></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>申请单</th><th>用户</th><th>资产</th><th>风险</th><th>状态</th><th>操作</th></tr></thead><tbody>
            {withdrawals.map(row=><tr key={row.id}><td>{row.id}</td><td>{row.user}</td><td>{row.asset}</td><td><span className={`risk risk-${row.risk}`}>{row.risk}</span></td><td>{row.status}</td><td>{row.status==='待复核'?<><button className="approve" onClick={()=>onWithdrawalDecision(row.id,'已批准')}>批准</button><button className="reject" onClick={()=>onWithdrawalDecision(row.id,'已拒绝')}>拒绝</button></>:<span className="decision">{row.status}</span>}</td></tr>)}
          </tbody></table></div>
        </div>
      </HoverFeature>
      <HoverFeature feature={featureFor('Kill Switch')} className="admin-panel-hover">
        <div className="admin-panel">
          <div className="admin-panel-title"><div><h2>应急控制</h2><p>按业务域暂停，变更写入审计日志</p></div><span className="live-dot">系统正常</span></div>
          <div className="switch-list">
            {[['trade','允许下单'],['deposit','允许充值'],['withdraw','允许提现'],['cancelOnly','仅撤单模式']].map(([key,label])=><label key={key}><span><strong>{label}</strong><small>{key==='cancelOnly'?'禁止新单，允许用户撤单':'关闭后立即阻断对应写操作'}</small></span><input type="checkbox" checked={switches[key]} onChange={()=>toggle(key)}/><i/></label>)}
          </div>
        </div>
      </HoverFeature>
      <HoverFeature feature={featureFor('资产负债实时平衡检查')} className="admin-panel-hover">
        <div className="admin-panel reconciliation">
          <div className="admin-panel-title"><div><h2>资产负债对账</h2><p>最近一次：今天 13:42:08</p></div><span className="reconciled">已对平</span></div>
          <div className="recon-row"><span>链上与托管资产</span><strong>$ 18,462,940.18</strong></div><div className="recon-row"><span>用户负债</span><strong>$ 18,451,208.72</strong></div><div className="recon-row"><span>平台权益与手续费</span><strong>$ 11,731.46</strong></div><div className="recon-total"><span>差异</span><strong>$ 0.00</strong></div>
        </div>
      </HoverFeature>
      <HoverFeature feature={featureFor('异常盘口与成交保护')} className="admin-panel-hover">
        <div className="admin-panel risk-case">
          <div className="admin-panel-title"><div><h2>风控案件</h2><p>CASE-7281 · 高频撤单异常</p></div><span className="risk risk-高">高风险</span></div>
          <div className="case-user"><div className="avatar">U8</div><span><strong>UID 830129</strong><small>15 分钟撤单 428 次 · 命中 3 条规则</small></span></div>
          <div className="case-actions"><button onClick={()=>setCaseStatus('已限制交易')}>限制交易</button><button onClick={()=>setCaseStatus('已转人工复核')}>转人工复核</button></div><div className="case-status">当前处置：<strong>{caseStatus}</strong></div>
        </div>
      </HoverFeature>
    </section>
  </main>
}

function App(){
  const [session,setSession]=useState(()=>{try{return JSON.parse(localStorage.getItem('nexora-session-v1'))}catch{return null}})
  const [mode,setMode]=useState(()=>localStorage.getItem('nexora-mode-v1')||'pro')
  const [active,setActive]=useState('现货交易')
  const [pageIntent,setPageIntent]=useState(null)
  const [market,setMarket]=useState(markets[0])
  const [mobileNav,setMobileNav]=useState(false)
  const [toast,setToast]=useState('')
  const [exchange,setExchange]=useState(()=>{try{return JSON.parse(localStorage.getItem('nexora-exchange-v1'))||initialExchange}catch{return initialExchange}})
  const { balances,transactions,withdrawals,orders }=exchange
  useEffect(()=>{if(session)localStorage.setItem('nexora-session-v1',JSON.stringify(session));else localStorage.removeItem('nexora-session-v1')},[session])
  useEffect(()=>{localStorage.setItem('nexora-mode-v1',mode)},[mode])
  useEffect(()=>{localStorage.setItem('nexora-exchange-v1',JSON.stringify(exchange))},[exchange])
  const navFeature=name=>{
    const terms={资产:'资产总览',订单:'订单生命周期管理',安全中心:'2FA 双因素认证',运营后台:'管理员 RBAC 权限','MVP 功能地图':'Web 用户端 + 管理后台',市场:'实时行情推送','现货交易':'限价单',总览:'资产负债实时平衡检查'}
    return mvpFeatures.find(f=>f['功能']===terms[name]) || mvpFeatures[0]
  }
  const notify=message=>{setToast(message);setTimeout(()=>setToast(''),2200)}
  const navigate=(page,intent=null)=>{setPageIntent(intent);setActive(page);setMobileNav(false)}
  const addOrder=o=>{
    const cost=Number(o.price)*Number(o.amount)
    if(o.side==='buy'&&cost>balances.USDT.available)return notify('可用 USDT 余额不足')
    if(o.side==='sell'&&Number(o.amount)>(balances[o.asset]?.available||0))return notify(`可用 ${o.asset} 余额不足`)
    setExchange(prev=>({...prev,orders:[{...o,id:Date.now(),time:new Date().toLocaleTimeString('zh-CN',{hour12:false})},...prev.orders],balances:o.side==='buy'?{...prev.balances,USDT:{available:prev.balances.USDT.available-cost,frozen:prev.balances.USDT.frozen+cost}}:{...prev.balances,[o.asset]:{available:prev.balances[o.asset].available-Number(o.amount),frozen:prev.balances[o.asset].frozen+Number(o.amount)}}}))
    notify(`限价委托已提交，${o.side==='buy'?'USDT':o.asset} 已冻结`)
  }
  const cancel=id=>{
    const order=orders.find(o=>o.id===id);if(!order)return
    const cost=Number(String(order.price).replaceAll(',',''))*Number(order.amount)
    const asset=order.asset||'BTC'
    setExchange(prev=>({...prev,orders:prev.orders.filter(o=>o.id!==id),balances:order.side==='buy'?{...prev.balances,USDT:{available:prev.balances.USDT.available+cost,frozen:Math.max(0,prev.balances.USDT.frozen-cost)}}:{...prev.balances,[asset]:{available:prev.balances[asset].available+Number(order.amount),frozen:Math.max(0,prev.balances[asset].frozen-Number(order.amount))}}}))
    notify('委托已撤销，冻结余额已释放')
  }
  const fillOrder=id=>{
    const order=orders.find(o=>o.id===id);if(!order)return
    const cost=Number(String(order.price).replaceAll(',',''))*Number(order.amount)
    const asset=order.asset||'BTC'
    setExchange(prev=>({...prev,orders:prev.orders.filter(o=>o.id!==id),balances:order.side==='buy'?{...prev.balances,USDT:{...prev.balances.USDT,frozen:Math.max(0,prev.balances.USDT.frozen-cost)},[asset]:{...prev.balances[asset],available:prev.balances[asset].available+Number(order.amount)}}:{...prev.balances,USDT:{...prev.balances.USDT,available:prev.balances.USDT.available+cost},[asset]:{...prev.balances[asset],frozen:Math.max(0,prev.balances[asset].frozen-Number(order.amount))}},transactions:[{id:`TR-${Date.now()}`,type:'现货成交',asset,amount:`${order.side==='buy'?'+':'-'}${order.amount}`,status:'已成交'},...prev.transactions]}))
    notify(`订单已模拟成交，${asset} 与 USDT 余额已更新`)
  }
  const deposit=(amount,network)=>setExchange(prev=>({...prev,balances:{...prev.balances,USDT:{...prev.balances.USDT,available:prev.balances.USDT.available+amount}},transactions:[{id:`DP-${Date.now()}`,type:`充值 · ${network}`,asset:'USDT',amount:`+${amount.toFixed(2)}`,status:'已到账'},...prev.transactions]}))
  const convert=({side,asset,usdtAmount})=>{
    const price={BTC:66842.35,ETH:3214.8,SOL:143.62}[asset]
    const quantity=usdtAmount/price
    if(side==='buy'&&usdtAmount>balances.USDT.available)return notify('可用 USDT 余额不足')
    if(side==='sell'&&quantity>(balances[asset]?.available||0))return notify(`可用 ${asset} 余额不足`)
    setExchange(prev=>({...prev,balances:{...prev.balances,USDT:{...prev.balances.USDT,available:prev.balances.USDT.available+(side==='buy'?-usdtAmount:usdtAmount)},[asset]:{...(prev.balances[asset]||{available:0,frozen:0}),available:(prev.balances[asset]?.available||0)+(side==='buy'?quantity:-quantity)}},transactions:[{id:`CV-${Date.now()}`,type:side==='buy'?'简易买入':'简易卖出',asset,amount:`${side==='buy'?'+':'-'}${quantity.toFixed(6)}`,status:'已成交'},...prev.transactions]}))
    notify(`${side==='buy'?'买入':'卖出'} ${asset} 已完成`)
  }
  const withdraw=(amount,address,network)=>{
    if(amount>balances.USDT.available)return notify('可用余额不足')
    const id=`WD-${Date.now().toString().slice(-6)}`
    setExchange(prev=>({...prev,balances:{...prev.balances,USDT:{available:prev.balances.USDT.available-amount,frozen:prev.balances.USDT.frozen+amount}},withdrawals:[{id,user:session.name||session.email,asset:`${amount.toFixed(2)} USDT`,amount,address,network,risk:'中',status:'待复核'},...prev.withdrawals],transactions:[{id,type:`提现 · ${network}`,asset:'USDT',amount:`-${amount.toFixed(2)}`,status:'待复核'},...prev.transactions]}))
  }
  const decideWithdrawal=(id,status)=>{
    const request=withdrawals.find(w=>w.id===id)
    setExchange(prev=>({...prev,withdrawals:prev.withdrawals.map(w=>w.id===id?{...w,status}:w),balances:request?.asset.includes('USDT')?{...prev.balances,USDT:{available:prev.balances.USDT.available+(status==='已拒绝'?request.amount:0),frozen:Math.max(0,prev.balances.USDT.frozen-request.amount)}}:prev.balances,transactions:prev.transactions.map(t=>t.id===id?{...t,status}:t)}))
    notify(`提现申请${status}`)
  }
  const renderPage=()=>{
    if(active==='总览') return <OverviewPage onNavigate={navigate} balances={balances}/>
    if(active==='市场') return <MarketsPage onTrade={m=>{setMarket(m);navigate('现货交易')}}/>
    if(active==='资产') return <AssetsPage notify={notify} balances={balances} transactions={transactions} onDeposit={deposit} onWithdraw={withdraw} initialOperation={pageIntent} canWithdraw={session.kycStatus==='approved'} onRequireKyc={()=>navigate('安全中心')}/>
    if(active==='订单') return <OrdersPage orders={orders} onCancel={cancel} onFill={fillOrder} notify={notify}/>
    if(active==='安全中心') return <SecurityPage notify={notify} kycStatus={session.kycStatus} onKycComplete={identity=>{const updated={...session,name:identity.name,kycStatus:'approved'};setSession(updated);const saved=JSON.parse(localStorage.getItem('nexora-account-v1')||'null');if(saved?.email===updated.email)localStorage.setItem('nexora-account-v1',JSON.stringify({...saved,...updated}));notify('身份认证已完成，提现权限已解锁')}}/>
    if(active==='MVP 功能地图') return <FeatureMap/>
    if(active==='运营后台') return <AdminConsole withdrawals={withdrawals} onWithdrawalDecision={decideWithdrawal}/>
    return <main className="terminal">
      <section className="instrument-bar"><div className="pair-select">{market.pair}<ChevronDown size={18}/></div><div className={market.change.startsWith('-')?'quote negative':'quote'}><strong>{market.price}</strong><span>{market.change}</span></div><div><small>24h 最高</small><b>{market.high}</b></div><div><small>24h 最低</small><b>{market.low}</b></div><div className="market-tabs">{markets.map(m=><button className={m.pair===market.pair?'active':''} onClick={()=>setMarket(m)} key={m.pair}>{m.pair.split('/')[0]}</button>)}</div></section>
      <section className="workspace"><div className="chart-panel panel"><div className="chart-toolbar"><div><button>1分</button><button>5分</button><button className="active">15分</button><button>1小时</button><button>4小时</button></div><span>指标 <ChevronDown size={13}/></span></div><PriceChart market={market}/></div><OrderBook market={market}/></section>
      <section className="lower-grid"><TradeTicket onOrder={addOrder} balances={balances} market={market}/><OrdersTable orders={orders} onCancel={cancel}/><div className="assets panel"><div className="panel-title"><h3>资产概览</h3><WalletCards size={17}/></div><div className="asset-total"><small>USDT 可用</small><strong>$ {balances.USDT.available.toLocaleString('en-US',{maximumFractionDigits:2})}</strong><span>{balances.USDT.frozen.toFixed(2)} 已冻结</span></div>{Object.entries(balances).map(([asset,b])=><div className="asset-row" key={asset}><span>{asset}</span><strong>{b.available.toFixed(asset==='USDT'?2:6)}</strong></div>)}<button className="text-button" onClick={()=>navigate('资产')}>查看资产流水</button></div></section>
    </main>
  }
  if(!session)return <AuthFlow onAuthenticated={account=>{setSession(account);setActive('总览')}}/>
  if(mode==='lite')return <><LiteApp session={session} balances={balances} transactions={transactions} kycApproved={session.kycStatus==='approved'} onModeChange={setMode} onConvert={convert} onDeposit={deposit} onWithdraw={withdraw} onRequireKyc={()=>{setMode('pro');navigate('安全中心')}} onLogout={()=>setSession(null)} onFeedback={notify}/>{toast?<div className="toast"><ShieldCheck size={17}/>{toast}</div>:null}</>
  return <div className="app-shell">
    <header><button className="mobile-menu" onClick={()=>setMobileNav(true)} aria-label="打开导航"><Menu/></button><div className="brand">NEXORA</div><div className="system-state"><i/> 系统状态：<strong>正常</strong><span>网络延迟：23ms</span></div><ModeSwitch mode="pro" onChange={setMode}/><div className="header-actions"><div className="header-search"><Search size={15}/><span>搜索市场或币种</span></div><IconButton label="通知"><Bell size={18}/></IconButton><div className="avatar">{(session.name||session.email||'用户').slice(0,2).toUpperCase()}</div><span className="username">{session.name||session.email}</span><IconButton label="退出登录" onClick={()=>setSession(null)}><LogOut size={17}/></IconButton></div></header>
    <aside className={mobileNav?'sidebar open':'sidebar'}><button className="close-nav" onClick={()=>setMobileNav(false)} aria-label="关闭导航"><X/></button>{navItems.map(([name,Icon])=><HoverFeature feature={navFeature(name)} key={name} className="nav-hover"><button className={active===name?'nav-item active':'nav-item'} onClick={()=>navigate(name)}><Icon size={19}/><span>{name}</span></button></HoverFeature>)}</aside>
    {renderPage()}
    <nav className="mobile-bottom">{navItems.slice(1,6).map(([name,Icon])=><button key={name} className={active===name?'active':''} onClick={()=>navigate(name)}><Icon size={18}/><span>{name.replace('中心','')}</span></button>)}</nav>
    {toast?<div className="toast"><ShieldCheck size={17}/>{toast}</div>:null}
  </div>
}

export default App
