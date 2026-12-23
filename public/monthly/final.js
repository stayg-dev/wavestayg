function makeFinalPage() {
  const partner = `<section class="localPartner wrap section" id="partner" aria-labelledby="partnerTitle">
    <figure class="coffeeImage">
      <img src="assets/break.webp" width="1254" height="1254" alt="해변에서 서프보드 옆에 놓인 커피 한 잔을 담은 연출 이미지" loading="lazy">
      <figcaption>연출 이미지</figcaption>
    </figure>
    <div class="localCopy">
      <div class="sub">WAVE STAY-G &nbsp;×&nbsp; DRIFTER</div>
      <h2 id="partnerTitle">드리프터 양양</h2>
      <p>서핑을 배우고 커피 한 잔으로 쉬어 가세요.<br class="wideOnly"> 죽도해변 초입에서 만나는 투숙객 혜택입니다.</p>
      <div class="offers">
        <div>
          <svg aria-hidden="true" viewBox="0 0 32 32"><path d="M4 12h18v6c0 4-3 7-7 7h-4c-4 0-7-3-7-7zM22 13h3a3.5 3.5 0 0 1 0 7h-3M2 28h23M9 9c2-2-2-3 0-6m5 6c2-2-2-3 0-6m5 6c2-2-2-3 0-6"/></svg>
          <div><h3>카페 <strong>10% 할인</strong></h3><p>결제 전 웨이브스테이지 숙박을 인증해 주세요.</p></div>
        </div>
        <div>
          <svg aria-hidden="true" viewBox="0 0 32 32"><path d="M1 24c5 0 5-4 10-1s6 2 9 0 5-1 7 0l4 1M1 29c5 0 5-4 10-1s6 2 9 0 5-1 7 0l4 1M6 22C9 13 15 5 26 2c2 8-1 14-5 20M26 2 11 22"/></svg>
          <div><h3>서핑 강습 <strong>투숙객 제휴가</strong></h3><p>드리프터 양양에 직접 문의하실 때<br><strong>“웨이브스테이지 투숙객입니다”</strong>라고 말씀해 주세요.</p></div>
        </div>
      </div>
      <p class="partnerAddress">${icon('pin')}강원 양양군 현남면 인구중앙길 89</p>
      <div class="localActions">
        <a class="cta drifterCall" href="tel:${drifterPhone}">${icon('phone')}<span>드리프터 양양 전화 문의<small>${drifterPhone}</small></span></a>
        <a class="cta mapLocal" href="https://naver.me/F42sA2Hg" rel="noopener noreferrer" target="_blank">네이버 지도 보기</a>
      </div>
    </div>
  </section>`;
  return head+'<main>'+invitation()+welcomeGifts()+journalDays()+journalRoom()+partner+neighborhoodGuide()+journalSteps()+guide+locationSection+'</main>'+footer+boxes;
}
function bindFinalPage(){
  journalActions();
  const picker=$('#staySeason');
  const rateInfo=$('#rateInfo');
  const seasonPlans=$('.plans');
  const call=$('.confirm');
  const event=$('#giftChoice');
  const dialog=$('#inquiry');
  const date=$('#date');
  const duration=$('#duration');
  const people=$('#people');
  const copy=$('#copy');
  const msg=$('#message');
  const mail=$('#mail');
  const stickyButton=$('.fixedCTA button');
  let season=seasonOf(new Date(Date.now()+32400000).getUTCMonth()+1),plan=2;
  const kstToday=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
  date.min=kstToday();
  date.max='9998-12-31';
  const quote=()=>date.value&&date.validity.valid ? stayQuote(date.value,plan) : null;
  const seasonForDate=()=>{const q=quote();if(q)season=q.s};
  function refresh(){
    const q=quote(), mixed=q?.mixed, n=nights[plan];
    const arrival=q?date.value:'';
    picker.value=String(season);
    $('.seasonText').innerHTML=`${seasons[season]} <span>${months[season]}</span>`;
    seasonPlans.innerHTML=rateRows(season,plan,arrival);
    const diff=priceDifference(season,plan,arrival);
    $('#discount').innerHTML=savingMarkup(diff);
    $('.viewRates').style.display=season===2?'none':'';
    $('.seasonMatrix').innerHTML=matrixMarkup(season,plan,arrival);
    const basis=$('.compareBreakdown');
    const start=diff.start.replaceAll('-','.')+(diff.example?' 입실 예시':' 입실');
    $('.rateReference').textContent=diff.mixed?'두 시즌에 걸친 일정은 별도 문의해 주세요.':diff.missing?'이 날짜의 일반 요금은 문의해 주세요.':start+' · '+n+'박'+(diff.from?' 최저가 기준':'');
    basis.hidden=!!(diff.missing||diff.mixed);
    basis.innerHTML=basis.hidden?'':`<div><span>일반 예약</span><span>${daily(diff.normal,n)} / 박</span><b>${money(diff.normal)}</b></div>
      <div class="difference">${diff.delta>0?`<span>${diff.from?'최대 ':''}약 ${diff.percent}% 할인</span><b>${diff.from?"최대 ":""}${money(diff.delta)} 절약</b>`:benefitText(diff)}</div>`;
    call.innerHTML=icon('cal')+n+(mixed||season===2?'박 요금 문의하기':'박 예약 문의하기');
    event.innerHTML=icon('cal')+n+'박 예약 혜택 문의하기';
    stickyButton.innerHTML=icon('cal')+n+'박 예약 문의';
    $('#savedDate')?.remove();
    if(q){
      const el=document.createElement('div');
      el.id='savedDate';
      el.innerHTML=`<span>${date.value} 입실 · ${q.end} 퇴실</span><button type="button">날짜 지우기</button>`;
      el.querySelector('button').onclick=()=>{date.value='';refresh();picker.focus({preventScroll:true})};
      seasonPlans.before(el);
    }
  }
  function sync(){
    const q=quote();
    const n=nights[plan];
    const valid=date.validity.valid;
    const when=q?date.value+' 입실, '+q.end+' 퇴실':seasons[season]+' ('+months[season]+') · 입실일 미정';
    const price=q?q.price:amt(season,plan);
    const comp=q&&!q.mixed?priceDifference(season,plan,date.value):null;
    const desc=q?.mixed?'시즌이 바뀌는 일정으로 요금은 별도 안내':'관리비 포함 · 객실 1실';
    $('.quote').innerHTML=valid?`<span>${q?'퇴실 '+q.end:seasons[season]+' 기준'} · ${n}박</span><strong>${price}</strong><small>${desc}</small><small>계란 6구 기본 증정 · 키보드는 재고 소진 시까지</small>${comp?`<small class="dialogSaving">${benefitText(comp)}${comp.missing?'':'<br>일반 예약과 비교 · 공휴일 전날 할증 제외'}</small>`:''}`:'<strong>입실일을 확인해 주세요.</strong><small>오늘 또는 이후 날짜를 입력해 주세요.</small>';
    msg.value=valid?`안녕하세요. 양양 웨이브 스테이지 장기 숙박 문의드립니다.\n${when} / ${n}박 / ${people.value}\n디럭스 더블 마운틴 1실의 예약 가능 여부와 최종 요금, 취소·환불 조건을 알려주세요. 키보드와 화장품 세트의 재고가 남아 있는지, 청송백자 물잔 추첨은 어떻게 진행되는지도 궁금합니다.`:'오늘 또는 이후 날짜를 선택해 주세요.';
    copy.disabled=!valid;
    mail.hidden=!valid;
    mail.href='mailto:'+email+'?subject='+encodeURIComponent('양양 웨이브 스테이지 '+n+'박 숙박 문의')+'&body='+encodeURIComponent(msg.value);
    copy.innerHTML=icon('copy')+'문의 문구 복사';
    if(dialog.open){msg.style.height='auto';msg.style.height=Math.max(100,msg.scrollHeight+4)+'px'}
  }
  function inquire(){
    date.min=kstToday();
    duration.value=String(plan);
    dialog.showModal();
    sync();
    dialog.scrollTop=0;
  }
  picker.onchange=()=>{
    season=Number(picker.value);
    date.value='';
    refresh();
  };
  $('.viewRates').onclick=()=>{
    rateInfo.querySelector('details').open=false;
    rateInfo.showModal();
    rateInfo.scrollTop=0;
  };
  seasonPlans.onclick=e=>{
    const b=e.target.closest('[data-plan]');
    if(!b)return;
    plan=Number(b.dataset.plan);
    refresh();
    $$('[data-plan]')[plan].focus({preventScroll:true});
  };
  $$('[data-ask]').forEach(b=>b.onclick=()=>window.open(kakaoChannel,'_blank','noopener'));
  [duration,people,date].forEach(input=>input.addEventListener('input',()=>{
    plan=Number(duration.value);
    seasonForDate();
    sync();
  }));
  dialog.addEventListener('close',()=>{
    if(!date.validity.valid)date.value='';
    refresh();
    sticky();
  });
  copy.onclick=async()=>{
    let ok=false;
    try{await navigator.clipboard.writeText(msg.value);ok=true}catch{
      msg.focus();msg.select();try{ok=document.execCommand('copy')}catch{}
    }
    copy.innerHTML=ok?icon('check')+'복사했습니다':'선택된 문구를 직접 복사해 주세요';
  };
  refresh();
}


function neighborhoodGuide() {
  const tours = [
    {name:'죽도해변 서핑', id:'13491280', address:'죽도해변',
     copy:'서핑이 처음이라면 <a class="surfDeal" href="#partner">드리프터 양양</a>에 강습을 문의해 보세요. 웨이브스테이지 투숙객이라고 말씀해 주세요.'},
    {name:'휴휴암', id:'13502101', address:'광진2길 3-16',
     copy:'바닷가 암자 아래로 내려가면 연꽃을 닮은 너른 바위, 연화대가 펼쳐져요. 거북이 모양의 바위도 찾아보세요.'},
    {name:'죽도정과 죽도 전망대', id:'15162929', address:'인구항길 24',
     copy:'해안 산책로를 걷다가 계단을 따라 올라가 보세요. 정자와 전망대에서 양양의 해안선을 한눈에 담을 수 있어요.'}
  ];
  const dining = [
    {name:'죽도식당', id:'15080992', address:'인구중앙길 63',
     copy:'바닷길을 걷고 따뜻한 국물이 생각날 때 들러 보세요. 칼칼한 통돼지 김치전골에 밥 한 공기면 든든해요.'},
    {name:'파머스키친', id:'1648334377', address:'동산큰길 44-39',
     copy:'동산항 앞 수제버거집이에요. 치즈버거나 베이컨치즈버거에 감자튀김을 곁들여 보세요.'},
    {name:'동해막국수', id:'15081449', address:'동해대로 54',
     copy:'시원한 물막국수와 매콤한 비빔막국수 중 골라 보세요. 둘이라면 수육 한 접시를 나눠 먹어도 좋아요.'}
  ];
  const list=(spots,row)=>spots.map((spot,col)=>{
    const url='https://map.naver.com/p/entry/place/'+spot.id;
    return `<li class="placeRow">
      <div class="spotArt" aria-hidden="true" style="background-position:${col*50}% ${row===0?5:102}%"></div>
      <div class="spotText">
        <h4>${spot.name}</h4>
        <p>${spot.copy}</p>
        <a class="spotMap" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${spot.name} 네이버 지도 보기 (새 창)">${icon('pin')}<span>${spot.address}</span><b>지도 보기</b></a>
      </div>
    </li>`;
  }).join('');
  return `<section id="nearby" class="neighborhood" aria-labelledby="nearbyTitle">
    <div class="wrap section">
      <div class="sub">YANGYANG LOCAL GUIDE</div>
      <h2 id="nearbyTitle">오늘은 어디로 갈까요?</h2>
      <div class="localColumns">
        <section id="outings" aria-labelledby="outingsTitle">
          <h3 id="outingsTitle">관광과 체험</h3>
          <ul>${list(tours,0)}</ul>
        </section>
        <section id="dining" aria-labelledby="diningTitle">
          <h3 id="diningTitle">동네 맛집</h3>
          <ul>${list(dining,1)}</ul>
        </section>
      </div>
      <p class="guideNote">방문 전 네이버 지도에서 영업시간과 휴무일을 확인해 주세요.</p>
    </div>
  </section>`;
}
