const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const F=document.documentElement.dataset.page==='final';
const type = F ? null : new URLSearchParams(location.search).get('v');
const A=F||(type!=='b'&&type!=='c'),B=type==='b',C=type==='c';
const official='https://www.wavestayg.com/', kakaoChannel='https://pf.kakao.com/_UuiJX/friend', phone='010-8064-0076',email='wavestayg0901@gmail.com';
const paths={
phone:'<path d="M4 3h4l2 5-2.4 2.2a15 15 0 0 0 6.2 6.2L16 14l5 2v4a2 2 0 0 1-2 2C10.5 21.2 2.8 13.5 2 5a2 2 0 0 1 2-2Z"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3 10h18M7.5 14h1M12 14h1M16.5 14h.2M7.5 17h1M12 17h1"/>',
pin:'<path d="M19.5 10c0 5.2-7.5 12-7.5 12S4.5 15.2 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.6"/>',
bed:'<path d="M2 20v-6c0-1 .8-2 2-2h16c1.2 0 2 1 2 2v6M2 17h20M4 12V6c0-1.2.8-2 2-2h12c1.2 0 2 .8 2 2v6M6.5 12V9.5c0-.8.6-1.5 1.5-1.5h2.5c.9 0 1.5.7 1.5 1.5V12 9.5c0-.8.6-1.5 1.5-1.5H16c.9 0 1.5.7 1.5 1.5V12"/>',
egg:'<path d="M16 14.5c0 4.3-3 7-7 7s-7-2.7-7-7C2 10.7 5.7 3 9 3s7 7.7 7 11.5Z"/><path d="M13.3 5.5C14 4 15 3 16 3c2.6 0 6 7.3 6 11.5 0 4.3-2.9 7-6.3 7a6 6 0 0 1-3.2-.9M5.5 14.5c0-1.2.3-2.4.8-3.4"/>',
spark:'<path d="M9.5 3C8.5 10 8 11 2 12.5 8 14 8.5 15 9.5 22c1-7 1.5-8 7.5-9.5C11 11 10.5 10 9.5 3Zm9-2c-.4 3.7-.8 4.2-4 5 3.2.8 3.6 1.3 4 5 .4-3.7.8-4.2 4-5-3.2-.8-3.6-1.3-4-5ZM19 16v5m-2.5-2.5h5"/>',
pan:'<path d="M2 12h15v1c0 4-2.3 6-5 6H7c-2.6 0-5-2-5-6v-1Zm15 0 5-4M6 8c1-2-2-2 0-5m4 5c1-2-2-2 0-5m4 5c1-2-2-2 0-5"/>',
wave:'<path d="M2 11c3 0 3 2 6 2s3-2 6-2 4.5 2 8 2M2 16c3 0 3 2 6 2s3-2 6-2 4.5 2 8 2M6 9a5.5 5.5 0 1 1 11 0"/>',
money:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m7 8 2.4 8L12 8l2.6 8L17 8M6 12h12"/>',
menu:'<path d="M2.5 6h19m-19 6h19m-19 6h19"/>',
copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
check:'<path d="m4 13 5 5L20 6"/>',
left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
expand:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>'};
function icon(k){return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[k]}</svg>`}
const logo=`<a class="brand" href="/" aria-label="웨이브 스테이지 양양 공식 홈페이지로"><img src="assets/wave-stay-g.webp" width="2048" height="1174" alt="WAVE STAY-G"></a>`;
const siteLink=(suffix,label)=>`<a href="${official+suffix}" target="_blank" rel="noopener">${label}</a>`;
const nav=F?`<a href="#rates">숙박 요금</a><a href="#gift">예약 선물</a><a href="#day">양양의 하루</a><a href="#room">객실</a><a href="#nearby">관광·맛집</a><a href="#book">예약 안내</a>`:`<a href="#top">한 달 살기</a>${B?'<a href="#rates">숙박 요금</a><a href="#room">객실 소개</a>':'<a href="#room">객실 소개</a><a href="#rates">숙박 요금</a>'}<a href="#guide">이용 안내</a><a href="#location">오시는 길</a>`;
const head=`<header>${logo}<nav id="nav">${nav}</nav><div class="tools"><button class="contact" data-ask>${icon('phone')}예약 문의</button><button aria-label="메뉴 열기" aria-controls="nav" aria-expanded="false" class="menu">${icon('menu')}</button></div></header>`;
const photos={keyboard:'분홍색 바탕에 흰색과 하늘색 키캡을 조합한 긱스타 키보드 연출 이미지',cosmetics:'디마프 세럼과 앰플, 크림 세트 연출 이미지',porcelain:'아래쪽에 파란 두 줄이 둘러진 흰색 청송백자 물잔',dawn:'아이보리 재킷과 푸른 목도리 차림으로 해 뜨는 겨울 바닷가를 걷는 여행자 연출 이미지',balcony:'객실 발코니에서 본 풍경 · 실제 전망은 객실마다 다릅니다',room:'디럭스 더블 마운틴 · 창가와 더블 침대',kitchen:'디럭스 더블 마운틴 · 실내 주방',day:'동해와 웨이브 스테이지 전경',hotel:'죽도해변 앞 웨이브 스테이지',coast:'하늘에서 바라본 죽도해변 일대',night:'해가 진 후의 웨이브 스테이지',rooftop:'루프탑 테라스에서 바라본 바다',surf:'바다 위에서 파도를 기다리는 서퍼 연출 이미지',eggs:'계란 6구 연출 이미지'};
const photo=(name,cls='',lazy=true)=>`<img src="assets/${name}.webp" alt="${photos[name]}" class="${cls}" ${lazy?'loading="lazy"':'fetchpriority="high"'}>`;
const action=(text,cls='')=>`<button class="cta ${cls}" data-ask>${icon('cal')}${text}</button>`;
const rateLink=label=>`<a class="cta rateLink" href="#rates">${icon('cal')}${label}</a>`;
const arrows=`<button data-turn="-1" aria-label="이전 사진">${icon('left')}</button><button data-turn="1" aria-label="다음 사진">${icon('right')}</button>`;
const benefits=[['bed','객실','디럭스 더블 마운틴'],['pan','객실 내 취사','간단한 요리 가능'],['spark','정기 청소','주 1회 포함'],['egg','예약 선물','계란 6구 외']];
const perks=`<div class="perks">${benefits.map(([k,label,v])=>`<div>${F&&k==='egg'?'<a href="#gift">':''}${icon(k)}<div><small>${label}</small><strong>${v}</strong></div>${F&&k==='egg'?'</a>':''}</div>`).join('')}</div>`;
const introA=`<section class="mainHero" data-gallery="surf,hotel,night">
<div class="visual">${photo('surf','',false)}</div>
${head}
<div class="heroContent wrap"><div class="eyebrow">YANGYANG &nbsp; LONG STAY</div>
<h1>파도 곁에서,<br>양양 한 달 살기</h1>
<p>비수기(11~3월) 30박 70만 원<span></span>2인 기준 · 관리비 포함</p>
${rateLink('기간별 요금 보기')}
</div>
<div class="heroFoot wrap"><div class="slideControl"><span class="counter" aria-live="polite">01</span><div class="progress"><i></i></div><span>03</span>${arrows}</div>
<a class="locator" href="#location">${icon('pin')}양양 죽도해변</a></div>
</section>${perks}`;
const life=`<section class="life section wrap">
<div class="sub">A DAY IN YANGYANG</div><h2>양양에서 보내는 하루</h2>
<div class="moments">${(F?[
['rooftop','Dawn','21층에서 맞는 첫 햇살','프런트에서 내일의 일출 시각을 확인해 두세요. 아침엔 21층 루프탑에서 동해 위로 떠오르는 해를 만나 보세요.'],
['hotel','Noon','점심 후엔 죽도해변 산책','숙소에서 걸어서 약 3분이면 모래사장에 닿아요. 파도를 타는 서퍼들을 구경하며 해변을 따라 걸어 보세요.'],
['night','Dusk','불이 켜질 무렵, 숙소로','동산항에 하나둘 불이 켜지면 방으로 돌아와 작은 주방에서 저녁을 준비해 보세요.']
]:[
['hotel','08:00','아침은 죽도해변에서','숙소에서 걸어서 약 3분. 가벼운 옷차림으로 모래사장을 따라 걸어보세요.'],
['room','14:00','오후엔 창가에 앉아','산이 보이는 방으로 돌아와 책을 펼칩니다. 조금 늦은 낮잠도 좋은 계획이죠.'],
['rooftop','18:00','하루의 끝은 루프탑에서','해가 질 무렵 21층으로 올라가 보세요. 동산항에 하나둘 불이 켜집니다.']
]).map(([pic,time,label,body])=>`<article><figure>${photo(pic)}<span>${time}</span></figure><h3>${label}</h3><p>${body}</p></article>`).join('')}</div></section>`;
function gallery(piclist,first=false,caption=null){
const l=piclist.split(',');
return `<div class="gallery" data-gallery="${piclist}"><div class="frame"><div class="visual">${photo(l[0],'',!first)}</div>
<div class="gcontrols">${arrows}</div><span class="gcount"><b class="counter">1</b> / ${l.length}</span><button data-full aria-label="사진 확대">${icon('expand')}</button></div>
${caption?`<p class="caption" aria-live="polite" aria-atomic="true">${caption(l[0])}</p>`:''}
<div class="thumbs">${l.map((p,i)=>`<button aria-label="${photos[p]}" data-slide="${i}" aria-pressed="${i===0}">${photo(p)}</button>`).join('')}</div></div>`;
}
const introB=`${head}<section id="rates" class="bintro wrap">
<div class="bphotos">${gallery('room,kitchen,hotel,rooftop,night',true)}<p>객실 사진은 대표 이미지로, 객실에 따라 전망이 달라집니다.</p></div>
<div class="pick"><div class="sub">${icon('pin')}강원 양양 · 죽도해변</div><h1>양양 한 달 살기</h1><p class="desc">디럭스 더블 마운틴 · 2인 기준</p>
<div class="seasons" role="group" aria-label="시즌 선택">${seasons.map((s,i)=>`<button data-season="${i}">${s}<small>${months[i]}</small></button>`).join('')}</div>
<div class="plans" role="group" aria-label="숙박 기간 선택"></div>
<div class="included">${icon('check')}관리비 포함 <span>보증금 없음</span><span>주 1회 청소</span></div>
<button class="cta confirm" data-ask></button>
<p class="hint">시즌이 바뀌는 일정은 별도 문의해 주세요.</p></div></section>`;
const eggArt=`<svg viewBox="0 0 150 150" class="seal" aria-hidden="true">
<defs><path id="curve" d="M75,75m-54,0a54,54 0 1,1 108,0a54,54 0 1,1 -108,0"/></defs>
<circle cx="75" cy="75" r="73" fill="#fff4b2" stroke-width="2"/><text stroke="none" fill="currentColor" font-family="Arial,sans-serif" font-weight="bold" font-size="14.2" letter-spacing="2.4"><textPath href="#curve" textLength="336">LONG STAY  ✳  6 EGGS  ✳  </textPath></text>
<path fill="white" stroke-width="2" d="M37 77c0-10 13-15 16-24 5-15 24-21 34-8 10 14 22 6 26 28 5 23-12 19-23 31-14 15-27-1-34-3-15-3-19-14-19-24Z"/>
<circle cx="76" cy="76" r="20" fill="#ffb524" stroke-width="2"/><path d="M69 72v4m13-4v4m-12 5q6 7 12 0" stroke-width="2.8"/></svg>`;
const introC=`${head}<section class="cintro wrap"><div class="ccopy"><div class="sub">WAVE STAY-G &nbsp; · &nbsp; LONG STAY</div><h1>양양에서 한 달,<br>계란은 <span>6구.<svg viewBox="0 0 200 18" preserveAspectRatio="none"><path d="M2 14Q90 -4 198 9M48 16Q99 6 178 11" stroke-width="4"/></svg></span></h1>
<p>7박·14박·30박 모두 계란 6구를 드려요. 키보드는 재고 소진 시까지 함께 드려요.<br>내 방 주방에서 아침을 직접 만들어 보세요.</p>
${rateLink('한 달 살기 요금 보기')}</div>
<div class="eggpic">${photo('eggs','',false)}${eggArt}</div>
</section><div class="ribbon"><span>비수기 30박 70만 원</span><i>✳</i><span>관리비 포함</span><i>✳</i><span>2인 기준</span><i>✳</i><span>객실 취사 가능</span></div>`;
const eggTips=`<section class="recipe wrap"><div class="sub">MORNING MENU</div><h2>내일 아침엔 뭘 해 먹을까요?</h2><p>계란 6구로 시작하는 양양의 아침. 그날의 기분에 맞춰 골라보세요.</p>
<div class="options">${['간장계란밥','치즈 오믈렛','계란 샌드위치'].map((x,i)=>`<button data-recipe="${i}" aria-pressed="${i===0}">${x}</button>`).join('')}</div>
<p class="tips" aria-live="polite"></p>
<small>모든 장기 숙박 예약에 계란 6구를 드립니다. 조식 서비스와 다른 식재료는 포함되지 않습니다.</small></section>`;

function roomBlock(){return `<div class="roomBg"><section class="room wrap section" id="room">
<div class="roomCopy"><div class="sub">DELUXE DOUBLE MOUNTAIN</div>
<h2>${C?'아침을 차릴 수 있는 방':B?'한 달간 머물 공간':'산을 바라보는 방'}</h2>
<p>디럭스 더블 마운틴은 더블 침대 한 개와 작은 주방, 창가 테이블을 갖춘 2인 객실입니다.</p>
<dl><div><dt>객실</dt><dd>23㎡ · 마운틴뷰 · 2인 기준</dd></div><div><dt>생활 시설</dt><dd>취사 가능 · 전자레인지 · 시스템 에어컨</dd></div>
<div><dt>청소</dt><dd>주 1회 청소와 침구류 교체</dd></div><div><dt>부대시설</dt><dd>투숙객 무료 주차 · 21층 루프탑</dd></div></dl>
<p class="small">객실에 따라 전망과 내부 배치가 다를 수 있습니다.</p>
</div>
${B?`<div class="solo">${photo('kitchen')}</div>`:gallery(C?'kitchen,room':'room,kitchen')}
</section></div>`}
const eggBonus=`<section class="bonus wrap">${photo('eggs')}<div><div class="sub">WELCOME GIFTS</div><h2>키보드와 계란 6구</h2><p>7박, 14박, 30박 모두 계란 6구를 드려요. 3만 원 상당의 키보드는 모든 예약에 재고 소진 시까지 드려요.<br>3만 원 상당의 화장품 세트는 재고가 있는 동안 드립니다. 청송백자 물잔은 소진 시까지 추첨으로 드려요.</p><small>조식 서비스는 포함되지 않습니다.</small></div></section>`;
const rates=`<section class="pricing section wrap" id="rates"><div class="sub">LONG STAY RATES</div>
<h2>기간별 숙박 요금</h2><p>객실 1실 · 2인 기준 · 관리비 포함</p>
<div class="tablebox"><table><thead><tr><th scope="col">시즌</th>${nights.map(n=>`<th scope="col">${n}박</th>`).join('')}</tr></thead>
<tbody>${seasons.map((s,i)=>`<tr><th scope="row">${s}<small>${months[i]}</small></th>${nights.map((n,p)=>`<td><button class="cell" data-price="${i},${p}" aria-label="${s} ${n}박 ${amt(i,p)} 선택">${fees[i][p]/10000}만 원${plus(i,p)?'<em>부터</em>':''}<small>${per(i,p)}</small></button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="rateEnd"><div><small>희망하는 요금을 선택하세요. 시즌이 바뀌는 일정은 별도 문의해 주세요.</small><strong id="chosen" aria-live="polite"></strong></div>${action('이 조건으로 문의하기')}</div></section>`;
const faqData=[
['예약과 결제는 어떻게 하나요?','희망 입실일과 숙박 기간, 인원을 알려주시면 객실과 최종 금액을 확인해 드립니다. 직접 예약은 별도 보증금 없이 체크인 시 숙박비 전액을 결제합니다. 예약 플랫폼을 이용한 경우 해당 채널의 결제 조건이 적용됩니다.'],
['숙박 중에 시즌이 바뀌면 요금은 어떻게 되나요?','한 시즌에 모두 포함되는 숙박은 해당 시즌의 요금표를 따릅니다. 두 시즌에 걸치는 일정은 예약 전에 최종 요금을 별도로 확인해 주세요. 성수기 30박 요금은 330만 원부터입니다.'],
['청소와 수건, 침구는 어떻게 관리하나요?','주 1회 정기 청소 때 린넨을 교체하고 비품을 보충합니다. 추가 청소는 회당 2만 원이며, 정기 청소 외에는 비품을 무료로 제공하지 않습니다. 쓰레기는 직접 분리배출해 주세요.'],
['취사할 수 있나요? 계란은 몇 박부터 받나요?','한 달 살기 객실은 취사할 수 있습니다. 필요한 조리도구의 구비 여부는 예약 전에 확인해 주세요. 7박, 14박, 30박 모두 계란 6구를 드립니다. 조식 서비스는 포함되지 않습니다.'],
['예약하면 사은품을 모두 받을 수 있나요?','계란 6구는 7박, 14박, 30박 모두 드립니다. 3만 원 상당의 키보드도 모든 예약에 기본으로 드리며, 재고 소진 시 증정이 종료됩니다. 3만 원 상당의 화장품 세트는 재고가 있는 동안 드리고, 청송백자 물잔은 소진 시까지 추첨으로 드려요.'],
['주차와 반려동물 동반이 가능한가요?','투숙객은 전용 주차장을 무료로 이용할 수 있습니다. 객실에는 반려동물을 동반할 수 없습니다.'],
['입실과 퇴실 때 어떤 점을 확인하나요?','입실과 퇴실 때 시설과 비품 상태를 확인하고 기록합니다. 객실은 금연이며 흡연 등으로 객실이 오염되면 청소비 20만 원이 청구됩니다. 시설이나 비품을 파손하면 수리 또는 교체 비용이 청구될 수 있습니다.'],
['중간에 퇴실하면 환불받을 수 있나요?','중도 퇴실 시 남은 기간의 환불이 제한될 수 있습니다. 관련 기준과 예약 채널의 취소·환불 정책이 우선 적용되므로 예약 확정 전에 해당 조건을 확인해 주세요.']
];
const drifterPhone='0507-1457-9310';
if(F)faqData.splice(4,0,
['카페와 서핑 강습 혜택은 어떻게 받나요?', `카페에서는 결제 전 웨이브스테이지 숙박을 인증하시면 10% 할인을 받으실 수 있어요.<br>서핑 강습은 <a class="faqDrifter" href="tel:${drifterPhone}">드리프터 양양(${drifterPhone})</a>에 직접 문의해 주세요. “웨이브스테이지 투숙객입니다”라고 말씀하시면 강습 일정과 제휴 요금을 안내받으실 수 있어요.`]);
const guide=`<section class="guide wrap section" id="guide"><div><div class="sub">STAY GUIDE</div><h2>예약 전 이용 안내</h2><p>직접 예약은 보증금 없이<br>체크인 시 전액 결제합니다.</p></div>
<div class="questions">${faqData.map(([q,a])=>`<details><summary>${q}<i></i></summary><p>${a}</p></details>`).join('')}</div></section>`;
const locationSection=`<section class="location" id="location">${photo('day')}<div><div class="sub">LOCATION</div><h2>죽도해변까지 걸어서 약 3분</h2><p>강원특별자치도 양양군 현남면 동산큰길 17-5</p><div class="loclinks">${siteLink('location/','지도와 교통편 보기')}${siteLink('facilities/','부대시설 보기')}</div></div></section>`;
const footer=`<section class="end"><div class="wrap"><div><h2>언제 양양에 오실 건가요?</h2><p>희망 일정을 알려주시면 객실과 요금을 확인해 드립니다.</p></div>${action('예약 가능 일정 문의')}</div></section>
<footer><div class="wrap"><div>${logo}<p>주식회사 스테이지 &nbsp; 대표 이시형<br>강원 양양군 현남면 동산큰길 17-5</p></div>
<div class="contacts"><a href="tel:${phone}">${phone}</a><span>매일 09:00–19:00</span><a href="mailto:${email}">${email}</a></div>
<div class="siteLinks">${siteLink('','공식 홈페이지')}${siteLink('rooms/','전체 객실')}${siteLink('contact/','문의처')}</div></div></footer>
<div class="fixedCTA"><a href="#rates">요금 보기</a>${action('예약 문의')}</div>`;
const boxes=`<dialog id="inquiry"><div class="dialogHead"><h2>한 달 살기 예약 문의</h2><button class="x" data-close aria-label="닫기"></button></div>
<p>일정을 고르면 문의 문구가 완성됩니다. 전화나 이메일로 객실과 최종 요금을 확인해 주세요.</p>
<div class="inputs"><label>입실 희망일<input type="date" id="date"></label><label>숙박 기간<select id="duration"><option value="0">7박</option><option value="1">14박</option><option value="2">30박</option></select></label><label>인원<select id="people"><option>1인</option><option selected>2인</option></select></label></div>
<div class="quote" aria-live="polite"></div>
<textarea readonly id="message" aria-label="문의 문구"></textarea>
<button id="copy" class="cta">${icon('copy')}문의 문구 복사</button>
<div class="direct"><a href="tel:${phone}">${icon('phone')}전화하기</a><a id="mail" href="mailto:${email}">${icon('mail')}메일 작성</a></div>
<div class="help"><a href="tel:${phone}">${phone}</a> · 매일 09:00–19:00<br><a href="mailto:${email}">${email}</a></div>
<small>문의만으로 예약이 확정되지 않습니다. 직접 예약 시 보증금 없이 체크인할 때 숙박비 전액을 결제합니다.</small></dialog>
<dialog id="album"><button class="x" data-close aria-label="닫기"></button><div class="visual"></div><div class="largeBtns">${arrows}</div><p aria-live="polite"></p></dialog>`;
document.body.className=F?'a final journal':A?'a':B?'b':'c';
document.body.innerHTML=F?makeFinalPage():(A?introA+life+roomBlock()+eggBonus+rates:B?introB+roomBlock()+eggBonus:introC+eggTips+roomBlock()+rates)+guide+locationSection+footer+boxes;
let season=0,plan=2;
function update(){
if(B){
$$('[data-season]').forEach((b,i)=>b.setAttribute('aria-pressed',i===season));
$('.plans').innerHTML=nights.map((n,i)=>`<button class="plan" data-plan="${i}" aria-pressed="${plan===i}"><i></i><span>${n}박</span><strong>${amt(season,i)}<small>${per(season,i)}</small></strong></button>`).join('');
$('.confirm').innerHTML=icon('cal')+nights[plan]+'박 · '+amt(season,plan)+' 문의하기';
$$('[data-plan]').forEach((b,i)=>b.onclick=()=>{plan=i;update();$$('[data-plan]')[i].focus({preventScroll:true})});
}else{
$$('[data-price]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.price===season+','+plan));
$('#chosen').textContent=seasons[season]+' '+nights[plan]+'박 · '+amt(season,plan)+' ('+per(season,plan)+')';
}}
if(!F)update();
if(!F)$$('[data-season]').forEach((b,i)=>b.onclick=()=>{season=i;update()});
$$('[data-price]').forEach(b=>b.onclick=()=>{[season,plan]=b.dataset.price.split(',').map(Number);update()});
function closeMenu(){ $('#nav').classList.remove('shown');$('.menu').setAttribute('aria-expanded',false);$('.menu').setAttribute('aria-label','메뉴 열기');$('.menu').innerHTML=icon('menu')}
$('.menu').onclick=()=>{
if($('#nav').classList.contains('shown'))closeMenu();
else{$('#nav').classList.add('shown');$('.menu').setAttribute('aria-expanded',true);$('.menu').setAttribute('aria-label','메뉴 닫기');$('.menu').innerHTML='<span class="x"></span>'}};
document.addEventListener('click',e=>{if($('#nav').classList.contains('shown')&&!e.composedPath().includes($('.menu')))closeMenu()});
const recipes=['따뜻한 밥에 반숙 계란을 올리고 간장과 참기름을 조금씩 더해요.','달걀물을 약한 불에서 익히다가 가운데 치즈를 놓고 반으로 접어요.','삶은 계란을 으깨 마요네즈와 섞고, 소금으로 간한 뒤 식빵 사이에 채워요.'];
if(C){$$('[data-recipe]').forEach((b,i)=>b.onclick=()=>{$$('.options button').forEach(o=>o.setAttribute('aria-pressed',o===b));$('.tips').textContent=recipes[i]});$('.tips').textContent=recipes[0]}
let expanded;
const album=$('#album');
function refreshAlbum(){
  const name=expanded.images[expanded.index];
  const counter=`${expanded.index+1} / ${expanded.images.length}`;
  $('#album .visual').innerHTML=photo(name,'',false);
  if(F) $('#album p').innerHTML=roomCaption(name,counter);
  else $('#album p').textContent=photos[name]+'　'+counter;
}
$$('[data-gallery]').forEach(g=>{
const card=g.classList.contains('postcard'), hero=card||g.classList.contains('mainHero');
const state={images:g.dataset.gallery.split(','),index:0};
state.change=idx=>{
state.index=(idx+state.images.length)%state.images.length;
const name=state.images[state.index];
const img=g.querySelector('.visual img');
img.src='assets/'+name+'.webp';img.alt=photos[name];
if(card)g.querySelector("figcaption").textContent=({dawn:"겨울 해맞이 · 연출 이미지",hotel:"웨이브 스테이지 양양",room:"디럭스 더블 마운틴",night:"동산항의 밤"})[name];
if(F&&!hero) g.querySelector('.caption').innerHTML=roomCaption(name);
g.querySelector('.counter').textContent=String(state.index+1).padStart(hero?2:1,'0');
if(hero){g.querySelector('.progress i').style.transform='translateX('+100*state.index+'%)';g.dataset.show=name}
g.querySelectorAll('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',i===state.index));
if(album.open)refreshAlbum();
};
g.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>state.change(state.index+Number(b.dataset.turn)));
g.querySelectorAll('[data-slide]').forEach((b,i)=>b.onclick=()=>state.change(i));
if(!hero){g.querySelector('[data-full]').onclick=g.querySelector('.visual').onclick=()=>{expanded=state;refreshAlbum();album.showModal()}};
let x,y;
g.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
g.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)*1.5)state.change(state.index+(dx>0?-1:1))},{passive:true});
});
$$('#album [data-turn]').forEach(b=>b.onclick=()=>expanded.change(expanded.index+Number(b.dataset.turn)));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();if(!album.open)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight')expanded.change(expanded.index+(e.key==='ArrowLeft'?-1:1))});
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
if(F){bindFinalPage()}else{
const dateInput=$('#date'),duration=$('#duration'),people=$('#people'),message=$('#message'),copy=$('#copy');
dateInput.min=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
function setQuote(){
const index=Number(duration.value),n=nights[index],date=dateInput.value;
const valid=dateInput.validity.valid;
const q=date&&valid?stayQuote(date,index):null;
const when=q?date+' 입실, '+q.end+' 퇴실':seasons[season]+' ('+months[season]+') · 입실일 미정';
const price=!valid?'입실일을 확인해 주세요':q?q.price:amt(season,index);
$('.quote').innerHTML=`<span>${q?'퇴실 '+q.end:seasons[season]+' 기준'} · ${n}박</span><strong>${price}</strong><small>${q?.mixed?'두 시즌에 걸친 일정입니다. 최종 요금을 문의해 주세요.':'관리비 포함 · 객실 1실'}</small><small>계란 6구 기본 증정 · 키보드는 재고 소진 시까지</small>`;
message.value=valid?`안녕하세요. 양양 웨이브 스테이지 장기 숙박 문의드립니다.\n${when} / ${n}박 / ${people.value}\n디럭스 더블 마운틴 1실 예약 가능 여부와 최종 요금, 취소·환불 조건을 알려주세요.`:'오늘 이후의 입실일을 선택해 주세요.';
copy.disabled=!valid;$('#mail').hidden=!valid;
$('#mail').href='mailto:'+email+'?subject='+encodeURIComponent('양양 웨이브 스테이지 '+n+'박 숙박 문의')+'&body='+encodeURIComponent(message.value);
copy.innerHTML=icon('copy')+'문의 문구 복사';
}
[dateInput,duration,people].forEach(el=>el.addEventListener('input',setQuote));
$$('[data-ask]').forEach(b=>b.onclick=()=>window.open(kakaoChannel,'_blank','noopener'));
copy.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(message.value);ok=true}catch{message.focus();message.select();try{ok=document.execCommand('copy')}catch{}}
copy.innerHTML=ok?icon('check')+'복사했습니다':'선택된 문구를 직접 복사해 주세요'};
}
function sticky(){
 const box=$('.rateEnd .cta, .confirm').getBoundingClientRect();
 const inlineVisible=F?$$('.confirm,.giftBtn,.heroContent .cta,.localActions').some(b=>{const r=b.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}):box.bottom>0&&box.top<window.innerHeight;
 $('.fixedCTA').classList.toggle('on',!inlineVisible&&window.scrollY>420&&$('.end').getBoundingClientRect().top>window.innerHeight-64);
}
if(F&&location.hash) {
 const target=document.getElementById(location.hash.slice(1));
 if(target)window.addEventListener('load',()=>target.scrollIntoView({behavior:'instant'}),{once:true});
}
window.addEventListener('scroll',sticky,{passive:true});window.addEventListener('resize',sticky);sticky();

