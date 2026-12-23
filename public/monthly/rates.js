const seasons=['비수기','일반기','성수기'], months=['11~3월','4~5월, 9~10월','6~8월'], nights=[7,14,30];
const fees=[[300000,450000,700000],[400000,650000,1000000],[1050000,1820000,3300000]];
const money=n=>n.toLocaleString('ko-KR')+'원';
const plus=(s,p)=>s===2&&p===2?'부터':'';
const amt=(s,p)=>money(fees[s][p])+plus(s,p);
const per=(s,p)=>'1박 '+(fees[s][p]%nights[p]?'약 ':'')+money(Math.round(fees[s][p]/nights[p]))+plus(s,p);
const seasonOf=m=>m>=6&&m<=8?2:m>=4&&m<=10?1:0;
function stayQuote(date,p){
  const start=Date.parse(date+'T00:00:00Z');
  if(!Number.isFinite(start)) return null;
  const day=i=>new Date(start+86400000*i);
  const s=seasonOf(day(0).getUTCMonth()+1);
  let mixed=false;
  for(let i=1;i<nights[p];i++)if(seasonOf(day(i).getUTCMonth()+1)!==s)mixed=true;
  return {s,mixed,end:day(nights[p]).toISOString().slice(0,10),price:mixed?'시즌 교차 · 별도 문의':amt(s,p)};
}

// DDM 1실, 공식 홈페이지 객실 요금표의 게시 판매가. 명시된 기간에만 적용한다.
// 요일 순서는 일~목, 금, 토. 공휴일 전날 추가 요금은 반영하지 않는다.
const exampleArrivals=['2027-01-03','2027-04-01','2027-07-17'];
const tariffRows=[
  {name:'비수기',label:'9~4월',rates:[60000,80000,100000]},
  {name:'준성수기',label:'5~6월',rates:[85000,105000,125000]},
  {name:'성수기',label:'7/15~8/15 (피크 제외)',rates:[135000,165000,188000]},
  {name:'피크시즌',label:'7/23~8/8 (피크)',rates:[188000,208000,228000]}
];
function regularNight(d) {
  const weekday=d.getUTCDay();
  const tier=regularTier(d);
  return tariffRows[tier]?.rates[weekday>=5?weekday-4:0]??null;
}
function regularTier(d) {
  const md=(d.getUTCMonth()+1)*100+d.getUTCDate();
  return md>=901||md<=430?0:md<=630?1:md>=723&&md<=808?3:md>=715&&md<=815?2:-1;
}
// 같은 날짜를 일반 요금표로 예약했을 때의 1박 평균(원 단위 반올림).
function originalNightText(c){
  return '정상가 1박당 약 '+money(Math.round(c.normal/c.n));
}
function priceDifference(s,p,arrival=''){
  const start=arrival||exampleArrivals[s], q=stayQuote(start,p), n=nights[p];
  const base={s,p,n,start,example:!arrival,end:q?.end,from:!!plus(s,p),total:fees[s][p]};
  if(!q||q.s!==s||q.mixed)return {...base,mixed:true};
  let normal=0;
  const tiers=[];
  const cursor=new Date(start+'T00:00:00Z');
  for(let i=0;i<n;i++){
    const price=regularNight(cursor);
    if(!price)return {...base,missing:true};
    normal+=price;
    if(!tiers.includes(regularTier(cursor)))tiers.push(regularTier(cursor));
    cursor.setUTCDate(cursor.getUTCDate()+1);
  }
  const delta=normal-base.total;
  return {...base,normal,delta,tiers,percent:Math.round(Math.abs(delta)*100/normal)};
}
const shortMoney=x=>x%10000?money(x):x/10000+'만 원';
const daily=(x,n)=>(x%n?'약 ':'')+money(Math.round(x/n));
function benefitText(c){
  if(c.mixed)return '두 시즌에 걸친 일정은 최종 요금을 문의해 주세요.';
  if(c.missing)return '이 일정의 일반 객실 요금은 별도 문의해 주세요.';
  if(!c.delta)return c.from?'최저가 기준으로 일반 예약과 같은 금액이에요.':'일반 예약과 같은 금액이에요.';
  if(c.delta<0)return '일반 예약이 총 '+shortMoney(-c.delta)+' 더 저렴해요.';
  return (c.from?'최저가 기준 ':'')+'1박당 '+daily(c.delta,c.n)+' · 총 '+shortMoney(c.delta)+' 절약';
}
