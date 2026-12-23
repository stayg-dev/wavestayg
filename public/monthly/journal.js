function invitation() {
  return `<section class="invite wrap" aria-labelledby="invite-title">
    <figure class="postcard" data-gallery="dawn,hotel,room,night" data-show="dawn">
      <div class="visual">${photo('dawn','',false)}</div>
      <div class="hand" aria-hidden="true">
        <svg viewBox="0 0 410 190">
          <g transform="translate(30,4) skewX(-12)" class="scriptPen">
            <path d="M18 65Q27 20 25 10M55 3Q39 45 42 66M5 45Q29 35 64 33"/>
            <path d="M53 53Q71 57 76 42C79 28 58 36 59 54C60 74 89 61 98 40C106 21 108 5 103 6C91 7 75 78 100 61Q111 54 119 33C125 16 124 5 120 8C111 10 101 69 119 59L129 49M150 39C141 26 123 44 130 57S157 47 146 37Q154 42 164 34M170 55L164 68"/>
          </g>
          <g class="sunInk" transform="translate(226,33) rotate(13)">
            <circle r="18" fill="#ffb742" stroke="none"/>
            <path d="M-24 -6L-32 -9M-17 -19L-23 -27M-2 -25L0 -33M14 -21L19 -27M23 -10L32 -13M24 4L33 6M17 18L25 24M3 25L4 33M-12 22L-17 29M-21 12L-29 17"/>
          </g>
          <g transform="translate(27,77) skewX(-10)" class="scriptPen">
            <path d="M-4 8C-6 81 32 11 38 0C30 31 24 96 5 91C-18 84 41 59 54 42"/>
            <path id="ang" d="M72 37C64 24 42 50 53 57Q60 62 73 34Q65 70 84 49L89 31L85 57C93 37 112 13 105 45Q102 66 119 45C132 19 149 35 136 38C131 23 111 47 118 55Q125 65 138 34C138 74 123 98 112 86C103 76 144 58 156 43"/>
            <path d="M159 32C147 78 173 48 180 33C179 66 167 98 155 88C143 77 187 54 200 39"/>
            <use href="#ang" transform="translate(147,-1)"/>
          </g>
          <path d="M53 162Q88 151 132 154M195 154Q247 149 272 158" stroke-width="2.3"/>
        </svg>
      </div>
      <div class="photoFoot"><div class="slideControl"><span class="counter">01</span><div class="progress"><i></i></div><span>04</span></div>
        <figcaption aria-live="polite">겨울 해맞이 · 연출 이미지</figcaption>
        <div class="photoBtns">${arrows}</div>
      </div>
    </figure>
    <div class="pick">
      <a href="#location" class="where">${icon('pin')}강원 양양 · 죽도해변 도보 약 3분</a>
      <h1 id="invite-title">양양에서 <em>한 달<svg viewBox="0 0 141 13" preserveAspectRatio="none" aria-hidden="true"><path d="M3 10Q74 -1 138 5M39 11Q83 5 127 7"/></svg></em>,<br>살아볼래요?</h1>
      <div class="facts"><a href="#room">${icon('bed')}디럭스 더블 마운틴</a><span>1실 · 2인 기준</span></div>
      <div id="rates" role="region" aria-label="장기 숙박 요금 선택">
        <div class="chooseSeason">
          <label class="seasonPicker">${icon('cal')}
            <select id="staySeason" aria-label="숙박 시즌 선택">
              ${seasons.map((name,i)=>`<option value="${i}">${name} · ${months[i]}</option>`).join('')}
            </select>
            <span class="seasonText" aria-hidden="true"></span>
          </label>
          <button type="button" class="viewRates" aria-haspopup="dialog" aria-controls="rateInfo">요금 안내<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.25"/><path d="M10 9.25v4.7M10 6.2v.4"/></svg></button>
        </div>
        <div class="plans" role="group" aria-label="숙박 기간 선택"></div>
        <div id="discount" aria-live="polite" aria-atomic="true"></div>
        <button class="cta confirm" data-ask></button>
        ${comparisonTerms()}
      </div>
    </div>
  </section>`;
}
const daysByTheSea=[
  {key:'coast',title:'새해 바다 명상',blurb:'파도 소리에 맞춰 천천히 숨을 고르는 아침.',pic:'winter-shore',badge:'SUNRISE',alt:'겨울 바다 위로 떠오른 해와 잔잔한 파도에 비친 아침 햇살 연출 이미지',target:'nearby',link:'산책 명소와 맛집 보기',moments:[
    ['아침','죽도해변에서 해맞이','수평선이 붉게 물들면 어깨에 힘을 빼고, 파도가 밀려왔다 돌아가는 소리에 귀를 기울여요.'],
    ['낮','죽도정까지 천천히','휴대폰은 잠시 주머니에 넣고, 솔숲 사이로 드는 겨울 햇살을 따라 걸어요.'],
    ['저녁','나에게 쓰는 새해 인사','따뜻한 차 한 잔을 곁에 두고, 올해 나를 위해 더 자주 하고 싶은 일을 하나 적어 봐요.']
  ]},
  {key:'rest',title:'커피와 책 한 권',blurb:'바람이 찬 날엔 따뜻한 창가에서 조금 더 느긋하게.',pic:'winter-coffee',badge:'SLOW DAY',alt:'겨울 바다가 보이는 창가에 놓인 따뜻한 커피와 펼친 책 연출 이미지',target:'partner',link:'투숙객 카페 10% 할인 보기',moments:[
    ['아침','창가에서 늦은 아침','선물로 받은 계란으로 프라이를 만들고 창가에 아침상을 차려요.'],
    ['낮','드리프터 양양에서','따뜻한 커피를 주문하고 여행 가방에 넣어 온 책을 펼쳐요.'],
    ['저녁','오늘의 한 문장','객실로 돌아와 마음에 든 문장 옆에 오늘 날짜와 ‘양양’을 적어 봐요.']
  ]}
];
function journalDays(){
  return `<section id="day" class="dayBook section" aria-labelledby="dayTitle">
    <div class="wrap">
      <div class="chapter">
        <div class="sub">WINTER IN YANGYANG</div>
        <h2 id="dayTitle">내일은 어떤 하루를 보내볼까요?</h2>
        <p>마음이 가는 겨울 풍경을 골라보세요.</p>
      </div>
      <div class="storyPair" role="group" aria-label="하루 코스 선택">
        ${daysByTheSea.map((d,i)=>`<button type="button" data-story="${i}" aria-pressed="${i===0}" aria-controls="walkPlan" aria-label="${d.title} 코스">
          <img src="assets/${d.pic}.webp" loading="lazy" alt="${d.alt}">
          <span class="storyNumber" aria-hidden="true">${d.badge}</span>
          <span class="tick">${icon('check')}</span>
          <span class="storyName">${d.title}<small>${d.blurb}</small></span>
        </button>`).join('')}
      </div>
      <div id="walkPlan" aria-live="polite" aria-atomic="true">${dayPlan(0)}</div>
    </div>
  </section>`
}
function dayPlan(i){
  const d=daysByTheSea[i];
  return `<ol class="route">${d.moments.map(([time,label,line])=>`<li><span>${time}</span><h3>${label}</h3><p>${line}</p></li>`).join('')}</ol>
    <div class="journeyFoot"><small>사진은 연출 이미지이며, 식사와 음료는 별도입니다.</small><a class="nextLink" href="#${d.target}">${d.link}</a></div>`;
}
const roomScenes={
  room:['디럭스 더블 마운틴','창가에 앉아 산과 바다를 바라보며 느긋하게 커피 한 잔.'],
  kitchen:['객실 주방','늦잠을 잔 날엔 좋아하는 재료로 나만의 브런치를 차려요.'],
  balcony:['객실 발코니','발코니에 기대어 솔숲 너머 푸른 바다까지 한눈에 담아요.'],
  rooftop:['21층 루프탑','해가 지면 밤바다에 하나둘 켜지는 불빛을 세어 봐요.'],
  night:['웨이브 스테이지의 밤','저녁 산책을 마치고 돌아오는 길, 내 집처럼 반가운 불빛이 기다려요.']
};
function roomCaption(key,position=''){
  const [title,detail]=roomScenes[key];
  return `<strong>${title}${position?`<span class="sceneCount">${position}</span>`:''}</strong><span class="sceneLine">${detail}</span>`;
}
function journalRoom(){
  return `<section id="room" class="homeBase wrap section">
    <div class="roomWords">
      <div class="sub">YOUR HOME IN YANGYANG</div>
      <h2>한 달 동안<br>여기가 내 방이에요.</h2>
      <p>장을 봐 온 날엔 작은 주방에서 한 끼를 차려 보세요. 창가 테이블에 읽다 만 책과 아끼는 머그잔을 놓고 나면, 어느새 내 방 같아져요.</p>
      <h3>디럭스 더블 마운틴</h3>
      <dl class="roomNotes">
        <div><dt>객실</dt><dd>마운틴뷰 · 23㎡ · 더블 침대 1개 · 2인 기준</dd></div>
        <div><dt>취사</dt><dd>객실 주방 · 전자레인지 · 창가 테이블</dd></div>
        <div><dt>관리</dt><dd>주 1회 청소와 침구 교체</dd></div>
        <div><dt>편의시설</dt><dd>투숙객 무료 주차 · 21층 루프탑</dd></div>
      </dl>
      <a class="nextLink" href="#rates">내 일정에 맞는 요금 보기</a>
    </div>
    <div class="albumWrap">
      ${gallery(Object.keys(roomScenes).join(','),false,roomCaption)}
      <small>객실에 따라 전망과 내부 배치가 다를 수 있어요.</small>
    </div>
  </section>`;
}
function journalSteps(){
  return `<section class="steps wrap section" id="book">
    <div class="sub">PLAN YOUR STAY</div>
    <h2>한 달 살기, 이렇게 준비해요.</h2>
    <ol>
      <li><span>01</span><h3>머물 기간을 골라요</h3><p>7박, 14박, 30박 중에서 골라 보세요. 시즌이 바뀌는 일정은 따로 요금을 확인해 드려요.</p><a class="nextLink" href="#rates">기간별 요금 보기</a></li>
      <li><span>02</span><h3>날짜와 인원을 알려주세요</h3><p>문의 창에 희망 일정을 입력하고 이메일을 보내거나 전화해 주세요. 객실과 최종 금액, 취소 조건을 확인한 뒤 예약해요.</p><button class="nextLink" data-ask>예약 문의하기</button></li>
      <li><span>03</span><h3>입실하는 날엔</h3><p>직접 예약하셨다면 보증금 없이 숙박비 전액을 결제해요.</p><a class="nextLink" href="#location">오시는 길</a></li>
    </ol>
    </section>`
}
function journalActions(){
  $$('[data-story]').forEach((btn,i)=>btn.addEventListener('click',()=>{
    $$('[data-story]').forEach(el=>el.setAttribute('aria-pressed',el===btn));
    $('#walkPlan').innerHTML=dayPlan(i);
  }));
}

function rateRows(season,plan,arrival){
  return nights.map((n,i)=>{
    const cross=arrival && stayQuote(arrival,i)?.mixed;
    const label=cross?'시즌 교차, 별도 문의':season===2?'요금 별도 문의':amt(season,i)+' · '+per(season,i);
    return `<button type="button" data-plan="${i}" aria-pressed="${plan===i}" aria-label="${n}박 · ${label}">${n}박</button>`;
  }).join('');
}

function savingMarkup(c){
  // 성수기(6~8월)는 금액과 절약 문구를 보여 주지 않고 문의로 안내한다.
  if(c.s===2)return '<div class="stayPrice"><strong>성수기 요금 별도 문의</strong></div><div class="priceNote">6~8월은 일정에 따라 요금이 달라져요. 카카오톡으로 문의해 주세요.</div>';
  if(c.mixed)return '<div class="stayPrice"><strong>요금 별도 문의</strong></div><div class="priceNote">두 시즌에 걸친 일정입니다.</div>';
  let note='';
  if(c.missing)note='<div class="priceNote">일반 요금은 문의 시 안내해 드려요.</div>';
  else if(c.delta<=0)note=`<div class="priceNote">${benefitText(c)}</div>`;
  else note=`<div class="staySaving"><strong>${c.from?'최대':'총'} ${shortMoney(c.delta)} 절약</strong><span>(${originalNightText(c)})</span></div>`;
  return `<div class="stayPrice"><strong>총 ${shortMoney(c.total)}${plus(c.s,c.p)}</strong><span>${per(c.s,c.p)}</span></div>${note}`;
}

function comparisonTerms(){
  return `<dialog id="rateInfo" aria-labelledby="rateInfoTitle">
    <div class="dialogHead"><h2 id="rateInfoTitle">요금 안내</h2><button class="x" type="button" data-close aria-label="닫기"></button></div>
    <p>디럭스 더블 마운틴 · 1실 2인 기준</p>
    <div class="seasonMatrix"></div>
    <p class="rateReference"></p>
    <div class="compareBreakdown"></div>
    <div class="rateRules">
      <p>관리비 포함 · 보증금 없음 · 주 1회 청소</p>
      <p>직접 예약 시 입실 당일 전액 결제합니다. 두 시즌에 걸친 일정은 별도 문의해 주세요.</p>
    </div>
    <details class="rateBasis"><summary>일반 요금 비교 기준<i aria-hidden="true"></i></summary>
      <p><a href="https://www.wavestayg.com/rooms/" target="_blank" rel="noopener">공식 객실 요금표</a>에서 같은 날짜의 일반 요금을 합산했습니다. 공휴일 전날 할증과 추가 할인은 제외합니다.</p>
      <table aria-label="일반 예약 1박 요금, 원 단위"><thead><tr><th scope="col">적용일</th><th>일~목</th><th>금</th><th>토</th></tr></thead>
      <tbody>${tariffRows.map(t=>`<tr><th scope="row">${t.label.replace(' (',' <span>(').replace(')',')</span>')}</th>${t.rates.map(v=>`<td>${v.toLocaleString('ko-KR')}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p>단위는 원입니다. 1박 평균과 1박당 차액은 원 단위로 반올림합니다. 예약 시점과 잔여 객실에 따라 실제 요금은 달라질 수 있습니다.</p>
    </details>
  </dialog>`;
}
function matrixMarkup(season,plan,arrival){
  return `<table aria-label="${seasons[season]} 기간별 요금">
    <thead><tr><th scope="col">${seasons[season]}</th><th scope="col">1박 평균</th><th scope="col">총 숙박비</th></tr></thead>
    <tbody>${nights.map((n,i)=>{
      const cross=arrival&&stayQuote(arrival,i)?.mixed;
      return `<tr${i===plan?' class="chosen"':''}><th scope="row">${n}박</th>${cross?'<td colspan="2">시즌 교차 · 별도 문의</td>':`<td>${daily(fees[season][i],n)}${plus(season,i)}</td><td>${amt(season,i)}</td>`}</tr>`;
    }).join('')}</tbody></table>`;
}
function welcomeGifts(){
  const gifts=[
    ['keyboard','키보드','3만 원 상당','모든 예약 · 재고 소진 시까지','기본 증정'],
    ['eggs','계란 6구','7박 · 14박 · 30박','모든 예약에 제공','기본 증정'],
    ['porcelain','청송백자 물잔','추첨 당첨자에게 증정','재고 소진 시까지','추첨 증정'],
    ['cosmetics','화장품 세트','3만 원 상당','재고 소진 시까지','한정 증정']
  ];
  return `<section id="gift" aria-labelledby="giftTitle">
    <div class="wrap">
      <div class="sub">WELCOME GIFTS</div>
      <h2 id="giftTitle">일주일만 머물러도, <em>선물이 기다려요.</em></h2>
      <p>7박·14박·30박 모두 계란 6구를 드려요. 키보드는 재고 소진 시까지 함께 드려요.</p>
      <ul class="giftList">${gifts.map(([img,label,detail,condition,tag])=>`<li class="item-${img}">
        <div class="productImg">${photo(img)}<span>${tag}</span></div>
        <h3>${label}</h3>
        <strong>${detail}</strong><small>${condition}</small>
      </li>`).join('')}</ul>
      <div class="giftAction"><div><p>키보드·화장품 세트·청송백자 물잔은 각 품목의 재고가 소진되면 증정이 종료됩니다.</p>
        <small>키보드·계란·화장품 세트 사진은 연출 이미지입니다.</small></div>
        <button class="cta giftBtn" data-ask id="giftChoice">예약 문의하기</button>
      </div>
    </div>
  </section>`;
}
