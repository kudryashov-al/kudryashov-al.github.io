(()=>{"use strict";
const n=(v,d=2)=>new Intl.NumberFormat("zh-CN",{minimumFractionDigits:d,maximumFractionDigits:d}).format(v);
const inputs=(...a)=>a.map(([id,label,min,max,step,value,unit])=>({id,label,min,max,step,value,unit}));
const L={
1:{title:"未来现金收入的价值",prompt:"改变折现率和年度现金流，比较现金收入现值与初始投资。",fields:inputs(["investment","初始投资",8,20,.5,11,"百万卢布"],["annual","各年末现金流",2,8,.25,4.75,"百万卢布"],["rate","折现率",5,25,.5,13,"%"]),calc:v=>{const r=v.rate/100;const pv=Array.from({length:4},(_,i)=>v.annual/(1+r)**(i+1));const s=pv.reduce((a,b)=>a+b,0),z=s-v.investment;return {metrics:[["NPV",z,"百万卢布"],["现金收入现值",s,"百万卢布"]],bars:[["初始投资",v.investment],...pv.map((p,i)=>["现值：第"+(i+1),p])],explain:z>1e-9?"在给定折现率下，项目创造价值，但这不意味着现金会提前到账。":z< -1e-9?"在给定折现率下，现金收入现值不足以覆盖投资。请修改假设并分析可能原因。":"在当前假设下，项目恰好达到要求收益率。"}},limit:"假设项目：四笔相等的年末现金流，当前一次性投资，无残值。并非对实际企业的预测。",slides:[["从决策到现金流","比较企业实施与不实施项目的情况。","投资 → 经营 → 终结"],["从现金到价值","分别折现各日期的现金流，而非折现总额。","未来CF → 折现CF → NPV"],["从评估到选择","比较NPV、方案可行性与流动性。","价值 → 约束 → 决策"]]},
2:{title:"计入手续费后的融资成本",prompt:"检验为何相同合同利率会产生不同实际成本。",fields:inputs(["principal","借款名义金额",6,18,.5,9.5,"百万卢布"],["rate","合同利率",7,22,.5,11.5,"%"],["fee","一次性手续费率",0,4,.25,1.5,"%"]),calc:v=>{const received=v.principal*(1-v.fee/100),repay=v.principal*(1+v.rate/100),eff=repay/received-1;return {metrics:[["实际年利率",eff*100,"%"],["扣除手续费后到账",received,"百万卢布"],["一年后付款",repay,"百万卢布"]],bars:[["实际净到账",received],["本息偿还",repay]],explain:v.fee===0?"没有手续费且一年后一次还款时，实际利率等于合同利率。":"手续费减少实际到账，而利息按全部名义本金计收，因此实际成本更高。"}},limit:"期限一年，放款时收取手续费，年末一次性偿还本息。不模拟税前扣除及其他费用。",slides:[["净融资金额","区分名义金额与实际到账。","名义金额 → 手续费 → 到账资金"],["合同付款计划","按约定日期记录付款。","利息 → 还款 → 现金流"],["可比融资成本","按相同期限与全部成本进行比较。","现金流 → 实际利率 → 决策"]]},
3:{title:"资金来源权重与平均资本成本",prompt:"改变权重和要求收益率，检验更便宜的资金来源占比上升时WACC是否变化。",fields:inputs(["equity","权益资本权重",20,90,5,65,"%"],["re","权益资本成本",9,25,.5,16,"%"],["rd","税前债务资本成本",5,20,.5,10.5,"%"],["tax","假定税率",0,30,5,25,"%"]),calc:v=>{const we=v.equity/100,wd=1-we,ec=we*v.re,dc=wd*v.rd*(1-v.tax/100),wacc=ec+dc;return{metrics:[["WACC",wacc,"%"],["债务资本权重",wd*100,"%"]],bars:[["权益资本贡献",ec],["税后债务资本贡献",dc]],explain:"各项贡献之和为WACC。固定利率下机械改变权重是敏感性分析，并未得出最优结构：实际利率可能随风险变化。"}},limit:"市场价值权重，两种资金来源，利息税盾可用。所有利率均为年利率。不构成实际资本成本建议。",slides:[["权益融资价格","估计计入风险的要求收益率。","无风险基准 → 风险溢价 → 要求收益率"],["债务融资价格","考虑实际筹资金额及税收条件。","债务市场成本 → 税收影响"],["一致口径的权重","WACC适用于口径一致的FCFF。","E权重 + D权重 → WACC → 评估"]]},
4:{title:"财务杠杆与安全余量",prompt:"保持资产总额不变，将部分权益资本替换为债务，观察ROE及利息保障倍数的变化。",fields:inputs(["debt","计息债务",0,75,5,25,"百万卢布"],["ebit","息税前利润EBIT",8,30,1,19,"百万卢布"],["rd","债务年利率",8,22,1,12,"%"]),calc:v=>{const equity=120-v.debt,i=v.debt*v.rd/100,ebt=v.ebit-i,tax=Math.max(0,ebt)*.25,ni=ebt-tax,roe=ni/equity*100,icr=i===0?null:v.ebit/i;return {metrics:[["ROE",roe,"%"],["净利润",ni,"百万卢布"],["EBIT / 利息",icr,"倍"]],bars:[["EBIT",v.ebit],["利息",i],["净利润",ni]],explain:i===0?"没有利息支出，因此利息保障倍数无定义。":ebt<=0?"利息耗尽营业利润；假定所得税不会形成负现金付款。":"ROE增长不代表价值创造。应将其与利息保障倍数及实际付款计划比较。"}},limit:"资产1.2亿卢布；仅对正的EBT征收25%所得税，无其他项目。ICR不包括偿还借款本金。",slides:[["融资","债务改变付款顺序与风险。","资产 → 债务与权益"],["杠杆","区分会计收益率与弹性。","EBIT → 利息 → 净利润"],["稳健性","核验付款，而非仅关注ROE增长。","保障倍数 → 流动性 → 约束"]]},
5:{title:"利润分配还是投资",prompt:"改变利润金额、投资预算及可用现金，比较计划余额与支付的财务上限。",fields:inputs(["ni","净利润",5,30,1,19,"百万卢布"],["invest","投资预算",2,40,1,17,"百万卢布"],["cash","履行义务后可用现金",0,25,1,8,"百万卢布"]),calc:v=>{const need=.6*v.invest,res=Math.max(0,v.ni-need),plan=Math.min(res,v.cash),dpr=plan/v.ni*100;return{metrics:[["计划支付",plan,"百万卢布"],["模型余额",res,"百万卢布"],["股利支付率",dpr,"%"]],bars:[["利润",v.ni],["所需自有资金",need],["可用余额",v.cash],["假设支付额",plan]],explain:res>v.cash?"可用现金上限低于利润余额，这是会计基础与现金基础不同的示例。":res===0?"根据剩余股利模型，投资需求耗尽利润。":"剩余股利模型允许在给定现金上限内支付；企业决策与法律程序需另行完成。"}},limit:"权益融资占60%；无其他财务要求。模型不核验法定上限，也不授权支付。",slides:[["资金用途选择","利润不等于自由现金。","利润 → 投资 → 可用现金"],["剩余原则","先确定权益资本需求。","预算 × E占比 → 余额"],["分配顺序","财务上限不等于法定决策。","流动性 → 法律条件 → 决策"]]},
6:{title:"现金周期与资金占用",prompt:"改变周转天数，比较经营周期及各计量基础下的现金需求。",fields:inputs(["dio","存货周转天数",15,90,1,43,"天"],["dso","客户回款等待期",10,90,1,36,"天"],["dpo","供应商付款期限",10,100,1,48,"天"]),calc:v=>{const inv=v.dio*255.5/365,ar=v.dso*438/365,ap=v.dpo*146/365,ccc=v.dio+v.dso-v.dpo,op=inv+ar-ap;return{metrics:[["经营周期",v.dio+v.dso,"天"],["现金周期",ccc,"天"],["经营性营运资本",op,"百万卢布"]],bars:[["存货占用资金",inv],["应收账款占用资金",ar],["供应商信用融资",ap]],explain:ccc<0?"现金周期为负并不保证不存在现金缺口。每个组成项目都有各自的货币计量基础。":"各期限以天数相加减，各项目的资金占用则按相应的日均营业周转额计算。"}},limit:"假定年度营业周转均匀：赊销4.38亿卢布，销售成本2.555亿卢布，赊购1.46亿卢布；全年365天。",slides:[["周转资金","区分经营余额与融资。","存货 → 应收款 → 现金收入"],["时间与计量基础","各周转天数均以相应的年度营业周转额为计算基础。","销售成本 | 销售收入 | 采购"],["管理决策","计入改变条件的成本与风险。","期限 → 资金占用 → 流动性"]]},
7:{title:"协同效应、时点与可接受价格",prompt:"改变首次获得协同效应的时间和收购价格，将协同价值与拟议收购溢价比较。",fields:inputs(["cash","第一年现金效益",2,9,.5,4.5,"百万卢布"],["delay","首笔效益发生的年末",1,5,1,2,"年"],["r","折现率",10,26,1,19,"%"],["price","目标公司全部股份价格",40,100,1,65,"百万卢布"]),calc:v=>{const rate=v.r/100,pv=v.cash/(rate-.02)/(1+rate)**(v.delay-1),max=50+pv-4,npv=max-v.price;return {metrics:[["协同效应现值",pv,"百万卢布"],["假设价格上限",max,"百万卢布"],["收购方NPV",npv,"百万卢布"]],bars:[["不含协同效应的目标公司价值",50],["共同收益现值",pv],["单独成本",4],["收购价格",v.price]],explain:npv>1e-9?"在假设模型下，此价格为收购方保留了正价值，但并不保证交易成功。":npv< -1e-9?"价格超过NPV的假设上限。请核验假设及整合风险。":"价格处于NPV为零的假设临界点。"}},limit:"目标公司不含协同效应的股权价值5000万卢布，估值日单独成本400万卢布，长期增长2%，净效益从指定年份开始；r>g，所有金额均为假设值。",slides:[["独立价值","区分目标公司价值和收购方收益。","无交易情景的目标公司 → 独立EV/E"],["协同效应","统一现金流、发生时点与单独成本的口径。","效益 → 时点 → PV"],["价格与分配","将价格与独立价值及协同效应比较。","权益价值 + 协同效应 − 成本 − 购价"]]},
8:{title:"杜邦分析树：ROE的来源",prompt:"改变利润率、周转率和权益乘数，对比初始结果与情景结果。",fields:inputs(["margin","销售净利率",1,20,.5,7.5,"%"],["turn","资产周转率",.3,3,.1,1.3,"倍"],["mult","权益乘数",1,4,.1,1.9,"倍"]),calc:v=>{const a=v.margin*v.turn,e=a*v.mult;return {metrics:[["基于净利润的ROA",a,"%"],["ROE",e,"%"]],bars:[["销售利润率",v.margin],["ROA",a],["ROE",e]],explain:v.mult>=2.5?"乘数提高机械性地增加了ROE；风险和利息可能改变净利率。":"杜邦分析展示三个因素的算术关系；评估决策时应单独核验流动性及债务负担。"}},limit:"采用口径一致、为正的平均资产与权益，净利率输入百分数数值，例如7.5代表7.5%。独立改变因素仅为恒等式演示，并非公司预测。",slides:[["三张财务报表","将期间现金流与时点余额进行勾稽。","资产负债表 → 利润 → 现金"],["收益率因素","区分利润率、周转率与杠杆。","销售净利率 × 周转率 × 权益乘数"],["解释局限","比率是核验信号，而非法律结论。","财务报表 → 情景 → 诊断"]]}
};
function validate(cfg,v){return cfg.fields.every(f=>Number.isFinite(v[f.id])&&v[f.id]>=f.min&&v[f.id]<=f.max)}
function evaluate(k,v){const c=L[k];if(!c||!validate(c,v))throw Error("输入数据无效");let r=c.calc(v);if(!r.metrics.every(x=>x[1]===null||Number.isFinite(x[1]))||!r.bars.every(x=>Number.isFinite(x[1])))throw Error("计算无效");return r}
const sum=a=>a.reduce((x,y)=>x+y,0);
const discounted=(a,r)=>a.map((x,i)=>x/(1+r)**(i+1));
const vizState=(title,text,unit,bars,focus,detail,focusUnit=unit)=>({title,text,unit,bars,focus,detail,focusUnit});
const quiz=(prompt,value,unit,explain,tolerance=.005001)=>({prompt,value,unit,explain,tolerance});
const D={
1:(()=>{
 const i=16.8,flows=[6.4,7.8,8.5],r=.11,high=.20,p=discounted(flows,r),q=discounted(flows,high),pv=sum(p),npv=pv-i;
 return{title:"投资项目：从现金流到NPV",context:"教学示例：单个项目，期初投入，连续三年末收款，无残值。",steps:[
 vizState("1. 按时间排列现金流","初始投资发生于时点0；现金收入不能在未考虑不同日期的情况下与之相加。","百万卢布",[["第0年：投资",-i],...flows.map((f,j)=>["第"+(j+1),f])],-i,"估值时点的投资额以负数表示。"),
 vizState("2. 将收入折现至决策日","各现金流除以(1 + 0.11)的相应年份次方。","百万卢布",flows.flatMap((f,j)=>[["现金流，第"+(j+1),f],["PV，第"+(j+1),p[j]]]),pv,"三笔现金收入现值之和。"),
 vizState("3. 扣除投资","净现值等于未来现金流的现值减去初始投资。","百万卢布",[["现金收入现值",pv],["初始投资",-i],["NPV",npv]],npv,"在给定假设下NPV为正。"),
 vizState("4. 检验更高的折现率","同样的现金流序列在20%折现率下价值更低，初始名义收入不变。","百万卢布",[["11%时的PV",pv],["20%时的PV",sum(q)],["11%时的NPV",npv],["20%时的NPV",sum(q)-i]],sum(q)-i,"更高折现率情景下的NPV。"),
 vizState("5. 明确结论边界","现金流及折现率均为假定值。流动性储备及投资可行性应单独核验。","百万卢布",[["初始现金流出",-i],["名义现金收入",sum(flows)],["现金收入现值",pv],["NPV",npv]],npv,"NPV并不等于结算账户的现金余额。")],
 check:quiz("另一个一年期项目：今天投资1250万卢布，一年后收入1530万卢布，折现率15%。计算NPV，单位为百万卢布。",15.3/1.15-12.5,"百万卢布","收入现值：15.3 / 1.15。减去初始投资12.5百万卢布。")}
})(),
2:(()=>{
 const p=14.6,f=.024,r=.132,c=p*f,net=p-c,rep=p*(1+r),eff=(rep/net-1)*100,alt=.139;
 return{title:"借款成本：名义本金、手续费与实际利率",context:"假设一年期借款：放款时扣除手续费，按名义本金计息，一年后一次支付；不计税收影响。",steps:[
 vizState("1. 区分名义金额与净到账","合同金额1460万卢布，规定一次性手续费为名义金额的2.4%。","百万卢布",[["名义本金",p],["手续费",-c],["实际到账",net]],net,"该金额是企业当前可以支配的资金。"),
 vizState("2. 确定未来还款","按全部名义本金收取13.2%的年利息，连同本金一并偿还。","百万卢布",[["名义本金",p],["利息",p*r],["一年后付款",rep]],rep,"到期现金流出。"),
 vizState("3. 衡量实际成本","用未来付款除以实际收到的金额，再减去1。","%",[["合同利率",r*100],["实际利率",eff]],eff,"手续费提高实际利率。"),
 vizState("4. 统一实际融资金额","另一笔无手续费的一年期借款按13.9%利率提供相同的净到账金额。","百万卢布",[["两笔贷款的到账金额",net],["有手续费时还款",rep],["无手续费时还款",net*(1+alt)]],rep-net*(1+alt),"相同到账金额下未来付款的差额。"),
 vizState("5. 在实际到账金额相同的情况下比较借款","此示例中替代合同成本较低。实际交易还需计入期限、抵押品、财务契约及全部现金付款。","%",[["含手续费的利率",eff],["无手续费的利率",alt*100]],eff-alt*100,"实际年利率之差。","个百分点")],
 check:quiz("一年期借款840万卢布，利率12%，到账时收取名义本金的1.8%手续费。本息一年后一次性偿还。实际年利率为多少（%）？",(1.12/.982-1)*100,"%","放款日到账8.4 × 0.982；一年后偿还8.4 × 1.12。将后者除以前者，再减去1。")}
})(),
3:(()=>{
 const rf=6.7,pr=5.8,b=1.25,ke=rf+b*pr,rd=9.6,t=.25,kd=rd*(1-t),e=.72,d=1-e,w=e*ke+d*kd,ke2=rf+1.6*pr,w2=e*ke2+d*kd;
 return{title:"从风险评估到加权平均资本成本",context:"假定年度利率及市场价值权重。对债务资本，假设利息支出的税收影响可充分利用。",steps:[
 vizState("1. 权益资本：无风险利率与风险","在CAPM中，市场风险溢价5.8个百分点乘以β = 1.25；无风险基准6.7%。","%",[["无风险利率",rf],["计入β的风险溢价",b*pr],["资本成本",ke]],ke,"股东的估计要求收益率。"),
 vizState("2. 税后债务资本成本","假定所得税率25%且税前扣除可充分使用，债务成本由9.6%降为7.2%。","%",[["税收影响前",rd],["税收影响后",kd]],kd,"效应取决于实际税收条件。"),
 vizState("3. 按市场价值比重加权","E占比=72%，D占比=28%。两项加权贡献之和为WACC。","个百分点",[["E贡献",e*ke],["D贡献",d*kd],["贡献之和",w]],w,"用于折现口径一致的FCFF。","%"),
 vizState("4. 检验风险变动","若β变为1.6，其他假设不变，则权益要求收益率和WACC均上升。","%",[["E成本，初始",ke],["E成本，新风险",ke2],["WACC，初始",w],["WACC，新风险",w2]],w2,"对风险变动的敏感性。"),
 vizState("5. 不要用利率直接代替资本结构决策","当前估算利率差并不证明在任何风险水平下新增债务都更便宜。","%",[["E成本",ke],["D税后成本",kd],["WACC",w],["其他β下的WACC",w2]],w,"评估项目之前，需统一风险和现金流结构。")],
 check:quiz("另一示例：E=55%，D=45%，E成本14.4%，D税前成本10.4%，所得税25%，利息税盾可充分使用。计算WACC（%）。",.55*14.4+.45*10.4*.75,"%","权益资本贡献：0.55 × 14.4；税后债务贡献：0.45 × 10.4 × 0.75。两者相加。")}
})(),
4:(()=>{
 const a=130,d=44,e=a-d,ebit=22.4,low=9.3,rd=.11,t=.25,int=d*rd,net=x=>(x-int)-Math.max(x-int,0)*t,roe=x=>net(x)/e*100,unlev=x=>x*(1-t)/a*100;
 return{title:"财务杠杆：收益率与利息保障倍数比较",context:"资产1.3亿卢布，用4400万卢布债务替代部分权益资本；假定对正的税前利润征税25%，无其他项目。",steps:[
 vizState("1. 构建融资结构","资产总额不变。用债务替换部分权益，会改变资金来源及对现金流的权利。","百万卢布",[["资产",a],["无债务时E",a],["有债务时E",e],["债务",d]],d,"债务义务不取决于利润。"),
 vizState("2. 计入债务成本","年利率11%，利息等于44 × 0.11。从EBIT中先扣除利息，再扣除所得税。","百万卢布",[["EBIT",ebit],["利息",-int],["税前利润",ebit-int],["净利润",net(ebit)]],net(ebit),"初始EBIT下的净利润。"),
 vizState("3. 比较ROE","在给定EBIT下，有债务情景的估计权益收益率更高。但这是会计指标，而非NPV。","%",[["无债务ROE",unlev(ebit)],["有债务ROE",roe(ebit)]],roe(ebit),"债务同时改变ROE的分子与分母。"),
 vizState("4. 进行压力测试","如果EBIT为930万卢布，利息保持不变，债务融资情景的结果将有所不同。","%",[["无债务ROE",unlev(low)],["有债务ROE",roe(low)]],roe(low),"在不利情景下，财务杠杆降低ROE。"),
 vizState("5. 单独核验利息保障倍数","利息保障倍数（EBIT/利息）随营业利润一起下降，且不涵盖借款本金的偿还。","倍",[["初始保障倍数",ebit/int],["压力情景保障倍数",low/int]],low/int,"还需要进一步核验现金支付计划。")],
 check:quiz("另一笔贷款：3800万卢布，年利率9.5%；EBIT为1420万卢布。计算年度利息保障倍数。",14.2/(38*.095),"倍","先确定利息38 × 0.095，再用EBIT除以利息。")}
})(),
5:(()=>{
 const ni=26.7,b=31.5,e=.7,need=b*e,res=ni-need,cash=3.2,plan=Math.min(res,cash),more=6;
 return{title:"利润分配：投资需求与可用现金",context:"教学剩余股利模型：投资权益融资占70%，无其他资金需求。不单独模拟支付的法律条件。",steps:[
 vizState("1. 区分利润及现金","净利润2670万卢布并不意味着全部可用于现金支付。","百万卢布",[["净利润",ni],["偿付义务后的现金",cash]],cash,"真正限制支付的是可用现金。"),
 vizState("2. 确定权益资本需求","3150万卢布投资预算要求权益融资占70%。","百万卢布",[["投资预算",b],["权益融资",need],["其他融资",b-need]],need,"剩余股利模型优先满足投资需求。"),
 vizState("3. 计算利润余额","从利润中扣除投资所需的权益资金；负余额不产生股利。","百万卢布",[["净利润",ni],["E需求",-need],["余额",res]],res,"流动性核验前的计划余额。"),
 vizState("4. 应用现金约束","当可用现金为320万卢布时，模型将支付限制为两项金额中的较小者。","百万卢布",[["模型余额",res],["可用现金",cash],["假设支付额",plan]],plan,"流动性不足将减少计划支付。"),
 vizState("5. 检验替代情景","若可用现金增至600万卢布，模型仅允许分配利润余额。实际决策还取决于法律约束。","百万卢布",[["现金：初始",cash],["现金：替代",more],["计划支付：初始",plan],["计划支付：替代",Math.min(res,more)]],Math.min(res,more),"现金可用量变化后的假设支付额。")],
 check:quiz("另一示例：利润1890万卢布，投资2120万卢布，权益融资比例65%，自由现金370万卢布。假设支付额为多少百万卢布？",Math.min(18.9-21.2*.65,3.7),"百万卢布","从利润中减去21.2 × 0.65。将余额与现金上限3.7比较，选择较小的非负金额。")}
})(),
6:(()=>{
 const dio=49,dso=32,dpo=36,co=.8,rev=1.3,buy=.6,ar=dso*rev,inv=dio*co,ap=dpo*buy,owc=inv+ar-ap,newDso=25,newDpo=41;
 return{title:"现金周期：周转天数与经营资金",context:"假定均匀年度现金流：销售成本2.92亿卢布，赊销4.745亿卢布，赊购2.19亿卢布；按365天计算。",steps:[
 vizState("1. 展示经营周期","存货周转49天，客户32天付款，供应商给予36天账期。","天",[["DIO",dio],["DSO",dso],["DPO",-dpo],["CCC",dio+dso-dpo]],dio+dso-dpo,"现金周期反映各周转期限的差额。"),
 vizState("2. 采用独立的现金计量基础","每日销售成本80万、赊销130万、赊购60万卢布。","百万卢布",[["日均销售成本",co],["日均赊销",rev],["日均赊购",buy]],rev,"不同组成项目不能采用同一计量基础。"),
 vizState("3. 将期限转换为占用资金","存货及应收款增加资金需求；供应商信用减少需求。","百万卢布",[["存货",inv],["应收账款",ar],["供应商信用",-ap],["经营性营运资本",owc]],owc,"根据给定营业周转额估计的经营性余额。"),
 vizState("4. 加快客户回款","销售收入不变时，DSO从32天降至25天会减少资金占用；未计加速回款的可能费用。","百万卢布",[["应收款：初始",ar],["应收款：调整后",newDso*rev],["释放资金",ar-newDso*rev]],ar-newDso*rev,"这是资金释放，而不是新增收入。"),
 vizState("5. 比较两种工具","供应商再延长五天账期会因不同日均计量基础而产生不同金额的效果。即使CCC缩短，也不能保证没有现金缺口。","百万卢布",[["DSO减少7天的效果",(dso-newDso)*rev],["DPO增加5天的效果",(newDpo-dpo)*buy],["营运资本：最终结果",owc-(dso-newDso)*rev-(newDpo-dpo)*buy]],owc-(dso-newDso)*rev-(newDpo-dpo)*buy,"未计额外成本的新假设余额。")],
 check:quiz("另一示例：年度赊销金额6.3875亿卢布（365天），DSO缩短6天，无其他变化及费用。释放资金多少百万卢布？",638.75/365*6,"百万卢布","销售额除以365，再乘以六天。")}
})(),
7:(()=>{
 const e=83.4,sy=[10.8,10.8,10.8],r=.12,p=sum(discounted(sy,r)),cost=5.6,price=96.4,max=e+p-cost,npv=max-price,del=p/(1+r);
 return{title:"收购：从独立价值到最高可接受价格",context:"假定收购目标公司全部股权。协同效应为买方在连续三年的每年年末取得的净增量现金流；单独成本发生于交易日。",steps:[
 vizState("1. 将目标价值与交易分开","无收购时目标公司独立股权价值估计为8340万卢布，向卖方报价9640万卢布。","百万卢布",[["目标公司无交易价值",e],["价格",price],["溢价",price-e]],price-e,"收购溢价需由额外收益论证。"),
 vizState("2. 折现净收益","预计连续三年末分别取得1080万卢布。按假定折现率12%折现，得到协同价值。","百万卢布",[...discounted(sy,r).map((v,j)=>["PV，第"+(j+1),v]),["协同效应现值",p]],p,"名义效益未经折现不能与收购价格相加。"),
 vizState("3. 扣除单独成本","从独立价值与协同现值之和中扣除交易日单独成本560万卢布。","百万卢布",[["独立价值",e],["协同效应现值",p],["单独成本",-cost],["最高可接受价格",max]],max,"收购方NPV为零时的假设价格。"),
 vizState("4. 确定收购方收益","约定价格9640万卢布低于假定上限；在该模型中，差额归收购方所有。","百万卢布",[["最高可接受价格",max],["目标公司全部股权的价格",-price],["收购方NPV",npv]],npv,"这并不保证整合成功。"),
 vizState("5. 评估延期风险","若三笔收益均延期一年，其现值降低。给卖方的报价与初始成本不变。","百万卢布",[["协同效应现值，初始",p],["延期时的PV",del],["NPV，初始",npv],["延期时的NPV",e+del-cost-price]],e+del-cost-price,"核验整合时间、风险与各情景。")],
 check:quiz("另一示例：目标公司独立价值7260万卢布，净协同效应现值1890万卢布，未计入协同PV的单独成本470万卢布，收购价格8250万卢布。计算收购方NPV，单位为百万卢布。",72.6+18.9-4.7-82.5,"百万卢布","将独立价值与协同效应现值相加，再扣除单独成本及收购价格。")}
})(),
8:(()=>{
 const s=164,a=102.5,e=64,ni=11.48,margin=ni/s*100,turn=s/a,mult=a/e,roa=ni/a*100,roe=ni/e*100,low=4.2,ni2=s*low/100;
 return{title:"收益率诊断：杜邦分析三个因素",context:"假定同一可比期间的财务数据：收入1.64亿卢布，平均资产1.025亿卢布，平均权益资本6400万卢布，净利润1148万卢布。",steps:[
 vizState("1. 统一指标计量基础","收入和净利润属于同一期间，资产和权益取该期间的平均余额。","百万卢布",[["销售收入",s],["平均资产",a],["平均权益资本",e],["净利润",ni]],ni,"恒等式使用一致口径的指标。"),
 vizState("2. 计算销售净利率","净利润与收入之比为7%。利润可以在销售金额不变的情况下变化。","%",[["销售净利率",margin],["压力情景净利率",low]],margin,"每单位销售的财务收益。"),
 vizState("3. 展示资产使用效率","资产周转率等于销售收入除以平均资产；权益乘数等于平均资产除以平均权益资本。","倍",[["周转率",turn],["权益乘数",mult]],turn,"各比率分别按其相应计量基础计算。"),
 vizState("4. 联系三个因素","基于净利润的ROA = 销售净利率 × 资产周转率。再乘以权益乘数即可得到ROE。","%",[["销售净利率",margin],["ROA",roa],["ROE",roe]],roe,"杜邦恒等式描述收益率，但不能证明因果关系。"),
 vizState("5. 进行收益率压力测试","当销售净利率为4.2%、平均余额及收入不变时，估计ROE下降。流动性与资不抵债风险应单独核验。","%",[["ROA，初始",roa],["ROA，压力情景",ni2/a*100],["ROE，初始",roe],["ROE，压力情景",ni2/e*100]],ni2/e*100,"情景计算结果，并非预测。")],
 check:quiz("另一示例：销售净利率6.4%，资产周转率1.75倍，权益乘数1.8倍。计算ROE（%）。",6.4*1.75*1.8,"%","将三个口径一致的杜邦分析因素相乘；若净利率用百分数表示，结果也是百分数。")}
})()
};
const F={
1:["CF₀ = −16,8; CF₁ = 6,4; CF₂ = 7,8; CF₃ = 8,5.","PV = 6,4 / 1,11 + 7,8 / 1,11² + 8,5 / 1,11³.","NPV = PV − 16,8.","NPV(20%) = 6,4 / 1,2 + 7,8 / 1,2² + 8,5 / 1,2³ − 16,8.","NPV > 0不能替代偿付能力核验。"],
2:["净到账 = 14.6 × (1 − 0.024)。","一年后付款 = 14.6 × (1 + 0.132)。","融资成本 = 到期付款 / 净到账 − 1。","付款差额 = 16.5272 − 14.2496 × 1.139。","利率差额 = 实际利率 − 13.9%。"],
3:["kₑ = 6.7% + 1.25 × 5.8个百分点。","税后债务成本 = 9.6% × (1 − 0.25)。","WACC = 0,72 × 13,95% + 0,28 × 7,2%.","新的E成本 = 6.7% + 1.6 × 5.8个百分点。","WACC = 给定风险下各资金来源加权成本之和。"],
4:["A = E + D; 130 = 86 + 44.","净利润 = (22.4 − 44 × 0.11) × 0.75。","ROE = 净利润 / 权益资本 × 100%。","压力情景ROE = (9.3 − 4.84) × 0.75 / 86 × 100%。","ICR = EBIT / (44 × 0,11)."],
5:["现金上限 = 3.2百万卢布（已给定）。","E需求 = 31.5 × 0.70。","余额 = 26.7 − 22.05。","假定支付 = min(4.65; 3.2)。","调整现金后的假定支付 = min(4.65; 6)。"],
6:["CCC = 49 + 32 − 36.","日均计量基础 = 292 / 365; 474.5 / 365; 219 / 365。","经营性余额 = 49 × 0.8 + 32 × 1.3 − 36 × 0.6。","资金释放 = (32 − 25) × 1.3。","最终结果 = 59.2 − 7 × 1.3 − 5 × 0.6。"],
7:["溢价 = 96.4 − 83.4。","协同效应PV = 10.8 / 1.12 + 10.8 / 1.12² + 10.8 / 1.12³。","最高可接受价格 = 83.4 + 协同效应PV − 5.6。","收购方NPV = 最高可接受价格 − 96.4。","延期PV = 初始PV / 1.12。"],
8:["收入与利润采用期间数据；资产和权益采用平均值。","销售净利率 = 11.48 / 164 × 100%。","周转率 = 164 / 102.5；乘数 = 102.5 / 64。","ROE = (11,48 / 164) × (164 / 102,5) × (102,5 / 64) × 100%.","压力情景ROE = 164 × 0.042 / 64 × 100%。"]};
for(const k of Object.keys(D))D[k].steps.forEach((s,j)=>{s.formula=F[k][j]});
function evaluateMini(k,value){const q=D[k]?.check;if(!q||typeof value!=="number"||!Number.isFinite(value))return null;return Math.abs(value-q.value)<=q.tolerance+1e-10}

if(typeof module!=="undefined"&&module.exports){module.exports={L,evaluate,D,evaluateMini};return}
const host=document.querySelector("[data-cf-lab]");if(!host)return;const k=Number(host.dataset.cfLab),c=L[k];if(!c)return;
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const button=(text,handler)=>{const b=el("button","btn",text);b.type="button";b.addEventListener("click",handler);return b};
host.replaceChildren();const h=el("h3","",c.title),prompt=el("p","",c.prompt),controls=el("div","cf-lab-controls"),out=el("div","cf-lab-metrics"),chart=el("div","cf-lab-chart"),expl=el("p","cf-lab-explain"),limit=el("p","source-note",c.limit);
out.setAttribute("aria-live","polite");chart.setAttribute("aria-label","计算结果对比");
const state={},rangeById={};for(const f of c.fields){const label=el("label","cf-input"),head=el("span","cf-input-head"),caption=el("span","",f.label),value=el("output","cf-input-value");const input=el("input");input.type="range";input.min=f.min;input.max=f.max;input.step=f.step;input.value=f.value;input.id="lab-"+k+"-"+f.id;label.htmlFor=input.id;value.htmlFor=input.id;state[f.id]=f.value;rangeById[f.id]=[input,value,f];head.append(caption,value);label.append(head,input);controls.append(label);input.addEventListener("input",()=>{state[f.id]=Number(input.value);draw()})}
const draw=()=>{for(const [id,[input,value,f]] of Object.entries(rangeById)){value.textContent=n(state[id],f.step<1?2:0)+" "+f.unit;input.setAttribute("aria-valuetext",value.textContent)}let r;try{r=evaluate(k,state)}catch(e){out.replaceChildren(el("p","","请核验输入参数。"));return}
out.replaceChildren();for(const [name,value,unit] of r.metrics){const box=el("div","cf-lab-metric");box.append(el("span","",name),el("strong","",value===null?"无定义":n(value)+(unit==="%"?" %":" "+unit)));out.append(box)}
chart.replaceChildren();const scale=Math.max(1,...r.bars.map(x=>Math.abs(x[1])));for(const [name,value] of r.bars){const row=el("div","cf-lab-barrow"),title=el("span","",name),track=el("span","cf-lab-track"),bar=el("span","cf-lab-bar "+(value<0?"negative":""));bar.style.setProperty("--bar-width",Math.min(100,Math.abs(value)/scale*100)+"%");track.append(bar);row.append(title,track,el("strong","",n(value)+(k===3?" 个百分点":k===8?" %":" 百万卢布")));chart.append(row)}expl.textContent=r.explain};
const reset=button("初始情景",()=>{for(const [id,[input,value,f]] of Object.entries(rangeById)){input.value=f.value;state[id]=f.value}draw()});host.append(h,prompt,controls,out,chart,expl,reset,limit);draw();
const presentation=document.querySelector("[data-cf-slides]");
if(presentation){
 const config=D[k];let i=0;
 const deck=el("section","cf-infograph"),intro=el("p","cf-info-context",config.context),head=el("div","cf-info-head"),counter=el("span","card-num"),title=el("h4","cf-info-title",config.title),progress=el("ol","cf-info-progress"),visual=el("section","cf-info-visual"),stepHeading=el("h5","cf-info-step-title"),stepText=el("p","cf-info-text"),formula=el("p","cf-info-formula"),chart=el("ul","cf-info-chart"),focus=el("div","cf-info-focus"),focusValue=el("strong"),focusLabel=el("span"),nav=el("div","cf-info-nav"),live=el("p","cf-info-sr");
 counter.id="cf-info-counter-"+k;progress.setAttribute("aria-label","教学模型步骤");chart.setAttribute("aria-label","计算结果对比");live.setAttribute("aria-live","polite");live.setAttribute("aria-atomic","true");visual.setAttribute("aria-labelledby","cf-info-step-"+k);stepHeading.id="cf-info-step-"+k;
 const prev=button("上一步",()=>{if(i>0){i--;show()}}),next=button("下一步",()=>{if(i<config.steps.length-1){i++;show()}});
 prev.classList.add("cf-info-nav-btn");next.classList.add("cf-info-nav-btn");
 const stepButtons=[];
 config.steps.forEach((s,j)=>{const li=el("li"),b=button(String(j+1),()=>{i=j;show()});b.className="cf-info-step-btn";b.setAttribute("aria-label","步骤"+(j+1)+": "+s.title.replace(/^\d+\.\s*/,""));li.append(b);progress.append(li);stepButtons.push(b)});
 function show(){
  const s=config.steps[i];
  counter.textContent="步骤"+(i+1)+" /"+config.steps.length;
  stepHeading.textContent=s.title;stepText.textContent=s.text;formula.textContent=s.formula;
  focusValue.textContent=n(s.focus,2)+" "+(s.focusUnit||s.unit);focusLabel.textContent=s.detail;
  chart.replaceChildren();const scale=Math.max(1e-9,...s.bars.map(b=>Math.abs(b[1]))),hasNeg=s.bars.some(b=>b[1]<0),unit=s.unit;
  chart.classList.toggle("cf-info-diverging",hasNeg);
  for(const [name,value] of s.bars){
   const row=el("li","cf-info-row"),label=el("span","cf-info-row-label",name),track=el("span","cf-info-track"),bar=el("span","cf-info-bar"),val=el("strong","cf-info-val",n(value,2)+" "+unit);
   track.setAttribute("aria-hidden","true");bar.style.setProperty("--cf-info-size",Math.min(100,Math.abs(value)/scale*100)+"%");
   if(value<0)bar.classList.add("cf-info-bar-negative");else bar.classList.add("cf-info-bar-positive");
   track.append(bar);row.append(label,track,val);chart.append(row);
  }
  stepButtons.forEach((b,j)=>{if(j===i)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});
  prev.disabled=i===0;next.disabled=i===config.steps.length-1;live.textContent=counter.textContent+". "+s.title;
 }
 head.append(counter,title);focus.append(focusValue,focusLabel);visual.append(stepHeading,stepText,formula,chart,focus);nav.append(prev,next);
 const quick=el("section","cf-info-quick"),quickTitle=el("h5","","独立练习"),quickNote=el("p","cf-info-context","采用另一组假设数据的单独教学练习。请输入数值，保留两位小数。"),form=el("form","cf-info-form"),question=el("label","cf-info-question",config.check.prompt),input=el("input","cf-info-answer"),submit=el("button","btn primary","核验"),feedback=el("p","cf-info-feedback"),clear=button("重新作答",()=>{input.value="";feedback.textContent="";feedback.className="cf-info-feedback";input.focus()});
 input.id="cf-info-answer-"+k;question.htmlFor=input.id;input.type="text";input.inputMode="decimal";input.autocomplete="off";input.spellcheck=false;submit.type="submit";feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");input.setAttribute("aria-describedby","cf-info-feedback-"+k);feedback.id="cf-info-feedback-"+k;
 form.addEventListener("submit",e=>{e.preventDefault();const raw=input.value.trim().replace(",",".");if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)){feedback.textContent="请输入不带计量单位的数值；空白不能视为零。";feedback.className="cf-info-feedback cf-info-feedback-error";return}const x=Number(raw),ok=evaluateMini(k,x);if(ok===null){feedback.textContent="请输入有限数值。";feedback.className="cf-info-feedback cf-info-feedback-error";return}feedback.className="cf-info-feedback "+(ok?"cf-info-feedback-ok":"cf-info-feedback-error");feedback.textContent=(ok?"正确。":"结果暂不一致。")+config.check.explain+(ok?"":" 请核验计算后重试。")});
 form.append(question,input,submit,clear,feedback);quick.append(quickTitle,quickNote,form);
 deck.append(head,intro,progress,visual,nav,live,quick);presentation.replaceChildren(deck);show();
}
})();
