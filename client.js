window.__ModuleLoader__.load({id:'dsh-ssh-gpu-monitor',factory(require){const React=require('react');const h=React.createElement;
function Icon({size=22}){return h('div',{title:'GPU 监控','aria-label':'GPU 监控',style:{width:size,height:size,display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700,letterSpacing:-.5,border:'1px solid currentColor',borderRadius:4}},'GPU')}
const css='.gpu{height:100%;box-sizing:border-box;padding:18px 20px;color:var(--dsw-alias-label-primary);font:13px system-ui;overflow:auto}.head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}.muted{color:var(--dsw-alias-label-secondary);font-size:12px}.btn{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:inherit;border-radius:7px;padding:6px 10px;cursor:pointer}.summary{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}.pill{padding:6px 9px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);font-size:12px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px;background:var(--dsw-alias-bg-layer-1)}.card summary{cursor:pointer;list-style:none}.card summary::-webkit-details-marker{display:none}.title{display:flex;justify-content:space-between;align-items:center;font-weight:600}.mini{height:30px;margin:8px 0 4px;padding:4px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}.mini i{display:block;border-radius:2px}.meter{height:6px;border-radius:4px;overflow:hidden;background:var(--dsw-alias-bg-layer-2);margin:10px 0}.fill{height:100%;background:var(--dsw-alias-brand-primary);transition:width .3s}.row{display:flex;justify-content:space-between;margin:6px 0}.section{margin-top:16px}.section h3{font-size:14px;margin:0 0 8px}.box{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;overflow:auto;max-height:250px}table{width:100%;border-collapse:collapse;min-width:480px}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}th{font-size:12px;color:var(--dsw-alias-label-secondary);position:sticky;top:0;background:var(--dsw-alias-bg-layer-1)}.conclusion{padding:10px 12px;border-left:3px solid var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);border-radius:6px;margin-top:14px}.err{padding:20px}.spin{opacity:.7}.setup{max-width:360px;margin:18px auto;padding:20px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}.setup h2{margin:0 0 6px}.setup p{line-height:1.6}.field{margin:12px 0}.label{display:block;margin-bottom:5px;font-size:12px;color:var(--dsw-alias-label-secondary)}.setup input{box-sizing:border-box;width:100%;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);outline:none}.setup input:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent)}.setup .btn{width:100%;margin-top:6px}.hint{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:10px;line-height:1.5}'
const endpoint='/api/dsh-gpu-monitor';
async function request(path,options){
  const r=await fetch(endpoint+path,{cache:'no-store',...options});
  if(!r.ok)throw Error('请求失败（HTTP '+r.status+'）');
  const v=await r.json();
  if(!v.ok)throw Error(v.error||'无法读取监控数据');
  return v;
}
function Monitor(){
  const [data,setData]=React.useState(null),[history,setHistory]=React.useState([]);
  const [saved,setSaved]=React.useState(null),[cfg,setCfg]=React.useState(null);
  const [busy,setBusy]=React.useState(false),[error,setError]=React.useState('');
  const [attempt,retry]=React.useReducer(x=>x+1,0);
  const editing=!!cfg;
  React.useEffect(()=>{
    const controller=new AbortController(),{signal}=controller;
    let timer;
    async function poll(){
      setBusy(true);
      try{
        const v=await request('',{signal});
        if(signal.aborted)return;
        setData(v);setHistory(x=>[...x,{t:new Date(),u:v.gpus.map(g=>g.utilization)}].slice(-30));
        timer=setTimeout(poll,5000);
      }catch(e){if(!signal.aborted)setError(e.message)}
      finally{if(!signal.aborted)setBusy(false)}
    }
    if(!saved&&!editing){
      request('/config',{signal}).then(v=>{
        if(signal.aborted)return;
        const values={host:v.host||'',port:v.port||'22',user:v.user||'',password:''};
        if(v.configured)setSaved(values);else setCfg(values);
      }).catch(e=>{if(!signal.aborted)setError(e.message)});
    }else if(!editing)poll();
    return ()=>{controller.abort();clearTimeout(timer)};
  },[saved,editing,attempt]);
  function refresh(){setError('');retry()}
  function edit(){setBusy(false);setError('');setCfg(saved)}
  async function save(e){
    e.preventDefault();setBusy(true);setError('');
    try{
      const values={...cfg,host:cfg.host.trim(),user:cfg.user.trim()};
      await request('/config',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(values)});
      setSaved({...values,password:''});setData(null);setHistory([]);setCfg(null);
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  if(cfg){
    const same=saved&&['host','port','user'].every(k=>cfg[k]===saved[k]);
    const field=(key,label,placeholder,type='text')=>h('label',{className:'field',style:{display:'block'}},
      h('span',{className:'label'},label),h('input',{type,placeholder,required:key!=='password'||!same,
      ...(key==='port'?{min:1,max:65535}:{}),disabled:busy,value:cfg[key],onChange:e=>setCfg({...cfg,[key]:e.target.value})}));
    return h('form',{className:'setup',onSubmit:save},h('h2',null,saved?'编辑连接':'GPU 监控'),
      h('p',{className:'muted'},'通过 SSH 查看远程显卡、运行进程和主机负载。'),
      field('host','服务器地址','主机名或 IP 地址'),field('port','SSH 端口','22','number'),field('user','用户名','SSH 用户名'),
      field('password','密码',same?'留空保留原密码':'SSH 密码','password'),
      h('p',{className:'hint'},'密码以明文保存在本机插件目录中。'),error&&h('p',{role:'alert'},error),
      h('button',{type:'submit',className:'btn',disabled:busy},busy?'保存中…':'保存并连接'),
      saved&&h('button',{type:'button',className:'btn',disabled:busy,onClick:()=>{setError('');setCfg(null)}},'取消'));
  }
  if(error||!data)return h('div',{className:'err'},h('h2',null,'GPU 监控'),
    h('p',{role:error?'alert':'status'},error||(saved?'正在连接 SSH…':'正在读取配置…')),
    saved&&h('button',{className:'btn',onClick:edit},'编辑连接'),
    error&&h('button',{className:'btn',onClick:refresh},'重试'));
  const used=data.gpus.filter(g=>g.utilization>0||g.memoryUsed>0).length;const gpuConclusion=g=>g.utilization>80||g.memoryUsed/g.memoryTotal>.9?'负载较高':g.utilization>20||g.memoryUsed>0?'使用中':'基本空闲';return h('div',{className:'gpu'},h('div',{className:'head'},h('div',null,h('h2',{style:{margin:'0 0 3px'}},'SSH GPU 监控'),h('div',{className:'muted'},'自动刷新 · '+new Date(data.fetchedAt).toLocaleTimeString())),h('div',null,h('button',{className:'btn',onClick:edit},'编辑连接'),h('button',{className:'btn',onClick:refresh,disabled:busy,style:{marginLeft:6}},busy?'刷新中…':'刷新'))),h('div',{className:'summary'},h('span',{className:'pill'},data.gpus.length+' 张 GPU'),h('span',{className:'pill'},used+' 张使用中'),h('span',{className:'pill'},data.processes.length+' 个程序')),h('div',{className:'grid'},data.gpus.map(g=>h('div',{className:'card',key:g.index},h('div',{className:'title'},h('span',null,'GPU '+g.index),h('span',{className:'muted'},g.utilization+'%')),h('div',{className:'muted',style:{marginTop:8}},g.name),h('div',{className:'mini',title:'GPU '+g.index+' 利用率趋势'},history.length?h('div',{style:{display:'flex',alignItems:'end',gap:2,height:28}},history.map((x,i)=>h('i',{key:i,style:{flex:1,height:Math.max(2,(x.u[g.index]||0)*.26)+'px',background:'var(--dsw-alias-brand-primary)',opacity:.4+.6*i/history.length}}))):h('span',{className:'muted'},'趋势采样中…')),h('div',{className:'muted'},'状态：'+gpuConclusion(g)),h('div',{className:'meter'},h('div',{className:'fill',style:{width:Math.min(100,g.utilization)+'%'}})),h('div',{className:'row'},h('span',null,'显存'),h('span',null,g.memoryUsed+' / '+g.memoryTotal+' MiB')),h('div',{className:'row'},h('span',null,'温度'),h('span',null,g.temperature+'°C')),h('div',{className:'row'},h('span',null,'功耗'),h('span',null,g.power+' / '+g.powerLimit+' W')),h('div',{className:'row'},h('span',null,'时钟'),h('span',null,g.graphicsClock+' / '+g.memoryClock+' MHz'))))),h('div',{className:'conclusion'},'整体结论：'+data.conclusion),h('div',{className:'section'},h('h3',null,'主机资源'),h('div',{className:'summary'},h('span',{className:'pill'},'负载 '+data.host.load),h('span',{className:'pill'},data.disk.map(d=>d.mount+' '+d.percent).join(' · ')))),h('div',{className:'section'},h('h3',null,'运行中的 GPU 程序'),data.processes.length?h('div',{className:'box'},h('table',null,h('thead',null,h('tr',null,h('th',null,'GPU'),h('th',null,'程序'),h('th',null,'归属用户'),h('th',null,'PID'),h('th',null,'运行时长'),h('th',null,'显存'))),h('tbody',null,data.processes.map(p=>h('tr',{key:p.pid},h('td',null,'GPU '+p.gpu),h('td',null,p.name),h('td',null,p.owner),h('td',null,p.pid),h('td',null,p.runtime),h('td',null,p.memory+' MiB')))))):h('div',{className:'muted'},'当前没有 GPU 计算进程。')))}
const id='dsh-ssh-gpu-monitor';
const title=()=> 'GPU 监控';
function Panel(){
  return h('div',{className:'dsh-ssh-gpu'},h('style',null,`
    .dsh-ssh-gpu{height:100%;min-width:0;overflow:auto;font:13px/1.5 system-ui,sans-serif;color:var(--dsw-alias-label-primary,inherit)}
    @scope (.dsh-ssh-gpu) {
      ${css}
      .head{flex-wrap:wrap}.err{overflow-wrap:anywhere}.err h2,.setup h2{font-size:16px}
      .setup input,.btn{font:inherit;color:inherit;border:1px solid var(--dsw-alias-border-l1,#8884);background:transparent}
      .setup input:focus{border-color:var(--dsw-alias-brand-primary,#416bff);outline:1px solid var(--dsw-alias-brand-primary,#416bff)}
      .setup button[type=submit]{background:var(--dsw-alias-brand-primary,#416bff);color:white;border:none;height:34px}
      .btn:disabled{opacity:.55;cursor:default}.btn:hover{filter:brightness(.94)}
    }`),h(Monitor));
}
return {inject:['sidebarRightTabs','slots'],apply(ctx){
  ctx.effect(()=>ctx.sidebarRightTabs.register({id,kind:'dsh-gpu-monitor',title,
    guide:[{id:'monitor',order:35,title,description:()=> '查看远程 GPU、进程和主机负载',icon:Icon}]}));
  for(const [name,component] of [['sidebar.right.pane.tab',Panel],['sidebar.right.pane.tab.title',title]]){
    ctx.effect(()=>ctx.slots.inject(name,()=>ctx.slots.register({name,key:id},component)));
  }
}};
}});
