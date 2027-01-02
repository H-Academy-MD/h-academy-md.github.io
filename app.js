/* H-스토어 · H-펀딩랩 — H-ACADEMY MD 과정 2기 (수업 연습용) */
(() => {
'use strict';
const C = window.HCFG;
const DEMO = !C.API;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => (+n || 0).toLocaleString('ko-KR') + '원';
const FAIRNOTE = '<p class="cap fairnote">※ 같은 기기에서 새 창 · 시크릿 창을 반복한 접속은 자동으로 걸러져 집계에서 빠집니다.</p>'; // 12/12 사용자 — 경고 문구(억제)

const num = s => +String(s ?? '').replace(/[^0-9.-]/g, '') || 0;
const safeUrl = u => (/^(https:\/\/|img\/)/.test(String(u || '')) ? String(u) : '');
const ss = { get: k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const CATC = { '패션': '#5B6B8C', '뷰티': '#B5577B', '식품': '#C27C2C', '리빙': '#3C8C6E', '잡화': '#7A6A55', '가전': '#4D5B66' };
const isExtra = t => /^[1-9][ab]$/.test(String(t || ''));
const baseTeam = t => String(t || '').replace(/[ab]$/, '');
const teamInfo = t => t === 'ex' ? { t: 'ex', n: '하루온 텀블러', c: '리빙' } : C.TEAMS.find(x => x.t === baseTeam(t));
const teamLabel = t => t === 'ex' ? '예시' : isExtra(t) ? baseTeam(t) + '조 · 추가 ' + (t.slice(-1) === 'a' ? 1 : 2) : t + '조';
const order = t => t === 'ex' ? 9999 : parseInt(t, 10) * 10 + (t.slice(-1) === 'a' ? 1 : t.slice(-1) === 'b' ? 2 : 0);
// 연습 일정은 9개 조 공통(실제 와디즈는 오픈 예약 뒤 '일정' 메뉴에서 정함)
const PRAC = { from: '2026-12-09', to: '2026-12-15', main: '2026-12-16' };
const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/); return m ? m[1] : ''; };
const ytFrame = (u, title) => { if (/^img\/[\w/.-]+\.mp4$/.test(String(u || ''))) return `<video class="vid" src="${esc(u)}" autoplay muted loop playsinline aria-label="${esc(title || '영상')}"></video>`; const id = ytId(u); return id ? `<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(title || '영상')}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>` : ''; };
const SEC3 = [['후킹', '첫 화면 — 무엇을 파는지 1초 안에'], ['제품 소개', '무엇이 좋은지 · 구성'], ['판매 구성', '가격 · 구성 — 약식 시트와 같은 숫자']];
const SEC7 = [
  ['후킹', '첫 화면 — 대표 컷 · 변화 한 문장 · 숫자 하나'], ['공감', '고객 장면 시트의 장면 · 고객이 한 말'],
  ['제품 소개', '무엇이 · 누구에게 · 어떻게 다른지'], ['증명', '과정 · 사람 · 수치(근거 있을 때만)'],
  ['판매 구성', '11/26 판매 구성표 그대로'], ['안심', '배송 일정 · 교환 · 환불 · 문의'], ['행동유도', '마지막 한 문장 + 버튼'],
];

/* ===== 예시(하루온) ===== */
const TXT7 = ['아침에 담은 커피, 점심까지\n아침 7:40, 출근길', '"하나 더 있으면 하나씩 들고 나갈 텐데"\n커피 두 잔 들고 나가다 하나를 흘린 아침', '둘이 하나씩 — 각자 색으로\n하루온 텀블러 500ml · 색상 4종 · 색상을 각각 골라 2개 세트', '만드는 과정과 사용 장면\n공장 · 공정 사진, 보온 시험 성적서, 실제 사용 사진 — 있을 때만 넣기\n아래 영상: 거꾸로 들고 흔들어 보기(예시 그림 — 실제로는 직접 찍은 누수 시험 영상)', '원하는 만큼 골라 담기\n첫 판매 2개 세트 53,900원(30세트 한정) · 기본 1개 29,900원 · 묶음 2개 세트 57,900원 · 한정 블루 2개 + 빨대 57,900원', '받아 보고 마음에 안 들면 7일 안에\n무료배송 · 받은 날부터 7일 안에 교환 · 환불', '지금 장바구니에 담아 두세요\n첫 판매 2개 세트 53,900원 · 30세트 한정'];
const TXT7F = ['오픈 후 7일 안에 발송\n무료배송 · 받은 날부터 7일 안에 교환 · 환불', '지금 알림 신청하면 첫 판매 가격으로\n2개 세트 53,900원 · 30세트 한정'];
const EX_STORE = {
  cat: '생활/건강 > 주방용품 > 텀블러', catShort: '리빙', name: '하루온 보온 보냉 텀블러 500ml 2개 세트', brand: '하루온 키친',
  preorder: '설정안함', price: 29900, discOn: '설정안함', vat: '과세상품', stock: 300, optUse: '설정함', optType: '단독형', optName: '구성', optDirect: '설정안함',
  options: [{ name: '첫 판매 가격 · 둘이 쓰는 2개 세트 (30세트 한정)', add: 24000, stock: 30 }, { name: '기본 · 텀블러 1개', add: 0, stock: 90 }, { name: '묶음 · 2개 세트', add: 28000, stock: 25 }, { name: '한정 · 블루 2개 세트 + 빨대', add: 28000, stock: 50 }],
  thumb: 'img/ex/thumb_ex2.jpg?v=2', extra: ['img/ex/x1.jpg?v=2', 'img/ex/x2.jpg?v=2', 'img/ex/x3.jpg?v=2', 'img/ex/x4.jpg?v=2'],
  // 1~5구간은 두 사이트 공통, 안심 · 행동유도는 H-스토어용(s6 · s7)과 H-펀딩랩용(d6 · d7)을 따로
  // 예시 사진은 글자 없이 · 문장은 사진 아래 글로 — 12/2부터 안내 기준: 핵심 문장(헤드카피)은 사진에 넣어도 되고 같은 내용을 글로도, 가격 · 구성 · 조건은 글로(실제 와디즈 · 스토어 관행 + 와디즈 가이드 절충) · 1~5구간은 두 사이트 공통, 안심 · 행동유도만 사이트별
  detail: SEC7.map((s, i) => ({ sec: s[0], url: 'img/ex/' + (i < 5 ? 'p' + (i + 1) : 'q' + (i + 1)) + '.jpg?v=3', alt: TXT7[i], video: i === 3 ? 'img/ex/leak.mp4?v=2' : '' })),
  maker: '상품상세 참조', attr: '500ml · 스테인리스 · 4색', kc: 'KC인증 없음', origin: '상품상세 참조', cond: '신상품', adultBuy: '가능', noticeGroup: '주방용품', notice: '상품상세 참조',
  bundle: '가능', shipFee: '무료', island: '설정안함', retFee: 3000, exFee: 6000, asInfo: '상품상세 참조', addonName: '텀블러 세척솔', addonPrice: 2900, review: '텍스트 리뷰 500원', tags: '출근길텀블러, 커플선물, 겨울텀블러', sellerCode: '하루온 키친 · 공급가 12,600', display: '전시중',
};
const EX_FUND = {
  consult: '사용 안 함',
  adAgree: true, introType: '소개 사진', introPics: ['img/ex/p1w.jpg?v=2'], openStory: '프로젝트 스토리 가져옴', type: '펀딩', projIntro: '- 맞벌이 부부가 하나씩 들고 나가도록 텀블러 2개를 한 세트로 처음 공개합니다.\n- 커피 두 잔을 들고 나가다 하나를 흘린 아침에서 시작했습니다.', agree: ['자사몰이나 다른 채널에서 한 번도 판매된 적 없는 리워드예요.', '배송이 완료되고 7일까지 와디즈에서만 리워드를 판매해요.'], goal: 7350000, bizType: '개인', shipType: '배송 있음', adult: '해당 없음',
  title: '하루온 텀블러 2개 세트 — 둘이 쓰는 세트', thumb: 'img/ex/thumb_fx.jpg?v=2', intro: '아침에 담은 커피, 점심까지', cat: '홈 · 리빙', catShort: '리빙', tags: '텀블러, 보온텀블러, 커플텀블러',
  story: SEC7.map((s, i) => ({ sec: s[0], url: 'img/ex/p' + (i + 1) + '.jpg?v=3', alt: i < 5 ? TXT7[i] : TXT7F[i - 5], video: i === 3 ? 'img/ex/leak.mp4?v=2' : '' })),
  rewards: [
    { name: '둘이 쓰는 2개 세트 · 첫 판매 가격', badge: '슈퍼얼리버드', price: 53900, disc: 5900, desc: '텀블러 2개 · 색상 각각 선택 · 먼저 신청한 고객만', limit: 30, opt: '세트 구성' },
    { name: '텀블러 1개', badge: '', price: 29900, disc: 0, desc: '색상 4종 중 선택', limit: 90, opt: '단일 옵션' },
    { name: '2개 세트', badge: '', price: 57900, disc: 1900, desc: '텀블러 2개 · 둘이 하나씩', limit: 25, opt: '세트 구성' },
    { name: '블루 2개 세트 + 빨대', badge: '', price: 57900, disc: 1900, desc: '블루 재고 한정 · 스테인리스 빨대 증정', limit: 50, opt: '옵션 없음' },
  ],
  shipPlan: '오픈 후 7일 안에 발송', shipFee: '무료', refund: '받은 날부터 7일 안에 · 단순 변심은 왕복 배송비 고객 부담', maker: '하루온 키친', sns: 'https://instagram.com/haruon.kitchen',
};

/* ===== 체험 모드 저장소 (API 없을 때) ===== */
const demoDB = {
  load() { try { return JSON.parse(localStorage.getItem('hdemo') || 'null'); } catch (e) { return null; } },
  save(d) { try { localStorage.setItem('hdemo', JSON.stringify(d)); } catch (e) {} },
  get() {
    let d = this.load();
    if (!d) { d = { items: {}, visit: [], alarm: [], cart: [] }; d.items['ex|store'] = { status: '공개', draft: EX_STORE, pub: EX_STORE, note: '' }; d.items['ex|fund'] = { status: '공개', draft: EX_FUND, pub: EX_FUND, note: '' }; this.save(d); }
    return d;
  },
};
function demoApi(a, p) {
  const d = demoDB.get(); const key = p.team + '|' + p.site; const row = d.items[key] || { status: '작성 전', draft: null, pub: null, note: '' };
  const cnt = (k, t) => d[k].filter(r => r.team === t).length;
  const stats = () => { const s = {}; const b = (t, k, ch) => { s[t] = s[t] || { sv: 0, fv: 0, alarm: 0, cart: 0, ch: {} }; s[t][k]++; s[t].ch[ch] = s[t].ch[ch] || { sv: 0, fv: 0, alarm: 0, cart: 0 }; s[t].ch[ch][k]++; }; d.visit.forEach(r => b(r.team, r.site === 'store' ? 'sv' : 'fv', r.ch)); d.alarm.forEach(r => b(r.team, 'alarm', r.ch)); d.cart.forEach(r => b(r.team, 'cart', r.ch)); (d.like || []).forEach(r => { s[r.team] = s[r.team] || { sv: 0, fv: 0, alarm: 0, cart: 0, ch: {} }; const k = r.site === 'fund' ? 'flike' : 'slike'; s[r.team][k] = (s[r.team][k] || 0) + 1; }); (d.lclick || []).forEach(r => { s[r.team] = s[r.team] || { sv: 0, fv: 0, alarm: 0, cart: 0, ch: {} }; const k = r.site === 'fund' ? 'fclick' : 'sclick'; s[r.team][k] = (s[r.team][k] || 0) + 1; }); s._lv = { store: (d.lview || []).filter(r => r.site === 'store').length, fund: (d.lview || []).filter(r => r.site === 'fund').length }; return s; };
  const downer = (t, want) => { t = String(t || ''); if (t.startsWith('demo-p') && want !== 'team') return t.slice(6); if (t.startsWith('demo-t') && want !== 'me') return t.slice(6); throw new Error('다시 입장해 주세요'); };
  const adst = () => { const m = {}; (d.adlog || []).forEach(x => { const o = m[x.id] = m[x.id] || { imp: 0, click: 0, conv: 0, fimp: 0, fclick: 0, fconv: 0 }; o[x.kind]++; if (String(x.by).startsWith('f:')) o['f' + x.kind]++; }); return m; };
  const dview = t => { t = String(t || ''); return t === 'demo-a' ? '강사' : t.startsWith('demo-t') ? t.slice(6) + '조' : t.startsWith('demo-p') ? t.slice(6) : (() => { throw new Error('평가는 우리 반만 남깁니다 — 상품관리에서 입장해 주세요'); })(); };
  const dany = () => p.token ? dview(p.token) : 'f:' + p.anon;
  const dpid = (t, n) => { let h = 7; for (const c of 'hg|' + t + '|' + n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'd' + h.toString(36); };
  const dmask = n => n.length <= 2 ? n[0] + '○' : n[0] + '○'.repeat(n.length - 2) + n[n.length - 1];
  if (p.pid && /^g/.test(a)) { const xm = String(p.pid).match(/^(.*?)(x\d{1,2})$/); const bp = xm && !Object.values(d.persons || {}).some(x => dpid(x.team, x.name) === p.pid) ? xm[1] : p.pid; p.x = bp !== p.pid ? xm[2] : ''; const r = Object.values(d.persons || {}).find(x => dpid(x.team, x.name) === bp); if (!r) throw new Error('없는 페이지입니다'); p.team = r.team; p.name = r.name; if (p.x) p.site = 'store:' + p.x; }
  const BANDS = { '18~24': [18, 24], '25~34': [25, 34], '35~44': [35, 44], '45~54': [45, 54], '55~64': [55, 64], '65+': [65, 65] };
  const pst = (team, name, memo) => { const o = {}; ['store', 'fund'].forEach(si => { const R = (d.preact || []).filter(x => x.team === team && x.name === name && x.site === si); const S = (d.pscore || []).filter(x => x.team === team && x.name === name && x.site === si); const pr = (d.persons || {})[team + '|' + name] || {}; o[si] = { visit: R.filter(x => x.kind === 'visit').length, click: R.filter(x => x.kind === 'click').length, lv: (d.lview || []).filter(x => x.site === 'g:' + si).length, like: R.filter(x => x.kind === 'like').length, out: R.filter(x => x.kind !== 'visit' && x.kind !== 'click' && String(x.by).startsWith('f:')).length, n: S.length, avg: S.length ? Math.round(S.reduce((a, x) => a + x.total, 0) / S.length * 10) / 10 : 0, on: !!pr['g_' + si], saved: !!pr[si] }; if (si === 'store') o[si].cart = R.filter(x => x.kind === 'cart').length; else o[si].alarm = R.filter(x => x.kind === 'alarm').length; if (memo) o[si].memo = S.filter(x => x.memo).map(x => ({ total: x.total, memo: x.memo })); }); return o; };
  const out = (() => {
    switch (a) {
      case 'list': return { items: Object.entries(d.items).filter(([k, v]) => k.endsWith('|' + p.site) && v.pub).map(([k, v]) => { const t = k.split('|')[0]; const x = v.pub; return { team: t, title: p.site === 'store' ? x.name : x.title, brand: x.brand || x.maker, price: +x.price || 0, thumb: x.thumb, cat: x.catShort, alarms: cnt('alarm', t), carts: cnt('cart', t), likes: (d.like || []).filter(r => r.team === t && r.site === p.site).length }; }).map(x => ({ ...x, extra: isExtra(x.team) })).sort((x, y) => order(x.team) - order(y.team)) };
      case 'item': { const L = (d.like || []).filter(r => r.team === p.team && r.site === p.site); return { item: row.pub ? { ...row.pub, team: p.team, alarms: cnt('alarm', p.team) } : null, likes: L.length, liked: L.some(r => r.by === p.anon) }; }
      case 'like': { d.like = (d.like || []).filter(r => !(r.team === p.team && r.site === p.site && r.by === p.anon)); if (p.on !== false) d.like.push({ team: p.team, site: p.site, by: p.anon }); demoDB.save(d); return { liked: p.on !== false, likes: d.like.filter(r => r.team === p.team && r.site === p.site).length }; }
      case 'listView': (d.lview = d.lview || []).push({ site: (p.gal ? 'g:' : '') + p.site, ch: p.ch || '직접' }); break;
      case 'listClick': (d.lclick = d.lclick || []).push({ team: p.team, site: p.site, ch: p.ch || '직접' }); break;
      case 'visit': d.visit.push({ team: p.team, site: p.site, ch: p.ch || '직접' }); break;
      case 'alarm': d.alarm.push({ team: p.team, ch: p.ch || '직접', nick: p.nick }); return { count: cnt('alarm', p.team) };
      case 'cart': d.cart.push({ team: p.team, ch: p.ch || '직접' }); break;
      case 'adminLogin': if (!p.pw) throw new Error('비밀번호를 넣어 주세요'); return { token: 'demo-a' };
      case 'teamLogin': if (!p.team) throw new Error('조를 골라 주세요'); if (!p.pw) throw new Error('조 비밀번호를 넣어 주세요'); return { token: 'demo-t' + p.team, team: p.team };
      case 'meLogin': { if (!p.team) throw new Error('조를 골라 주세요'); const n = String(p.name || '').replace(/\s+/g, ''); if (n.length < 2) throw new Error('이름을 2글자 이상 써 주세요'); if (!/^\d{4}$/.test(p.pin || '')) throw new Error('본인 번호는 숫자 4자리입니다'); d.persons = d.persons || {}; const k = p.team + '|' + n; const isNew = !d.persons[k]; if (isNew) d.persons[k] = { team: p.team, name: n, store: null, fund: null, updated: '' }; return { token: 'demo-p' + k, team: p.team, name: n, isNew }; }
      case 'meExList': case 'meExLoad': case 'meExSave': case 'meExPublish': case 'meExDel': {
        const k = String(p.token).replace('demo-p', ''); const r = (d.persons || {})[k]; if (!r) throw new Error('다시 입장해 주세요'); r.extras = r.extras || [];
        if (a === 'meExList') return { items: r.extras.map(e => ({ n: e.n, title: (e.draft || {}).name || '', thumb: (e.draft || {}).thumb || '', saved: !!e.draft, on: !!e.gal, updated: '' })).sort((x, y) => x.n - y.n), max: 10 };
        let e = r.extras.find(z => z.n === +p.n);
        if (a === 'meExSave') { if (!e) { if (r.extras.length >= 10) throw new Error('추가 상품은 10개까지예요'); let n = 1; while (r.extras.some(z => z.n === n)) n++; e = { n }; r.extras.push(e); } e.draft = p.data; demoDB.save(d); return { n: e.n }; }
        if (!e) throw new Error('없는 추가 상품입니다');
        if (a === 'meExLoad') return { draft: e.draft };
        if (a === 'meExPublish') { e.gal = p.on ? JSON.parse(JSON.stringify(e.draft)) : null; demoDB.save(d); return { on: !!p.on, pid: dpid(r.team, r.name) + 'x' + e.n }; }
        r.extras = r.extras.filter(z => z !== e); demoDB.save(d); return {};
      }
      case 'adminExOff': { const r = (d.persons || {})[p.team + '|' + p.name]; const e = ((r || {}).extras || []).find(z => z.n === +p.n); if (!e) throw new Error('없는 추가 상품입니다'); e.gal = null; demoDB.save(d); return {}; }
      case 'meLoad': { const k = String(p.token).replace('demo-p', ''); const r = (d.persons || {})[k]; if (!r) throw new Error('다시 입장해 주세요'); return { me: { team: r.team, name: r.name }, draft: r[p.site] }; }
      case 'meSave': { const k = String(p.token).replace('demo-p', ''); const r = (d.persons || {})[k]; if (!r) throw new Error('다시 입장해 주세요'); r[p.site] = p.data; r.updated = new Date().toLocaleString('ko-KR'); break; }
      case 'adminPersonOff': { const r = (d.persons || {})[p.team + '|' + p.name]; if (!r) throw new Error('없는 교육생입니다'); r['g_' + p.site] = null; demoDB.save(d); return {}; }
      case 'mePublish': { const k = String(p.token).replace('demo-p', ''); const r = (d.persons || {})[k]; if (!r) throw new Error('다시 입장해 주세요'); if (p.on && !r[p.site]) throw new Error('먼저 저장해 주세요'); r['g_' + p.site] = p.on ? JSON.parse(JSON.stringify(r[p.site])) : null; return { on: !!p.on, pid: dpid(r.team, r.name) }; }
      case 'meStats': { const k = String(p.token).replace('demo-p', ''); const r = (d.persons || {})[k]; if (!r) throw new Error('다시 입장해 주세요'); return { stats: pst(r.team, r.name, true), pid: dpid(r.team, r.name) }; }
      case 'gList': { const inC = !dany().startsWith('f:'); return { rate: !!d.rateOpen, items: Object.values(d.persons || {}).filter(r => r['g_' + p.site]).map(r => { const x = r['g_' + p.site]; const t = pst(r.team, r.name)[p.site]; return { click: t.click, like: t.like, pid: dpid(r.team, r.name), team: r.team, name: inC ? r.name : dmask(r.name), title: p.site === 'store' ? x.name : x.title, brand: x.brand || x.maker || '', thumb: x.thumb || '', cat: x.catShort || '', price: p.site === 'store' ? Math.max(0, (+x.price || 0) - (x.discOn === '설정함' ? +x.disc || 0 : 0)) : 0, visit: t.visit, cart: t.cart || 0, alarm: t.alarm || 0, avg: t.avg, n: t.n }; }).concat(p.site !== 'store' ? [] : Object.values(d.persons || {}).flatMap(r => (r.extras || []).filter(e => e.gal).map(e => { const R = (d.preact || []).filter(q => q.team === r.team && q.name === r.name && q.site === 'store:x' + e.n); return { pid: dpid(r.team, r.name) + 'x' + e.n, extra: e.n, team: r.team, name: inC ? r.name : dmask(r.name), title: e.gal.name, brand: e.gal.brand || '', thumb: e.gal.thumb || '', price: Math.max(0, (+e.gal.price || 0) - (e.gal.discOn === '설정함' ? +e.gal.disc || 0 : 0)), visit: R.filter(q => q.kind === 'visit').length, cart: R.filter(q => q.kind === 'cart').length, like: R.filter(q => q.kind === 'like').length, alarm: 0, avg: 0, n: 0 }; }))) }; }
      case 'gItem': if (p.x) { const r = (d.persons || {})[p.team + '|' + p.name]; const e = ((r || {}).extras || []).find(z => 'x' + z.n === p.x); if (!e || !e.gal) throw new Error('갤러리에서 내린 페이지입니다'); const vw = dany(); const inC = !vw.startsWith('f:'); const R = (d.preact || []).filter(q => q.team === r.team && q.name === r.name && q.site === p.site); return { pid: dpid(r.team, r.name) + p.x, extra: e.n, team: r.team, name: inC ? r.name : dmask(r.name), inClass: inC, item: e.gal, self: vw === p.team + '|' + p.name, stats: { visit: R.filter(q => q.kind === 'visit').length, cart: R.filter(q => q.kind === 'cart').length, alarm: 0, like: R.filter(q => q.kind === 'like').length, avg: 0, n: 0 }, mine: null, reacted: R.filter(q => q.by === vw).map(q => q.kind) }; } else {
        const r = (d.persons || {})[p.team + '|' + p.name]; if (!r || !r['g_' + p.site]) throw new Error('갤러리에서 내린 페이지입니다'); const vw = dany(); const inC = !vw.startsWith('f:'); const t = pst(r.team, r.name)[p.site]; const sc = (d.pscore || []).find(x => x.team === p.team && x.name === p.name && x.site === p.site && x.by === vw); return { pid: dpid(r.team, r.name), team: r.team, name: inC ? r.name : dmask(r.name), inClass: inC, rateOpen: !!d.rateOpen, item: r['g_' + p.site], self: vw === p.team + '|' + p.name, stats: { visit: t.visit, cart: t.cart || 0, alarm: t.alarm || 0, like: t.like, avg: t.avg, n: t.n }, mine: sc ? { scores: sc.scores, memo: sc.memo, answers: sc.answers || null } : null, hm: p.site === 'store' && vw.includes('|') && vw !== p.team + '|' + p.name ? (() => { const sp = x => Math.max(0, (+x.price || 0) - (x.discOn === '설정함' ? +x.disc || 0 : 0)); const B = 150000, H = (d.hm || []).filter(x => !x.off && x.who === vw), u = H.filter(x => x.kind === 'buy').reduce((a2, x) => a2 + x.price, 0), pr = sp(r.g_store), b = H.find(x => x.kind === 'buy' && x.team === p.team && x.name === p.name), w = H.find(x => x.kind === 'wish'), own = w && w.team === p.team && w.name === p.name; return { open: !!d.rateOpen && !d.hmClosed, closed: !!d.hmClosed, budget: B, left: B - u, price: pr, over: pr > B, buy: b ? { why: b.why } : null, wish: own ? { why: w.why } : null, wishOther: w && !own ? w.title : '' }; })() : null, reacted: (d.preact || []).filter(x => x.team === p.team && x.name === p.name && x.site === p.site && x.by === vw).map(x => x.kind) }; }
      case 'gReact': { const vw = dany(); if (vw === p.team + '|' + p.name) return { self: true }; d.preact = d.preact || []; if (p.kind === 'unlike') { d.preact = d.preact.filter(x => !(x.team === p.team && x.name === p.name && x.site === p.site && x.kind === 'like' && x.by === vw)); break; } if (p.kind !== 'visit' && d.preact.some(x => x.team === p.team && x.name === p.name && x.site === p.site && x.kind === p.kind && x.by === vw)) return { dup: true }; d.preact.push({ team: p.team, name: p.name, site: p.site, kind: p.kind, by: vw, ...(p.ch === 'rel' ? { ch: 'rel' } : {}) }); break; }
      case 'gMine': { const vw = dview(p.token); return { open: !!d.rateOpen, scored: (d.pscore || []).filter(x => x.by === vw).map(x => ({ site: x.site, pid: dpid(x.team, x.name) })) }; }
      case 'gScore': { const vw = dview(p.token); if (vw === p.team + '|' + p.name) throw new Error('내 페이지는 평가하지 않습니다'); if (!d.rateOpen) throw new Error('반 친구 평가는 12/16 개별 심사 때 강사가 열어요'); const mx = [25, 10, 5, 5, 5]; const F = p.answers ? scoreFromAns(p.answers) : null; if (p.answers && !F) throw new Error('질문마다 1~5점을 모두 골라 주세요'); const scores = F ? F.sc : mx.map((m, k) => Math.max(0, Math.min(m, Math.round(+(p.scores || [])[k] || 0)))); const total = Math.round(scores.reduce((a, b) => a + b, 0) * 10) / 10; d.pscore = (d.pscore || []).filter(x => !(x.team === p.team && x.name === p.name && x.site === p.site && x.by === vw)); d.pscore.push({ team: p.team, name: p.name, site: p.site, by: vw, scores, total, memo: String(p.memo || '').slice(0, 120), answers: F ? F.a : null }); return { total }; }
      case 'presState': { const t = String(p.token || ''); const id = t === 'demo-a' ? '강사' : t.startsWith('demo-p') ? t.slice(6) : (() => { throw new Error('개인 연습 입장(조 · 이름 · 본인 번호)으로 들어와 주세요'); })(); const v = (d.pres || []).filter(x => x.by === id); const m = v.find(x => x.team === d.presOpen); return { open: d.presOpen || '', myTeam: id === '강사' ? '' : id.split('|')[0], inst: id === '강사', done: v.map(x => x.team), mine: m ? { scores: m.scores, memo: m.memo } : null }; }
      case 'presScore': { const t = String(p.token || ''); const id = t === 'demo-a' ? '강사' : t.slice(6); if ((d.presOpen || '') !== p.team) throw new Error('지금은 이 조 평가 시간이 아닙니다 — 강사가 닫았거나 다른 조로 바뀜'); if (id.split('|')[0] === p.team) throw new Error('우리 조 발표는 평가하지 않습니다'); const sc = (p.scores || []).map(Number); if (sc.length !== 5 || sc.some(x => !(x >= 1 && x <= 5))) throw new Error('다섯 항목 모두 1~5점을 골라 주세요'); const total = sc.reduce((a2, b2) => a2 + b2, 0); d.pres = (d.pres || []).filter(x => !(x.team === p.team && x.by === id)); d.pres.push({ team: p.team, by: id, scores: sc, total, memo: String(p.memo || '').slice(0, 120) }); demoDB.save(d); return { total }; }
      case 'presOpen': d.presOpen = String(p.team || ''); demoDB.save(d); return { open: d.presOpen };
      case 'rateOpen': d.rateOpen = p.on === 'Y'; if (d.rateOpen && !d.rateFrom) d.rateFrom = new Date(Date.now() + 9 * 3600e3).toISOString().slice(5, 16).replace('-', '/').replace('T', ' '); demoDB.save(d); return { open: d.rateOpen };
      case 'rankClass': { const P0 = demoApi('presAdmin', {}), A0 = demoApi('adminList', {}); const rk0 = L => { L.forEach(x => { x.r = 1 + L.filter(y => y.quant > x.quant).length; }); return L; };
        const F = { from: '2026-12-08', to: '2026-12-14', pqTo: '2026-12-15', at: '', flags: d.demoFlags || { teams: {}, persons: {} }, teams: rk0(P0.rows.map(r => ({ id: r.team, team: r.team, quant: r.quant, pts: r.pts }))), persons: rk0((A0.persons || []).map(x => ({ id: x.team + '|' + x.name, team: x.team, name: x.name, quant: x.pq ? x.pq.quant : 0, pts: x.pq ? x.pq.pts : {} }))) };
        const vw = String(p.token || ''); const mk = vw.startsWith('demo-p') ? vw.slice(6) : '', mtm = mk ? mk.split('|')[0] : vw.startsWith('demo-t') ? vw.slice(6) : '';
        const R0 = rankShape_(F, mtm, mk, d.rankPrev || null, ss.get('demoToday') || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), d.rankPrev2 || null);
        const CMR = { 1: .209, 2: .441, 3: .267, 4: .43, 5: .387, 6: .219, 7: .334, 8: .348, 9: .183 };
        const ST = C.TEAMS.map(x => x.t).map(t => { const tr = d.visit.filter(r => baseTeam(r.team) === t).length, o = d.cart.filter(r => baseTeam(r.team) === t).length + d.alarm.filter(r => baseTeam(r.team) === t).length, sales = o * 27900, goal = 6000000; return { team: t, traffic: tr, orders: o, sales, goal, rate: sales / goal, cmRate: CMR[t] || 0, cm: Math.round(sales * (CMR[t] || 0)) }; }).sort((a, b) => b.sales - a.sales || b.orders - a.orders);
        const PL = {}; (d.preact || []).forEach(r => { if (r.kind !== 'cart' && r.kind !== 'alarm') return; const k = r.team + '|' + r.name; const q = PL[k] = PL[k] || { team: r.team, name: r.name, orders: 0, sales: 0 }; q.orders++; q.sales += 19900; });
        const PS = Object.values(PL).sort((a, b) => b.sales - a.sales), rkp = x => 1 + PS.filter(y => y.sales > x.sales).length;
        const sm = k => ST.reduce((a, x) => a + x[k], 0), SP = { traffic: (d.preact || []).filter(r => r.kind === 'visit').length, orders: PS.reduce((a, x) => a + x.orders, 0), sales: PS.reduce((a, x) => a + x.sales, 0) };
        const SS = d.demoSales || { from: '2026-12-08', maxQ: 2, total: { traffic: sm('traffic') + SP.traffic, orders: sm('orders') + SP.orders, sales: sm('sales') + SP.sales }, team: { traffic: sm('traffic'), orders: sm('orders'), sales: sm('sales'), goal: sm('goal') }, person: SP, teams: ST, persons: PS };
        const adm = vw.startsWith('demo-a'), mi = mk ? PS.find(x => x.team + '|' + x.name === mk) : null, mine = ST.find(x => x.team === mtm);
        R0.sales = { from: SS.from, maxQ: SS.maxQ, total: SS.total, team: SS.team, person: SS.person, nP: PS.length,
          teams: R0.blindT ? null : SS.teams.map(x => { const o = Object.assign({}, x); if (!adm && x.team !== mtm) { delete o.cm; delete o.cmRate; } return o; }),
          top: R0.blindP ? null : PS.slice(0, 10).map(x => Object.assign({ r: rkp(x) }, x)), me: mk && !R0.blindP ? (mi ? { r: rkp(mi), sales: mi.sales, orders: mi.orders } : { r: null, sales: 0, orders: 0 }) : null,
          my: R0.blindT && mine ? mine : null }; return R0; }
      case 'presAdmin': { const M = C.TEAMS.map(x => x.t); const q = {}; M.forEach(t => { q[t] = { visit: d.visit.filter(r => baseTeam(r.team) === t).length, sv: d.visit.filter(r => baseTeam(r.team) === t && r.site === 'store').length, fv: d.visit.filter(r => baseTeam(r.team) === t && r.site === 'fund').length, cart: d.cart.filter(r => baseTeam(r.team) === t).length, alarm: d.alarm.filter(r => baseTeam(r.team) === t).length, imp: 0, click: 0, lc: (d.lclick || []).filter(r => baseTeam(r.team) === t).length }; }); const lvA = (d.lview || []).filter(r => r.site === 'store' || r.site === 'fund').length; M.forEach(t => { const Q = (d.qna || []).filter(r => !r.del && String(r.target).replace(/[ab]$/, '') === t && !String(r.target).startsWith('p:')); q[t].qn = Q.length; q[t].qa = Q.filter(r => r.answer).length; const RT = { list: 'list', feed: 'feed', insta: 'insta', bio: 'insta', kakao: 'kakao', ad: 'ad', rel: 'rel', '직접': 'direct' }; q[t].route = { list: 0, feed: 0, insta: 0, kakao: 0, ad: 0, rel: 0, direct: 0, etc: 0 }; q[t].mem = Object.values(d.persons || {}).filter(x => baseTeam(x.team) === t).length; d.visit.filter(r => baseTeam(r.team) === t).forEach(r => { q[t].route[RT[r.ch || '직접'] || 'etc']++; }); }); const met = { ask: t => q[t].ask || 0, qna: t => q[t].qn ? q[t].qa / q[t].qn : 0, visit: t => q[t].mem ? Math.round(q[t].visit / q[t].mem * 10) / 10 : 0, thumb: t => lvA ? q[t].lc / lvA : 0, cartRate: t => q[t].sv ? q[t].cart / q[t].sv : 0, alarmRate: t => q[t].fv ? q[t].alarm / q[t].fv : 0, ctr: t => q[t].imp ? q[t].click / q[t].imp : 0 }; const E = d.pres || []; return { open: d.presOpen || '', from: '2026-12-08', to: '2026-12-14', lv: lvA, rows: M.map(t => { const pts = {}; Object.keys(met).forEach(k => { const v = met[k](t); const rank = 1 + M.filter(u => met[k](u) > v).length; pts[k] = { v, rank, pt: v > 0 ? Math.round(PW_T[k] * (M.length - rank + 1) / M.length * 10) / 10 : 0 }; }); const S = E.filter(x => x.team === t && x.by !== '강사'); const I = E.find(x => x.team === t && x.by === '강사'); const r1 = x => Math.round(x * 10) / 10; const quant = r1(Object.values(pts).reduce((a2, x) => a2 + x.pt, 0)); const stu = S.length ? r1(S.reduce((a2, x) => a2 + x.total, 0) / S.length) : 0; const inst = I ? I.total : 0; return { team: t, raw: q[t], pts, quant, n: S.length, items: [0, 1, 2, 3, 4].map(k => S.length ? r1(S.reduce((a2, x) => a2 + x.scores[k], 0) / S.length) : 0), stu, inst, instItems: I ? I.scores : null, memos: S.concat(I ? [I] : []).filter(x => x.memo).map(x => x.memo), total: r1(quant + stu + inst) }; }) }; }
      case 'hmAct': case 'hmMine': case 'hmResult': case 'hmClose': { // H-머니(체험 모드) — 서버 hmAct_ · hmResult_와 같은 규칙
        const B = 150000, H = d.hm = d.hm || [], vw = dview(p.token), sp = x => Math.max(0, (+x.price || 0) - (x.discOn === '설정함' ? +x.disc || 0 : 0));
        const mineOf = w => { const R = H.filter(x => !x.off && x.who === w), Bu = R.filter(x => x.kind === 'buy'), u = Bu.reduce((a2, x) => a2 + x.price, 0), wi = R.find(x => x.kind === 'wish'), it = x => ({ pid: dpid(x.team, x.name), team: x.team, name: x.name, title: x.title, price: x.price, why: x.why }); return { budget: B, used: u, left: B - u, buys: Bu.map(it), wish: wi ? it(wi) : null }; };
        if (a === 'hmClose') { d.hmClosed = p.on === 'Y'; demoDB.save(d); return { closed: d.hmClosed }; }
        if (a === 'hmMine') { if (!vw.includes('|')) throw new Error('H-머니는 나로 입장(조 · 이름 · 본인 번호)한 뒤에 쓸 수 있어요'); return { open: !!d.rateOpen && !d.hmClosed, closed: !!d.hmClosed, mine: mineOf(vw) }; }
        if (a === 'hmResult') { if (!d.hmClosed && vw !== '강사') return { closed: false }; const P = {}; Object.values(d.persons || {}).forEach(x => { if (x.g_store) P[x.team + '|' + x.name] = { pid: dpid(x.team, x.name), team: x.team, name: x.name, title: x.g_store.name || '', price: sp(x.g_store), buy: 0, wish: 0, why: [] }; }); const A = H.filter(x => !x.off); A.forEach(x => { const o = P[x.team + '|' + x.name]; if (o) { o[x.kind === 'wish' ? 'wish' : 'buy']++; o.why.push({ k: x.kind, t: x.why }); } }); return { closed: !!d.hmClosed, budget: B, people: new Set(A.map(x => x.who)).size, buys: A.filter(x => x.kind === 'buy').length, wishes: A.filter(x => x.kind === 'wish').length, items: Object.values(P).sort((x, y) => y.buy - x.buy || y.wish - x.wish || x.price - y.price), log: vw === '강사' ? H.map(x => [x.at, x.who, x.team, x.name, x.title, x.price, x.kind === 'wish' ? '갖고 싶어요' : '구매', x.why, x.off ? '취소' : '']) : null }; }
        if (!vw.includes('|')) throw new Error('H-머니는 나로 입장(조 · 이름 · 본인 번호)한 뒤에 쓸 수 있어요'); if (d.hmClosed) throw new Error('H-머니 구매가 마감됐어요'); if (!d.rateOpen) throw new Error('H-머니는 12/16 개별 심사 때 반 친구 평가와 함께 열려요');
        const tg = Object.values(d.persons || {}).find(x => dpid(x.team, x.name) === p.pid); if (!tg || !tg.g_store) throw new Error('H-머니는 개인 대표 상품에서만 쓸 수 있어요'); if (vw === tg.team + '|' + tg.name) throw new Error('내 상품은 살 수 없어요');
        const mine = H.filter(x => !x.off && x.who === vw), here = mine.filter(x => x.team === tg.team && x.name === tg.name);
        if (p.kind === 'cancel') { here.filter(x => x.kind === (p.what === 'wish' ? 'wish' : 'buy')).forEach(x => { x.off = 1; }); demoDB.save(d); return { mine: mineOf(vw) }; }
        const price = sp(tg.g_store), why = String(p.why || '').replace(/\s+/g, ' ').trim().slice(0, 100); if (why.length < 10) throw new Error('이유를 10자 이상 써 주세요'); let sw = '';
        if (p.kind === 'buy') { if (price > B) throw new Error('예산을 넘는 상품이에요 — 갖고 싶어요만 누를 수 있어요'); if (here.some(x => x.kind === 'buy')) throw new Error('이미 산 상품이에요(상품당 1개)'); const u = mine.filter(x => x.kind === 'buy').reduce((a2, x) => a2 + x.price, 0); if (u + price > B) throw new Error('남은 H-머니(' + (B - u).toLocaleString('ko-KR') + ')가 모자라요 — 다른 상품 구매를 취소하면 살 수 있어요'); }
        else { if (price <= B) throw new Error('갖고 싶어요는 예산을 넘는 상품에만 있어요'); if (here.some(x => x.kind === 'wish')) throw new Error('이미 갖고 싶어요를 눌렀어요'); mine.filter(x => x.kind === 'wish').forEach(x => { sw = x.title; x.off = 1; }); }
        H.push({ at: new Date().toISOString(), who: vw, team: tg.team, name: tg.name, title: tg.g_store.name || '', price, kind: p.kind === 'wish' ? 'wish' : 'buy', why }); demoDB.save(d); return { switched: sw, mine: mineOf(vw) }; }
      case 'shopAsk': { dview(p.token); const k = p.k != null && p.k !== '' ? +p.k : -1; const Q = SHOP_QS[p.site === 'fund' ? 'fund' : 'store']; return k >= 0 ? { a: '(체험 모드 예시 — 실제로는 이 페이지의 상세 이미지 · 칸 값을 읽고 답해요)\n「' + Q[k] + '」에 대해 판매 구성 구간에 따르면 … 이 페이지에서는 확인할 수 없어요 — 같은 식으로 페이지에 있는 내용만 알려 줘요.', q: Q[k], cached: true } : { a: '(체험 모드 예시) 이 페이지에서는 확인할 수 없어요 — 실제로는 페이지에 적힌 내용으로만 답해요.', left: 19, lim: 20 }; }
      case 'shopBuild': return p.dry ? { total: 0, left: 0 } : { total: 0, done: 0, left: 0, errs: [] };
      case 'aiTutor': return { nokey: true }; // 체험 모드 — 자주 묻는 질문으로 답함
      case 'aiCheck': return { a: '(체험 모드 예시 — 실제로는 입력한 내용을 읽고 점검해요)\n1 재고 · 한정 수량 — ✅\n2 옵션 추가금 — ⚠️\n   지금: \'2개 세트\' 옵션가 59,800원(구성 가격 전체) → 이렇게: 59,800 − 판매가 29,900 = 29,900원만\n3 가격 · 구성 — ➖\n   H-펀딩랩 저장본이 아직 없어요\n4 정가 · 할인 — ✅\n5 증정 수량 — ✅\n6 성능 수치 — ⚠️\n   지금: \'12시간 보온\'만 적음 → 이렇게: \'※ 자체 테스트(90℃ 물 · 실온 20℃ · 2026.12.8)\' 한 줄\n7 인증 — ✅\n8 반품 · 환불 문구 — ⚠️\n   지금: \'포장 개봉 시 반품 불가\' → 이렇게: \'사용 · 봉인 씰 훼손으로 가치가 떨어진 경우 불가\'\n9 제공고시 — ✅\n10 \'와디즈\' 없음 · 브랜드 · 카테고리 끝까지 — ✅\n먼저 고칠 곳: 옵션 추가금 → 반품 문구 → 성능 수치 근거', left: 9, lim: 10 };
      case 'adMine': { const ow = downer(p.token, p.owner); const st = adst(); const day = kstDay(); const ads = (d.ads || []).filter(a => a.owner === ow).map(a => { const s0 = st[a.id] || {}; const cost = (s0.imp || 0) * 10; return { ...a, stats: s0, before: cost, plan: adPlanOf(a, cost, cost, day) }; }); const bg = { main: { total: AD_TOTAL, spent: 0, plan: 0 }, extra: { total: AD_TOTAL, spent: 0, plan: 0 } }; ads.forEach(a => { const k = +a.x ? 'extra' : 'main'; bg[k].spent += (a.stats.imp || 0) * 10; bg[k].plan += a.plan; }); return { owner: ow, brought: new Set((d.adlog || []).filter(x => x.ref === ow).map(x => x.by)).size, ads, budget: bg, today: day }; }
      case 'adSave': { const ow = downer(p.token, p.owner); const x = p.ad || {}; if (!x.img) throw new Error('광고 이미지를 올려 주세요'); if (!String(x.text || '').trim()) throw new Error('메인 문구를 써 주세요'); if (!String(x.title || '').trim()) throw new Error('제목을 써 주세요'); d.ads = d.ads || []; if (!x.start || !x.end) throw new Error('시작 날짜와 종료 날짜를 모두 정해 주세요(총예산 안에서 나눠 쓰는 계획이 필요해요)'); if (x.end < x.start) throw new Error('종료 날짜가 시작 날짜보다 앞입니다'); if (x.end > '2026-12-31') throw new Error('종료 날짜는 12/31까지입니다'); x.budget = Math.max(1000, Math.min(100000, Math.round(+x.budget || 10000))); { const st = adst(); const day = kstDay(); const xk = ow.includes('|') ? +x.x || 0 : 0; const others = d.ads.filter(a => a.owner === ow && a.id !== x.id && !!(+a.x || 0) === !!xk).reduce((t, a) => { const c = ((st[a.id] || {}).imp || 0) * 10; return t + adPlanOf(a, c, c, day); }, 0); const old = x.id ? d.ads.find(a => a.id === x.id) : null; const oc = old ? ((st[old.id] || {}).imp || 0) * 10 : 0; const me = x.on === false ? oc : adPlanOf({ ...x, owner: ow, on: true }, oc, oc, day); if (others + me > AD_TOTAL) throw new Error('예산 계획이 총예산을 넘어요 — 이 광고 ' + me.toLocaleString() + '원 + 다른 광고 ' + others.toLocaleString() + '원 > ' + AD_TOTAL.toLocaleString() + '원 · 일일 예산이나 기간을 줄이거나, 다른 광고를 줄이거나 중지하세요(이 광고에 쓸 수 있는 돈 ' + Math.max(0, AD_TOTAL - others).toLocaleString() + '원)'); } if (x.id) { const i = d.ads.findIndex(a => a.id === x.id && a.owner === ow); if (i < 0) throw new Error('없는 광고입니다'); d.ads[i] = { ...d.ads[i], ...x, owner: ow }; } else { const xn = ow.includes('|') ? +x.x || 0 : 0; x.x = xn; if (xn) { x.site = 'store'; const r0 = (d.persons || {})[ow]; const e0 = ((r0 || {}).extras || []).find(z => z.n === xn); if (!e0 || !e0.gal) throw new Error('먼저 추가 상품 ' + xn + '번을 개인 갤러리에 올려 주세요'); } if (d.ads.filter(a => a.owner === ow && !!(+a.x || 0) === !!xn).length >= 5) throw new Error((xn ? '추가 상품 광고는 ' : '대표 상품 광고는 ') + '5개까지 만듭니다'); d.ads.push({ ...x, id: 'AD' + Date.now().toString(36).toUpperCase(), owner: ow, on: true }); } break; }
      case 'adFeed': { const vw = dany(); const P = p.persona || {}; const bd = BANDS[P.age] || [0, 99]; const day = kstDay(); const st = adst(); const used = {}; (d.ads || []).forEach(a => { const k = a.owner + (+a.x ? '#x' : ''); used[k] = (used[k] || 0) + ((st[a.id] || {}).imp || 0) * 10; }); return { ads: (d.ads || []).filter(a => a.on !== false && (!a.start || day >= a.start) && (!a.end || day <= a.end) && !(day >= adWin(a.owner)[0] && day <= adWin(a.owner)[1] && (used[a.owner + (+a.x ? '#x' : '')] || 0) >= AD_TOTAL) && !(bd[1] < a.ageMin || bd[0] > a.ageMax) && (!P.gender || a.gender === '전체' || a.gender === P.gender) && (!P.interest || !a.interests.length || a.interests.includes(P.interest))).map(a => { const per = a.owner.includes('|'); const [t, n] = a.owner.split('|'); return { ...a, land: per ? '#/lp/' + a.id : '#/' + a.site + '/' + a.owner, brand: per ? t + '조 ' + (vw.startsWith('f:') ? dmask(n) : n) : a.owner + '조', mine: a.owner === vw || a.owner + '조' === vw }; }) }; }
      case 'adLanding': { const a = (d.ads || []).find(x => x.id === p.id); if (!a) throw new Error('없는 광고입니다'); if (!a.owner.includes('|')) return { redirect: '#/' + a.site + '/' + a.owner }; const r = (d.persons || {})[a.owner]; const g = a.x ? (((r || {}).extras || []).find(z => z.n === +a.x) || {}).gal : r && r['g_' + a.site]; if (!g) throw new Error('광고 주인이 페이지를 내렸습니다'); const [t, n] = a.owner.split('|'); const vw = dany(); return { site: a.site, extra: +a.x || 0, team: t, name: vw.startsWith('f:') ? dmask(n) : n, pid: dpid(t, n) + (a.x ? 'x' + a.x : ''), item: g, alarms: pst(t, n)[a.site].alarm || 0, likes: pst(t, n)[a.site].like || 0, self: vw === a.owner, reacted: (d.preact || []).filter(x => x.team === t && x.name === n && x.site === a.site && x.by === vw).map(x => x.kind) }; }
      case 'lpReact': { const a = (d.ads || []).find(x => x.id === p.id); if (!a || !a.owner.includes('|')) throw new Error('없는 광고입니다'); const [t, n] = a.owner.split('|'); const vw = dany(); const ask = a.x ? 'store:x' + a.x : a.site; if (vw === a.owner) return { self: true }; d.preact = d.preact || []; if (p.kind === 'unlike') { d.preact = d.preact.filter(x => !(x.team === t && x.name === n && x.site === ask && x.kind === 'like' && x.by === vw)); break; } if (p.kind !== 'visit' && d.preact.some(x => x.team === t && x.name === n && x.site === ask && x.kind === p.kind && x.by === vw)) return { dup: true }; d.preact.push({ team: t, name: n, site: ask, kind: p.kind, by: vw }); break; }
      case 'adEvent': { const vw = dany(); const ad = (d.ads || []).find(a => a.id === p.id); if (!ad) throw new Error('없는 광고입니다'); if (ad.owner === vw || ad.owner + '조' === vw) return { self: true }; d.adlog = d.adlog || []; if (p.kind !== 'imp' && d.adlog.some(x => x.id === p.id && x.kind === p.kind && x.by === vw)) return { dup: true }; d.adlog.push({ id: p.id, kind: p.kind, by: vw, ref: vw.startsWith('f:') ? p.by : '' }); break; }
      case 'peers': return { peers: Object.values(d.persons || {}).filter(r => r.team === p.team).map(r => ({ team: r.team, name: r.name, store: !!r.store, fund: !!r.fund, updated: r.updated, draft: p.site ? r[p.site] : undefined })) };
      case 'load': return { row: { team: p.team, site: p.site, ...row } };
      case 'qnaList': case 'qnaAsk': case 'qnaAnswer': case 'qnaDel': case 'qnaMine': case 'qnaEdit': {
        const tk = String(p.token || ''); d.qna = d.qna || [];
        const tgt = p.pid ? (r => 'p:' + r.team + '|' + r.name)(Object.values(d.persons || {}).find(x => dpid(x.team, x.name) === p.pid) || {}) : p.team;
        if (a === 'qnaList' && !tk) { const mk = w => String(w).includes('|') ? (([t, n]) => t + '|' + n.slice(0, 1) + '*'.repeat(Math.max(1, n.length - 1)))(String(w).split('|')) : /조$/.test(String(w)) ? w : '고객'; return { items: d.qna.filter(r => r.target === tgt && r.site === p.site && !r.del).map(r => ({ id: r.id, at: r.at, who: mk(r.who), secret: r.secret, q: r.secret ? '' : r.q, answer: r.secret ? (r.answer ? '·' : '') : r.answer, aat: r.aat, mine: false, hidden: !!r.secret })).reverse(), canAnswer: false, canAsk: false, admin: false, pub: true }; }
        const vw = dview(tk);
        const bt = x => String(x).startsWith('p:') ? '' : String(x).replace(/[ab]$/, '');
        const own = x => tk === 'demo-a' || (String(x).startsWith('p:') ? tk === 'demo-p' + String(x).slice(2) : tk.startsWith('demo-t') && bt(x) === tk.slice(6));
        const self = x => String(x).startsWith('p:') ? vw === String(x).slice(2) : (vw === bt(x) + '조' || vw.split('|')[0] === bt(x));
        if (a === 'qnaMine') { const o = { store: 0, fund: 0 }; if (tk.startsWith('demo-t')) d.qna.forEach(r => { if (!r.del && !r.answer && bt(r.target) === tk.slice(6)) o[r.site]++; }); if (tk.startsWith('demo-p')) d.qna.forEach(r => { if (!r.del && !r.answer && r.target === 'p:' + tk.slice(6)) o[r.site]++; }); return o; }
        if (a === 'qnaList') { const ow = own(tgt); return { items: d.qna.filter(r => r.target === tgt && r.site === p.site && !r.del).map(r => { const can = !r.secret || ow || r.who === vw; return { id: r.id, at: r.at, who: r.who, secret: r.secret, q: can ? r.q : '', answer: can ? r.answer : (r.answer ? '·' : ''), aat: r.aat, mine: r.who === vw, hidden: !can }; }).reverse(), canAnswer: ow, canAsk: !self(tgt) && vw !== '강사', admin: tk === 'demo-a' }; }
        if (a === 'qnaAsk') { if (vw === '강사') throw new Error('강사는 지우기만 할 수 있어요'); if (self(tgt)) throw new Error('우리 조 · 내 페이지에는 질문하지 않아요 — 답변을 달아 주세요'); const tx = String(p.text || '').trim(); if (tx.replace(/\s/g, '').length < 8) throw new Error('질문을 조금 더 구체적으로 써 주세요(8글자 이상)'); d.qna.push({ id: Math.random().toString(36).slice(2, 10), at: new Date().toLocaleString('ko-KR'), target: tgt, site: p.site, who: vw, secret: !!p.secret, q: tx.slice(0, 300), answer: '' }); demoDB.save(d); return {}; }
        const r = d.qna.find(x => x.id === p.id); if (!r) throw new Error('없는 질문입니다');
        if (a === 'qnaDel') { if (tk !== 'demo-a') throw new Error('강사만'); r.del = true; demoDB.save(d); return {}; }
        if (a === 'qnaEdit') { if (r.who !== vw) throw new Error('내가 남긴 질문만 고칠 수 있어요'); if (r.answer) throw new Error('답변이 달린 질문은 고칠 수 없어요 — 궁금한 게 더 있으면 새 질문으로 남겨 주세요'); const tx = String(p.text || '').trim(); if (tx.replace(/\s/g, '').length < 8) throw new Error('질문을 조금 더 구체적으로 써 주세요(8글자 이상)'); r.q = tx.slice(0, 300); demoDB.save(d); return {}; }
        if (!own(r.target)) throw new Error('답변은 그 조(개인 페이지는 본인)만 달 수 있어요'); const tx = String(p.text || '').trim(); if (tx.length < 2) throw new Error('답변을 써 주세요'); r.answer = tx.slice(0, 500); r.aat = r.aat || new Date().toLocaleString('ko-KR'); demoDB.save(d); return {};
      }
      case 'peek': if (!p.token) throw new Error('반 친구 작업 보기는 입장한 교육생만 볼 수 있어요'); return { items: Object.entries(d.items).filter(([k, r]) => r.status === '심사 요청' && r.draft).map(([k, r]) => { const [t, si] = k.split('|'); return { team: t, site: si, title: r.draft.name || r.draft.title || '', thumb: r.draft.thumb || '', updated: '' }; }) };
      case 'peekItem': { if (!p.token) throw new Error('반 친구 작업 보기는 입장한 교육생만 볼 수 있어요'); const r = d.items[p.team + '|' + p.site]; if (!r || r.status !== '심사 요청' || !r.draft) throw new Error('지금은 볼 수 없는 작업본입니다 — 심사 요청한 작업본만 보여요'); return { team: p.team, site: p.site, draft: r.draft }; }
      case 'mine': return { mine: { store: (d.items[p.team + '|store'] || {}).status || '작성 전', fund: (d.items[p.team + '|fund'] || {}).status || '작성 전', noteStore: (d.items[p.team + '|store'] || {}).note, noteFund: (d.items[p.team + '|fund'] || {}).note, stats: stats()[p.team] || {}, extras: p.team === 'ex' ? [] : ['a', 'b'].map(x => { const r = d.items[p.team + x + '|store'] || {}; return { id: p.team + x, status: r.status || '작성 전', note: r.note || '', name: (r.draft || {}).name || '', stats: stats()[p.team + x] || {} }; }) } };
      case 'save': case 'submit': row.draft = p.data; row.status = a === 'submit' ? '심사 요청' : (row.status === '공개' ? '공개(수정 중)' : row.status === '심사 요청' ? '심사 요청' : '작성 중'); d.items[key] = row; return { status: row.status };
      case 'upload': return { url: 'data:' + p.mime + ';base64,' + p.b64 };
      case 'adminList': return { hmClosed: !!d.hmClosed, rateOpen: !!d.rateOpen, rateFrom: d.rateFrom || '', rows: ['ex', ...C.TEAMS.map(x => x.t), ...Object.keys(d.items).map(k => k.split('|')[0]).filter(isExtra)].flatMap(t => (isExtra(t) ? ['store'] : ['store', 'fund']).map(s => { const r = d.items[t + '|' + s] || { status: '작성 전' }; return { team: t, site: s, status: r.status, hasDraft: !!r.draft, hasPub: !!r.pub, note: r.note, draft: r.draft }; })), stats: stats(), persons: dPq(Object.values(d.persons || {}).map(r => ({ team: r.team, name: r.name, rated: (d.pscore || []).filter(x => x.by === r.team + '|' + r.name).length, ratedS: (d.pscore || []).filter(x => x.by === r.team + '|' + r.name && x.site !== 'fund').length, store: !!r.store, fund: !!r.fund, updated: r.updated, gStore: !!r.g_store, gFund: !!r.g_fund, stats: pst(r.team, r.name), extras: (r.extras || []).map(e => ({ n: e.n, title: (e.draft || {}).name || '', on: !!e.gal })), asked: (Q => ({ n: Q.length, pages: new Set(Q.map(x => x.target + '/' + x.site)).size }))((d.qna || []).filter(x => !x.del && x.who === r.team + '|' + r.name)) }))), ads: (d.ads || []).map(a => ({ ...a, stats: adst()[a.id] || {} })) };
      case 'adminSet': if (p.status === '공개') { if (!row.draft) throw new Error('작성본이 없습니다'); row.pub = row.draft; row.status = '공개'; row.note = ''; } else if (p.status === '고칠 곳') { row.status = '고칠 곳 있음'; row.note = p.note; } else if (p.status === '내리기') { row.pub = null; row.status = '작성 중'; } d.items[key] = row; break;
    }
    return {};
  })();
  demoDB.save(d);
  return { ok: true, ...out };
}
// 12/26 강사 화면은 이 브라우저에 저장해 둔 직전 응답(12시간 이내 · 강사 로그인했을 때만)을 먼저 보여 주고, 뒤에서 새로 받아 바뀌었으면 다시 그림 · 강사가 무언가 바꾸면 저장본을 바로 버림
const ADM_W = { adminPersonOff: 1, qnaDel: 1, adminExOff: 1, holdOk: 1, hmClose: 1, presOpen: 1, rateOpen: 1, adminSet: 1, rnSetTeam: 1, rnSetShop: 1, rnOn: 1, rnRound: 1, rnLadder: 1, rnAuto: 1, rnHideQ: 1 };
let admGen = 0; const admDrop = () => { admGen++; try { Object.keys(localStorage).filter(k => k.indexOf('adm_') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) {} };
let admRrT = null;
async function admApi(action) {
  let c = null; try { c = JSON.parse(localStorage.getItem('adm_' + action) || 'null'); } catch (e) {}
  const h = location.hash || '#/';
  const g0 = admGen; const get = () => api(action, { token: auth.a }).then(r => { if (g0 !== admGen) return r; try { localStorage.setItem('adm_' + action, JSON.stringify({ t: Date.now(), r })); } catch (e) {} return r; });
  if (c && c.r && Date.now() - c.t < 12 * 3600e3) {
    if (Date.now() - c.t > 15000) get().then(r => { if (rnSig(r) === rnSig(c.r) || (location.hash || '#/') !== h) return; clearTimeout(admRrT); admRrT = setTimeout(() => { const a = document.activeElement; if ((location.hash || '#/') !== h || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || document.querySelector('.modal, .ovl')) return; const y = scrollY; Promise.resolve(route()).then(() => setTimeout(() => scrollTo(0, y), 60)); }, 120); }).catch(e => { if (/입장/.test(String(e && e.message))) { sessionStorage.removeItem('tok_a'); admDrop(); route(); } }); // 12/26 강사 입장이 끝났으면 저장본을 버리고 다시 입장 화면으로
    return c.r;
  }
  return get();
}
async function api(action, params = {}) {
  if (ADM_W[action]) admDrop();
  if (DEMO) { await new Promise(r => setTimeout(r, 120)); return demoApi(action, params); }
  const body = JSON.stringify({ action, ...params, ...((action === 'adminLogin' || (params.token && params.token === auth.a)) ? { _aid: anonId(), _dk: devKind() } : {}) }); // 12/27 강사 입장 · 작업 기록용 브라우저 ID
  // 자동 재시도 — 여럿이 한꺼번에 눌러 구글 동시 실행 한도(30)에 걸리거나 잠깐 끊기면 1.5초 · 3초 뒤 다시(교육생에게는 오류가 안 보이게)
  // 서버가 처리하지 못한 게 확실한 경우만 · 광고 만들기는 두 번 생길 수 있어 네트워크 끊김 때는 재시도 안 함
  const BUSY = /too many|simultaneous|invoked|rate|lock|timed? ?out|잠금|동시|잠시 후|Service/i;
  let j, last;
  for (let k = 0; k < 3; k++) {
    if (k) await new Promise(r => setTimeout(r, k * 1500));
    let res;
    try { res = await fetch(C.API, { method: 'POST', body, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' }); }
    catch (e) { last = new Error('인터넷 연결이 잠깐 끊겼습니다 — 다시 눌러 주세요'); if (action === 'adSave') break; continue; }
    const tx = await res.text();
    try { j = JSON.parse(tx); } catch (e) { j = null; last = new Error('서버가 바빠 응답을 못 했습니다(' + res.status + ') — 잠시 뒤 다시 눌러 주세요 · ' + tx.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)); continue; }
    if (!j.ok && BUSY.test(j.error || '')) { last = new Error(j.error); j = null; continue; }
    break;
  }
  if (!j) throw last || new Error('처리하지 못했습니다');
  if (!j.ok) throw new Error(j.error || '처리하지 못했습니다');
  // 예시(하루온)는 12/8부터 목록에 노출하지 않음(교육생 상품만) — 예시 상세(#/store/ex · #/fund/ex) 링크는 그대로 열림
  if (action === 'list' && Array.isArray(j.items)) j.items = j.items.filter(i => i.team !== 'ex');
  if (action === 'item' && params.team === 'ex' && !j.item) {
    j.item = { ...(params.site === 'store' ? EX_STORE : EX_FUND), team: 'ex', alarms: 0 };
  }
  return j;
}

/* ===== 공통 UI ===== */
const view = $('#view');
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 2600); }
function modal(html) {
  const m = $('#modal'); m.innerHTML = `<div class="dim" id="dim"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  m.querySelector('#dim').addEventListener('click', e => { if (e.target.id === 'dim' || e.target.dataset.close !== undefined) m.innerHTML = ''; });
  return m;
}
const closeModal = () => { $('#modal').innerHTML = ''; };
const go = h => { location.hash = h; };
const storeBar = () => `<div class="siteBar"><a class="logo st" href="#/store"><b>H-</b>스토어</a><nav><a class="back" href="#/">H-마켓</a><a class="back" href="#/store">전체 상품</a></nav></div>`;
const fundBar = () => `<div class="siteBar"><a class="logo" href="#/fund"><b>H-</b>펀딩랩</a><nav><a class="back" href="#/">H-마켓</a><a class="back" href="#/fund">오픈예정</a></nav></div>`;
// 조별 / 개인 나눔 탭 — 조 결과물(사이트 목록)과 교육생 1인 1페이지(개인 갤러리)를 섞지 않음
const SCNT = { store: {}, fund: {} }; // 탭 이름 옆 개수(12/10) — 조별 · 개인 상품 수
const cntTxt = n => n != null ? `(${n}개)` : '';
async function cntFill(site) { const C = SCNT[site]; try { if (C.team == null) C.team = ((await api('list', { site })).items || []).filter(it => it.team !== 'ex').length; if (C.me == null) C.me = ((await api('gList', { ...feedArgs(), site })).items || []).length; } catch (e) { return; } document.querySelectorAll('.split [data-cnt]').forEach(sp => { sp.textContent = cntTxt(C[sp.dataset.cnt]); }); }
const splitTab = (site, cur) => { const st = site === 'store'; return `<div class="sorttab split" role="tablist">${[['team', '#/' + site, st ? '조별 상품' : '조별 프로젝트', '9개 팀'], ['me', '#/gallery/' + site, st ? '개인 상품' : '개인 프로젝트', '교육생 1인 1페이지']].map(x => `<a class="${x[0] === cur ? 'on' : ''}" href="${x[1]}" role="tab">${x[2]}<span data-cnt="${x[0]}">${cntTxt(SCNT[site][x[0]])}</span> <small>${x[3]}</small></a>`).join('')}</div>`; };
// 교육생 위 메뉴 — 할 일 4가지(조 등록 · 개인 연습 · 광고 · 발표 평가)만 · 사이트(H-스토어 · H-펀딩랩 · H-피드)는 메인에서
const mgrBar = () => { const h = location.hash; const on = (...x) => x.some(y => h.startsWith(y)) ? ' style="color:var(--fg);font-weight:700"' : ''; return `<div class="siteBar"><a class="logo" href="#/my">교육생</a><nav><a class="back" href="#/manage"${on('#/manage')}>조 등록</a><a class="back" href="#/practice"${on('#/practice')}>개인 연습</a><a class="back" href="#/ads">광고 ↗</a><a class="back" href="#/pres">발표 평가</a><a class="back" href="#/">H-마켓</a></nav></div>`; };
const ph = (t, big) => { const i = teamInfo(t) || { n: '상품', c: '리빙' }; return `<div class="ph" style="background:${CATC[i.c] || '#4D5B66'};${big ? 'border-radius:14px;aspect-ratio:1/1;' : ''}">${esc(i.n.split(' ')[0])}</div>`; };
const img = (u, alt, cls = '') => safeUrl(u) || /^data:image\//.test(u || '') ? `<img class="${cls}" src="${esc(u)}" alt="${esc(alt)}" loading="lazy">` : '';
const loading = () => { view.innerHTML = '<p class="meta" style="padding:40px 0;text-align:center">불러오는 중…</p>'; };
const errBox = e => `<div class="hint" style="margin-top:20px">${esc(e.message || e)}</div>`;

/* ===== 채널 · 방문 기록 ===== */
const CH = (() => { const q = new URLSearchParams(location.search); const ch = (q.get('ch') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20); if (ch) ss.set('ch', ch); return ss.get('ch') || '직접'; })();
(() => { const q = new URLSearchParams(location.search); if (q.get('feed')) { const by = (q.get('by') || '').slice(0, 30); if (by) ss.set('feedby', by); history.replaceState(null, '', location.pathname + '#/feed'); return; } const t = q.get('t'), s = q.get('s'); if (t && (s === 'store' || s === 'fund')) { history.replaceState(null, '', location.pathname + '#/' + s + '/' + t); } })();
// 상세 방문 — 들어온 길: H-피드 광고 클릭 → feed · H-마켓 목록 카드 클릭 → list · 그 밖에는 공유 링크 채널(ch) 또는 직접
const relHit = h => { try { return !!ss.get('relref:' + decodeURIComponent(h)); } catch (e) { return !!ss.get('relref:' + h); } }; // 연계 카드('함께 보면 좋은 상품')를 눌러 들어왔나
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a.relcard'); if (!a) return; const h = a.getAttribute('href') || ''; try { ss.set('relref:' + decodeURIComponent(h), 1); } catch (er) { ss.set('relref:' + h, 1); } }, true);
function logVisit(team, site) { const k = 'v_' + team + site; if (ss.get(k)) return; ss.set(k, 1); const ch = ss.get('adref:#/' + site + '/' + team) ? 'feed' : relHit('#/' + site + '/' + team) ? 'rel' : ss.get('lc_' + site + team) ? 'list' : CH; api('visit', { team, site, ch, anon: anonId(), dk: devKind() }).catch(() => {}); }

/* ===== 메인 ===== */
/* ===== 12/24 리뉴얼 — 새 홈 · 카테고리 매장 · 기획전 · 검색 · 편성 투표(운영MD팀) ===== */
const RN = { d: null, t: 0, prods: null, pt: 0, promos: null, mt: 0, recI: 0, recT: null };
const rnWait = (ms, p) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('시간 초과')), ms))]);
// 12/26 손님 화면은 기다리지 않게 — 이 브라우저에 저장해 둔 직전 데이터(12시간 이내)로 바로 그리고, 뒤에서 새로 받아 바뀌었으면 그 화면만 다시 그림
// (fresh === true 는 지금처럼 새로 받을 때까지 기다림 — 강사 · 교육생 편집 화면)
const rnLS = { get: k => { try { const v = JSON.parse(localStorage.getItem('rnc_' + k) || 'null'); return v && Date.now() - v.t < 12 * 3600e3 ? v.d : null; } catch (e) { return null; } }, set: (k, d) => { try { localStorage.setItem('rnc_' + k, JSON.stringify({ t: Date.now(), d })); } catch (e) {} } };
const rnSig = o => { try { return JSON.stringify(o, (k, v) => (k === 'at' ? undefined : v)); } catch (e) { return String(Math.random()); } };
const rnBgOn = {}; let rnRrT = null;
function rnRerender(h) {
  clearTimeout(rnRrT); rnRrT = setTimeout(() => {
    if ((location.hash || '#/') !== h) return; if (!/^#\/(|h|best|new|promos|shop|search|b|promo)(\/|$)/.test(h)) return; // 손님 화면만
    const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return; if (document.querySelector('.modal, .ovl')) return;
    const y = scrollY; Promise.resolve(route()).then(() => setTimeout(() => scrollTo(0, y), 60));
  }, 120);
}
function rnBg(key, f, apply) { if (rnBgOn[key]) return; rnBgOn[key] = 1; const h = location.hash || '#/'; f().then(r => { if (!r || r.ok === false) return; rnLS.set(key, r); if (apply(r)) rnRerender(h); }).catch(() => {}).finally(() => { rnBgOn[key] = 0; }); }
function rnSetProds(r) { RN.prods = r.items || []; RN.bund = r.bundles || []; RN.bm = {}; RN.bund.forEach(b => b.items.forEach(k => { if (!RN.bm[k]) RN.bm[k] = b; })); RN.bund.forEach(b => { if (b.rep) RN.bm[b.rep] = b; }); RN.pt = Date.now(); RN.psig = rnSig(r); }
async function rnData(fresh) {
  const age = Date.now() - RN.t;
  if (fresh !== true) {
    if (!RN.d) { const s = rnLS.get('home'); if (s) { RN.d = s; RN.t = 1; RN.dsig = rnSig(s); } }
    if (RN.d) { if (Date.now() - RN.t > (fresh === 'swr' ? 3000 : 20000)) rnBg('home', () => api('rnHome'), r => { const ch = rnSig(r) !== RN.dsig; RN.d = r; RN.t = Date.now(); RN.dsig = rnSig(r); return ch; }); return RN.d; }
  } else if (RN.d && age < 3000) return RN.d;
  const r = await api('rnHome'); RN.d = r; RN.t = Date.now(); RN.dsig = rnSig(r); rnLS.set('home', r); return r;
}
async function rnProdsGet(fresh) {
  if (!fresh) {
    if (!RN.prods) { const s = rnLS.get('prods'); if (s) { rnSetProds(s); RN.pt = 1; } }
    if (RN.prods) { if (Date.now() - RN.pt > 60000) rnBg('prods', () => api('rnProds'), r => { const ch = rnSig(r) !== RN.psig; rnSetProds(r); return ch; }); return RN.prods; }
  }
  const r = await api('rnProds'); rnSetProds(r); rnLS.set('prods', r); return RN.prods;
}
// 12/28 묶음전시 — 묶인 상품은 목록에서 대표 상품 하나로(숫자는 묶음 합계 · 검색 점수는 가장 높은 것) · 누르면 묶음 페이지
function rnFold(L, P) { const bm = RN.bm || {}; if (!Object.keys(bm).length) return L; const byK = {}; (P || RN.prods || []).forEach(o => { byK[o.k] = o; }); const out = [], seen = {}; L.forEach(o => { const b = bm[o.k]; if (!b) { out.push(o); return; } if (seen[b.id]) { if (o.rel != null && o.rel > (seen[b.id].rel || 0)) seen[b.id].rel = o.rel; return; } const r = byK[b.rep] || o; const x = Object.assign({}, r, { bid: b.id, bn: b.items.length, cart: 0, like: 0, buy: 0, disp: 0 }, o.rel != null ? { rel: o.rel } : {}); b.items.forEach(k => { const m = byK[k]; if (m) { x.cart += m.cart || 0; x.like += m.like || 0; x.buy += m.buy || 0; x.disp = Math.max(x.disp, m.disp || 0); } }); seen[b.id] = x; out.push(x); }); return out; }
async function rnPromosGet(fresh) {
  if (!fresh) {
    if (!RN.promos) { const s = rnLS.get('promos'); if (s) { RN.promos = s; RN.mt = 1; RN.msig = rnSig(s); } }
    if (RN.promos) { if (Date.now() - RN.mt > 30000) rnBg('promos', () => api('rnPromos'), r => { const ch = rnSig(r) !== RN.msig; RN.promos = r; RN.mt = Date.now(); RN.msig = rnSig(r); return ch; }); return RN.promos; }
  }
  const r = await api('rnPromos'); RN.promos = r; RN.mt = Date.now(); RN.msig = rnSig(r); rnLS.set('promos', r); return r;
}
const RNS = ['', '스킨케어', '메이크업·향', '식품', '침구·욕실·주방', '리빙·문화', '패션 잡화·액세서리', '패션 의류', '디지털·가전'];
const rnOrder = d => { const t = ((d && d.slots && d.slots.tab) || {}).items || []; const a = t.length ? t.filter(n => n >= 1 && n <= 8) : [1, 2, 3, 4, 5, 6, 7, 8]; [1, 2, 3, 4, 5, 6, 7, 8].forEach(n => { if (a.indexOf(n) < 0) a.push(n); }); return a; };
const rnImg = (u, alt, cls) => safeUrl(u) ? `<img class="${cls || ''}" src="${esc(u)}" alt="${esc(alt || '')}" loading="lazy">` : `<div class="rnnoimg ${cls || ''}">${esc(alt || '이미지 준비 중')}</div>`;
const rnPrice = o => `${o.list && o.list > o.price ? `<s>${won(o.list)}</s> <b class="rnpct">${Math.round((1 - o.price / o.list) * 100)}%</b> ` : ''}<b>${won(o.price)}</b>`;
// 엠블럼(사진 위) = 할인율 · 할인액 / 숏컷필터(가격 아래 · 매장 · 검색 위 버튼) = 행사명 — 행사 기간 안에서만 · 둘 다 검색어로 찾힘(검색사전)
const rnToday = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const rnEv = o => { const e = o && o.ev; if (!e || !e.n) return null; const d = rnToday(); return (!e.f || d >= e.f) && (!e.t || d <= e.t) ? e : null; };
const rnOffTxt = o => { if (!(o.list > o.price)) return ''; const r = Math.round((1 - o.price / o.list) * 100); return r >= 1 ? r + '%' : (o.list - o.price).toLocaleString('ko-KR') + '원↓'; };
const rnMd = x => x ? +x.slice(5, 7) + '/' + +x.slice(8, 10) : '';
const rnPcard = (o, href, extra) => { const ev = rnEv(o), off = rnOffTxt(o); const b = o.bid ? { id: o.bid, n: o.bn } : null; if (b && (!href || href === o.url)) href = '#/b/' + b.id; return `<a class="rnpc" href="${esc(href || o.url)}">${off ? `<span class="rnemb">${esc(off)}</span>` : ''}${rnImg(o.thumb, o.title, 'rnpi')}<div class="rnpt">${esc(o.title)}</div><div class="rnpp num">${rnPrice(o)}</div>${ev ? `<div class="rnsc">${esc(ev.n)}${ev.t ? ' ~' + rnMd(ev.t) : ''}</div>` : ''}${b ? `<div class="rnbx">묶음 · 외 ${b.n - 1}개</div>` : ''}${extra || ''}</a>`; };
// 12/30 묶음 전시 — 매장 탭 맨 위 '우리 매장 묶음' · 홈 중단 '묶음 모아 보기'(묶음 이름 · 대표 사진 · 최저가~ · 상품 N개 → 묶음 페이지)
function rnBundCard(b, byK) {
  const r = byK[b.rep] || byK[b.items[0]]; if (!r) return '';
  const ps = b.items.map(k => byK[k]).filter(Boolean).map(o => +o.price || 0).filter(v => v > 0); const lo = ps.length ? Math.min.apply(null, ps) : 0;
  return `<a class="rnpc" href="#/b/${esc(b.id)}">${rnImg(r.thumb, b.name, 'rnpi')}<div class="rnpt">${esc(b.name)}</div><div class="rnpp num">${lo ? lo.toLocaleString() + '원~' : ''}</div><div class="rnbx">묶음 · 상품 ${b.items.length}개</div></a>`;
}
function rnBundRowHtml(B, title, sub, max) {
  const byK = {}; (RN.prods || []).forEach(o => { byK[o.k] = o; }); const cards = B.map(b => rnBundCard(b, byK)).filter(Boolean);
  const n = max || cards.length; // 12/30 홈은 순서대로 10개 · 나머지는 '더 보기'
  return cards.length ? `<section class="rnsec"><h2>${title} <small class="meta">${cards.length}개</small></h2>${sub ? `<p class="rnsub">${sub}</p>` : ''}<div class="rnrow">${cards.slice(0, n).join('')}</div>${cards.length > n ? `<details class="rnprmore"><summary>나머지 ${cards.length - n}개 더 보기</summary><div class="rngrid">${cards.slice(n).join('')}</div></details>` : ''}</section>` : '';
}
function rnBundHomeFill() {
  rnProdsGet().then(() => { const el = $('#rnBundRow'); if (!el) return; const B = (RN.bund || []).slice().sort((a, b) => (a.team || 9) - (b.team || 9)); el.innerHTML = rnBundRowHtml(B, '🧺 묶음 모아 보기', '매장마다 비슷한 상품을 하나로 묶었어요 — 누르면 골라 보기', 10); }).catch(() => {});
}
// 숏컷필터 줄 — 지금 진행 중인 행사명 + 할인 상품 · 누르면 그것만
function rnShortcuts(L, cur, attr) { const M = {}; L.forEach(o => { const e = rnEv(o); if (e) M[e.n] = (M[e.n] || 0) + 1; }); const dn = L.filter(o => o.list > o.price).length; const ks = Object.keys(M); if (!ks.length && !dn) return ''; return `<div class="rnchips rnscs">${ks.map(n => `<button class="${cur === 'e:' + n ? 'on' : ''}" ${attr}="e:${esc(n)}">${esc(n)} <small>${M[n]}</small></button>`).join('')}${dn ? `<button class="${cur === 'd' ? 'on' : ''}" ${attr}="d">할인 상품 <small>${dn}</small></button>` : ''}${cur ? `<button ${attr}="">✕ 풀기</button>` : ''}</div>`; }
const rnScF = cur => !cur ? () => true : cur === 'd' ? o => o.list > o.price : o => { const e = rnEv(o); return !!e && 'e:' + e.n === cur; };
// 12/25 기획전 순위 — 유입(일 단위 순방문자 합 · DAU 합) 하나로 · ▲▼ = 직전 수업일 마감 대비
// 12/26 고객 화면에는 순위 · 기획전만(유입 수 · ▲▼ · 산정 기준은 교육생 · 강사 입장 때만)
const rnInside = () => !!(auth.p || auth.t || auth.a);
const rkMv = (pr, r) => !r ? '' : !pr ? '<small class="rkup">신규</small>' : pr > r ? `<small class="rkup">▲${pr - r}</small>` : pr < r ? `<small class="rkdn">▼${r - pr}</small>` : '<small class="meta">–</small>';
const rkRow = (x, src, mine, base) => `<a class="rnpr${mine ? ' mine' : ''}" href="#/promo/${esc(x.id)}/${src}"><div class="rnprb">${rnImg(x.img.cat, x.name, 'rnpri')}<b class="rnprn${x.r === 1 ? ' top' : ''}">${x.r ? (x.r === 1 ? '👑 1위' : x.r + '위') : '—'}</b></div><span class="rnprt"><span><b>${esc(x.name)}</b> ${base && rnInside() ? rkMv(x.pr, x.r) : ''}</span><small class="meta">${x.kind === 'team' ? '팀 기획전' : '개인 기획전'} · ${esc(RNS[x.team] || '')}</small>${rnInside() ? `<small class="rnprm">유입 <b>${x.n.vis}</b></small>` : ''}</span></a>`;
// 12/26 검색어 분석 — 8개 카테고리 · 기간(오늘 · 최근 7일 · 전체 누적) · 일별 — 강사 리뉴얼 관리 · 운영MD 매장 관리(교육생)
const QSC = {}; let QSR = '7d', QSF = -1; // QSF = 검색어 목록 카테고리(-1 전체)
async function rnQStatMount(box, token, myStore) {
  if (!box) return; let rg = QSR;
  const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 + '%' : '—';
  const draw = async () => {
    box.innerHTML = `<p class="meta">불러오는 중…</p>`;
    let R; try { const c = QSC[rg]; R = c && Date.now() - c.t < 60000 ? c.r : await api('rnQStat', { token, range: rg }); QSC[rg] = { t: c && c.r === R ? c.t : Date.now(), r: R }; } catch (e) { box.innerHTML = `<p class="meta">${esc(e.message)}</p>`; return; }
    const tot = R.cats.reduce((a, c) => a + c.times, 0); const CN = c => c ? R.stores[c] : '미분류';
    const btn = (k, l) => `<button class="btn ${rg === k ? '' : 'ghost'} sm" data-qr="${k}">${l}</button>`;
    const cats = R.cats.filter(c => c.c).concat(R.cats.filter(c => !c.c)); // 미분류는 맨 아래
    const TL = QSF < 0 ? R.terms.slice(0, 30) : R.terms.filter(t => t.c === QSF);
    box.innerHTML = `<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${btn('today', '오늘')}${btn('7d', '최근 7일')}${btn('all', '전체 누적')}<span class="meta" style="margin-left:auto">${R.from ? esc(R.from.slice(5).replace('-', '/')) + '~' : '전체 기간 · '}${esc(String(R.at).slice(5, 16))} 기준 · 검색 ${tot}회</span></div>
      <h3 class="rnh3">카테고리별</h3><div class="tblw"><table class="rntbl qcat"><tr><th>카테고리</th><th class="r">검색</th><th class="r">찾은 사람</th><th class="r">실패</th><th class="r">실패율</th><th>많이 찾은 검색어</th></tr>${cats.map(c => `<tr class="${myStore && c.c === myStore ? 'mine' : ''}${c.c ? '' : ' sum'}"><td><a href="#" data-qf="${c.c}"><b>${esc(c.name)}</b></a></td><td class="r">${c.times}</td><td class="r">${c.n}</td><td class="r">${c.fail}</td><td class="r">${pct(c.fail, c.times)}</td><td>${c.top.map(esc).join(' · ') || '<span class="meta">—</span>'}</td></tr>`).join('')}</table></div>
      <h3 class="rnh3">검색어 목록 <small class="meta">찾은 사람 순 · ${QSF < 0 ? '전체 상위 30' : esc(CN(QSF)) + ' ' + TL.length + '개'}</small></h3>
      <div class="rnchips qchips"><a href="#" data-qf="-1" class="${QSF < 0 ? 'on' : ''}">전체</a>${cats.map(c => `<a href="#" data-qf="${c.c}" class="${QSF === c.c ? 'on' : ''}${myStore && c.c === myStore ? ' my' : ''}">${esc(c.name)} <b>${R.terms.filter(t => t.c === c.c).length}</b></a>`).join('')}</div>
      <div class="tblw"><table class="rntbl"><tr><th class="r">순위</th><th>검색어</th>${QSF < 0 ? '<th>카테고리</th>' : ''}<th class="r">찾은 사람</th><th class="r">검색</th><th class="r">결과 수</th></tr>${TL.map((t, i) => `<tr class="${myStore && t.c === myStore && QSF < 0 ? 'mine' : ''}"><td class="r">${i + 1}</td><td><b>${esc(t.q)}</b></td>${QSF < 0 ? `<td>${esc(CN(t.c))}</td>` : ''}<td class="r">${t.n}</td><td class="r">${t.times}</td><td class="r">${t.fail ? '<b class="qfail">실패</b>' : t.res}</td></tr>`).join('') || `<tr><td colspan="6" class="meta">검색 기록 없음</td></tr>`}</table></div>
      <h3 class="rnh3">일별</h3><div class="tblw"><table class="rntbl"><tr><th>날짜</th><th class="r">검색</th><th class="r">검색한 사람</th><th class="r">실패</th><th>1위 검색어</th><th>실패 1위</th></tr>${R.days.map(d => `<tr><td>${esc(d.d.slice(5).replace('-', '/'))}</td><td class="r">${d.times}</td><td class="r">${d.n}</td><td class="r">${d.fail}</td><td>${d.top ? esc(d.top) + ` <small class="meta">${d.topN}명</small>` : '—'}</td><td>${d.ftop ? esc(d.ftop) + ` <small class="meta">${d.ftopN}명</small>` : '—'}</td></tr>`).join('') || '<tr><td colspan="6" class="meta">검색 기록 없음</td></tr>'}</table></div>
      <p class="cap">※ H-마켓 전체 검색 기준 · 찾은 사람 = 서로 다른 사람(기간 안 한 번) · 일별 검색한 사람 = 그날 서로 다른 사람 · 실패 = 결과 0건 · 반복 접속 자동 제외<br>※ 카테고리 이름이나 아래 버튼을 누르면 그 카테고리 검색어 전체 · 카테고리 분류 = 그 검색어로 찾히는 상품(상품명 · 태그 · 브랜드)이 가장 많은 매장 → 찾히는 상품이 없으면(실패 검색어) 검색어 사전 · 상품 규칙으로 → 그래도 없으면 미분류</p>`;
    box.querySelectorAll('[data-qr]').forEach(b => b.onclick = () => { rg = QSR = b.dataset.qr; draw(); });
    box.querySelectorAll('[data-qf]').forEach(b => b.onclick = e => { e.preventDefault(); QSF = +b.dataset.qf; const y = scrollY; draw().then(() => { scrollTo(0, y); const h = box.querySelector('.qchips'); if (h && b.closest('.qcat')) h.scrollIntoView({ block: 'start' }); }); });
  };
  draw();
}
const RN_DAYS = ['2026-12-24', '2026-12-28', '2026-12-30', '2026-12-31']; // 수업일(서버 RN_CLASS_DAYS와 같게)
const rkBase = b => b ? `${+b.slice(5, 7)}/${+b.slice(8, 10)} 마감` : '';
const rnWaitBox = (t, s, cls) => `<div class="rnwait ${cls || ''}"><b>📋 편성 대기 — ${esc(t)}</b><span>${esc(s || '12/24 편성 회의에서 투표로 정해요')}</span></div>`;
const rnTitle = (name, sub) => `<div class="rnov"><b>${esc(name)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
function rnBar(cur, d) {
  const ord = rnOrder(d); const tab = (h, l, k) => `<a class="${cur === k ? 'on' : ''}" href="${h}">${esc(l)}</a>`;
  const hm = d && d.on ? '#/' : '#/h'; // 12/24 리뉴얼 홈을 켜기 전에는 홈 · 로고가 리뉴얼 미리 보기(#/h)로 — '#/'는 지금 홈(손님용)
  return `<div class="rnhd"><a class="logo mk" href="${hm}"><b>H-</b>마켓</a><form class="rnsch" id="rnSch" role="search" autocomplete="off"><input id="rnQ" type="search" aria-label="상품 · 기획전 검색" placeholder="검색어를 입력해 주세요"><button type="submit" aria-label="검색">🔍</button><div class="rnsug" id="rnSug" hidden></div></form><a class="rnme" href="#/rn">교육생</a></div>
  <nav class="rntabs" aria-label="H-마켓 메뉴">${tab(hm, '홈', 'home')}${tab('#/best', '베스트', 'best')}${tab('#/new', 'NEW', 'new')}${ord.map(n => tab('#/shop/' + n, RNS[n], 's' + n)).join('')}${tab('#/promos', '기획전', 'promos')}</nav>`;
}
const rnRecent = { get: () => { try { return JSON.parse(localStorage.getItem('rnrecent') || '[]'); } catch (e) { return []; } }, add: q => { try { const L = rnRecent.get().filter(x => x !== q); L.unshift(q); localStorage.setItem('rnrecent', JSON.stringify(L.slice(0, 8))); } catch (e) {} } };
function rnBindBar(d) {
  const f = $('#rnSch'), q = $('#rnQ'), sug = $('#rnSug'); if (!f) return;
  const recs = (((d || {}).slots || {}).rec || {}).items || [];
  if (RN.recT) { clearInterval(RN.recT); RN.recT = null; }
  const setPh = () => { if (!recs.length) return; const x = recs[RN.recI % recs.length]; q.placeholder = x.q; /* 12/28 '추천 · ' 빼기 */ q.dataset.rec = x.q; };
  if (recs.length) { setPh(); RN.recT = setInterval(() => { if (!document.body.contains(q)) { clearInterval(RN.recT); RN.recT = null; return; } if (document.activeElement !== q) { RN.recI++; setPh(); } }, 3000); }
  const pop = (d || {}).pop || [];
  const show = () => { const R = rnRecent.get(); sug.innerHTML = (R.length ? `<div class="rnsg"><b>최근 검색어</b>${R.map(x => `<a href="#/search/${encodeURIComponent(x)}" data-rq="${esc(x)}">${esc(x)}</a>`).join('')}</div>` : '') + `<div class="rnsg"><b>인기 검색어</b>${pop.length ? `<ol>${pop.map((x, i) => `<li><a href="#/search/${encodeURIComponent(x.q)}" data-rq="${esc(x.q)}"><span class="rnrk">${i + 1}</span>${esc(x.q)}<em class="rnmv ${x.mv}">${x.mv === 'up' ? '▲' : x.mv === 'down' ? '▼' : x.mv === 'new' ? 'NEW' : '–'}</em></a></li>`).join('')}</ol>` : '<p class="meta">아직 없어요 — 서로 다른 2명 이상이 찾은 말이 여기에 올라와요</p>'}<p class="cap">최근 24시간 · 5분마다 바뀜</p></div>`; sug.hidden = false; $$('[data-rq]', sug).forEach(a => a.addEventListener('mousedown', () => { ss.set('rnsq', a.dataset.rq); })); };
  q.addEventListener('focus', show); q.addEventListener('blur', () => setTimeout(() => { sug.hidden = true; }, 200));
  f.onsubmit = e => { e.preventDefault(); const v = q.value.trim() || q.dataset.rec || ''; if (!v) { q.focus(); return; } ss.set('rnsq', v); sessionStorage.removeItem('rnqsc'); rnRecent.add(v); go('#/search/' + encodeURIComponent(v)); };
}
const rnFoot = () => `<div class="rnfoot"><b>지난 H-마켓(12/8~12/16)</b><nav><a href="#/old">처음 화면</a><a href="#/store">H-스토어</a><a href="#/fund">H-펀딩랩</a><a href="#/gallery/store">개인 상품</a><a href="#/feed">H-피드</a><a href="#/rank">정량 순위</a><a href="#/hmoney">H-머니</a></nav><p>H-마켓은 수업 연습용 가상 사이트 — 실제 판매 · 결제 · 배송 없음 · <a href="#/my">교육생 입장</a></p></div>`;
function rnCarousel(root) {
  $$('.rnmain', root).forEach(box => {
    const tr = $('.rncar', box); if (!tr) return; const n = tr.children.length; if (n < 2) return; let i = 0; const lab = $('.rncnt', box);
    const set = k => { i = (k + n) % n; tr.style.transform = `translateX(-${i * 100}%)`; if (lab) lab.textContent = `${i + 1} / ${n}`; };
    let t = setInterval(() => { if (!document.body.contains(tr)) { clearInterval(t); return; } set(i + 1); }, 4000);
    $$('[data-cv]', box).forEach(b => b.onclick = e => { e.preventDefault(); clearInterval(t); set(i + (+b.dataset.cv)); });
    // 손가락 좌우 넘기기(밀면 다음 · 당기면 이전) — 넘긴 뒤 바로 눌리지 않게 막음
    let x0 = null, moved = false;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; moved = false; }, { passive: true });
    box.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { moved = true; clearInterval(t); set(i + (dx < 0 ? 1 : -1)); } }, { passive: true });
    box.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
  });
}
function rnBandHtml(items, at) {
  if (!items.length) return rnWaitBox('띠배너', '개인 기획전 신청 → 투표로 정해요', 'thin');
  return `<div class="rnband" data-band="${at}">${items.map((x, k) => `<a class="rnbi${k ? '' : ' on'}" href="#/promo/${esc(x.promo.id)}/band">${rnImg(x.promo.img.top, x.promo.name, '')}<span><b>${esc(x.promo.name)}</b>${x.promo.sub ? `<small>${esc(x.promo.sub)}</small>` : ''}</span></a>`).join('')}${items.length > 1 ? `<i class="rnbdots">${items.map((x, k) => `<em class="${k ? '' : 'on'}"></em>`).join('')}</i>` : ''}</div>`;
}
function rnBandRoll() { // 3.5초마다 넘김 · 12/28 손가락으로 옆으로 밀어 넘기기(넘긴 뒤 3.5초 다시 셈)
  $$('.rnband').forEach(b => {
    const L = $$('.rnbi', b), D = $$('.rnbdots em', b); if (L.length < 2 || b.dataset.roll) return; b.dataset.roll = '1'; let i = 0, t = null;
    const show = j => { L[i].classList.remove('on'); if (D[i]) D[i].classList.remove('on'); i = (j + L.length) % L.length; L[i].classList.add('on'); if (D[i]) D[i].classList.add('on'); };
    const start = () => { clearInterval(t); t = setInterval(() => { if (!document.body.contains(b)) { clearInterval(t); return; } show(i + 1); }, 3500); };
    let sx = 0, sy = 0, dx = 0, dy = 0;
    b.addEventListener('touchstart', e => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; dx = 0; dy = 0; }, { passive: true });
    b.addEventListener('touchmove', e => { const p = e.touches[0]; dx = p.clientX - sx; dy = p.clientY - sy; }, { passive: true });
    b.addEventListener('touchend', () => { if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { show(i + (dx < 0 ? 1 : -1)); start(); } });
    b.addEventListener('click', e => { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); e.stopPropagation(); dx = 0; } }, true);
    start();
  });
}
function rnHomeHtml(d) {
  const S = d.slots || {}; const main = (S.main || {}).items || [], quick = (S.quick || {}).items || [], band = (S.band || {}).items || [];
  const mainH = main.length ? `<div class="rnmain"><div class="rncar">${main.map(p => `<a href="#/promo/${esc(p.id)}/main">${rnImg(p.img.main, p.name, '')}${rnTitle(p.name, p.sub)}</a>`).join('')}</div>${main.length > 1 ? `<button class="rncv l" data-cv="-1" aria-label="이전">‹</button><button class="rncv r" data-cv="1" aria-label="다음">›</button>` : ''}<span class="rncnt">1 / ${main.length}</span></div>` : rnWaitBox('메인 배너', '팀 기획전 8개 · 1분 피치 → 투표로 순서', 'big');
  const quickH = quick.length ? `<div class="rnquick">${quick.map(x => `<a href="#/promo/${esc(x.promo.id)}/quick">${rnImg(x.promo.img.icon, x.promo.qname, '')}<span>${esc(x.promo.qname)}</span></a>`).join('')}</div>` : `<div class="rnquick wait">${Array.from({ length: 10 }, () => '<a><i></i><span>편성 대기</span></a>').join('')}</div><p class="rnwcap">📋 퀵메뉴 — 개인 기획전 신청 → 투표 상위 10개</p>`;
  const A = d.auto || {}; const row = (t, L, f) => `<section class="rnsec"><h2>${t}</h2>${L.length ? `<div class="rnrow">${L.map(o => rnPcard(o, o.url, `<div class="rnps">${f(o)}</div>`)).join('')}</div>` : '<p class="meta">아직 기록이 없어요</p>'}</section>`;
  const autoH = A.on ? row('💳 지금 가장 많이 산 상품', A.buy || [], o => '구매 ' + o.buy) + row('🛒 지금 가장 많이 담은 상품', A.cart || [], o => '장바구니 ' + o.cart) + row('♥ 지금 가장 많이 찜한 상품', A.like || [], o => '찜 ' + o.like) : rnWaitBox('중단 자동 구좌 3단', '구매 · 장바구니 · 찜 실적으로 자동 정렬 — 편성 회의 때 공개');
  const theme = k => { const T = (d.themes || {})[k] || ['', '']; const L = (S[k] || {}).items || []; return `<section class="rnsec"><h2>${esc(T[0])}</h2><p class="rnsub">${esc(T[1])}</p>${L.length ? `<div class="rnrow">${L.filter(x => x.prod).map(x => rnPcard(x.prod, '#/promo/' + x.promo.id + '/' + k.replace('theme', 't'), `<div class="rnchip">${esc(x.promo.name)} 기획전 →</div>`)).join('')}</div>` : rnWaitBox((S[k] || {}).label || '하단 테마', '내 상품 신청 → 투표로 상위 10개 · 순서')}</section>`; };
  return `<div class="rnhome">${mainH}${quickH}${rnBandHtml(band.slice(0, 3), 'a')}${autoH}<div id="rnBundRow"></div>${rnBandHtml(band.slice(3, 6), 'b')}${theme('theme1')}${rnBandHtml(band.slice(6, 9), 'c')}${theme('theme2')}${rnBandHtml(band.slice(9, 12), 'd')}${theme('theme3')}</div>`;
}
const rnFlag = { get: () => { try { return localStorage.getItem('rnon2') !== '0'; } catch (e) { return true; } }, // 12/28 리뉴얼을 켰으므로 처음 오는 브라우저(카톡 등)도 리뉴얼 홈부터 — 예전 홈이 잠깐 뜨지 않게(꺼져 있으면 서버 답을 보고 '0'으로 바꿈)
  set: v => { try { localStorage.setItem('rnon2', v ? '1' : '0'); } catch (e) {} } }; // 키를 새로 — 켜기 전에 저장된 '0'(예전 홈)은 무시
const rnLive = () => rnFlag.get() || Date.now() >= Date.parse('2026-12-24T00:00:00+09:00'); // 교육생 화면의 리뉴얼 메뉴 · 점검 메모는 12/24부터(또는 리뉴얼 홈을 켠 뒤)
async function rnHomeView(force) {
  const stu = !force && !rnFlag.get() && rnLive() && !!(auth.p || auth.t); // 12/24 교육생 입장 중이면 리뉴얼 홈을 미리 보기로(손님은 강사가 켤 때까지 지금 홈)
  if (stu) force = 'stu';
  if (!force && !rnFlag.get()) { vHomeOld(); rnData(true).then(d => { if (d && d.on) { rnFlag.set(true); if ((location.hash || '#/') === '#/' || location.hash === '') rnHomeView(false); } }).catch(() => {}); return; } // 켜기 전에는 지금 홈을 바로 보여 주고 뒤에서만 확인
  loading();
  let d; try { d = await rnWait(force ? 45000 : 30000, rnData('swr')); } catch (e) { view.innerHTML = errBox(e); return; } // 12/28 느릴 때 예전 홈 대신 기다림 · 실패하면 다시 시도 안내
  if (!force) rnFlag.set(!!d.on);
  if (!d.on && !force) return vHomeOld();
  view.innerHTML = rnBar('home', d) + rnHomeHtml(d) + rnFoot(); // 12/25 미리 보기 안내 칸 없앰
  rnBindBar(d); rnCarousel(view); rnBandRoll(); rnPopup(d); rnBundHomeFill();
  if (d.on && !ss.get('rnhome')) { ss.set('rnhome', 1); api('rnImp', { ...feedArgs(), at: 'home', ids: ['home'] }).catch(() => {}); }
}
function vHome() { return rnHomeView(false); }
// 12/28 홈 팝업(투표로 3장) — 홈에 들어올 때마다 · '오늘 하루 보지 않기' · 누르면 기획전(유입 구좌 = 홈 팝업)
async function rnDemoItems() { // 12/28 예시 — 유입 많은 개인 기획전으로 팝업 3장 · 탭마다 푸시 1개(이 브라우저 화면에만 · 기록 안 남김)
  const M = await rnPromosGet().catch(() => ({ items: [] })); const V = M.vis || {}; const L = (M.items || []).filter(x => x.ready && x.img && x.img.top).sort((a, b) => (V[b.id] || 0) - (V[a.id] || 0));
  const me = L.filter(x => x.kind !== 'team'); const push = {}; L.forEach(x => { if (!push[x.team]) push[x.team] = { promo: x, q: '🔔 ' + x.name + '\n' + (x.sub || '지금 기획전에서 확인하세요'), tab: x.team, demo: 1 }; });
  return { popup: me.slice(0, 3).map(x => ({ promo: x, q: '', demo: 1 })), push: push };
}
async function rnPopup(d) {
  let L = (((d.slots || {}).popup || {}).items || []).slice(0, 4); if (!L.length && ss.get('rndemo')) L = (await rnDemoItems()).popup; if (!L.length || $('#rnPop')) return;
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); let skip = ''; try { skip = localStorage.getItem('rnpop_day') || ''; } catch (e) {}
  if (skip === today) return; // 12/28 홈에 들어올 때마다 뜸 — '오늘 하루 보지 않기'만 그날 막음
  let i = 0; const el = document.createElement('div'); el.id = 'rnPop'; el.className = 'rnpop';
  const close = day => { if (day) { try { localStorage.setItem('rnpop_day', today); } catch (e) {} } el.remove(); };
  const draw = () => { const x = L[i]; el.innerHTML = `<div class="rnpopb" role="dialog" aria-label="H-마켓 팝업"><a class="rnpopi" href="#/promo/${esc(x.promo.id)}${x.demo ? '' : '/popup'}">${rnImg(x.promo.img.top, x.promo.name, '')}<span><b>${esc(x.promo.name)}</b>${x.promo.sub ? `<small>${esc(x.promo.sub)}</small>` : ''}</span></a>${L.length > 1 ? `<div class="rnpopn"><button data-pp="-1" aria-label="이전">‹</button><em>${i + 1} / ${L.length}</em><button data-pp="1" aria-label="다음">›</button></div>` : ''}<div class="rnpopf"><button data-pc="day">오늘 하루 보지 않기</button><button data-pc="x">닫기</button></div></div>`;
    $$('[data-pp]', el).forEach(b => b.onclick = () => { i = (i + +b.dataset.pp + L.length) % L.length; draw(); }); $$('[data-pc]', el).forEach(b => b.onclick = () => close(b.dataset.pc === 'day')); $('.rnpopi', el).onclick = () => close(false); };
  draw(); el.onclick = e => { if (e.target === el) close(false); }; document.body.appendChild(el); window.addEventListener('hashchange', () => el.remove(), { once: true });
  // 12/29 팝업도 옆으로 밀어 넘기기(휴대폰) — 민 뒤에는 기획전으로 넘어가지 않음
  if (L.length > 1) {
    let sx = 0, sy = 0, dx = 0, dy = 0;
    el.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; dy = 0; }, { passive: true });
    el.addEventListener('touchmove', e => { const t = e.touches[0]; dx = t.clientX - sx; dy = t.clientY - sy; }, { passive: true });
    el.addEventListener('touchend', () => { if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { i = (i + (dx < 0 ? 1 : -1) + L.length) % L.length; draw(); } });
    el.addEventListener('click', e => { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); e.stopPropagation(); dx = 0; } }, true);
  }
  if (!L[0].demo) api('rnImp', { ...feedArgs(), at: 'popup', ids: L.map(x => x.promo.id) }).catch(() => {});
}
// 12/28 푸시 알림(탭마다 1개) — 그 탭에 들어올 때마다 위에서 내려옴 · 7초 뒤 사라짐
function rnPushCard(x, still) { const P = String(x.q || '').split('\n'); return `<${still ? 'div' : `a href="#/promo/${esc(x.promo.id)}${x.demo ? '' : '/push'}"`} class="rnpush${still ? ' still' : ''}"><i>H</i><span><small>H-마켓 · 지금</small><b>${esc(P[0] || '')}</b><em>${esc(P[1] || '')}</em></span></${still ? 'div' : 'a'}>`; }
async function rnPush(d, n) {
  const old = $('#rnPush'); if (old) old.remove();
  let x = (((d.slots || {}).push || {}).items || []).find(o => o.tab === n); if (!x && ss.get('rndemo')) x = (await rnDemoItems()).push[n]; RN.pushAt = RN.pushAt || {}; if (!x || Date.now() - (RN.pushAt[n] || 0) < 15000) return; RN.pushAt[n] = Date.now(); // 12/28 탭에 들어올 때마다(같은 탭 15초 안 다시 그리기는 한 번만)
  // 12/29 탭 화면이 열리고 1.5초 뒤에 내려옴 — 그사이 다른 화면으로 가면 띄우지 않음
  const at = location.hash; await new Promise(r => setTimeout(r, 1500)); if (location.hash !== at || $('#rnPush')) return;
  const el = document.createElement('div'); el.id = 'rnPush'; el.className = 'rnpushw'; el.innerHTML = rnPushCard(x) + '<button aria-label="닫기">×</button>';
  $('button', el).onclick = () => el.remove(); $('a', el).onclick = () => el.remove(); document.body.appendChild(el); window.addEventListener('hashchange', () => el.remove(), { once: true }); requestAnimationFrame(() => el.classList.add('on')); // 다른 화면으로 가면 바로 사라짐
  setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 400); }, 7000);
  // 12/28 위로 · 옆으로 밀면 닫힘(휴대폰)
  let sx = 0, sy = 0, dx = 0, dy = 0, moving = false;
  el.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; dy = 0; moving = true; el.style.transition = 'none'; }, { passive: true });
  el.addEventListener('touchmove', e => { if (!moving) return; const t = e.touches[0]; dx = t.clientX - sx; dy = Math.min(0, t.clientY - sy); el.style.transform = `translate(calc(-50% + ${dx}px), ${dy}px)`; el.style.opacity = String(Math.max(0.3, 1 - (Math.abs(dx) + Math.abs(dy)) / 300)); }, { passive: true });
  el.addEventListener('touchend', () => {
    moving = false; el.style.transition = '';
    if (dy < -30 || Math.abs(dx) > 80) { el.style.transition = 'transform .25s ease, opacity .25s ease'; el.style.transform = Math.abs(dx) > 80 ? `translate(calc(-50% + ${dx > 0 ? 600 : -600}px), 0)` : 'translate(-50%, -160%)'; el.style.opacity = '0'; setTimeout(() => el.remove(), 260); }
    else { el.style.transform = ''; el.style.opacity = ''; }
  });
  $('a', el).addEventListener('click', e => { if (Math.abs(dx) > 8 || dy < -8) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  if (!x.demo) api('rnImp', { ...feedArgs(), at: 'push', ids: [x.promo.id] }).catch(() => {});
}
/* 매장 */
const rnPop = o => (o.buy || 0) + (o.cart || 0) + (o.like || 0);
const RN_SORT = [['disp', '추천순'], ['buy', '많이 산'], ['cart', '많이 담은'], ['low', '낮은 가격'], ['high', '높은 가격']];
const rnSortF = m => m === 'buy' ? (a, b) => b.buy - a.buy || rnPop(b) - rnPop(a) : m === 'cart' ? (a, b) => b.cart - a.cart || rnPop(b) - rnPop(a) : m === 'low' ? (a, b) => a.price - b.price : m === 'high' ? (a, b) => b.price - a.price : (a, b) => b.disp - a.disp || rnPop(b) - rnPop(a);
async function rnShop(n) {
  n = +n; if (!(n >= 1 && n <= 8)) return go('#/'); loading();
  try {
    const [d, P, M] = await Promise.all([rnData(), rnProdsGet(), rnPromosGet()]);
    const mode = ss.get('rnsort') || 'disp'; const scur = ss.get('rnsc' + n) || ''; const L0 = rnFold(P, P).filter(o => o.store === n); const L = L0.filter(rnScF(scur)).sort(rnSortF(mode));
    const mine = (M.items || []).filter(p => p.team === n); const ord = ((M.sord || {})[n] || []); const team = mine.filter(p => p.kind === 'team'), me = mine.filter(p => p.kind !== 'team');
    const sorted = ord.length ? ord.map(id => mine.find(p => p.id === id)).filter(Boolean).concat(mine.filter(p => ord.indexOf(p.id) < 0)) : team.concat(me);
    view.innerHTML = rnBar('s' + n, d) + `<div class="rnshead"><h1>${esc(RNS[n])}</h1><span class="meta">운영${n}팀이 운영하는 매장 · 상품 ${L.length}개</span></div>`
      + (sorted.length ? `<div class="rnmain r4"><div class="rncar">${sorted.map(p => `<a href="#/promo/${esc(p.id)}/shop">${rnImg(p.img.cat, p.name, '')}${rnTitle(p.name, p.sub)}${p.kind === 'team' ? '<em class="rntag">팀 기획전</em>' : ''}</a>`).join('')}</div>${sorted.length > 1 ? `<button class="rncv l" data-cv="-1" aria-label="이전">‹</button><button class="rncv r" data-cv="1" aria-label="다음">›</button>` : ''}<span class="rncnt">1 / ${sorted.length}</span></div>` : rnWaitBox('매장 기획전', '12/24 팀 기획전 · 개인 기획전을 만들면 여기에 걸려요'))
      + (rnBundRowHtml((RN.bund || []).filter(b => b.team === n), '🧺 우리 매장 묶음', '') || '<p class="cap">🧺 묶음을 만들면 여기 맨 위에 나와요</p>')
      + rnShortcuts(L0, scur, 'data-sc') + `<div class="sorttab rnsort">${RN_SORT.map(x => `<button class="${x[0] === mode ? 'on' : ''}" data-rs="${x[0]}">${x[1]}</button>`).join('')}</div>`
      + `<div class="rngrid">${L.map(o => rnPcard(o, o.url, `<div class="rnps">♥ ${o.like} · 담기 ${o.cart}${o.buy ? ' · 구매 ' + o.buy : ''}</div>`)).join('') || '<p class="meta">상품이 없어요</p>'}</div><p class="cap">※ 추천순 = 첫 진열 순서(12/17~23 방문 · 장바구니 · 찜) · 반복 접속은 공개 기준으로 자동 제외</p>` + rnFoot();
    rnBindBar(d); rnCarousel(view); rnPush(d, n); $$('[data-rs]').forEach(b => b.onclick = () => { ss.set('rnsort', b.dataset.rs); rnShop(n); }); $$('[data-sc]').forEach(b => b.onclick = () => { ss.set('rnsc' + n, b.dataset.sc); rnShop(n); });
  } catch (e) { view.innerHTML = errBox(e) + rnFoot(); }
}
async function rnRankView() {
  loading();
  if (!rnInside()) { const d0 = await rnData().catch(() => null); view.innerHTML = (d0 ? rnBar('best', d0) : '') + `<div class="rnshead"><h1>🏆 기획전 순위</h1></div><div class="card"><b>교육생 · 강사 전용 화면입니다</b><p class="meta"><a href="#/my">교육생 메뉴 → 나로 입장</a> 뒤에 볼 수 있어요</p></div>` + rnFoot(); if (d0) rnBindBar(d0); return; }
  try {
    const [d, K, me] = await Promise.all([rnData().catch(() => null), api('rnRank'), auth.p ? api('rnMe', { token: auth.p }).catch(() => null) : Promise.resolve(null)]);
    const L = K.items || [], RL = L.filter(x => x.r), B = K.base || '';
    const myIds = me ? ((me.promos || (me.promo ? [me.promo] : [])).map(x => x.id).filter(Boolean)).concat(me.me && me.me.team ? ['T' + me.me.team, 'T' + me.me.team + '-2'] : []) : [];
    const mine = L.filter(x => myIds.indexOf(x.id) >= 0);
    const up = x => { const a = L.filter(u => u.n.vis > x.n.vis).sort((p, q) => p.n.vis - q.n.vis)[0]; return a ? `${a.r}위까지 유입 <b>+${a.n.vis - x.n.vis + 1}</b>` : x.r === 1 ? '현재 1위' : ''; };
    const myBox = !auth.p ? `<div class="card rkme"><div class="meta">우리 팀 · 내 기획전 순위는 <a href="#/my">교육생 메뉴 → 나로 입장</a> 뒤에 표시</div></div>` : !mine.length ? `<div class="card rkme"><div class="meta">완성한 기획전이 없습니다 — <a href="#/rn">운영MD 화면</a>에서 기획전을 완성하면 순위에 반영</div></div>`
      : `<div class="card rkme"><div class="meta">우리 팀 · 내 기획전</div>${mine.map(x => `<div class="rkmy"><div><b>${esc(x.name)}</b> <small class="meta">${x.kind === 'team' ? '팀' : '개인'}</small></div><div class="big">${x.r ? x.r + '위' : '—'} <small class="meta">· 유입 ${x.n.vis}</small> ${B ? rkMv(x.pr, x.r) : ''}</div><div class="meta">${x.r ? up(x) : '유입 없음 — 유입이 1 이상이면 순위에 반영'}</div></div>`).join('')}</div>`;
    const rise = B ? L.filter(x => x.r && x.pr && x.pr > x.r).sort((a, b) => (b.pr - b.r) - (a.pr - a.r)).slice(0, 3) : [];
    const riseBox = B ? `<div class="card rise"><b>🚀 순위 상승 TOP 3</b> <small class="meta">${rkBase(B)} 대비</small><div style="margin-top:6px">${rise.length ? rise.map(x => `<b>${esc(x.name)}</b> <small class="rkup">▲${x.pr - x.r}</small>`).join(' · ') : `<span class="meta">${rkBase(B)} 대비 상승한 기획전 없음</span>`}</div></div>` : '';
    const table = `<div class="tblw"><table class="rank rnprtbl"><thead><tr><th>순위${B ? ` <small class="meta">(${rkBase(B)} 대비)</small>` : ''}</th><th>기획전</th><th class="r">유입</th></tr></thead><tbody>${L.map(x => `<tr class="${myIds.indexOf(x.id) >= 0 ? 'mine' : ''}"><td>${x.r ? `<b>${x.r === 1 ? '👑 ' : ''}${x.r}</b> ${B ? rkMv(x.pr, x.r) : ''}` : '<span class="meta">—</span>'}</td><td><a href="#/promo/${esc(x.id)}/rank"><b>${esc(x.name)}</b></a><br><small class="meta">${x.kind === 'team' ? '팀' : '개인'} · ${esc(RNS[x.team] || '')}</small></td><td class="r"><b>${x.n.vis}</b></td></tr>`).join('')}</tbody></table></div>`;
    view.innerHTML = (d ? rnBar('best', d) : '') + `<div class="rnshead"><h1>🏆 기획전 순위</h1><span class="meta">완성 기획전 ${L.length}개 · 2분 단위 갱신${K.at ? ' · ' + esc(String(K.at).slice(5, 16)) + ' 기준' : ''}</span></div>`
      + myBox + riseBox + (L.length ? table : rnWaitBox('기획전 순위', '기획전을 완성하면 여기에 들어와요'))
      + `<p class="cap">※ 유입 = 기획전 페이지 순방문자(일 단위 중복 제거 — 같은 사람은 하루 1회, 날짜가 다르면 각각 집계 · 교육생 · 강사 · 고객 동일 기준) · 전체 기간 누적 · 유입이 같으면 공동 순위${B ? ` · ▲▼ = ${rkBase(B)} 순위 대비(휴일 유입도 즉시 반영) · 신규 = ${rkBase(B)} 시점 유입 0 → 현재 유입 발생` : ''}</p>` + rnFoot();
    if (d) rnBindBar(d);
  } catch (e) { view.innerHTML = errBox(e) + rnFoot(); }
}
async function rnBest() {
  loading();
  try {
    const [d, P, K] = await Promise.all([rnData(), rnProdsGet(), api('rnRank').catch(() => null)]);
    const RL = K ? (K.items || []).filter(x => x.r) : [], KB = K ? K.base : ''; // 12/25 기획전 성과 TOP 5 → 기획전 순위(전체)
    const best = rnFold(P, P).filter(o => o.store >= 1 && rnPop(o) > 0).sort((a, b) => rnPop(b) - rnPop(a)).slice(0, 20);
    view.innerHTML = rnBar('best', d) + `<div class="rnshead"><h1>베스트</h1><span class="meta">기획전 순위 · 베스트 상품</span></div>`
      + `<section class="rnsec"><h2>기획전 순위 ${rnInside() ? '<a class="rnmore" href="#/best/rank">자세히 보기 →</a>' : ''}</h2><p class="rnsub">${rnInside() ? '유입(일 단위 순방문자) 기준' + (KB ? ' · ▲▼ ' + rkBase(KB) + ' 대비' : '') : '고객이 많이 찾은 기획전'}</p>`
      + (RL.length ? `<div class="rnprs">${RL.slice(0, 10).map(x => rkRow(x, 'best', false, KB)).join('')}</div>${RL.length > 10 ? `<details class="rnprmore"><summary>나머지 ${RL.length - 10}개 더 보기</summary><div class="rnprs">${RL.slice(10).map(x => rkRow(x, 'best', false, KB)).join('')}</div></details>` : ''}` : rnWaitBox('기획전 순위', '기획전 유입이 생기면 자동으로 집계')) + '</section>'
      + `<section class="rnsec"><h2>베스트 상품</h2><div class="rngrid">${best.map((o, i) => rnPcard(o, o.url, `<div class="rnps"><b>${i + 1}</b> · 구매 ${o.buy} · 담기 ${o.cart} · ♥ ${o.like}</div>`)).join('')}</div></section>${rnInside() ? '<p class="cap">※ 베스트 상품 = 구매 + 장바구니 + 찜 · 반복 접속 자동 제외</p>' : ''}` + rnFoot();
    rnBindBar(d);
  } catch (e) { view.innerHTML = errBox(e) + rnFoot(); }
}
async function rnPromosView() {
  loading();
  try {
    const [d, M] = await Promise.all([rnData(), rnPromosGet()]); const by = {}; (M.items || []).forEach(p => { by[p.id] = p; });
    const ids = ((M.order || {}).order || []).filter(id => by[id]); (M.items || []).forEach(p => { if (ids.indexOf(p.id) < 0) ids.push(p.id); });
    view.innerHTML = rnBar('promos', d) + `<div class="rnshead"><h1>기획전</h1><span class="meta">${ids.length}개 · 사다리타기로 첫 순서 → 본 사람 10명이 넘으면 배너 클릭률 순(30분마다)</span></div>`
      + (ids.length ? `<div class="rnplist two big">${ids.map(id => { const p = by[id]; return `<a class="rnpb" href="#/promo/${esc(id)}/tab">${rnImg(safeUrl(p.img.top) ? p.img.top : p.img.cat, p.name, '')}${rnTitle(p.name, p.sub)}<em class="rntag">${p.kind === 'team' ? '팀 · ' : ''}${esc(RNS[p.team] || '')}</em></a>`; }).join('')}</div>` : rnWaitBox('기획전', '12/24 기획전을 만들면 여기에 모여요')) + rnFoot();
    rnBindBar(d);
    const k = 'rnimp_' + ids.length; if (ids.length && !ss.get(k)) { ss.set(k, 1); api('rnImp', { ...feedArgs(), at: 'tab', ids }).catch(() => {}); }
  } catch (e) { view.innerHTML = errBox(e) + rnFoot(); }
}
async function rnPromoPage(id, src) {
  loading();
  try {
    const [d, r] = await Promise.all([rnData().catch(() => null), api('rnPromo', { id, token: viewTok() })]); const p = r.promo;
    view.innerHTML = rnBar('', d) + `<div class="rnptop">${rnImg(p.img.top, p.name, '')}${rnTitle(p.name, p.sub)}</div><div class="rnshead"><span class="meta">${p.kind === 'team' ? '팀 기획전' : '개인 기획전'} · ${esc(RNS[p.team] || '')} · ${esc(p.owner || '')}${rnInside() ? ' · 유입 ' + r.visitors : ''}</span><button class="rnshare" id="rnShare" aria-label="공유하기" title="공유하기"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span>공유</span></button></div>`
      + (p.ready ? '' : `<div class="hint">아직 준비 중 — 완성하면 손님에게 보여요</div>`)
      + `<div class="rngrid" id="rnPG">${r.items.map((o, i) => rnPcard(o, o.url, i === 0 ? '<div class="rnchip">⭐ 대표 상품</div>' : '')).join('')}</div>`
      + (r.rel && (r.rel.items || []).length ? `<section class="rnsec rnrel"><h2>함께 보면 좋은 기획전</h2>${r.rel.msg ? `<p class="rnsub">${esc(r.rel.msg)}</p>` : ''}<div class="rnplist two">${r.rel.items.map(x => `<a class="rnpb" href="#/promo/${esc(x.id)}/rel">${rnImg(x.img.cat, x.name, '')}${rnTitle(x.name, x.sub)}<em class="rntag">${x.kind === 'team' ? '팀' : '개인'}</em></a>`).join('')}</div></section>` : '') + rnFoot();
    if (d) rnBindBar(d);
    // 12/29 기획전 공유하기 — 휴대폰은 공유 창(카톡 등), PC는 링크 복사 · 공유 링크로 들어온 손님은 유입 구좌 '공유 링크'
    // 12/29 카톡 미리 보기에 기획전 이름 · 부제 · 사진이 나오게 — p/기획전.html(미리 보기 전용 쪽)이 있으면 그 주소로 공유
    if (!RN.shareIds) fetch('/p/ids.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).then(L => { RN.shareIds = new Set(L); }).catch(() => { RN.shareIds = new Set(); });
    { const sb = $('#rnShare'); if (sb) sb.onclick = async () => { const st = Date.now().toString(36); const url = RN.shareIds && RN.shareIds.has(p.id) ? location.origin + '/p/' + encodeURIComponent(p.id) + '.html?s=' + st : location.origin + '/?s=' + st + '#/promo/' + encodeURIComponent(p.id) + '/share'; const data = { title: p.name + ' | H-마켓', text: (p.sub || p.name) + ' — H-마켓 기획전', url };
      try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요 — 카톡 · 메시지에 붙여 넣으세요'); } catch (e) { prompt('아래 링크를 복사하세요', url); } }; }
    // 12/25 기획전 순위 — 이 기획전에서 상품을 누른 사람(상품 클릭률)
    $$('#rnPG > a').forEach((a, i) => a.addEventListener('click', () => { const o = r.items[i]; if (!o || !p.ready) return; const kk = 'rpc_' + id + '|' + o.k; if (ss.get(kk)) return; ss.set(kk, 1); api('rnPc', { ...feedArgs(), id, k: o.k, ch: CH, dk: devKind() }).catch(() => {}); }));
    const k = 'rpv_' + id; if (!ss.get(k) && p.ready) { ss.set(k, 1); api('rnPv', { ...feedArgs(), id, src: String(src || 'direct'), ch: CH, dk: devKind() }).catch(() => {}); }
  } catch (e) { view.innerHTML = errBox(e) + rnFoot(); }
}
/* 검색 — 추천순 = 검색어가 맞는 정도(상품명 3 · 태그 2 · 브랜드 2 · 매장 1) 먼저, 같으면 인기(구매 + 장바구니 + 찜) */
function rnScore(o, toks) { let s = 0; const t = String(o.title || '').toLowerCase(), g = String(o.tags || '').toLowerCase(), b = String(o.brand || '').toLowerCase(), st = String(RNS[o.store] || '').toLowerCase(); const ev = rnEv(o), en = ev ? ev.n.toLowerCase().replace(/\s+/g, '') : '', off = rnOffTxt(o); toks.forEach(k => { if (t.includes(k)) s += 3; if (g.includes(k)) s += 2; if (b.includes(k)) s += 2; if (st.includes(k)) s += 1; if (en && (en.includes(k.replace(/\s+/g, '')) || k.replace(/\s+/g, '').includes(en))) s += 2; if (off && (/^(할인|세일|sale|특가|행사)$/.test(k) || k === off.toLowerCase())) s += 2; }); return s; } // 검색사전: 행사명(숏컷필터) · '할인 · 세일 · 특가 · 행사' · '20%' 같은 엠블럼 글자도 찾힘
async function rnSearchView(q) {
  q = String(q || '').trim(); loading();
  try {
    const [d, P, M] = await Promise.all([rnData(), rnProdsGet(), rnPromosGet()]); const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
    const mode = ss.get('rnqsort') || 'rel'; const flt = +(ss.get('rnqst') || 0);
    let L = rnFold(P.map(o => Object.assign({}, o, { rel: rnScore(o, toks) })).filter(o => o.rel > 0), P); // 검색은 등록된 상품 전부(매장 미배정도) — 전시(매장 · 기획전 · 구좌)와 따로
    const byK = {}; P.forEach(o => { byK[o.k] = o; }); const V = M.vis || {};
    const rec = ((((d || {}).slots || {}).rec || {}).items || []).find(x => x.q.replace(/\s/g, '').toLowerCase() === q.replace(/\s/g, '').toLowerCase());
    const pm = (M.items || []).map(p => { let s = 0; const nm = (p.name + ' ' + p.sub).toLowerCase(); toks.forEach(k => { if (nm.includes(k)) s += 3; (p.items || []).forEach(x => { if (byK[x] && String(byK[x].title).toLowerCase().includes(k)) s += 1; }); }); return [p, s]; }).filter(x => x[1] > 0 && !(rec && rec.promo && rec.promo.id === x[0].id)) /* 12/28 맨 위 추천 검색어 기획전은 아래 줄에서 뺌(중복 방지) */.sort((a, b) => b[1] - a[1] || (V[b[0].id] || 0) - (V[a[0].id] || 0)).slice(0, 5) /* 12/28 점수 높은 순(이름 · 부제 3점, 담은 상품명 1점) → 같으면 유입 많은 순 */.map(x => x[0]);
    const total = L.length + pm.length + (rec ? 1 : 0);
    if (ss.get('rnsq') === q) { sessionStorage.removeItem('rnsq'); api('rnSearch', { ...feedArgs(), q, n: total, dk: devKind() }).catch(() => {}); }
    const stores = [...new Set(L.map(o => o.store))].sort((a, b) => a - b);
    if (flt) L = L.filter(o => o.store === flt); const L1 = L; const qsc = ss.get('rnqsc') || ''; L = L.filter(rnScF(qsc));
    L.sort(mode === 'rel' ? (a, b) => b.rel - a.rel || rnPop(b) - rnPop(a) : rnSortF(mode));
    view.innerHTML = rnBar('', d) + `<div class="rnshead"><h1>'${esc(q)}' 검색 결과</h1><span class="meta">${total ? '상품 ' + L.length + '개' + (pm.length ? ' · 기획전 ' + pm.length + '개' : '') : ''}</span></div>`
      + (rec ? `<a class="rnpb rec" href="#/promo/${esc(rec.promo.id)}/rec">${rnImg(rec.promo.img.cat, rec.promo.name, '')}${rnTitle(rec.promo.name, rec.promo.sub)}<em class="rntag rec">추천</em></a>` : '')
      + (pm.length ? `<h2 class="rnh2">기획전</h2><div class="rnrow">${pm.map(p => `<a class="rnpc pm" href="#/promo/${esc(p.id)}/search">${rnImg(p.img.cat, p.name, 'wide')}<div class="rnpt">${esc(p.name)}</div>${rnInside() ? `<div class="rnps">유입 ${V[p.id] || 0}</div>` : ''}</a>`).join('')}</div>` : '')
      + (total ? `<h2 class="rnh2">상품</h2><div class="rnchips"><button class="${flt ? '' : 'on'}" data-qs="0">전체</button>${stores.filter(n => n >= 1).map(n => `<button class="${flt === n ? 'on' : ''}" data-qs="${n}">${esc(RNS[n])}</button>`).join('')}</div>${rnShortcuts(L1, qsc, 'data-qsc')}<div class="sorttab rnsort">${[['rel', '추천순']].concat(RN_SORT.slice(1)).map(x => `<button class="${x[0] === mode ? 'on' : ''}" data-qm="${x[0]}">${x[1]}</button>`).join('')}</div><div class="rngrid">${L.map(o => rnPcard(o, o.url, `<div class="rnps">${RNS[o.store] ? esc(RNS[o.store]) : '매장 미정'} · ♥ ${o.like} · 담기 ${o.cart}</div>`)).join('')}</div><p class="cap">※ 추천순 = 검색어가 상품명에 있으면 3점 · 검색 태그 2점 · 브랜드 2점 · 매장 이름 1점 → 점수 높은 순, 같으면 인기(구매 + 장바구니 + 찜)</p>`
        : `<div class="rnzero"><b>'${esc(q)}' 검색 결과가 없어요</b><p>다른 단어로 찾아보세요 — 이 검색어는 <b>실패 검색어</b>로 매장 운영팀에 전달돼요</p>${(d.pop || []).length ? `<div class="rnchips">${d.pop.map(x => `<a href="#/search/${encodeURIComponent(x.q)}" data-rq2="${esc(x.q)}">${esc(x.q)}</a>`).join('')}</div>` : ''}</div>`) + rnFoot();
    rnBindBar(d); if ($('#rnQ')) $('#rnQ').value = q;
    $$('[data-qs]').forEach(b => b.onclick = () => { ss.set('rnqst', +b.dataset.qs); rnSearchView(q); });
    $$('[data-qm]').forEach(b => b.onclick = () => { ss.set('rnqsort', b.dataset.qm); rnSearchView(q); });
    $$('[data-qsc]').forEach(b => b.onclick = () => { ss.set('rnqsc', b.dataset.qsc); rnSearchView(q); });
    $$('[data-rq2]').forEach(a => a.addEventListener('click', () => { ss.set('rnsq', a.dataset.rq2); }));
  } catch (e) { view.innerHTML = errBox(e) + rnFoot(); }
}
/* 상세페이지 — 바로 구매(가상) · 점검 메모(반 친구 상품) */
function rnProdKey(team) { return galCtx ? 'p:' + galCtx.team + '|' + galCtx.name + (galCtx.x ? '|x' + galCtx.x : '') : 't:' + team; }
function rnBuyRec(team) { if (galCtx && galCtx.self) return; const k = rnProdKey(team); if (ss.get('rnb_' + k)) return; ss.set('rnb_' + k, 1); api('rnBuy', { ...feedArgs(), k, ch: CH, dk: devKind() }).catch(() => {}); }
function rnMemoMount(team) {
  if (!auth.p || (galCtx && galCtx.self) || !rnLive()) return; const k = rnProdKey(team); if ($('#rnMemo')) return;
  const box = document.createElement('div'); box.className = 'sec rnmemo'; box.id = 'rnMemo';
  box.innerHTML = `<details><summary>🔧 점검 메모 남기기 <small class="meta">(운영MD — 매장 분류 · 가격 · 표시 · 검색 태그가 이상하면)</small></summary><form id="rnMf"><input id="rnMt" maxlength="120" placeholder="예: '보온병'으로 검색하면 안 나와요 — 태그에 보온병 추가 / 가전보다 주방 매장이 맞아요"><button class="btn btn-line" type="submit" style="width:auto">남기기</button></form><p class="cap">상품 주인과 그 매장 운영팀이 매장 관리 화면에서 봐요</p></details>`;
  const fb = $('#fixbar'); if (fb) fb.parentNode.insertBefore(box, fb); else view.appendChild(box);
  $('#rnMf').onsubmit = async e => { e.preventDefault(); const b = $('#rnMf button'); b.disabled = true; try { await api('rnMemo', { token: auth.p, k, text: $('#rnMt').value }); $('#rnMt').value = ''; toast('점검 메모를 남겼어요 — 고마워요'); } catch (err) { toast(err.message); } finally { b.disabled = false; } };
}
/* 교육생 — 운영MD팀 화면 */
async function rnCropUp(file, kind) {
  const R = { main: [1200, 400], cat: [1200, 300], top: [1200, 600], icon: [400, 400] }[kind]; if (!/^image\//.test(file.type)) throw new Error('이미지 파일만 올릴 수 있어요');
  const bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('이미지를 읽지 못했어요')); im.src = URL.createObjectURL(file); });
  const W = bmp.naturalWidth, H = bmp.naturalHeight, ar = R[0] / R[1]; let sw = W, sh = Math.round(W / ar); if (sh > H) { sh = H; sw = Math.round(H * ar); }
  const cv = document.createElement('canvas'); cv.width = R[0]; cv.height = R[1]; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, R[0], R[1]); cx.drawImage(bmp, Math.round((W - sw) / 2), Math.round((H - sh) / 2), sw, sh, 0, 0, R[0], R[1]);
  const r = await api('upload', { token: auth.p, team: '', name: kind + '_' + file.name, mime: 'image/jpeg', b64: cv.toDataURL('image/jpeg', 0.86).split(',')[1] });
  return { url: r.url, small: sw < R[0] * 0.6 };
}
const RN_IMG = { main: ['메인 배너', '3:1 · 1200×400', 'rnr3'], cat: ['기획전 배너', '4:1 · 1200×300 · 매장 · 기획전 탭', 'rnr4'], top: ['기획전 상단', '2:1 · 1200×600 · 띠배너는 이 사진으로 자동', 'rnr2'], icon: ['퀵메뉴 아이콘', '1:1 · 400×400', 'rnr1'] };
const RN_SL = { tab: '상단 탭', main: '메인 배너', quick: '퀵메뉴', band: '띠배너', rec: '추천 검색어', theme1: '하단 테마 1', theme2: '하단 테마 2', theme3: '하단 테마 3', popup: '홈 팝업', push: '푸시 알림' };
const rnBarMe = () => `<div class="siteBar"><a class="logo mk" href="#/"><b>H-</b>마켓</a><nav><a class="back" href="#/rn">운영MD 화면</a><a class="back" href="#/my">교육생 메뉴</a></nav></div>`;
async function rnMy() {
  if (!auth.p) return loginPage('#/rn'); loading();
  try {
    const r = await api('rnMe', { token: auth.p }); const ph = r.phase || {}; const open = Object.keys(ph).filter(s => ph[s] === 'open');
    const st = p => !p ? '<span class="pill p-gray">아직 없음</span>' : p.ready ? '<span class="pill p-ok">완성 · 손님에게 보임</span>' : `<span class="pill p-warn">준비 중 — ${esc(p.need.join(' · '))}</span>`;
    const card = (h, ic, t, d, w) => `<a class="card mycard" href="${h}"><span class="mi">${ic}</span><span class="mt"><b>${t}</b><small>${d}</small></span><span class="mw">${w}</span></a>`;
    view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">운영${r.me.team}팀 · ${esc(r.me.store)} 매장</h1><div class="meta">${esc(r.me.name)} · 나로 입장 중</div></div></div>`
      + ((r.prods || []).filter(o => o.mine && !o.store).length ? `<div class="hint">⚠️ 매장이 아직 안 정해진 내 상품 — ${(r.prods || []).filter(o => o.mine && !o.store).map(o => esc(o.title)).join(' · ')}<br>지금은 검색으로만 찾을 수 있어요 — 강사가 매장을 정하면 매장에도 진열돼요(그 전에도 기획전에는 담을 수 있어요)</div>` : '')
      + (open.length ? `<a class="card mycard gcall" href="#/rn/vote"><span class="mi">🗳️</span><span class="mt"><b>지금 투표 중 — ${open.map(s => RN_SL[s]).join(' · ')}</b><small>눌러서 투표하기</small></span><span class="mw">투표 →</span></a>` : '')
      + `<div class="mygrp"><h2>🏬 12/24 리뉴얼</h2>${card('#/rn/edit/team', '👥', '팀 기획전', ('team2' in r ? '1 우리 매장 상품 · 2 전체 상품 · 메인 배너 후보 1개 · ' + st(r.team) + (r.team2 ? ' / 2 ' + st(r.team2) : '') : '우리 매장 상품만 · 메인 배너 후보 · ' + st(r.team)), '4교시')}${card('#/rn/edit/me', '🌟', '내 기획전', '상품 6~10개 · H-마켓 전체 상품 · 5개까지 · ' + ((r.promos || []).length > 1 ? `<span class="pill p-ok">${r.promos.length}개 · 완성 ${r.promos.filter(x => x.ready).length}개</span>` : st(r.promo)), '5~6교시')}${card('#/rn/apply', '📮', '구좌 신청', '퀵메뉴 · 띠배너 · 추천 검색어 · 하단 테마 — 신청한 것 ' + r.apply.length + '개', '6교시')}${card('#/rn/vote', '🗳️', '편성 투표', '구좌마다 따로 · 우리 팀 · 내 것은 빼고', '3 · 7 · 8교시')}${card('#/review', '📊', 'H-머니 리뷰', '12/16 반 친구 구매 vs 손님 장바구니 · 찜 — 매장별', '1교시')}${card('#/rn/shop', '🔧', '매장 관리', '우리 매장 상품 · 점검 메모 · 실패 검색어 · 매장 배너 순서', '3교시~')}${card('#/best/rank', '🏆', '기획전 순위', '유입 기준 · 우리 팀 · 내 기획전 순위', '12/28~')}${card('#/rn/award', '🏆', '내 상장', 'MD 어워즈 — 모두 한 상씩 · PDF로 받기', '12/31')}${card('#/rn/xl', '🧮', '엑셀 미션', 'H-마켓 실제 숫자로 · ★ 처음 · ★★ 조금 써 봄 · ★★★ 도전 · 데이터 받기', '12/30 · 31')}</div>`
      + `<p class="cap" style="text-align:center"><a href="#/">H-마켓 홈</a> · <a href="#/my">교육생 메뉴</a></p>`;
  } catch (e) { view.innerHTML = rnBarMe() + errBox(e); }
}
// 12/27 엑셀 미션(12/30 · 31) — 고정된 반 전체 데이터로 · 수준별 ★~★★★ · 3번까지 · 첫 번째 만점 · 다시 맞히면 절반
const XL_LV = { 0: ['하루온 연습', '수업 손풀기 답 맞춰 보기'], 1: ['★', '처음 써 봐요'], 2: ['★★', '조금 써 봤어요'], 3: ['★★★', '자신 있어요'], 4: ['도전', '★★★까지 다 냈다면'], 5: ['VLOOKUP', '7교시 · H-마켓 데이터로 찾아 붙이기'] }; // 12/29 도전 = 보너스 10점
// 12/29 함수 사전 — [이름, 뜻, 식 모양 · 하는 법, 예, 흔한 실수] · 한국어 엑셀 메뉴 기준(구글 시트도 함수는 같음)
const XL_DICT = {
  '12/30': [
    ['셀 · 열 · 범위', '엑셀 칸 하나 = 셀(B2), 세로 한 줄 = 열(B열), 여러 칸 = 범위(B2:B100)', '열 전체는 B:B · 제목 줄(1줄)을 빼려면 B2:B100처럼', '=SUM(B2:B100) → B2부터 B100까지 더하기', '제목 칸까지 범위에 넣으면 개수가 1 많아져요'],
    ['COUNTA — 칸 개수', '비어 있지 않은 칸이 몇 개인지 셈', '=COUNTA(범위)', '=COUNTA(A2:A500) → 상품 이름이 적힌 칸 수', 'A:A 전체를 넣으면 제목 칸까지 세서 1 많아요'],
    ['MAX · MIN — 가장 큰 · 작은 값', '범위에서 가장 큰(작은) 숫자', '=MAX(범위) · =MIN(범위)', '=MAX(D2:D500) → 가장 비싼 판매가', '숫자가 글자로 저장돼 있으면(왼쪽 정렬 · 초록 삼각형) 무시돼요'],
    ['COUNTIF — 조건 맞는 칸 개수', '조건에 맞는 칸만 셈', '=COUNTIF(조건 볼 범위, 조건)', '=COUNTIF(C2:C300,"실패*") → \'실패\'로 시작하는 칸 수 · * = 아무 글자', '조건은 큰따옴표 안에 · 띄어쓰기 하나도 다르면 안 맞아요'],
    ['SUMIF — 조건 맞는 줄만 더하기', '조건 열이 맞는 줄의 숫자만 더함', '=SUMIF(조건 볼 범위, 조건, 더할 범위)', '=SUMIF(B2:B60,"개인",G2:G60) → 종류가 개인인 줄의 유입 합계', '조건 범위와 더할 범위의 줄 수가 같아야 해요(B2:B60 ↔ G2:G60)'],
    ['AVERAGEIF — 조건 맞는 줄만 평균', '조건에 맞는 값만 골라 평균', '=AVERAGEIF(조건 볼 범위, 조건, 평균 낼 범위)', '=AVERAGEIF(F2:F500,">0") → 0보다 큰 할인율만 평균(평균 낼 범위를 생략하면 조건 범위로 평균)', '">0"처럼 부등호 조건도 큰따옴표 안에'],
    ['ROUND — 반올림', '소수 몇째 자리까지 반올림', '=ROUND(값, 자릿수)', '=ROUND(12.345,1) → 12.3 · 자릿수 1 = 소수 첫째 자리', '표시 형식으로 소수만 줄이면 실제 값은 그대로예요 — 답은 ROUND로'],
    ['비율(%) 계산', '부분 ÷ 전체 × 100', '=부분/전체*100', '=COUNTIF(E2:E900,"메인 배너")/COUNTA(E2:E900)*100', '% 표시 형식이면 0.253이 25.3%로 보여요 — 답은 25.3처럼 숫자로'],
    ['정렬', '큰 순 · 작은 순으로 줄 세우기', '열 하나 클릭 → 데이터 → 텍스트 내림차순(숫자는 숫자 내림차순)', '유입 열 내림차순 → 맨 위가 가장 많은 기획전', '한 열만 골라 정렬하면 줄이 섞여요 — \'선택 영역 확장\'을 고르세요'],
    ['필터', '원하는 줄만 보이게', '제목 줄 클릭 → 데이터 → 필터 → 제목 칸 ▼ 눌러 고르기', '실패 열 ▼ → 빈 칸 빼고 보기 → 아래 상태 표시줄의 \'개수\' 확인', '필터를 건 채로 COUNTA를 쓰면 숨긴 줄도 세요 — 끝나면 필터 해제'],
    ['도움 열', '계산을 한 번 더 하려고 옆에 새 열을 만드는 것', '빈 열 제목 쓰기 → 첫 줄에 식 → 오른쪽 아래 점(채우기 핸들) 두 번 클릭', '=H2+I2 (장바구니 + 찜) → 아래로 채우기 → 그 열로 SUMIF', '채우기 전에 식이 맞는지 첫 줄 숫자로 확인'],
    ['INDEX + MATCH (도전)', '가장 큰 값이 있는 줄의 이름 찾기', '=INDEX(이름 범위, MATCH(MAX(값 범위), 값 범위, 0))', '=INDEX(A2:A60,MATCH(MAX(G2:G60),G2:G60,0))', '어렵다면 정렬로 맨 위 이름을 봐도 똑같아요'],
    ['COUNTIFS · SUMIFS (도전)', '조건 두 개를 함께 만족하는 줄만 세기 · 더하기', '=COUNTIFS(조건 범위1, 조건1, 조건 범위2, 조건2) · =SUMIFS(더할 범위, 조건 범위1, 조건1, 조건 범위2, 조건2)', '=COUNTIFS(G2:G500,">0",K2:K500,">=1") → 할인 중이면서 찜이 1개 이상인 상품 수', 'SUMIF는 더할 범위가 맨 뒤, SUMIFS는 맨 앞이에요 · 범위들의 줄 수가 같아야 해요'],
    ['VLOOKUP — 코드로 찾아 붙이기', '표 맨 왼쪽 열에서 값을 찾아 같은 줄의 N번째 칸을 가져옴 · 4단계: 찾을 값 클릭 → 표 드래그 → F4 → 몇 번째 열 → 0', '=VLOOKUP(찾을 값, 표 범위, 몇 번째 열, 0)', '=VLOOKUP(H6,$B$6:$F$13,2,0) → 상품코드 HK-06의 상품명 · 다른 시트 표는 \'기획전 성과\'!$A:$E처럼', '찾는 값은 표의 맨 왼쪽 열에 있어야 해요 · 마지막 0(= FALSE)을 빼면 엉뚱한 값 · 없는 값이면 #N/A · 표 범위는 F4로 $ 고정'],
    ['XLOOKUP (도전)', 'VLOOKUP의 새 버전 — 찾을 열과 가져올 열을 따로 지정', '=XLOOKUP(찾을 값, 찾을 범위, 가져올 범위)', '=XLOOKUP(MAX(K2:K500),K2:K500,F2:F500) → 찜이 가장 많은 상품의 판매가', '엑셀 2021 · 365 · 구글 시트에서만 돼요 · 안 되면 정렬이나 INDEX + MATCH로'],
  ],
  '12/31': [
    ['피벗 테이블 만들기', '표를 기준별로 묶어서 세거나 더해 주는 표', '표 아무 칸 클릭 → 삽입 → 피벗 테이블 → 새 워크시트 → 오른쪽 목록에서 끌어 넣기', '행 = 매장, 값 = 상품명 → 매장별 상품 수', '표 중간에 빈 줄 · 빈 제목이 있으면 범위가 잘려요'],
    ['값 요약 기준 — 개수 · 합계 · 평균', '값 칸에 넣은 열을 어떻게 계산할지', '값 칸의 항목 ▼ → 값 필드 설정 → 개수 · 합계 · 평균 고르기', '판매가를 값에 넣고 \'평균\' → 매장별 평균 판매가', '글자 열은 자동으로 개수, 숫자 열은 자동으로 합계 — 문제에 맞게 바꾸기'],
    ['피벗 정렬 · 순위', '피벗 결과를 큰 순으로', '값 칸 숫자 하나 오른쪽 클릭 → 정렬 → 숫자 내림차순', '내림차순 → 맨 위 1위, 그다음 2위', '총합계 줄은 순위에서 빼고 보기'],
    ['피벗 필터 · 빼고 보기', '특정 항목을 빼고 보기', '행 레이블 ▼ → 빼고 싶은 항목 체크 해제', '카테고리에서 \'미분류\' 체크 해제', '빼기 전에 총합계가 얼마였는지 한 번 봐 두면 확인이 쉬워요'],
    ['피벗 열 · 필터 (도전)', '행 하나로 부족할 때 — 열로 한 번 더 나누거나, 필터로 일부만 보기', '오른쪽 목록에서 항목을 \'열\' 칸 또는 \'필터\' 칸으로 끌어 넣기', '행 = 매장 · 열 = 종류 → 매장마다 팀 · 개인이 따로 / 필터 = 날짜 → 12/30만 체크', '필터를 건 채로 보고 있다는 걸 잊기 쉬워요 — 표 위 필터 칸을 꼭 확인'],
    ['중복된 항목 제거', '같은 값이 여러 번 나오면 하나만 남기기', '열 고르기 → 데이터 → 중복된 항목 제거 → 남은 개수 확인', '방문자 번호 열 → 중복 제거 → 서로 다른 방문자 수', '원본이 지워지니 시트를 복사해서 하세요'],
    ['AI에게 물어볼 때', 'AI는 빠르지만 틀릴 수 있어요', '필요한 열만 복사 → 질문 → AI 답을 엑셀(정렬 · 피벗)로 확인', '"할인율이 가장 높은 상품은?" → 할인율 내림차순으로 맞는지 확인', '방문자 번호 · 이름 같은 개인정보, 회사 자료는 빼고 붙여 넣기'],
  ],
};
function xlFile(x, mine) { // mine = 내 실적만(내 기획전 · 내 기획전 유입 기록 · 내 상품)
  let sh = x.sheets;
  if (mine) { const nm = x.me; const T = n => sh.find(t => t.name === n) || { head: [], rows: [] }; const P = T('기획전 성과'), V = T('기획전 유입 기록'), G = T('상품'); const myP = P.rows.filter(r => r[4] === nm && r[1] === '개인'); const names = myP.map(r => r[0]);
    sh = [{ name: '내 기획전', head: P.head, rows: myP }, { name: '내 기획전 유입 기록', head: V.head, rows: V.rows.filter(r => r[3] === '개인' && names.indexOf(r[2]) >= 0) }, { name: '내 상품', head: G.head, rows: G.rows.filter(r => r[r.length - 1] === nm) }]; }
  const blob = XLSXW.build(sh); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (mine ? 'H-market_내실적_' + (x.me || '') : 'H-market_미션데이터') + '_' + String(x.at).slice(5, 16).replace(/[^0-9]/g, '') + '.xlsx'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  toast('받았어요 — ' + sh.map(t => t.form ? t.name : t.name + ' ' + t.rows.length + '줄').join(' · '));
}
async function rnXlView(day) {
  const T = auth.p || auth.a; if (!T) return loginPage('#/rn/xl'); loading(); // 12/29 강사 로그인으로 열면 미리 보기(답 제출 X · AI 튜터 O)
  try {
    const r = await api('rnXlInfo', { token: T }); const days = [...new Set(r.missions.map(m => m.day))]; const dd = days.indexOf(day) >= 0 ? day : (Date.now() >= Date.UTC(2026, 11, 30, 15) ? '12/31' : '12/30');
    const mine = r.mine || {}; const L = r.missions.filter(m => m.day === dd);
    const st = m => { const o = mine[m.id]; return !o ? '' : m.lv === 0 ? (o.ok ? '<span class="pill p-ok">✅ 맞힘</span>' : `<span class="pill p-warn">다시 해 보기 · ${o.tries}번 틀림</span>`) : o.ok ? `<span class="pill p-ok">✅ 맞힘 ${o.pt}점</span>` : o.tries >= 3 ? '<span class="pill p-gray">🔒 기회 끝</span>' : `<span class="pill p-warn">남은 기회 ${3 - o.tries}번</span>`; };
    const mcard = m => { const o = mine[m.id] || {}; const done = o.ok || (m.lv !== 0 && o.tries >= 3); return `<div class="card xlm${o.ok ? ' ok' : ''}" id="xm_${m.id}"><div class="xlh"><b class="xlv">${XL_LV[m.lv][0]}</b> <small class="meta">${m.lv === 0 ? '점수 없음 · 몇 번이든' : m.pt + '점'} · ${esc(m.sh)} 시트</small> ${st(m)}</div><p class="xlq">${esc(m.q)}</p><details><summary>힌트</summary><p class="cap" style="margin:4px 0 0">${esc(m.hint)}</p></details><details class="xltu"><summary>🤖 AI 튜터에게 물어보기</summary><textarea data-xt="${m.id}" rows="3" maxlength="800" placeholder="내가 쓴 식과 나온 결과를 적어 주세요&#10;예) =COUNTIF(C:C,&quot;실패&quot;) → 0이 나와요"></textarea><button class="btn btn-line sm" data-xtg="${m.id}">물어보기</button><div class="xltua" id="xta_${m.id}"></div></details>${done ? '' : !auth.p ? `<p class="cap" style="margin:8px 0 0">👀 강사 미리 보기 — 답 제출은 교육생 화면에서 · ${esc(m.day)} ${esc(m.end)} 마감</p>` : m.closed ? `<p class="cap" style="margin:8px 0 0">⏰ ${esc(m.day)} ${esc(m.end)} 마감</p>` : !m.open ? `<p class="cap" style="margin:8px 0 0">🔒 ${esc(m.day)} 수업일에 답을 낼 수 있어요(${esc(m.end)} 마감)</p>` : `<div class="xli"><input data-xa="${m.id}" placeholder="답${m.unit ? ' (' + esc(m.unit) + ')' : ''}" autocomplete="off"><button class="btn btn-store" data-xs="${m.id}">제출</button></div>`}</div>`; };
    view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">🧮 엑셀 미션</h1><div class="meta">${esc(r.me)} · 내 점수 <b>${r.total.pt}점</b> · 맞힌 미션 ${r.total.n}개</div></div></div>
      <div class="card xlc"><div class="rnah"><b>1. 데이터 받기</b> <small class="meta">${r.at ? '고정본 ' + esc(String(r.at).slice(5, 16)) + ' · 반 전체가 같은 파일' : '아직 강사가 데이터를 고정하지 않았어요'}</small></div>
        <div class="rnab"><button class="btn btn-store" id="xlAll"${r.at ? '' : ' disabled'}>📥 미션 데이터 받기(반 전체)</button> <button class="btn btn-line" id="xlMe"${r.at ? '' : ' disabled'}>📥 내 실적만 받기</button></div>
        <p class="cap">미션은 '반 전체' 파일로 풀어요 · '내 실적만'은 내 기획전 · 유입 기록 · 내 상품 — 오후 내 MD 성적표용</p></div>
      <div class="card xlc"><div class="rnah"><b>2. 나에게 맞는 단계부터</b></div><p class="cap" style="margin:0">${L.some(m => m.lv === 0) ? '<b>하루온 연습</b> 수업 손풀기 답 맞춰 보기(점수 없음 · 몇 번이든) · ' : ''}${[1, 2, 3].map(v => `<b>${XL_LV[v][0]}</b> ${XL_LV[v][1]} (${v * 10}점)`).join(' · ')}${L.some(m => m.lv === 5) ? ' · <b>VLOOKUP</b> 7교시(10점)' : ''} · <b>도전</b> ${L.filter(m => m.lv === 4).length}문제(★★★ 3문제를 다 내면 열림 · 각 10점 보너스) — 아무 단계나 골라 풀어도 돼요 · 한 미션 3번까지(하루온 연습은 몇 번이든) · 답은 ${L.length ? esc(L[0].end) : ''} 마감 전까지 · 첫 번째에 맞히면 만점, 두 · 세 번째에 맞히면 절반 · 점수는 12/31 MD 어워즈에 들어가요</p></div>
      <div class="rnchips rnmyp">${days.map(d => `<a class="${d === dd ? 'on' : ''}" href="#/rn/xl/${d.replace('/', '-')}">${d === '12/30' ? '12/30 함수' : '12/31 피벗 · AI'}</a>`).join('')}</div>
      <details class="card xlc xldict"><summary><b>📖 함수 사전 — ${dd === '12/30' ? '12/30 함수' : '12/31 피벗 · AI'}</b> <small class="meta">막히면 여기부터 · 식 모양과 흔한 실수</small></summary>${(XL_DICT[dd] || []).map(x => `<details class="xld"><summary>${esc(x[0])}</summary><table class="rntbl"><tr><th>뜻</th><td>${esc(x[1])}</td></tr><tr><th>식 · 하는 법</th><td><code>${esc(x[2])}</code></td></tr><tr><th>예</th><td>${esc(x[3])}</td></tr><tr><th>흔한 실수</th><td>${esc(x[4])}</td></tr></table></details>`).join('')}<p class="cap">열 글자(A · B · C…)는 받은 파일에서 확인하세요 · 구글 시트도 함수는 같아요</p></details>
      ${[0, 1, 2, 3, 5, 4].map(v => { const G = L.filter(m => m.lv === v); if (!G.length) return ''; const lk = G.every(m => m.locked); return `<h2 class="rnh2">${XL_LV[v][0]} ${XL_LV[v][1]}${v === 4 ? ' <small class="meta">각 10점 보너스</small>' : ''}</h2>${lk ? `<div class="card xlc"><p class="cap" style="margin:0">🔒 ★★★ 3문제를 다 내면(맞히거나 3번 다 쓰면) 도전 ${G.length}문제가 열려요</p></div>` : `<div class="xlgrid">${G.map(mcard).join('')}</div>`}`; }).join('')}
      ${r.board.length ? `<h2 class="rnh2">🏅 엑셀 점수 TOP ${r.board.length}</h2><div class="card xlc"><table class="rntbl">${r.board.map((x, i) => `<tr class="${x.name === r.me ? 'mine' : ''}"><td>${i + 1}</td><td>${esc(x.name)}</td><td><b>${x.pt}점</b></td><td class="meta">${x.n}개</td></tr>`).join('')}</table></div>` : ''}
      <p class="cap" style="text-align:center"><a href="#/rn">← 운영MD 화면</a></p>`;
    let X = null; const get = async () => X || (X = await api('rnXlData', { token: T }));
    const dl = mineOnly => async e => { const b = e.target; b.disabled = true; try { xlFile(await get(), mineOnly); } catch (err) { toast(err.message); } b.disabled = false; };
    if (r.at) { $('#xlAll').onclick = dl(false); $('#xlMe').onclick = dl(true); }
    $$('[data-xtg]').forEach(b => { const id = b.dataset.xtg; b.onclick = async () => { const t = $(`[data-xt="${id}"]`).value.trim(); const box = $('#xta_' + id); if (t.replace(/\s/g, '').length < 4) return toast('쓴 식이나 해 본 방법을 조금 적어 주세요'); b.disabled = true; box.innerHTML = '<p class="meta">AI 튜터가 보는 중…</p>'; try { const q = await api('rnXlTutor', { token: T, id, txt: t }); box.innerHTML = q.nokey ? '<p class="meta">AI 튜터가 아직 켜져 있지 않아요 — 강사에게 알려 주세요</p>' : `<div class="xltub">${esc(q.a).replace(/\n/g, '<br>')}</div><p class="cap">AI는 정답 숫자는 말하지 않아요 — 고친 식으로 다시 계산해 보세요</p>`; } catch (err) { box.innerHTML = `<p class="meta">${esc(err.message)}</p>`; } b.disabled = false; }; });
    $$('[data-xs]').forEach(b => { const id = b.dataset.xs; const inp = $(`[data-xa="${id}"]`); const go = async () => { const v = inp.value.trim(); if (!v) return toast('답을 넣어 주세요'); b.disabled = true; try { const q = await api('rnXlAns', { token: auth.p, id, ans: v }); toast(q.right ? (q.pt ? `정답! +${q.pt}점` : '정답!') : q.locked ? '기회를 다 썼어요' : q.left > 3 ? '아쉬워요 — 다시 해 보세요' : `아쉬워요 — 남은 기회 ${q.left}번`); rnXlView(day); } catch (err) { toast(err.message); b.disabled = false; } }; b.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; });
  } catch (e) { view.innerHTML = rnBarMe() + errBox(e); }
}
async function rnEdit(kind, pid) {
  if (!auth.p) return loginPage('#/rn'); loading(); const team = kind === 'team';
  try {
    const [r, P, PM] = await Promise.all([api('rnMe', { token: auth.p }), rnProdsGet(true), rnPromosGet().catch(() => ({ items: [] }))]); const T = r.me.team; const multi = Array.isArray(r.promos); const MP = r.promos || (r.promo ? [r.promo] : []); const isNew = multi && !team && pid === 'new' && MP.length < 5; const t2 = team && pid === '2' && 'team2' in r; // 12/24 팀 기획전 2 — 상품은 H-마켓 전체에서
    const cur = (team ? (t2 ? r.team2 : r.team) : isNew ? null : (MP.find(x => x.id === pid) || r.promo)) || { name: '', sub: '', qname: '', items: [], img: {} }; // 개인 기획전 5개까지(12/24)
    const st = { name: cur.name, sub: cur.sub, qname: cur.qname && cur.qname !== cur.name.slice(0, 6) ? cur.qname : (cur.qname || ''), items: (cur.items || []).slice(), img: Object.assign({}, cur.img || {}), rel: { msg: (cur.rel || {}).msg || '', ids: ((cur.rel || {}).ids || []).slice() } }; // 12/25 함께 보면 좋은 기획전
    const mineK = {}; (r.prods || []).forEach(o => { if (o.mine) mineK[o.k] = 1; });
    const pool = team && !t2 ? P.filter(o => o.store === T) : P.filter(o => o.store >= 1);
    let flt = team && !t2 ? T : 0, qq = '';
    const imgs = team ? ['main', 'cat', 'top'] : ['cat', 'top', 'icon'];
    const draw = () => {
      const byK = {}; P.forEach(o => { byK[o.k] = o; }); const sel = st.items.filter(k => byK[k]); const inStore = sel.filter(k => byK[k].store === T).length;
      const chk = t2 ? [[sel.length >= 3, `상품 3개 이상(지금 ${sel.length}개 · 최대 10)`]] : team ? [[sel.length >= 3, `상품 3개 이상(지금 ${sel.length}개 · 최대 10)`], [sel.every(k => byK[k].store === T), `우리 매장(${RNS[T]}) 상품만`]] : [[sel.length >= 6, `상품 6개 이상(지금 ${sel.length}개 · 최대 10)`]]; // 12/24 내 상품 · 우리 매장 조건 없앰
      const shown = pool.filter(o => (!flt || o.store === flt) && (!qq || o.title.toLowerCase().includes(qq.toLowerCase())));
      view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">${team ? '팀 기획전' + (t2 ? ' 2' : '') + ' — 운영' + T + '팀' : '내 기획전'}</h1><div class="meta">${t2 ? 'H-마켓 전체 상품으로 함께 만들어요 · 팀원 누구나 고칠 수 있어요(마지막 저장이 남음)' : team ? '우리 매장 상품으로 함께 만들어요 · 메인 배너 후보 · 팀원 누구나 고칠 수 있어요(마지막 저장이 남음)' : '1번 상품 = 메인 · 하단 구좌를 누른 손님이 처음 보는 상품'}</div></div></div>
      ${team && 'team2' in r ? `<div class="rnchips rnmyp"><a class="${t2 ? '' : 'on'}" href="#/rn/edit/team">${r.team && r.team.ready ? '✅' : '⬜'} 팀 기획전 1 · 우리 매장 상품</a><a class="${t2 ? 'on' : ''}" href="#/rn/edit/team/2">${r.team2 && r.team2.ready ? '✅' : '⬜'} 팀 기획전 2 · 전체 상품</a><small class="meta">메인 배너 후보는 팀당 1개 — 지금 후보: <b>${r.mainPick === 'T' + T + '-2' ? '팀 기획전 2' : '팀 기획전 1'}</b>${(() => { const pk = r.mainPick === 'T' + T + '-2' ? r.team2 : r.team; return pk && pk.ready ? '' : ' (아직 미완성 — 완성 전에는 완성된 다른 팀 기획전이 후보)'; })()} <button class="btn btn-line" id="rnMp" style="padding:2px 10px">${(r.mainPick === 'T' + T + '-2') === t2 ? '이 기획전이 후보' : '이 기획전을 후보로'}</button></small></div>` : ''}${team || !multi ? '' : `<div class="rnchips rnmyp">${MP.map((x, i) => `<a class="${x.id === (cur.id || '') ? 'on' : ''}" href="#/rn/edit/me/${esc(x.id)}">${x.ready ? '✅' : '⬜'} ${i + 1}. ${esc(x.name || '이름 없음')}</a>`).join('')}${MP.length < 5 ? `<a class="${!cur.id ? 'on' : ''}" href="#/rn/edit/me/new">＋ 새 기획전</a>` : ''}<small class="meta">개인 기획전은 5개까지 · 기획전마다 구좌 신청</small></div>`}<div class="card rnform"><div class="f"><label>기획전 이름 <small class="meta">(20자 · 이미지 위에 얹혀요)</small></label><input id="rnN" maxlength="20" value="${esc(st.name)}" placeholder="${team ? '예: 건조한 겨울, 우리 피부 SOS' : '예: 자취방 첫 겨울 준비'}"></div>
        <div class="f"><label>한 줄 문구 <small class="meta">(40자)</small></label><input id="rnS" maxlength="40" value="${esc(st.sub)}" placeholder="예: 바르고 붙이고 덮고, 밤새 촉촉하게"></div>
        ${team ? '' : `<div class="f"><label>퀵메뉴 이름 <small class="meta">(6자 · 비우면 기획전 이름 앞 6자)</small></label><input id="rnQn" maxlength="6" value="${esc(st.qname)}" placeholder="예: 자취겨울"></div>`}</div>
      <div class="card"><h2 class="rnh2" style="margin-top:0">담은 상품 <small class="meta">${sel.length}/10 — 위에서부터 진열 순서</small></h2><ol class="rnsel">${sel.map((k, i) => `<li>${rnImg(byK[k].thumb, '', 'rnth')}<span>${i === 0 ? '<b class="rn1">1번</b> ' : ''}${esc(byK[k].title)} <small class="meta">${esc(RNS[byK[k].store] || '')}${mineK[k] ? ' · 내 상품' : ''}</small></span><button data-mv="${i}|-1" aria-label="위로">▲</button><button data-mv="${i}|1" aria-label="아래로">▼</button><button data-rm="${i}" aria-label="빼기">✕</button></li>`).join('') || '<p class="meta">아래에서 상품을 눌러 담아요</p>'}</ol>
        <ul class="rnchk">${chk.map(c => `<li class="${c[0] ? 'ok' : ''}">${c[0] ? '✅' : '⬜'} ${c[1]}</li>`).join('')}</ul></div>
      <div class="card"><h2 class="rnh2" style="margin-top:0">상품 고르기</h2>${team && !t2 ? '' : `<div class="rnchips"><button class="${flt ? '' : 'on'}" data-sf="0">전체</button>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button class="${flt === n ? 'on' : ''}" data-sf="${n}">${esc(RNS[n])}${n === T ? ' (우리)' : ''}</button>`).join('')}</div><input id="rnF" placeholder="상품 이름으로 찾기" value="${esc(qq)}" style="width:100%;margin:6px 0">`}
        <div class="rnpick">${shown.map(o => `<button class="${st.items.indexOf(o.k) >= 0 ? 'on' : ''}" data-add="${esc(o.k)}">${rnImg(o.thumb, '', 'rnth')}<span>${esc(o.title)}<small>${won(o.price)}${mineK[o.k] ? ' · 내 상품' : ''}</small></span></button>`).join('') || '<p class="meta">상품이 없어요</p>'}</div></div>
      <div class="card"><h2 class="rnh2" style="margin-top:0">이미지 ${imgs.length}장 <small class="meta">글자 없이 — 이름 · 문구는 사이트가 얹어요 · 올리면 가운데 기준으로 비율에 맞게 잘려요</small></h2><div class="rnimgs">${imgs.map(k => `<div class="rnimg"><b>${RN_IMG[k][0]}</b><small>${RN_IMG[k][1]}</small><div class="${RN_IMG[k][2]} rnprev">${st.img[k] ? `<img src="${esc(st.img[k])}" alt="">${k === 'icon' ? '' : rnTitle(st.name || '기획전 이름', k === 'top' || k === 'main' ? st.sub : '')}` : '<span>이미지 없음</span>'}</div><label class="btn btn-line rnup">사진 고르기<input type="file" accept="image/*" data-up="${k}" hidden></label></div>`).join('')}</div></div>
      <div class="card"><h2 class="rnh2" style="margin-top:0">함께 보면 좋은 기획전 <small class="meta">선택 · ${st.rel.ids.length}/4 — 내 기획전 페이지 맨 아래 · 안 고르면 상품이 겹치는 · 같은 매장 기획전이 자동으로</small></h2>
        <div class="f"><label>권하는 문구 <small class="meta">(40자)</small></label><input id="rnRm" maxlength="40" value="${esc(st.rel.msg)}" placeholder="예: 자취 겨울 준비, 이것도 같이 보세요"></div>
        <div class="rnpick">${(PM.items || []).filter(x => x.id !== cur.id).map(x => `<button class="${st.rel.ids.indexOf(x.id) >= 0 ? 'on' : ''}" data-rel="${esc(x.id)}">${rnImg(x.img.cat, '', 'rnth')}<span>${esc(x.name)}<small>${x.kind === 'team' ? '팀' : '개인'} · ${esc(RNS[x.team] || '')}</small></span></button>`).join('') || '<p class="meta">아직 완성된 다른 기획전이 없어요</p>'}</div></div>
      <div class="bar"><span class="meta" id="rnSt">${cur.upd ? '마지막 저장 ' + esc(cur.upd) : '아직 저장 안 함'}</span><button class="btn btn-store" id="rnSave" style="width:auto">저장</button></div>${cur.id && cur.ready ? `<p class="cap" style="text-align:center"><a href="#/promo/${esc(cur.id)}/me">내 기획전 페이지 보기 →</a></p>` : ''}`;
      const keep = () => { st.name = $('#rnN').value; st.sub = $('#rnS').value; if ($('#rnQn')) st.qname = $('#rnQn').value; if ($('#rnRm')) st.rel.msg = $('#rnRm').value; };
      $$('[data-rel]').forEach(b => b.onclick = () => { keep(); const k = b.dataset.rel, i = st.rel.ids.indexOf(k); if (i >= 0) st.rel.ids.splice(i, 1); else { if (st.rel.ids.length >= 4) { toast('4개까지 골라요'); return; } st.rel.ids.push(k); } draw(); });
      $$('[data-add]').forEach(b => b.onclick = () => { keep(); const k = b.dataset.add, i = st.items.indexOf(k); if (i >= 0) st.items.splice(i, 1); else { if (st.items.length >= 10) { toast('10개까지 담아요'); return; } if (!team && mineK[k] && !st.items.some(x => mineK[x])) st.items.unshift(k); else st.items.push(k); } draw(); });
      $$('[data-rm]').forEach(b => b.onclick = () => { keep(); st.items.splice(+b.dataset.rm, 1); draw(); });
      $$('[data-mv]').forEach(b => b.onclick = () => { keep(); const [i, dlt] = b.dataset.mv.split('|').map(Number); const j = i + dlt; if (j < 0 || j >= st.items.length) return; const t = st.items[i]; st.items[i] = st.items[j]; st.items[j] = t; draw(); });
      $$('[data-sf]').forEach(b => b.onclick = () => { keep(); flt = +b.dataset.sf; draw(); });
      if ($('#rnF')) $('#rnF').oninput = e => { keep(); qq = e.target.value; const pos = e.target.selectionStart; draw(); const f = $('#rnF'); f.focus(); f.setSelectionRange(pos, pos); };
      $$('[data-up]').forEach(inp => inp.onchange = async () => { const f = inp.files[0]; if (!f) return; keep(); const k = inp.dataset.up; toast('올리는 중…'); try { const u = await rnCropUp(f, k); st.img[k] = u.url; draw(); toast(u.small ? '올렸어요 — 사진이 작아 흐릿할 수 있어요(더 큰 사진 권장)' : '올렸어요 — 저장을 눌러 주세요'); } catch (err) { toast(err.message); } });
      if ($('#rnMp')) $('#rnMp').onclick = async () => { const id = 'T' + T + (t2 ? '-2' : ''); if (r.mainPick === id) return; try { await api('rnMainPick', { token: auth.p, id }); r.mainPick = id; toast('메인 배너 후보로 정했어요'); keep(); draw(); } catch (err) { toast(err.message); } };
      $('#rnSave').onclick = async () => { keep(); const b = $('#rnSave'); b.disabled = true; b.textContent = '저장 중…';
        try { const q = await api('rnPromoSave', { token: auth.p, kind: team ? 'team' : 'me', tid: t2 ? '2' : undefined, id: team ? undefined : cur.id, add: multi && !team && !cur.id && MP.length > 0 ? true : undefined, data: { name: st.name, sub: st.sub, qname: st.qname, items: st.items, img: st.img } }); RN.promos = null; RN.d = null; if (!team && !cur.id) { MP.push(Object.assign(cur, { id: q.id, name: st.name })); try { history.replaceState(null, '', '#/rn/edit/me/' + q.id); } catch (x) {} } cur.id = q.id; cur.name = st.name; cur.ready = q.ready; cur.upd = '방금'; let relErr = ''; const relS = JSON.stringify(cur.rel || null), relN = st.rel.ids.length ? JSON.stringify({ ids: st.rel.ids, msg: st.rel.msg.trim() }) : 'null'; if (relS !== relN) { try { await api('rnPromoRel', { token: auth.p, id: q.id, ids: st.rel.ids, msg: st.rel.msg }); cur.rel = st.rel.ids.length ? { ids: st.rel.ids.slice(), msg: st.rel.msg.trim() } : null; } catch (e2) { relErr = '함께 볼 기획전은 저장 못 했어요 — ' + e2.message; } } toast(relErr || (q.ready ? '저장했어요 — 완성! 손님에게 보여요' : '저장했어요 — 남은 것: ' + q.need.join(' · '))); draw(); }
        catch (err) { toast(err.message); b.disabled = false; b.textContent = '저장'; } };
    };
    draw();
  } catch (e) { view.innerHTML = rnBarMe() + errBox(e); }
}
async function rnApplyView(pid) {
  if (!auth.p) return loginPage('#/rn'); loading();
  try {
    const r = await api('rnMe', { token: auth.p }); const MP = r.promos || (r.promo ? [r.promo] : []); const p = MP.find(x => x.id === pid) || MP.find(x => x.ready) || MP[0] || r.promo; const ph = r.phase || {}; const A = {}; r.apply.forEach(x => { if (p && x.pid === p.id) A[x.slot] = x; }); // 신청은 기획전마다(12/24)
    const PP = await rnProdsGet().catch(() => []); const byKA = {}; PP.forEach(o => { byKA[o.k] = o; }); (r.prods || []).forEach(o => { if (!byKA[o.k]) byKA[o.k] = o; });
    const mine = (p && p.items ? p.items : []).map(k => byKA[k]).filter(Boolean); const th = r.themes || {}; /* 12/24 하단 테마 = 이 기획전에 담은 상품 중 하나(내 상품이 아니어도 됨) */ const tA = ['theme1', 'theme2', 'theme3'].find(k => A[k]);
    const lock = s => ph[s] === 'open' || ph[s] === 'closed' ? '<span class="pill p-warn">투표 중 — 신청하면 바로 후보 · 취소는 안 됨</span>' : ph[s] === 'done' ? '<span class="pill p-gray">편성 끝(다음 회차 전까지)</span>' : '';
    const row = (s, ic, t, d, body) => `<div class="card rnap" data-slot="${s}"><h2>${ic} ${t} ${A[s] ? '<span class="pill p-ok">신청함</span>' : ''} ${lock(s)}</h2><p class="meta">${d}</p>${body}<div class="f"><label>신청 이유 <small class="meta">(선택 · 한 줄 · 쓰면 투표 카드에 보여요)</small></label><input data-why="${s}" maxlength="60" value="${esc(A[s] ? A[s].why : '')}" placeholder="예: 12/16 H-머니 9명이 산 바디토너가 1번"></div><div class="bar">${A[s] ? `<button class="btn btn-line" data-cancel="${s}" style="width:auto">신청 취소</button>` : '<span></span>'}<button class="btn btn-store" data-go="${s}" style="width:auto">${A[s] ? '다시 신청(바꾸기)' : '신청'}</button></div></div>`;
    view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">구좌 신청</h1><div class="meta">신청한 것 중에서 투표로 정해요 · 누르면 내 기획전으로 손님이 와요(구좌 = 내 매장으로 트래픽) · 기획전마다 따로 신청</div></div></div>`
      + (MP.length > 1 ? `<div class="rnchips rnmyp">${MP.map((x, i) => `<a class="${p && x.id === p.id ? 'on' : ''}" href="#/rn/apply/${esc(x.id)}">${x.ready ? '✅' : '⬜'} ${i + 1}. ${esc(x.name || '이름 없음')} · 신청 ${r.apply.filter(a => a.pid === x.id).length}</a>`).join('')}<small class="meta">신청할 기획전을 먼저 고르세요</small></div>` : '')
      + (!p || !p.ready ? `<div class="hint">먼저 <a href="#/rn/edit/me${p ? '/' + esc(p.id) : ''}">내 기획전</a>을 완성해 주세요 — ${p ? esc(p.need.join(' · ')) : '아직 없음'}</div>` : `<div class="card rnmini">${rnImg(p.img.icon, '', 'rnth')}<span><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></span><a href="#/rn/edit/me/${esc(p.id)}">고치기</a></div>`)
      + row('quick', '🔘', '퀵메뉴', '홈 배너 아래 아이콘 10개 — 투표 상위 10개 · 아이콘 = 내 기획전 퀵메뉴 아이콘(1:1)', '')
      + row('band', '➖', '띠배너', '구좌 사이 얇은 배너 4곳 × 3개 롤링 — 투표 상위 12개 · 내 기획전 상단 사진으로 자동', '')
      + row('rec', '🔍', '추천 검색어', '검색창 안에서 돌아가며 보이는 검색어 4개 — 누르면 검색 결과 맨 위에 내 기획전', `<div class="f"><label>검색어 <small class="meta">(2~12자)</small></label><input data-q="rec" maxlength="12" value="${esc(A.rec ? A.rec.q : '')}" placeholder="예: 자취 겨울템"></div>`)
      + row(tA || 'theme1', '🛍️', '하단 테마', '기획전에 담은 상품 1개를 주제 하나에 — 주제별 투표 상위 10개 · 누르면 이 기획전(그 상품이 1번)', `<div class="rnchips">${['theme1', 'theme2', 'theme3'].map(k => `<label class="rnth"><input type="radio" name="rnT" value="${k}" ${(tA || 'theme1') === k ? 'checked' : ''}> ${esc((th[k] || [''])[0])}</label>`).join('')}</div><div class="f"><label>걸 상품 <small class="meta">이 기획전에 담은 상품</small></label><select id="rnTk">${mine.map(o => `<option value="${esc(o.k)}" ${tA && A[tA].k === o.k ? 'selected' : ''}>${esc(o.title)}</option>`).join('') || '<option value="">먼저 기획전에 상품을 담아 주세요</option>'}</select></div>`)
      + row('popup', '🪟', '홈 팝업', '홈에 들어오면 가운데 뜨는 팝업 4장 — 투표 상위 4개 · 이미지 = 내 기획전 상단 사진(2:1) · \'오늘 하루 보지 않기\'가 있어요', '')
      + row('push', '🔔', '푸시 알림', '고른 탭(매장)에 손님이 들어오면 화면 위에서 내려오는 알림 — 탭마다 투표 순위가 가장 높은 1개 · 누르면 내 기획전', (() => { const P0 = A.push ? String(A.push.q || '').split('\n') : ['', '']; const t0 = A.push ? +A.push.k : 0; return `<div class="f"><label>띄울 탭(매장)</label><select id="rnPt">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${t0 === n ? 'selected' : ''}>${esc(RNS[n] || '')}</option>`).join('')}</select></div><div class="f"><label>제목 <small class="meta">(2~20자)</small></label><input id="rnPh" maxlength="20" value="${esc(P0[0] || '')}" placeholder="예: 🔥 오늘만 저당 소스 30% 할인"></div><div class="f"><label>내용 <small class="meta">(2~40자)</small></label><input id="rnPb" maxlength="40" value="${esc(P0[1] || '')}" placeholder="예: 다이어트 중에도 맛있게! 지금 기획전에서 확인하세요"></div><div class="rnpushp" id="rnPprev"></div>`; })())
      + `<p class="cap" style="text-align:center"><a href="#/rn">← 운영MD 화면</a></p>`;
    { const pv = () => { const B = $('#rnPprev'); if (B) B.innerHTML = rnPushCard({ q: ($('#rnPh').value || '제목') + '\n' + ($('#rnPb').value || '내용'), promo: { id: '' } }, true); }; ['#rnPh', '#rnPb'].forEach(q => { const el = $(q); if (el) el.oninput = pv; }); pv(); } // 12/28 푸시 미리 보기
    $$('[data-go]').forEach(b => b.onclick = async () => {
      const card = b.closest('.rnap'); let s = b.dataset.go; const why = $('[data-why]', card).value; const body = { token: auth.p, slot: s, why, pid: p ? p.id : '' };
      if (s === 'rec') body.q = $('[data-q="rec"]', card).value;
      if (s === 'push') { body.tab = $('#rnPt').value; body.title = $('#rnPh').value; body.body = $('#rnPb').value; }
      if (s.indexOf('theme') === 0) { const c = $('input[name="rnT"]:checked'); s = body.slot = c ? c.value : 'theme1'; body.k = $('#rnTk').value; }
      b.disabled = true;
      try { await api('rnApply', body); toast('신청했어요'); rnApplyView(p ? p.id : ''); }
      catch (err) { if (/1번으로 옮길까요/.test(err.message) && confirm('이 상품이 내 기획전 1번이 아니에요.\n1번으로 옮기고 신청할까요?')) { try { await api('rnApply', Object.assign(body, { move: true })); toast('1번으로 옮기고 신청했어요'); rnApplyView(p ? p.id : ''); return; } catch (e2) { toast(e2.message); } } else toast(err.message); b.disabled = false; }
    });
    $$('[data-cancel]').forEach(b => b.onclick = async () => { if (!confirm('신청을 취소할까요?')) return; b.disabled = true; try { await api('rnApply', { token: auth.p, slot: b.dataset.cancel, cancel: true, pid: p ? p.id : '' }); toast('취소했어요'); rnApplyView(p ? p.id : ''); } catch (err) { toast(err.message); b.disabled = false; } });
  } catch (e) { view.innerHTML = rnBarMe() + errBox(e); }
}
let rnVoteT = null;
async function rnVoteView(slot) {
  if (!auth.p) return loginPage('#/rn'); if (rnVoteT) { clearTimeout(rnVoteT); rnVoteT = null; }
  if (!slot) { loading(); try { const r = await api('rnMe', { token: auth.p }); const ph = r.phase || {}; const L = Object.keys(RN_SL); const open = L.filter(s => ph[s] === 'open'); if (open.length === 1) return go('#/rn/vote/' + open[0]);
      view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">편성 투표</h1><div class="meta">강사가 연 구좌만 투표할 수 있어요 · 화면은 20초마다 새로 고침</div></div></div>${L.map(s => `<a class="card mycard" href="#/rn/vote/${s}"><span class="mi">${ph[s] === 'open' ? '🟢' : ph[s] === 'done' ? '✅' : ph[s] === 'closed' ? '⏸️' : '⚪'}</span><span class="mt"><b>${RN_SL[s]}</b><small>${ph[s] === 'open' ? '지금 투표 중' : ph[s] === 'done' ? '편성 끝 — 결과 보기' : ph[s] === 'closed' ? '마감 — 집계 중' : '아직 안 열림'}</small></span><span class="mw">→</span></a>`).join('')}`;
      rnVoteT = setTimeout(() => { if (location.hash === '#/rn/vote') rnVoteView(); }, 20000); } catch (e) { view.innerHTML = rnBarMe() + errBox(e); } return; }
  try {
    const [r, M] = await Promise.all([api('rnVoteInfo', { token: auth.p, slot }), rnPromosGet(true)]); const by = {}; (M.items || []).forEach(p => { by[p.id] = p; });
    const pick = new Set(r.mine || []); const T = {}; ((r.tally || {}).rank || []).forEach(x => { T[x.id] = x.n; });
    const face = c => { const p = by[c.pid] || {}; const I = p.img || {}; if (slot === 'tab') return `<div class="rnvface rnvt"><b>${esc(c.name)}</b><small>운영${c.team}팀</small></div>`; if (slot === 'main') return `<div class="rnvface">${rnImg(I.main, c.name, 'rnr3i')}<b>${esc(c.name)}</b><small>운영${c.team}팀 · ${esc(c.sub || '')}</small></div>`; if (slot === 'quick') return `<div class="rnvface q">${rnImg(I.icon, '', 'rnr1i')}<b>${esc(p.qname || c.name)}</b><small>${esc(c.name)}</small></div>`; if (slot === 'rec') return `<div class="rnvface"><b>🔍 ${esc(c.q)}</b><small>→ ${esc(c.name)} 기획전</small></div>`; if (slot === 'band') return `<div class="rnvface">${rnImg(I.top, c.name, 'rnbandi')}<b>${esc(c.name)}</b><small>${esc(c.sub || '')}</small></div>`; if (slot === 'popup') return `<div class="rnvface">${rnImg(I.top, c.name, 'rnbandi')}<b>${esc(c.name)}</b><small>${esc(c.sub || '')}</small></div>`; if (slot === 'push') return `<div class="rnvface"><small>🔔 ${esc(RNS[+c.k] || '')} 탭에서</small>${rnPushCard(c, true)}<small>→ ${esc(c.name)} 기획전</small></div>`; return `<div class="rnvface"><b>${esc(c.ptitle || '')}</b><small>→ ${esc(c.name)} 기획전</small></div>`; };
    const open = r.phase === 'open';
    const draw = () => { view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">${esc(r.label)} 투표 ${r.r > 1 ? '(' + r.r + '회차)' : ''}</h1><div class="meta">${open ? `1인 ${r.votes}표 · ${slot === 'tab' || slot === 'main' ? '우리 팀(매장)' : '내가 신청한 것'}은 고를 수 없어요 · 마감 전까지 바꿀 수 있어요 · 지금 ${r.voters}명 투표` : r.phase === 'idle' ? '아직 투표가 열리지 않았어요 — 후보 미리 보기' : r.phase === 'closed' ? '마감했어요 — 강사가 순서를 확정하는 중' : '편성이 끝났어요'}</div></div></div>`
        + (r.phase === 'done' || r.phase === 'closed' ? `<div class="hint">득표 순 — ${((r.tally || {}).rank || []).slice(0, r.n).map((x, i) => { const c = r.cands.find(y => y.id === x.id) || {}; return `${i + 1}. ${esc(slot === 'rec' ? c.q : slot === 'tab' ? c.name : slot === 'push' ? String(c.q || '').split('\n')[0] : (c.ptitle || c.name))}(${x.n}표)`; }).join(' · ')}</div>` : '')
        + `<div class="rnvgrid">${r.cands.map(c => `<button class="rnv ${pick.has(c.id) ? 'on' : ''} ${c.off ? 'off' : ''}" data-v="${esc(c.id)}" ${!open || c.off ? 'disabled' : ''}>${face(c)}${c.why ? `<p class="rnwhy">“${esc(c.why)}”</p>` : ''}${c.off ? '<em class="rnoff">우리 것</em>' : ''}${T[c.id] != null ? `<em class="rnn">${T[c.id]}표</em>` : ''}</button>`).join('') || '<p class="meta">후보가 없어요</p>'}</div>`
        + (open ? `<div class="rnvbar"><span class="meta"><b id="rnPk">${pick.size}</b> / ${r.votes}개 고름${(r.mine || []).length ? ' · 투표함(바꿀 수 있어요)' : ''}</span><button class="btn btn-store" id="rnVgo" style="width:auto">${(r.mine || []).length ? '투표 바꾸기' : '투표하기'}</button></div>` : '') + `<p class="cap" style="text-align:center"><a href="#/rn/vote">← 투표 목록</a></p>`;
      $$('[data-v]').forEach(b => b.onclick = () => { const id = b.dataset.v; if (pick.has(id)) pick.delete(id); else { if (pick.size >= r.votes) { if (r.votes === 1) pick.clear(); else { toast(r.votes + '개까지 골라요'); return; } } pick.add(id); } draw(); });
      if ($('#rnVgo')) $('#rnVgo').onclick = async () => { const b = $('#rnVgo'); b.disabled = true; try { const q = await api('rnVote', { token: auth.p, slot, pick: [...pick] }); r.mine = q.mine; toast('투표했어요 — 마감 전까지 바꿀 수 있어요'); draw(); } catch (err) { toast(err.message); b.disabled = false; } }; };
    draw();
    rnVoteT = setTimeout(() => { if (location.hash === '#/rn/vote/' + slot && !$('.rnv.on:not([disabled])') ) rnVoteView(slot); }, 20000);
  } catch (e) { view.innerHTML = rnBarMe() + errBox(e); }
}
async function rnShopMgr() {
  if (!auth.p) return loginPage('#/rn'); loading();
  try {
    const r = await api('rnShopAdmin', { token: auth.p }); const V = r.visitors || {}; let ord = r.order.length ? r.order.filter(id => r.promos.some(p => p.id === id)) : []; r.promos.forEach(p => { if (ord.indexOf(p.id) < 0) ord.push(p.id); });
    const by = {}; r.promos.forEach(p => { by[p.id] = p; });
    const F = r.flow || { by: {}, src: {}, home: 0 }; const SRC = [['main', '메인 배너'], ['quick', '퀵메뉴'], ['band', '띠배너'], ['t1', '하단 테마1'], ['t2', '하단 테마2'], ['t3', '하단 테마3'], ['rec', '추천 검색어'], ['search', '검색'], ['shop', '매장'], ['tab', '기획전 탭'], ['best', '베스트'], ['new', 'NEW 탭']];
    const tot = (o, keys) => keys.reduce((a, k) => a + (o[k] || 0), 0); const allK = Object.keys(F.by).reduce((A, id) => A.concat(Object.keys(F.by[id])), []).filter((k, i, A) => A.indexOf(k) === i);
    const sumP = k => r.prods.reduce((a, o) => a + (o[k] || 0), 0);
    const perf = `<div class="card"><h2 class="rnh2" style="margin-top:0">📈 매장 실적 <small class="meta">운영 일지용 · 사람 수(같은 사람은 하루에 한 번) · 2분마다 갱신 · 12/24 리뉴얼부터</small></h2>
      <p>우리 매장 상품 — 상품 페이지 방문 <b>${sumP('pv')}</b> · 장바구니 <b>${sumP('cart')}</b> · 구매 <b>${sumP('buy')}</b> <small class="meta">(장바구니 · 구매는 처음부터 누적)</small></p>
      ${ord.length ? `<div class="tblw"><table class="rntbl"><tr><th>기획전</th><th>유입</th>${SRC.map(x => `<th>${x[1]}</th>`).join('')}<th>그 밖</th></tr>${ord.map(id => { const o = F.by[id] || {}; const t = tot(o, allK); const known = tot(o, SRC.map(x => x[0])); return `<tr><td>${esc(by[id].name)}<br><small class="meta">${by[id].kind === 'team' ? '팀' : '개인'}</small></td><td class="num"><b>${t}</b></td>${SRC.map(x => `<td class="num">${o[x[0]] || ''}</td>`).join('')}<td class="num">${t - known || ''}</td></tr>`; }).join('')}</table></div>` : '<p class="meta">완성된 기획전이 없어요</p>'}
      <p class="cap">구좌 클릭률(H-마켓 전체) — 홈을 본 사람(하루 기준) ${F.home}명 중 ${['main', 'quick', 'band', 't1', 't2', 't3'].map(k => `${SRC.find(x => x[0] === k)[1]} ${F.home ? Math.round((F.src[k] || 0) / F.home * 1000) / 10 : 0}%`).join(' · ')}<br>※ 유입 = 기획전 페이지 순방문자(일 단위 중복 제거) · 한 사람이 다른 구좌로 또 들어오면 구좌별로 각각 집계</p></div>`;
    const draw = () => { view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">매장 관리 — ${esc(r.store)} (운영${r.team}팀)</h1><div class="meta">팀원 누구나 · 숫자는 반복 접속 제외</div></div></div>${perf}
      <div class="card"><h2 class="rnh2" style="margin-top:0">🔧 점검 메모 <small class="meta">반 친구가 남긴 것 · 고치면 '고침' 표시</small></h2>${r.memos.length ? r.memos.map(m => `<div class="rnmrow ${m.done ? 'done' : ''}"><span><b>${esc((RN.prods || []).find(o => o.k === m.k) ? RN.prods.find(o => o.k === m.k).title : m.k)}</b><br>${esc(m.text)} <small class="meta">${esc(m.at)}</small></span><button class="btn btn-line" data-md="${esc(m.id)}|${m.done ? 0 : 1}" style="width:auto">${m.done ? '되돌리기' : '고침'}</button></div>`).join('') : '<p class="meta">아직 없어요</p>'}</div>
      <div class="card"><h2 class="rnh2" style="margin-top:0">❌ 실패 검색어 <small class="meta">최근 7일 · 결과가 0개였던 검색어 · 찾은 사람 수 — 12/28 입점 확대 근거</small></h2>${r.fails.length ? `<div class="rnchips">${r.fails.map(f => `<span class="rnfail">${esc(f.q)} <b>${f.n}</b></span>`).join('')}</div>` : '<p class="meta">아직 없어요</p>'}</div>
      <div class="card"><h2 class="rnh2" style="margin-top:0">🔎 검색어 분석 <small class="meta">H-마켓 전체 · 8개 카테고리 · 우리 매장 줄 강조</small></h2><div id="rnQS"></div></div>
      <div class="card"><h2 class="rnh2" style="margin-top:0">🪧 매장 배너 순서 <small class="meta">우리 매장 화면 맨 위 기획전 순서</small></h2>${ord.length ? `<ol class="rnsel">${ord.map((id, i) => `<li>${rnImg((by[id].img || {}).cat, '', 'rnth wide')}<span>${esc(by[id].name)} <small class="meta">${by[id].kind === 'team' ? '팀 기획전' : '개인'} · 유입 ${V[id] || 0}</small></span><button data-om="${i}|-1">▲</button><button data-om="${i}|1">▼</button></li>`).join('')}</ol><div class="bar"><span></span><button class="btn btn-store" id="rnOs" style="width:auto">순서 저장</button></div>` : '<p class="meta">완성된 기획전이 없어요</p>'}</div>
      ${r.bundles ? `<div class="card"><h2 class="rnh2" style="margin-top:0">🧺 묶음 상품 ${r.bundles.length}개 <small class="meta">여러 상품을 대표 상품 하나로 보여 주기 · 다른 매장 상품도 · 개수 제한 없음</small></h2>${r.bundles.length ? `<div class="tblw"><table class="rntbl"><tr><th>묶음</th><th>대표 상품</th><th>상품 수</th><th>방문</th><th>많이 고른 상품</th><th></th></tr>${r.bundles.map(b => { const t = (RN.prods || []).find(o => o.k === b.rep); const pk = (b.stat || {}).pick || {}; const top = Object.keys(pk).sort((x, y) => pk[y] - pk[x])[0]; const tp = top ? (RN.prods || []).find(o => o.k === top) : null; return `<tr><td><a href="#/b/${esc(b.id)}">${esc(b.name)}</a></td><td>${esc(t ? t.title : '')}</td><td class="num">${b.items.length}</td><td class="num">${(b.stat || {}).visit || 0}</td><td>${tp ? esc(tp.title) + ' (' + pk[top] + '명)' : '-'}</td><td><a class="btn btn-line" href="#/rn/bundle/${esc(b.id)}">고치기</a></td></tr>`; }).join('')}</table></div>` : '<p class="meta">아직 없어요</p>'}<p><a class="btn btn-store" href="#/rn/bundle/new">＋ 묶음 만들기</a></p><p class="cap">※ 방문 = 묶음 페이지에 들어온 서로 다른 사람 · 많이 고른 상품 = 옵션에서 눌러 본 사람 수 · 반복 접속 제외</p></div>` : ''}
      <div class="card"><h2 class="rnh2" style="margin-top:0">🛍️ 우리 매장 상품 ${r.prods.length}개</h2><div class="tblw"><table class="rntbl"><tr><th>상품</th><th>진열 점수</th><th>구매</th><th>담기</th><th>찜</th><th>검색 태그</th></tr>${r.prods.sort((a, b) => b.disp - a.disp).map(o => `<tr><td><a href="${esc(o.url)}">${esc(o.title)}</a></td><td class="num">${o.disp}</td><td class="num">${o.buy}</td><td class="num">${o.cart}</td><td class="num">${o.like}</td><td><small>${esc(o.tags || '—')}</small></td></tr>`).join('')}</table></div><p class="cap">※ 진열 점수 = 12/17~23 방문 + 장바구니 + 찜 → 매장 첫 진열 순서</p></div>
      <p class="cap" style="text-align:center"><a href="#/rn">← 운영MD 화면</a></p>`;
      $$('[data-md]').forEach(b => b.onclick = async () => { const [id, on] = b.dataset.md.split('|'); b.disabled = true; try { await api('rnMemoDone', { token: auth.p, id, on: on === '1' }); const m = r.memos.find(x => x.id === id); m.done = on === '1'; draw(); } catch (err) { toast(err.message); b.disabled = false; } });
      $$('[data-om]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.om.split('|').map(Number); const j = i + d; if (j < 0 || j >= ord.length) return; const t = ord[i]; ord[i] = ord[j]; ord[j] = t; draw(); });
      if ($('#rnOs')) $('#rnOs').onclick = async () => { try { await api('rnShopOrder', { token: auth.p, order: ord }); RN.promos = null; toast('순서를 저장했어요'); } catch (err) { toast(err.message); } };
      rnQStatMount($('#rnQS'), auth.p, r.team); // 12/26 검색어 분석
    };
    await rnProdsGet().catch(() => {}); draw();
  } catch (e) { view.innerHTML = rnBarMe() + errBox(e); }
}
/* 12/28 신상품 — H-마켓에 새로 들어온 상품(처음 보인 시각 순) · 입점 확대 독려 */
async function rnNew() {
  loading();
  try {
    const [d, P, M] = await Promise.all([rnData().catch(() => null), rnProdsGet(), rnPromosGet().catch(() => ({ items: [] }))]); const SEED = '2026-12-23 00:00:00';
    // 12/25 서버가 'Wed Dec 23 2026 …' 꼴로 줄 때도 'yyyy-MM-dd HH:mm:ss'(한국 시각)로 맞춤
    P.forEach(o => { const t = String(o.nt || ''); if (t && !/^\d{4}-\d\d-\d\d/.test(t)) { const x = new Date(t.replace(/\s*\(.*\)$/, '')); o.nt = isNaN(x) ? '' : new Date(x.getTime() + 9 * 3600e3).toISOString().slice(0, 19).replace('T', ' '); } });
    const L = P.filter(o => o.store >= 1 && o.nt && o.nt > SEED).sort((a, b) => b.nt.localeCompare(a.nt));
    const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); const nToday = L.filter(o => o.nt.slice(0, 10) === today).length;
    const byS = {}; L.forEach(o => { byS[o.store] = (byS[o.store] || 0) + 1; });
    // 12/25 NEW 탭 — 위: 지난 수업일 뒤 새로 만든 기획전(최근 순) · 아래: 신상품
    const base = RN_DAYS.filter(x => x < today).pop() || '';
    const NP = base ? (M.items || []).filter(x => x.made && x.made.slice(0, 10) > base).sort((a, b) => b.made.localeCompare(a.made)) : [];
    const npCard = x => `<a class="rnpb" href="#/promo/${esc(x.id)}/new">${rnImg(x.img.cat, x.name, '')}${rnTitle(x.name, x.sub)}<em class="rntag">NEW ${rnMd(x.made.slice(0, 10))} · ${x.kind === 'team' ? '팀 · ' : ''}${esc(RNS[x.team] || '')}</em></a>`;
    view.innerHTML = (d ? rnBar('new', d) : '') + `<div class="rnshead"><h1>NEW</h1><span class="meta">새 기획전 · 신상품</span></div>`
      + `<section class="rnsec"><h2>새 기획전 <small class="meta">${base ? rkBase(base) + ' 이후 · ' + NP.length + '개' : ''}</small></h2>`
      + (NP.length ? `<div class="rnplist two">${NP.slice(0, 6).map(npCard).join('')}</div>${NP.length > 6 ? `<details class="rnprmore"><summary>나머지 ${NP.length - 6}개 더 보기</summary><div class="rnplist two">${NP.slice(6).map(npCard).join('')}</div></details>` : ''}`
        : `<div class="rnzero"><b>아직 새로 만든 기획전이 없어요</b><p>기획전을 완성하면 여기 맨 앞에 나와요</p></div>`) + '</section>'
      + `<section class="rnsec"><h2>신상품 <small class="meta">오늘 ${nToday}개 · 전체 ${L.length}개</small></h2>`
      + (L.length ? `<div class="rnchips">${Object.keys(byS).sort((a, b) => byS[b] - byS[a]).map(n => `<span class="pill p-gray">${esc(RNS[n] || '')} ${byS[n]}</span>`).join(' ')}</div><section class="rnsec"><div class="rngrid">${L.slice(0, 60).map(o => rnPcard(o, o.url, `<div class="rnps"><b class="rnnew">NEW</b> ${rnMd(o.nt.slice(0, 10))} 입점</div>`)).join('')}</div></section>`
        : '<div class="rnzero"><b>아직 새로 들어온 상품이 없어요</b><p>추가 상품을 등록하면 여기 맨 앞에 나와요</p></div>') + '</section>'
      + `<p class="cap">※ 새 기획전 = 직전 수업일(${base ? rkBase(base) : '—'}) 이후 처음 만든 완성 기획전 · 최근 순 · 신상품 = H-마켓에 처음 보인 날 기준 · 최근 순 · 12/24 리뉴얼 전 상품은 빠짐</p>` + rnFoot();
    if (d) rnBindBar(d);
  } catch (e) { view.innerHTML = errBox(e) + rnFoot(); }
}
/* 12/28 묶음 페이지 — 대표 상품 + 옵션처럼 고르는 묶인 상품 */
async function rnBundleView(id, k) {
  loading();
  try {
    const [d, P] = await Promise.all([rnData().catch(() => null), rnProdsGet()]); const b = (RN.bund || []).find(x => x.id === id);
    if (!b) { view.innerHTML = rnBar('', d) + '<div class="rnzero"><b>묶음을 찾을 수 없어요</b><p>운영팀이 묶음을 풀었을 수 있어요</p></div>' + rnFoot(); if (d) rnBindBar(d); return; }
    const byK = {}; P.forEach(o => { byK[o.k] = o; }); const L = [b.rep].concat(b.items.filter(x => x !== b.rep)).map(x => byK[x]).filter(Boolean);
    let sel = L.find(o => o.k === k) || L[0];
    const draw = () => { const o = sel, ev = rnEv(o);
      view.innerHTML = rnBar('', d) + `<div class="rnbund"><div class="rnbpic">${rnImg(o.thumb, o.title, '')}</div><div class="rnbinfo"><div class="meta">묶음 상품 · ${esc(b.name)} · 운영${b.team}팀</div><h1>${esc(o.title)}</h1><div class="meta">${[o.brand, RNS[o.store]].filter(Boolean).map(esc).join(' · ')}</div><div class="rnpp num">${rnPrice(o)}</div>${ev ? `<div class="rnsc">${esc(ev.n)}${ev.t ? ' ~' + rnMd(ev.t) : ''}</div>` : ''}
        <div class="rnbopt"><b>상품 선택</b> <small class="meta">${L.length}개 중 고르기</small></div><div class="rnbchips">${L.map((x, i) => `<button class="${x.k === o.k ? 'on' : ''}" data-bk="${esc(x.k)}">${rnImg(x.thumb, '', '')}<span>${esc(x.title)}${i === 0 ? ' <em>대표</em>' : ''}<br><b class="num">${won(x.price)}</b></span></button>`).join('')}</div>
        <a class="btn btn-store rnbgo" href="${esc(o.url)}">이 상품 자세히 보기 · 장바구니 →</a><p class="cap">♥ ${o.like || 0} · 담기 ${o.cart || 0}${o.buy ? ' · 구매 ' + o.buy : ''}</p></div></div>` + rnFoot();
      if (d) rnBindBar(d);
      $$('[data-bk]').forEach(x => x.onclick = () => { sel = byK[x.dataset.bk] || sel; try { history.replaceState(null, '', '#/b/' + id + '/' + encodeURIComponent(sel.k)); } catch (e) {} const kk = 'rbv_' + id + '_' + sel.k; if (!ss.get(kk)) { ss.set(kk, 1); api('rnBv', { ...feedArgs(), id, k: sel.k }).catch(() => {}); } draw(); window.scrollTo(0, 0); }); };
    draw();
    const kv = 'rbv_' + id; if (!ss.get(kv)) { ss.set(kv, 1); api('rnBv', { ...feedArgs(), id, k: '' }).catch(() => {}); }
  } catch (e) { view.innerHTML = errBox(e) + rnFoot(); }
}
/* 12/28 묶음 만들기 · 고치기(운영팀 누구나 · 다른 매장 상품도 · 개수 제한 없음 · 한 상품을 여러 묶음에 넣을 수 있음 — 12/30) */
async function rnBundleEdit(id) {
  if (!auth.p) return loginPage('#/rn'); loading();
  try {
    const [r, P] = await Promise.all([api('rnShopAdmin', { token: auth.p }), rnProdsGet(true)]); const byK = {}; P.forEach(o => { byK[o.k] = o; });
    const cur = id !== 'new' ? r.bundles.find(b => b.id === id) : null; if (id !== 'new' && !cur) { view.innerHTML = rnBarMe() + '<div class="hint">우리 팀 묶음이 아니거나 지워진 묶음이에요</div><p class="cap"><a href="#/rn/shop">← 매장 관리</a></p>'; return; }
    const other = {}; (r.allB || []).forEach(b => { if (!cur || b.id !== cur.id) b.items.forEach(k => { other[k] = b; }); });
    const st = { name: cur ? cur.name : '', items: cur ? cur.items.filter(k => byK[k]) : [], rep: cur ? cur.rep : '', q: '' };
    const draw = () => {
      const q = st.q.trim().toLowerCase(); const pool = P.filter(o => !q || (o.title + ' ' + o.brand + ' ' + (o.tags || '')).toLowerCase().includes(q)).sort((a, b) => (b.store === r.team) - (a.store === r.team) || (a.store - b.store)).slice(0, 40);
      if (st.items.indexOf(st.rep) < 0) st.rep = st.items[0] || '';
      view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">${cur ? '묶음 고치기' : '묶음 만들기'} — ${esc(r.store)} (운영${r.team}팀)</h1><div class="meta">목록엔 대표 상품 하나만 · 누르면 묶음 페이지에서 묶인 상품 중에서 고름 · 다른 매장 상품도 · 한 상품을 여러 묶음에 넣어도 됨</div></div></div>
        <div class="card rnform"><div class="f"><label>묶음 이름 <small class="meta">20자까지 · 예: 겨울 보습 바디케어</small></label><input id="bnN" maxlength="20" value="${esc(st.name)}"></div>
        <div class="f"><label>묶은 상품 ${st.items.length}개 <small class="meta">2개 이상 · ● = 대표 상품(목록에 보이는 상품)</small></label>${st.items.length ? `<ol class="rnsel">${st.items.map(k => { const o = byK[k]; return `<li>${rnImg(o.thumb, '', 'rnth')}<span>${esc(o.title)} <small class="meta">${esc(RNS[o.store] || '매장 미배정')} · ${won(o.price)}</small></span><label class="rnrep"><input type="radio" name="bnRep" value="${esc(k)}" ${k === st.rep ? 'checked' : ''}><span>대표</span></label><button class="rnbxb" data-bx="${esc(k)}">빼기</button></li>`; }).join('')}</ol>` : '<p class="meta">아래에서 상품을 골라 담으세요</p>'}</div>
        <div class="f"><label>상품 찾기 <small class="meta">H-마켓 전체 상품 · 우리 매장 먼저</small></label><input id="bnQ" placeholder="상품명 · 브랜드 · 태그" value="${esc(st.q)}"></div>
        <div class="rnpick">${pool.map(o => { const on = st.items.indexOf(o.k) >= 0, ob = other[o.k]; return `<button class="${on ? 'on' : ''}" data-ba="${esc(o.k)}">${rnImg(o.thumb, '', 'rnth')}<span>${esc(o.title)}<br><small class="meta">${esc(RNS[o.store] || '매장 미배정')} · ${won(o.price)}${ob ? ' · 다른 묶음에도(' + esc(ob.name) + ')' : ''}</small></span><b>${on ? '✓' : '＋'}</b></button>`; }).join('')}</div>
        <div class="row" style="gap:8px;margin-top:12px"><button class="btn btn-store" id="bnSave">저장</button>${cur ? '<button class="btn btn-line" id="bnDel">묶음 풀기(지우기)</button>' : ''}${cur ? `<a class="btn btn-line" href="#/b/${esc(cur.id)}">묶음 페이지 보기</a>` : ''}</div></div>
        <p class="cap" style="text-align:center"><a href="#/rn/shop">← 매장 관리</a></p>`;
      $('#bnN').oninput = e => { st.name = e.target.value; };
      $('#bnQ').oninput = e => { st.q = e.target.value; clearTimeout(st.t); st.t = setTimeout(() => { const p0 = e.target.selectionStart; draw(); const el = $('#bnQ'); el.focus(); try { el.setSelectionRange(p0, p0); } catch (x) {} }, 250); };
      $$('[name="bnRep"]').forEach(x => x.onchange = () => { st.rep = x.value; });
      $$('[data-bx]').forEach(x => x.onclick = () => { st.items = st.items.filter(k => k !== x.dataset.bx); draw(); });
      $$('[data-ba]').forEach(x => x.onclick = () => { const k = x.dataset.ba; st.items = st.items.indexOf(k) >= 0 ? st.items.filter(y => y !== k) : st.items.concat(k); draw(); });
      $('#bnSave').onclick = async () => { const bt = $('#bnSave'); bt.disabled = true; try { const q2 = await api('rnBundleSave', { token: auth.p, id: cur ? cur.id : '', name: st.name, items: st.items, rep: st.rep }); RN.prods = null; toast('저장했어요'); go('#/rn/bundle/' + q2.id); } catch (err) { toast(err.message); bt.disabled = false; } };
      if ($('#bnDel')) $('#bnDel').onclick = async () => { if (!confirm('이 묶음을 풀까요? 상품은 그대로 남고, 목록에 다시 따로 보여요.')) return; try { await api('rnBundleDel', { token: auth.p, id: cur.id }); RN.prods = null; toast('묶음을 풀었어요'); go('#/rn/shop'); } catch (err) { toast(err.message); } };
    };
    draw();
  } catch (e) { view.innerHTML = rnBarMe() + errBox(e); }
}
// 12/30 실적 내려받기 — 외부 라이브러리 없이 .xlsx 만들기(압축 없는 zip · 글자는 inlineStr · 머리글 굵게 · 틀 고정)
const XLSXW = (() => {
  const enc = new TextEncoder(); const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  const crc = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const sheetXml = (head, rows) => { const all = [head].concat(rows); const w = head.map((h, j) => Math.min(50, Math.max(8, ...all.slice(0, 300).map(r => { const v = r[j] == null ? '' : String(r[j]); let n = 0; for (const ch of v) n += ch.charCodeAt(0) > 255 ? 2 : 1; return n + 2; }))));
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + w.map((v, j) => `<col min="${j + 1}" max="${j + 1}" width="${v}" customWidth="1"/>`).join('') + '</cols><sheetData>'
      + all.map((r, i) => `<row r="${i + 1}">` + r.map((v, j) => { const ref = col(j) + (i + 1); const st = i === 0 ? ' s="1"' : ''; if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}"${st}><v>${v}</v></c>`; if (v == null || v === '') return ''; return `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${x(v)}</t></is></c>`; }).join('') + '</row>').join('')
      + `</sheetData>${all.length > 1 ? `<autoFilter ref="A1:${col(head.length - 1)}${all.length}"/>` : ''}</worksheet>`; };
  const formXml = f => { const st = { h: 1, y: 2, w: 3, b: 4, n: 5, g: 6 }; const R = {}; (f.cells || []).forEach(c => { (R[c[0]] = R[c[0]] || []).push(c); }); // 12/30 성과 찾기 시트 — 칸 · 스타일 · 드롭다운
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>' + (f.widths || []).map((v, j) => `<col min="${j + 1}" max="${j + 1}" width="${v}" customWidth="1"/>`).join('') + '</cols><sheetData>'
      + Object.keys(R).map(Number).sort((a, b) => a - b).map(r => `<row r="${r}">` + R[r].sort((a, b) => a[1] - b[1]).map(c => { const ref = col(c[1] - 1) + r, v = c[2], s = st[c[3]] != null ? ` s="${st[c[3]]}"` : ''; if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}"${s}><v>${v}</v></c>`; if (v == null || v === '') return `<c r="${ref}"${s}/>`; return `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${x(v)}</t></is></c>`; }).join('') + '</row>').join('')
      + '</sheetData>' + ((f.dv || []).length ? `<dataValidations count="${f.dv.length}">` + f.dv.map(d => `<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="${d[0]}"><formula1>${x(d[1])}</formula1></dataValidation>`).join('') + '</dataValidations>' : '') + '</worksheet>'; };
  const zip = files => { const parts = [], cen = []; let off = 0; files.forEach(f => { const name = enc.encode(f.name), data = enc.encode(f.data), c = crc(data); const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); parts.push(new Uint8Array(h.buffer), name, data);
      const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint32(16, c, true); e.setUint32(20, data.length, true); e.setUint32(24, data.length, true); e.setUint16(28, name.length, true); e.setUint32(42, off, true); cen.push(new Uint8Array(e.buffer), name); off += 30 + name.length + data.length; });
    const cs = cen.reduce((a, b) => a + b.length, 0); const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
    return parts.concat(cen, [new Uint8Array(end.buffer)]); };
  return { build: sheets => { const S = sheets.map((s, i) => ({ name: String(s.name).replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31), file: `xl/worksheets/sheet${i + 1}.xml`, xml: s.form ? formXml(s.form) : sheetXml(s.head, s.rows) }));
    const files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + S.map(s => `<Override PartName="/${s.file}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + S.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets>' + (S.length ? '<definedNames>' + S.map((s, i) => s.xml.indexOf('<autoFilter') > 0 ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${x(s.name).replace(/'/g, "''")}'!${s.xml.match(/autoFilter ref="([^"]+)"/)[1].replace(/([A-Z]+)(\d+)/g, '$$$1$$$2')}</definedName>` : '').join('') + '</definedNames>' : '') + '</workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + S.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="rId${S.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
      { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="맑은 고딕"/></font><font><b/><sz val="11"/><name val="맑은 고딕"/></font><font><sz val="10"/><color rgb="FF8A939F"/><name val="맑은 고딕"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF0F8"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right><top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' }
    ].concat(S.map(s => ({ name: s.file, data: s.xml })));
    return new Blob(zip(files), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); } };
})();
/* 강사 — 리뉴얼 관리 · 무대(스크린) */
const RN_DAY = ['tab', 'main', 'quick', 'rec', 'band', 'theme1', 'theme2', 'theme3', 'popup', 'push'];
// 12/27 MD 어워즈(12/31) — 상장 그리기(캔버스) · PDF(jsPDF) · 시상식 화면
const AW_FONT = 'Noto Serif KR';
let awLibP = null;
function awLib() { // 글꼴 + jsPDF를 한 번만 불러옴
  if (awLibP) return awLibP;
  awLibP = new Promise((res, rej) => {
    if (!document.getElementById('awFontCss')) { const l = document.createElement('link'); l.id = 'awFontCss'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700;900&display=swap'; document.head.appendChild(l); }
    const done = () => Promise.all(['900 120px', '700 60px', '400 40px'].map(f => document.fonts.load(f + ' "' + AW_FONT + '"', '상장가나다유입왕2026')).concat([new Promise(r => setTimeout(r, 300))])).then(res, res);
    if (window.jspdf) return done();
    const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; sc.onload = done; sc.onerror = () => { awLibP = null; rej(new Error('PDF 도구를 불러오지 못했어요 — 인터넷 연결을 확인해 주세요')); }; document.head.appendChild(sc);
  });
  return awLibP;
}
function awWrap(ctx, text, maxW) { const out = []; let line = ''; for (const w of String(text).split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
function awDraw(a, date) { // a = { no, name, team, title, text } → 캔버스(A4 세로 · 150dpi) — 12/27 사용자가 준 상장 샘플 배치
  const W = 1240, H = 1754, L = 150, R = W - 150, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const F = (w, px) => `${w} ${px}px "${AW_FONT}", "Noto Serif CJK KR", "Nanum Myeongjo", serif`;
  x.fillStyle = '#fffcf2'; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = 0.05; x.fillStyle = '#1e3a8a'; x.beginPath(); x.arc(W / 2, 1020, 360, 0, Math.PI * 2); x.fill(); x.restore(); // 은은한 바탕 무늬
  awFrame(x, W, H);
  x.textBaseline = 'alphabetic'; x.fillStyle = '#8a6d2b'; x.font = F(700, 28); x.textAlign = 'center'; x.fillText(a.head || 'H-ACADEMY MD 과정 2기 · H-마켓 MD 어워즈', W / 2, 205); // 12/30 지난 심사 상장은 머리 줄 'H-ACADEMY MD 과정 2기' · 조 표시 없음
  x.fillStyle = '#1f2937'; x.textAlign = 'left'; x.font = F(400, 32); if (a.no) x.fillText(a.no, L, 290);
  x.textAlign = 'center'; x.font = F(900, 150); x.fillText('상     장', W / 2, 480);
  x.textAlign = 'left'; x.font = F(700, 54); x.fillText(a.title, L, 650);
  x.textAlign = 'right'; x.font = F(900, 76); const nm = String(a.name).split('').join(' '); x.fillText(nm, R, 820); const nw = x.measureText(nm).width;
  if (a.team) { x.font = F(400, 42); x.fillText('운영' + a.team + '팀', R - nw - 48, 818); }
  x.textAlign = 'left'; x.font = F(400, 50); const lh = 96; let y = 1010; // 본문 — 첫 줄 들여쓰기 · 양쪽 맞춤, '이 상장을 수여합니다.'는 본문에 이어 씀(12/28)
  awJust(x, String(a.text).replace(/\s*\n\s*/g, ' ').trim() + ' 이 상장을 수여합니다.', L, R, 100).forEach(([ws, last, ind]) => { awLine(x, ws, L + ind, R, y, last); y += lh; });
  const dm = String(date || '2026. 12. 31.').match(/(\d{4})\.\s*(\d+)\.\s*(\d+)/); x.textAlign = 'center'; x.font = F(400, 48); x.fillText(dm ? `${dm[1]}년 ${+dm[2]}월 ${+dm[3]}일` : String(date), W / 2, Math.max(y + 54, 1400));
  awMark(x, 215, 1548, 66);
  x.textAlign = 'right'; x.fillStyle = '#1f2937'; x.font = F(900, 80); const sg = '위 성 신', sR = R - 30; x.fillText(sg, sR, 1585); const sw = x.measureText(sg).width;
  x.font = F(700, 30); x.fillText('H-ACADEMY MD 과정 2기', sR - sw - 36, 1542); x.fillText('주강사', sR - sw - 36, 1588);
  awSeal(x, sR - 78, 1478, 130); return c; // 직인은 이름 마지막 글자에 걸치게(샘플처럼)
}
function awJust(x, text, L, R, ind) { const ws = text.split(' '), out = []; let cur = [], first = true; const w = (arr) => x.measureText(arr.join(' ')).width; // 양쪽 맞춤 줄 나누기
  ws.forEach(t => { const lim = R - L - (first ? ind : 0); if (cur.length && w(cur.concat(t)) > lim) { out.push([cur, false, first ? ind : 0]); cur = [t]; first = false; } else cur.push(t); });
  if (cur.length) out.push([cur, true, first ? ind : 0]); return out; }
function awLine(x, ws, L, R, y, last) { if (last || ws.length < 2) { x.fillText(ws.join(' '), L, y); return; } const ch = Array.from(ws.join(' ')), tot = ch.reduce((s, t) => s + x.measureText(t).width, 0), gap = (R - L - tot) / (ch.length - 1); let px = L; ch.forEach(t => { x.fillText(t, px, y); px += x.measureText(t).width + gap; }); } // 글자 사이를 고르게 벌려 양쪽 맞춤(샘플처럼)
function awFrame(x, W, H) { // 금색 꽃무늬 테두리
  x.save(); x.strokeStyle = '#b8892c'; x.lineWidth = 3; x.strokeRect(48, 48, W - 96, H - 96); x.lineWidth = 2; x.strokeRect(96, 96, W - 192, H - 192);
  const fl = (cx, cy) => { x.fillStyle = '#f2e3bd'; x.strokeStyle = '#a77d2a'; x.lineWidth = 1.6; for (let k = 0; k < 5; k++) { const t = k * Math.PI * 2 / 5 - Math.PI / 2; x.beginPath(); x.arc(cx + Math.cos(t) * 8, cy + Math.sin(t) * 8, 7, 0, Math.PI * 2); x.fill(); x.stroke(); } x.fillStyle = '#b8892c'; x.beginPath(); x.arc(cx, cy, 4, 0, Math.PI * 2); x.fill(); };
  const m = 72, nx = Math.round((W - 2 * m) / 40), ny = Math.round((H - 2 * m) / 40);
  for (let i = 0; i <= nx; i++) { const cx = m + (W - 2 * m) * i / nx; fl(cx, m); fl(cx, H - m); }
  for (let j = 1; j < ny; j++) { const cy = m + (H - 2 * m) * j / ny; fl(m, cy); fl(W - m, cy); }
  x.restore();
}
function awMark(x, cx, cy, r) { // 왼쪽 아래 금박 원형 마크 'H-ACADEMY'
  x.save(); x.translate(cx, cy); x.fillStyle = '#c9a85a'; x.beginPath(); for (let k = 0; k < 72; k++) { const t = k * Math.PI / 36, rr = k % 2 ? r : r - 9; x.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } x.closePath(); x.fill();
  x.fillStyle = '#e8d49a'; x.beginPath(); x.arc(0, 0, r - 14, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#a77d2a'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r - 34, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#7a5a1c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 16px "${AW_FONT}", serif`; const ring = 'H-ACADEMY · MD 과정 2기 · H-마켓 · '; const n = ring.length;
  for (let k = 0; k < n; k++) { x.save(); x.rotate(k * Math.PI * 2 / n); x.fillText(ring[k], 0, -(r - 24)); x.restore(); }
  x.font = `900 52px "${AW_FONT}", serif`; x.fillText('H', 0, 2); x.restore();
}
function awSeal(x, X, Y, S) { // 빨간 둥근 직인 '위성신인'(가로세로 2줄) — X, Y = 왼쪽 위 · 12/28 사각 → 둥근 도장
  x.save(); x.translate(X + S / 2, Y + S / 2); x.rotate(-0.06); x.globalAlpha = 0.88; x.strokeStyle = '#c8102e'; x.fillStyle = '#c8102e';
  x.lineWidth = 7; x.beginPath(); x.arc(0, 0, S / 2 - 4, 0, Math.PI * 2); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, S / 2 - 13, 0, Math.PI * 2); x.stroke();
  x.font = `900 ${Math.round(S * 0.3)}px "${AW_FONT}", "Noto Serif CJK KR", serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const q = S * 0.17; [['위', q, -q], ['성', q, q], ['신', -q, -q], ['인', -q, q]].forEach(([ch, dx, dy]) => x.fillText(ch, dx, dy + 2)); // 세로쓰기 — 오른쪽 줄 '위성', 왼쪽 줄 '신인'
  x.restore();
}
async function awPdf(list, date, fname) { await awLib(); const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }); list.forEach((a, i) => { if (i) pdf.addPage(); pdf.addImage(awDraw(a, date).toDataURL('image/jpeg', 0.82), 'JPEG', 0, 0, 210, 297); }); pdf.save(fname); }
function awShow(list, date) { // 시상식 — 한 사람마다 두 단계: 상 이름 · 문구(이름 가림) → 상장
  let i = 0, step = 0; const ov = document.createElement('div'); ov.className = 'awov'; document.body.appendChild(ov);
  const draw = () => { const a = list[i]; ov.innerHTML = `<div class="awtop"><span>${i + 1} / ${list.length}</span><button data-aw="x">닫기 ✕</button></div>`
    + (step === 0 ? `<div class="awcard"><div class="awtt">🏆 ${esc(a.title)}</div><div class="awtm">${a.team ? '운영' + a.team + '팀' : ''}</div><div class="awtx">${esc(a.text).replace(/\n/g, '<br>')}</div><div class="awq">누구일까요? — 눌러서 공개</div></div>` : `<img class="awimg" src="${awDraw(a, date).toDataURL('image/jpeg', 0.9)}" alt="상장">`)
    + `<div class="awnav"><button data-aw="p">← 이전</button><button data-aw="n">${step === 0 ? '공개' : '다음 →'}</button></div>`; };
  const next = () => { if (step === 0) step = 1; else if (i < list.length - 1) { i++; step = 0; } draw(); };
  const prev = () => { if (step === 1) step = 0; else if (i > 0) { i--; step = 1; } draw(); };
  const close = () => { document.removeEventListener('keydown', key); ov.remove(); };
  const key = e => { if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next(); } else if (e.key === 'ArrowLeft') prev(); else if (e.key === 'Escape') close(); };
  ov.onclick = e => { const b = e.target.closest('[data-aw]'); if (!b) { if (e.target.closest('.awcard,.awimg')) next(); return; } const k = b.dataset.aw; if (k === 'x') close(); else if (k === 'n') next(); else prev(); };
  document.addEventListener('keydown', key); awLib().then(draw, draw); draw();
}
function awCerts(p) { const g = { no: p.good.no, name: p.name, team: p.team, title: p.good.title, text: p.good.text }; return (p.special ? [g, { no: p.special.no, name: p.name, team: p.team, title: p.special.title, text: p.special.text }] : [g]).concat((p.extra || []).map(e => ({ no: e.no, name: p.name, team: 0, head: e.head, title: e.title, text: e.text }))); } // 우수상(전원) + 특별상(선정)
async function rnAwardView() {
  if (!auth.p) return loginPage('#/rn/award'); loading();
  try {
    const r = await api('rnAwardMe', { token: auth.p });
    if (!r.open || !r.me) { view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">🏆 내 상장</h1></div></div><div class="card xlc"><p style="margin:0">${r.open ? '이름이 수상 명단에 없어요 — 강사에게 알려 주세요' : '12/31 MD 어워즈 시상식 뒤에 열려요 — 모두 우수상을 받고, 선정된 사람은 특별상도 받아요 🎁'}</p></div><p class="cap" style="text-align:center"><a href="#/rn">← 운영MD 화면</a></p>`; return; }
    const C = awCerts(r.me);
    view.innerHTML = rnBarMe() + `<div class="lhead"><div><h1 style="font-size:22px">🏆 내 상장 — ${C.map(c => esc(c.title)).join(' · ')}</h1><div class="meta">${esc(r.me.name)} · H-마켓 MD 어워즈 ${esc(r.date)} · 포트폴리오에 넣어 보세요</div></div></div><div id="awBox"><p class="meta">상장을 그리는 중…</p></div><div class="rnab" style="justify-content:center"><button class="btn btn-store" id="awDl">📄 PDF로 받기${C.length > 1 ? '(' + C.length + '장)' : ''}</button></div><p class="cap" style="text-align:center"><a href="#/rn">← 운영MD 화면</a></p>`;
    await awLib().catch(() => {}); const box = $('#awBox'); if (box) box.innerHTML = C.map(c => `<div class="card xlc"><img class="awme" src="${awDraw(c, r.date).toDataURL('image/jpeg', 0.9)}" alt="${esc(c.title)} 상장"></div>`).join('');
    $('#awDl').onclick = async e => { e.target.disabled = true; try { await awPdf(C, r.date, '상장_' + r.me.name + '.pdf'); } catch (err) { toast(err.message); } e.target.disabled = false; };
  } catch (e) { view.innerHTML = rnBarMe() + errBox(e); }
}
async function rnAwardAdminMount() {
  const box = $('#rnAwA'); if (!box) return; box.innerHTML = '<div class="rnah"><b>🏆 MD 어워즈(12/31)</b> <small class="meta">불러오는 중…</small></div>';
  let d; try { d = await api('rnAwardAdmin', { token: auth.a }); } catch (e) { if (box.isConnected) box.innerHTML = `<div class="rnah"><b>🏆 MD 어워즈</b> <small class="meta">${esc(e.message)}</small></div>`; return; }
  if (!box.isConnected) return; const SP = d.list.filter(x => x.special); const cnt = {}; SP.forEach(x => { cnt[x.special.title] = (cnt[x.special.title] || 0) + 1; }); const sp = d.split || {}; const st = (sp.self || 0) + (sp.cls || 0) + (sp.ext || 0);
  const goodL = d.list.map(x => ({ no: x.good.no, name: x.name, team: x.team, title: x.good.title, text: x.good.text })), spL = SP.map(x => ({ no: x.special.no, name: x.name, team: x.team, title: x.special.title, text: x.special.text }));
  box.innerHTML = `<div class="rnah"><b>🏆 MD 어워즈(12/31)</b> ${d.open ? '<span class="pill p-ok">교육생 내 상장 열림</span>' : '<span class="pill p-gray">교육생에게 아직 안 보임</span>'} <small class="meta">우수상 ${d.list.length}명 · 특별상 ${SP.length}명 · 기록 ${esc(String(d.at).slice(5, 16))} 기준(2분마다 새로)</small></div>
    <div class="rnab"><button class="btn btn-store" id="awGo">🎉 시상식(특별상)</button> <button class="btn btn-line" id="awGood">📄 우수상 전체 PDF</button> <button class="btn btn-line" id="awSp">📄 특별상 전체 PDF</button> <button class="btn ${d.open ? 'btn-line' : 'btn-fund'}" id="awOpen">${d.open ? '교육생 내 상장 닫기' : '교육생 내 상장 열기'}</button></div>
    <p class="cap">모든 교육생이 우수상을 받고, 특별상은 사이트 기록으로 자동 선정(한 사람 한 상 · 위 상부터) · 특별상 이름 · 문구는 고쳐서 저장(줄 바꿈 = 상장 줄 바꿈) · 특별상을 빼려면 상 이름에 '없음' · 작명상처럼 직접 줄 상은 그 사람 줄에 상 이름 · 문구를 써서 저장 · '제외'는 수료하지 않은 사람 · 시상식은 → 키 · 클릭(상 → 이름 공개)</p>
    <p class="cap">특별상 ${Object.keys(cnt).map(k => esc(k) + ' ' + cnt[k]).join(' · ') || '없음'}${st ? ` · 개인 기획전 유입 ${st}(본인 ${sp.self || 0} · 반 친구 ${sp.cls || 0} · 외부 ${sp.ext || 0}) — 유입왕은 본인 방문 뺀 숫자` : ''}</p>
    <div class="tblw"><table class="rntbl awt"><tr><th>운영팀</th><th>이름</th><th>특별상 이름</th><th>특별상 문구(뒤에 '이 상장을 수여합니다.')</th><th></th></tr>${d.list.map(x => `<tr data-who="${esc(x.who)}"><td>${x.team ? '운영' + x.team + '팀' : ''}</td><td><b>${esc(x.name)}</b><br><small class="meta">우수상${x.edited ? ' · 고침' : ''}</small></td><td><input class="awi1" value="${esc(x.special ? x.special.title : '')}" maxlength="20" placeholder="없음"><br><small class="meta">${esc(x.special ? x.special.crit : '')}</small></td><td><textarea class="awi2" maxlength="120" rows="3" placeholder="위 사람은 …기에">${esc(x.special ? x.special.text : '')}</textarea></td><td style="white-space:nowrap"><button class="btn btn-line sm" data-awpv>보기</button> <button class="btn btn-store sm" data-awsv>저장</button> <button class="btn btn-line sm" data-awex>제외</button></td></tr>`).join('')}</table></div>
    ${d.ex.length ? `<p class="cap">제외: ${d.ex.map(x => `${esc(x.name)} <button class="btn btn-line sm" data-awin="${esc(x.who)}">되돌리기</button>`).join(' · ')}</p>` : ''}`;
  const row = b => b.closest('tr'); const val = tr => ({ who: tr.dataset.who, title: $('.awi1', tr).value.trim(), text: $('.awi2', tr).value.trim() }); const A = w => d.list.find(y => y.who === w);
  const pdfBtn = (id, L, nm) => { $(id, box).onclick = async e => { if (!L.length) return toast('상장이 없어요'); const b = e.target, t0 = b.textContent; b.disabled = true; b.textContent = '만드는 중…'; try { await awPdf(L, d.date, nm); } catch (err) { toast(err.message); } b.disabled = false; b.textContent = t0; }; };
  $('#awGo', box).onclick = () => spL.length ? awShow(spL, d.date) : toast('특별상이 아직 없어요');
  pdfBtn('#awGood', goodL, 'H-마켓_MD어워즈_우수상_전체.pdf'); pdfBtn('#awSp', spL, 'H-마켓_MD어워즈_특별상_전체.pdf');
  $('#awOpen', box).onclick = async () => { if (!confirm(d.open ? '교육생 내 상장을 닫을까요?' : '교육생이 내 상장을 보고 PDF로 받을 수 있게 열까요?')) return; await api('rnAwardOpen', { token: auth.a, on: d.open ? 'N' : 'Y' }); rnAwardAdminMount(); };
  $$('[data-awpv]', box).forEach(b => b.onclick = async () => { const v = val(row(b)); const a = A(v.who); await awLib().catch(() => {}); const L = [{ no: a.good.no, name: a.name, team: a.team, title: a.good.title, text: a.good.text }]; if (v.title && v.title !== '없음') L.push({ no: (a.special || {}).no, name: a.name, team: a.team, title: v.title, text: v.text }); awShow(L, d.date); });
  $$('[data-awsv]', box).forEach(b => b.onclick = async () => { const v = val(row(b)); const au = (A(v.who).special || {}).auto || { title: '', text: '' }; try { await api('rnAwardSet', { token: auth.a, who: v.who, title: v.title === au.title ? '' : (v.title || (au.title ? '없음' : '')), text: v.text === au.text ? '' : v.text }); toast('저장했어요'); rnAwardAdminMount(); } catch (err) { toast(err.message); } });
  $$('[data-awex]', box).forEach(b => b.onclick = async () => { const v = val(row(b)); if (!confirm(A(v.who).name + ' 님을 어워즈에서 뺄까요? (우수상도 빠져요)')) return; try { await api('rnAwardSet', { token: auth.a, who: v.who, ex: 'Y' }); rnAwardAdminMount(); } catch (err) { toast(err.message); } });
  $$('[data-awin]', box).forEach(b => b.onclick = async () => { try { await api('rnAwardSet', { token: auth.a, who: b.dataset.awin }); rnAwardAdminMount(); } catch (err) { toast(err.message); } });
}
// 12/27 엑셀 미션 — 강사: 데이터 고정 · 정답 · 점수
let XLADAY = null;
async function rnXlAdminMount() {
  const box = $('#rnXlA'); if (!box) return; box.innerHTML = '<div class="rnah"><b>🧮 엑셀 미션(12/30 · 31)</b> <small class="meta">불러오는 중…</small></div>';
  let d; try { d = await api('rnXlAdmin', { token: auth.a }); } catch (e) { if (box.isConnected) box.innerHTML = `<div class="rnah"><b>🧮 엑셀 미션</b> <small class="meta">${esc(e.message)}</small></div>`; return; }
  if (!box.isConnected) return; const lv = v => v === 4 ? '도전' : '★'.repeat(v);
  // 12/31 사용자 '31일 진도가 잘 안 보이네' — 날짜 탭(오늘 먼저) · 그날 미션 칸 · 그날 점수 순
  const days = [...new Set(d.missions.map(m => m.day))]; const today = (() => { const t = new Date(Date.now() + 9 * 3600e3).toISOString().slice(5, 10).replace('-', '/'); return days.indexOf(t) >= 0 ? t : days[days.length - 1]; })();
  if (!XLADAY || (XLADAY !== '전체' && days.indexOf(XLADAY) < 0)) XLADAY = today;
  const MS = XLADAY === '전체' ? d.missions : d.missions.filter(m => m.day === XLADAY); const ids = {}; MS.forEach(m => { ids[m.id] = m; });
  const dayPt = x => Object.keys(x.m || {}).reduce((a, id) => { const o = x.m[id]; return a + (o && o.ok && ids[id] ? (+o.pt || 0) : 0); }, 0);
  const dayN = x => Object.keys(x.m || {}).filter(id => ids[id] && x.m[id].ok).length;
  const PP = XLADAY === '전체' ? d.people : d.people.slice().sort((p, q) => dayPt(q) - dayPt(p) || dayN(q) - dayN(p) || q.pt - p.pt);
  box.innerHTML = `<div class="rnah"><b>🧮 엑셀 미션(12/30 · 31)</b> ${d.at ? `<span class="pill p-fund">고정본 ${esc(String(d.at).slice(5, 16))}</span>` : '<span class="pill p-gray">아직 고정 안 함</span>'} <small class="meta">${esc(d.rows)}</small></div>
    <div class="rnab"><button class="btn btn-store" id="xlFz">미션 데이터 고정(지금 숫자로)</button> <button class="btn btn-line" id="xlDl"${d.at ? '' : ' disabled'}>📥 미션 데이터 받기</button> <a class="btn btn-line" href="#/rn/xl">교육생 화면 보기(강사 미리 보기)</a></div>
    <p class="cap">수업 시작 전에 한 번 고정 — 고정한 순간의 12/24~ 실적으로 반 전체가 같은 파일을 받고, 정답도 그 파일로 자동 계산돼요 · 수업 중에 다시 고정하면 정답이 바뀌니 하루 한 번만 · 이미 맞힌 점수는 그대로</p>
    ${(() => { const M = {}; d.missions.forEach(m => { M[m.id] = m; }); const S = []; d.people.forEach(x => Object.keys(x.m || {}).forEach(id => { const o = x.m[id]; if (o && !o.ok && o.tries >= 2 && M[id] && ids[id]) S.push(`<li><b>${x.team ? '운영' + x.team + '팀 ' : ''}${esc(x.name)}</b> — ${lv(M[id].lv)} ${esc(M[id].q.slice(0, 28))}… <small class="meta">${o.tries >= 3 ? '기회 끝' : o.tries + '번 틀림'}</small></li>`); })); return `<div class="xlstuck"><b>🆘 도움이 필요한 사람 ${S.length}건</b> <small class="meta">같은 미션 2번 이상 틀린 사람 · 그 자리로 가서 봐 주세요</small> <button class="btn btn-line sm" id="xlRf">새로고침</button>${S.length ? `<ul style="margin:6px 0 0;padding-left:18px">${S.join('')}</ul>` : '<p class="cap" style="margin:4px 0 0">아직 없어요</p>'}</div>`; })()}
    <details><summary><b>정답 보기</b> <small class="meta">강사만 · 같은 값이 여럿이면 모두 정답</small></summary><div class="tblw"><table class="rntbl"><tr><th>날</th><th>단계</th><th>미션</th><th>정답</th></tr>${MS.map(m => `<tr><td>${m.day}</td><td>${lv(m.lv)}</td><td>${esc(m.q)}</td><td><b>${esc((d.ans[m.id] || []).join(' / ') || '—')}</b> ${esc(m.unit || '')}</td></tr>`).join('')}</table></div></details>
    <details open><summary><b>점수 ${d.people.length}명</b></summary><div class="rntabs" style="margin:8px 0">${days.concat(['전체']).map(v => `<button class="btn ${v === XLADAY ? 'btn-store' : 'btn-line'} sm" data-xlday="${v}">${v === '전체' ? '전체' : v + (v === today ? ' 오늘' : '')}</button>`).join(' ')} <small class="meta">${XLADAY === '전체' ? '모든 날 · 합계 점수 순' : XLADAY + ' 미션만 · 그날 점수 순'}</small></div><div class="tblw"><table class="rntbl"><tr><th></th><th>이름</th><th>운영팀</th>${XLADAY === '전체' ? '' : `<th>${XLADAY} 점수</th><th>${XLADAY} 맞힘</th>`}<th>${XLADAY === '전체' ? '점수' : '합계'}</th>${XLADAY === '전체' ? '<th>맞힘</th>' : ''}<th title="오늘 AI 튜터에 물어본 횟수">AI</th>${MS.map(m => `<th title="${esc(m.q)}">${m.id}</th>`).join('')}</tr>${PP.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.name)}</td><td>${x.team ? '운영' + x.team + '팀' : ''}</td>${XLADAY === '전체' ? '' : `<td><b>${dayPt(x)}</b></td><td>${dayN(x)}</td>`}<td>${XLADAY === '전체' ? `<b>${x.pt}</b>` : x.pt}</td>${XLADAY === '전체' ? `<td>${x.n}</td>` : ''}<td>${x.ai || ''}</td>${MS.map(m => { const o = x.m[m.id]; return `<td>${!o ? '' : o.ok ? (o.tries === 1 ? '✅' : '☑️') : (o.tries >= 3 && m.lv !== 0) ? '✕' : o.tries}</td>`; }).join('')}</tr>`).join('')}</table></div><p class="cap">✅ 첫 번째에 맞힘 · ☑️ 다시 맞힘 · 숫자 = 틀린 횟수 · ✕ 기회 끝</p></details>`;
  { const rf = $('#xlRf', box); if (rf) rf.onclick = rnXlAdminMount; }
  $$('[data-xlday]', box).forEach(b => b.onclick = () => { XLADAY = b.dataset.xlday; rnXlAdminMount(); });
  $('#xlFz', box).onclick = async () => { if (!confirm(d.at ? '데이터를 지금 숫자로 다시 고정할까요?\n이미 받은 파일과 정답이 달라질 수 있어요.' : '지금 숫자로 미션 데이터를 고정할까요?')) return; const b = $('#xlFz', box); b.disabled = true; b.textContent = '고정하는 중…'; try { const r = await api('rnXlFreeze', { token: auth.a }); toast('고정했어요 — ' + r.rows); rnXlAdminMount(); } catch (e) { toast(e.message); b.disabled = false; } };
  if (d.at) $('#xlDl', box).onclick = async e => { e.target.disabled = true; try { xlFile(await api('rnXlData', { token: auth.a }), false); } catch (err) { toast(err.message); } e.target.disabled = false; };
}
// 12/27 강사 보안 — 등록 기기(이 기기만 강사 입장) · 최근 강사 기록 · 모두 끊기
async function rnSecMount() {
  const box = $('#rnSec'); if (!box) return;
  let d; try { d = await api('rnAdmSec', { token: auth.a }); } catch (e) { if (!box.isConnected) return; box.innerHTML = `<div class="rnah"><b>🔐 강사 보안</b> <small class="meta">${esc(e.message)}</small></div>`; return; }
  if (!box.isConnected) return; // 기다리는 사이 다른 화면으로 옮겼으면 그만
  const mine = d.mine, reg = d.devs.some(x => x.id === mine);
  const kb = k => /거부|실패|막힘/.test(k) ? 'p-warn' : /입장$/.test(k) ? 'p-ok' : /등록|해제/.test(k) ? 'p-fund' : 'p-gray';
  box.innerHTML = `<div class="rnah"><b>🔐 강사 보안</b> ${d.devs.length ? '<span class="pill p-fund">등록 기기만 입장</span>' : '<span class="pill p-gray">어느 기기든 입장(기록만)</span>'} <small class="meta">이 브라우저 ${esc(mine || '?')}${reg ? ' · 등록됨' : ''}</small></div>
    <div class="rnab">${reg ? '' : '<button class="btn btn-store" id="secAdd">이 기기를 강사 기기로 등록</button>'} <button class="btn btn-line" id="secKick">강사 입장 모두 끊기</button></div>
    <p class="cap">등록하면 그 기기(브라우저)에서만 강사 입장이 돼요 · 노트북 · 휴대폰 등 쓰는 기기마다 한 번씩 · 시크릿 창이나 브라우저 데이터를 지우면 새 기기로 봐요 · 잠겨서 못 들어가면 구글 시트 '설정' 탭 ADMIN_DEV 칸을 비우면 풀려요 · 비밀번호를 바꾸거나 '모두 끊기'를 누르면 이미 들어와 있던 강사 입장이 모두 끝나요(이 화면 포함)</p>
    ${d.devs.length ? `<div class="tblw"><table class="rntbl"><tr><th>등록 기기</th><th>등록 시각</th><th>기기 종류</th><th></th></tr>${d.devs.map(x => `<tr class="${x.id === mine ? 'mine' : ''}"><td>${esc(x.id)}${x.id === mine ? ' <b>(이 기기)</b>' : ''}</td><td>${esc(String(x.at).slice(5, 16))}</td><td>${esc(x.dk)}</td><td><button class="btn btn-line sm" data-secdel="${esc(x.id)}">해제</button></td></tr>`).join('')}</table></div>` : ''}
    <details style="margin-top:8px"${d.log.some(x => /거부|실패|막힘/.test(x.kind)) ? ' open' : ''}><summary><b>최근 강사 기록 ${d.log.length}건</b> <small class="meta">입장 · 실패 · 거부 · 작업 — 등록 안 된 기기 줄은 주황</small></summary><div class="tblw"><table class="rntbl"><tr><th>시각</th><th>종류</th><th>브라우저</th><th>기기 종류</th><th>내용</th></tr>${d.log.map(x => { const known = !x.id || d.devs.some(z => z.id === x.id) || x.id === mine; return `<tr><td>${esc(x.at)}</td><td><span class="pill ${kb(x.kind)}">${esc(x.kind)}</span></td><td style="${known ? '' : 'color:#c2410c;font-weight:700'}">${esc(x.id || '—')}${x.id === mine ? ' (이 기기)' : ''}</td><td>${esc(x.dk)}</td><td>${esc(x.d)}</td></tr>`; }).join('')}</table></div></details>`;
  const add = $('#secAdd', box); if (add) add.onclick = async () => { if (!confirm('이 기기(브라우저)를 강사 기기로 등록할까요?\n등록 뒤에는 등록한 기기에서만 강사 입장이 돼요.')) return; try { await api('rnAdmDev', { token: auth.a, op: 'add' }); toast('등록했어요'); rnSecMount(); } catch (e) { toast(e.message); } };
  $('#secKick', box).onclick = async () => { if (!confirm('강사 입장을 모두 끊을까요? 이 화면도 다시 입장해야 해요.')) return; try { await api('rnAdmKick', { token: auth.a }); } catch (e) {} sessionStorage.removeItem('tok_a'); admDrop(); route(); };
  $$('[data-secdel]', box).forEach(b => b.onclick = async () => { const id = b.dataset.secdel; if (!confirm(id === mine ? '이 기기 등록을 풀까요? 다른 등록 기기가 있으면 이 기기에서는 다음부터 입장이 안 돼요.' : '이 기기 등록을 풀까요?')) return; try { await api('rnAdmDev', { token: auth.a, op: 'del', id }); toast('해제했어요'); rnSecMount(); } catch (e) { toast(e.message); } });
}
async function vAdminRn() {
  if (!auth.a) return gate('a', vAdminRn); loading();
  try {
    const r = await admApi('rnAdmin'); const pv = {}; r.promos.forEach(p => { pv[p.id] = p; });
    const cname = (s, c) => !c ? '' : s === 'tab' ? c.name : s === 'rec' ? '🔍 ' + c.q + ' → ' + c.name : s === 'push' ? '🔔 ' + (RNS[+c.k] || '') + ' 탭 · ' + String(c.q || '').split('\n')[0] + ' → ' + c.name : s.indexOf('theme') === 0 ? (c.ptitle || '') + ' → ' + c.name : c.name + (c.team ? ' · 운영' + c.team + '팀' : '');
    const phB = p => ({ idle: '<span class="pill p-gray">대기</span>', open: '<span class="pill p-ok">투표 중</span>', closed: '<span class="pill p-warn">마감 · 확정 전</span>', done: '<span class="pill p-fund">편성 완료</span>' })[p] || p;
    const slotRow = s => { const x = r.slots[s]; const T = x.tally || { voters: 0, rank: [] }; return `<div class="card rnadm"><div class="rnah"><b>${esc(x.label)}</b> ${phB(x.phase)} <small class="meta">${x.r}회차 · 후보 ${x.cands.length}${RN_APPLY_S.indexOf(s) >= 0 ? ' (신청 ' + x.apps + ')' : ''} · 1인 ${x.votes}표 · ${s === 'push' ? '탭마다 순위가 가장 높은 1개(최대 8)' : '상위 ' + x.n + '개'} · 투표 ${T.voters}명</small></div>${s === 'push' ? `<p class="cap" style="margin:4px 0">탭별 신청 — ${[1, 2, 3, 4, 5, 6, 7, 8].map(n => { const c = x.cands.filter(z => +z.k === n).length; return `${esc(RNS[n] || '')} <b style="color:${c ? 'inherit' : '#dc2626'}">${c}</b>`; }).join(' · ')}</p>` : ''}
      <div class="rnab">${x.phase === 'idle' ? `<button class="btn btn-store" data-op="${s}|open">투표 열기</button>` : ''}${x.phase === 'open' ? `<button class="btn btn-store" data-op="${s}|close">투표 마감</button>` : ''}${x.phase === 'closed' ? `<button class="btn btn-line" data-op="${s}|reopen">다시 열기</button><button class="btn btn-store" data-adj="${s}">순서 조정 · 확정</button>` : ''}${x.phase === 'done' ? `<button class="btn btn-line" data-adj="${s}">순서 다시 조정</button><button class="btn btn-line" data-op="${s}|new">새 회차(12/28)</button>` : ''}</div>
      ${x.phase !== 'idle' ? `<div class="rnatl">${T.rank.map((y, i) => { const c = x.cands.find(z => z.id === y.id); const tie = T.rank.some((z, j) => j !== i && z.n === y.n); return `<span class="${i < x.n ? 'in' : ''}">${i + 1}. ${esc(cname(s, c))} <b>${y.n}표</b>${tie ? ' <em>공동</em>' : ''}</span>`; }).join('')}</div>` : `<div class="rnatl">${x.cands.map(c => `<span>${esc(cname(s, c))}</span>`).join('') || '<span class="meta">후보 없음</span>'}</div>`}
      ${x.phase === 'done' ? `<p class="cap">확정 순서: ${x.live.map((id, i) => (i + 1) + '. ' + esc(cname(s, x.cands.find(c => c.id === id)))).join(' · ')}${x.reason ? ' — 조정 이유: ' + esc(x.reason) : ''}</p>` : ''}<div id="adj_${s}"></div></div>`; };
    const un = r.prods.filter(o => !o.store);
    view.innerHTML = adminBar('rn') + (un.length ? `<div class="hint">⚠️ 매장 미배정 상품 ${un.length}개 — 검색으로만 찾을 수 있고 매장 · 자동 구좌에는 안 보여요 · 아래 '매장 배정'에서 골라 주세요: ${un.map(o => esc(o.title)).join(' · ')}</div>` : '') + `<div class="card rnadm"><div class="rnah"><b>리뉴얼 홈</b> ${r.on ? '<span class="pill p-ok">켜짐 — 손님에게 새 홈</span>' : '<span class="pill p-gray">꺼짐 — 지금 홈 그대로</span>'}</div><div class="rnab"><button class="btn ${r.on ? 'btn-line' : 'btn-store'}" id="rnOnB">${r.on ? '끄기' : '켜기(12/24 아침)'}</button><a class="btn btn-line" href="#/h">미리 보기</a><a class="btn btn-line" href="#/stage">🖥️ 무대 화면(스크린)</a><a class="btn btn-line" href="#/review">📊 H-머니 리뷰</a></div><p class="cap">켜기 전에도 미리 보기 · 무대 화면 · 교육생 운영MD 화면은 쓸 수 있어요</p></div>
      <div class="card rnadm" id="nyA"><div class="rnah"><b>💌 새해 답장</b> <button class="btn btn-line sm" id="nyLoad">불러오기</button></div></div>
      <div class="card rnadm" id="rnAwA"><div class="rnah"><b>🏆 MD 어워즈(12/31)</b> <button class="btn btn-line sm" id="awLoad">불러오기</button></div></div>
      <div class="card rnadm" id="rnXlA"><div class="rnah"><b>🧮 엑셀 미션(12/30 · 31)</b> <button class="btn btn-line sm" id="xlLoad">불러오기</button></div></div>
      <div class="card rnadm" id="rnSec"><div class="rnah"><b>🔐 강사 보안</b> <small class="meta">불러오는 중…</small></div></div>
      <div class="card rnadm"><div class="rnah"><b>📥 실적 내려받기(엑셀)</b> <small class="meta">12/30 · 31 엑셀 수업용 · 기획전 성과 · 구좌 클릭률 · 유입 기록 · 검색어 · 상품 · 묶음 · 반복 접속 제외 · 방문자는 번호로</small></div><div class="rnab"><label class="meta">기간 <input type="date" id="rnXf" value="2026-12-28"> ~ <input type="date" id="rnXt" value=""></label> <button class="btn btn-store" id="rnXb">엑셀 받기</button></div></div>
      <h2 class="rnh2">편성 회의 — 구좌마다 따로</h2>${RN_DAY.filter(s => r.slots[s]).map(slotRow).join('')}
      <div class="card rnadm"><div class="rnah"><b>중단 자동 3단</b> ${r.auto.on ? '<span class="pill p-fund">공개</span>' : '<span class="pill p-gray">편성 대기</span>'}</div><div class="rnab"><button class="btn ${r.auto.on ? 'btn-line' : 'btn-store'}" id="rnAutoB">${r.auto.on ? '숨기기' : '공개하기(8교시)'}</button></div></div>
      <div class="card rnadm"><div class="rnah"><b>기획전 탭 사다리타기</b> ${r.ladder ? '<span class="pill p-fund">' + esc(r.ladder.at) + '</span>' : '<span class="pill p-gray">아직</span>'}</div><p class="cap">무대 화면에서 '🪜 사다리타기'를 누르면 스크린에 애니메이션과 함께 순서가 나와요 · 완성된 기획전 ${r.promos.filter(p => p.ready).length}개</p></div>
      <h2 class="rnh2">기획전 ${r.promos.length}개 <small class="meta">완성 ${r.promos.filter(p => p.ready).length}</small></h2>${(() => { const F = r.flow || { src: {}, home: 0 }; const L = [['main', '메인 배너'], ['quick', '퀵메뉴'], ['band', '띠배너'], ['t1', '하단1'], ['t2', '하단2'], ['t3', '하단3'], ['rec', '추천 검색어'], ['search', '검색'], ['tab', '기획전 탭'], ['new', 'NEW 탭'], ['rel', '함께 볼 기획전'], ['rank', '기획전 순위']]; return `<p class="cap">구좌별 유입(서로 다른 사람) · 홈을 본 사람(하루 기준) ${F.home}명 — ${L.map(x => `${x[1]} ${F.src[x[0]] || 0}${F.home && ['main', 'quick', 'band', 't1', 't2', 't3'].indexOf(x[0]) >= 0 ? '(' + Math.round((F.src[x[0]] || 0) / F.home * 1000) / 10 + '%)' : ''}`).join(' · ')}</p>`; })()}<div class="card"><div class="tblw"><table class="rntbl"><tr><th>ID</th><th>종류</th><th>팀</th><th>이름</th><th>상태</th><th>유입</th></tr>${r.promos.map(p => `<tr><td><a href="#/promo/${esc(p.id)}/admin">${esc(p.id)}</a></td><td>${p.kind === 'team' ? '팀' : '개인'}</td><td>${p.team}</td><td>${esc(p.name)}<br><small class="meta">${esc(p.own)}</small></td><td>${p.ready ? '✅' : '<small>' + esc(p.need.join(' · ')) + '</small>'}</td><td class="num">${(r.visitors || {})[p.id] || 0}</td></tr>`).join('')}</table></div></div>
      <h2 class="rnh2">인기 검색어 <small class="meta">최근 24시간 · 서로 다른 2명 이상 · 결과 있는 말</small></h2><div class="card"><div class="rnchips">${r.pop.map(x => `<span class="rnfail">${esc(x.q)} <b>${x.n}</b> <button data-hq="${esc(x.q)}|Y" title="숨기기">✕</button></span>`).join('') || '<span class="meta">없음</span>'}</div>${r.hide ? `<p class="cap">숨긴 말: ${r.hide.split(',').filter(Boolean).map(q => `${esc(q)} <a href="#" data-hq="${esc(q)}|N">되살리기</a>`).join(' · ')}</p>` : ''}</div>
      <h2 class="rnh2">🔎 검색어 분석 <small class="meta">H-마켓 전체 · 8개 카테고리 · 기간 · 일별 — 운영MD 매장 관리에도 같은 화면</small></h2><div class="card" id="rnQSa"></div>
      <h2 class="rnh2">운영팀 배정 <small class="meta">${r.people.filter(x => !x.team).length}명 못 맞춤 · 확인 필요 ${r.people.filter(x => /확인/.test(x.how)).length}명</small></h2><div class="card"><div class="tblw"><table class="rntbl"><tr><th>H-마켓 이름(옛 조)</th><th>운영팀</th><th>맞춘 방법</th></tr>${r.people.sort((a, b) => (a.team || 99) - (b.team || 99)).map(x => `<tr class="${!x.team ? 'rnbad' : /확인/.test(x.how) ? 'rnchk2' : ''}"><td>${esc(x.key.replace('|', '조 '))}</td><td><select data-tm="${esc(x.key)}"><option value="">—</option>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${x.team === n ? 'selected' : ''}>운영${n}팀</option>`).join('')}</select></td><td><small>${esc(x.how)}${x.guess ? ' (' + esc(x.guess) + ')' : ''}</small></td></tr>`).join('')}</table></div></div>
      <h2 class="rnh2">매장 배정 <small class="meta">${r.prods.length}개 · 미배정 ${r.prods.filter(o => !o.store).length}</small></h2><div class="card"><div class="tblw"><table class="rntbl"><tr><th>상품</th><th>주인</th><th>매장</th><th>진열 점수</th></tr>${r.prods.sort((a, b) => a.store - b.store).map(o => `<tr class="${!o.store ? 'rnbad' : ''}"><td><a href="${esc(o.url)}">${esc(o.title)}</a></td><td><small>${esc(o.own ? o.own.replace('|', '조 ') : o.old + '조')}</small></td><td><select data-sh="${esc(o.k)}">${RNS.map((n, i) => `<option value="${i}" ${o.store === i ? 'selected' : ''}>${i ? esc(n) : '미배정'}</option>`).join('')}</select>${o.auto ? ' <small class="meta">자동</small>' : ''}</td><td class="num">${o.disp}</td></tr>`).join('')}</table></div></div>`;
    rnSecMount(); $('#nyLoad').onclick = nyAdminMount; $('#xlLoad').onclick = rnXlAdminMount; $('#awLoad').onclick = rnAwardAdminMount;
    $('#rnXb').onclick = async () => { const b = $('#rnXb'); b.disabled = true; b.textContent = '만드는 중…'; try { const x = await api('rnExport', { token: auth.a, from: $('#rnXf').value, to: $('#rnXt').value }); const blob = XLSXW.build(x.sheets); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'H-market_' + x.from.slice(5).replace('-', '') + (x.to ? '-' + x.to.slice(5).replace('-', '') : '') + '.xlsx'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast('받았어요 — ' + x.sheets.map(t => t.name + ' ' + t.rows.length).join(' · ')); } catch (err) { toast(err.message); } b.disabled = false; b.textContent = '엑셀 받기'; };
    $('#rnOnB').onclick = async () => { if (!confirm(r.on ? '리뉴얼 홈을 끌까요? 손님은 지금 홈을 봐요.' : '리뉴얼 홈을 켤까요? 손님이 H-마켓에 들어오면 새 홈이 보여요.')) return; await api('rnOn', { token: auth.a, on: r.on ? 'N' : 'Y' }); RN.d = null; vAdminRn(); };
    $('#rnAutoB').onclick = async () => { await api('rnAuto', { token: auth.a, on: r.auto.on ? 'N' : 'Y' }); RN.d = null; vAdminRn(); };
    $$('[data-op]').forEach(b => b.onclick = async () => { const [slot, op] = b.dataset.op.split('|'); if (op === 'new' && !confirm('새 회차를 시작할까요? 지금 확정 순서는 새 결과가 확정될 때까지 홈에 그대로 남아요.')) return; b.disabled = true; try { await api('rnRound', { token: auth.a, slot, op }); RN.d = null; vAdminRn(); } catch (err) { toast(err.message); b.disabled = false; } });
    $$('[data-adj]').forEach(b => b.onclick = () => { const s = b.dataset.adj; const x = r.slots[s]; let ord = (x.phase === 'done' ? x.live.concat((x.tally || { rank: [] }).rank.map(y => y.id).filter(id => x.live.indexOf(id) < 0)) : (x.tally || { rank: [] }).rank.map(y => y.id)); const cnt = {}; ((x.tally || {}).rank || []).forEach(y => { cnt[y.id] = y.n; });
      const box = $('#adj_' + s); const drawA = () => { box.innerHTML = `<ol class="rnsel">${ord.map((id, i) => `<li class="${i < x.n ? '' : 'out'}"><span>${i + 1}. ${esc(cname(s, x.cands.find(c => c.id === id)))} <small class="meta">${cnt[id] || 0}표</small></span><button data-am="${i}|-1">▲</button><button data-am="${i}|1">▼</button></li>`).join('')}</ol><p class="cap">위에서 ${x.n}개까지 걸려요(회색은 빠짐)</p><div class="f"><label>조정 이유 한 줄 <small class="meta">(득표 순서를 바꿨으면)</small></label><input id="rsn_${s}" maxlength="80" value="${esc(x.reason || '')}" placeholder="예: 연휴 첫날이라 선물 기획전을 1위로"></div><button class="btn btn-store" id="cf_${s}" style="width:auto">확정 → 홈에 반영</button>`;
        $$('[data-am]', box).forEach(a => a.onclick = () => { const [i, d] = a.dataset.am.split('|').map(Number); const j = i + d; if (j < 0 || j >= ord.length) return; const t = ord[i]; ord[i] = ord[j]; ord[j] = t; drawA(); });
        $('#cf_' + s).onclick = async () => { try { await api('rnRound', { token: auth.a, slot: s, op: 'confirm', order: ord, reason: $('#rsn_' + s).value }); RN.d = null; toast('확정했어요 — 홈에 반영'); vAdminRn(); } catch (err) { toast(err.message); } }; };
      drawA(); });
    $$('[data-tm]').forEach(sel => sel.onchange = async () => { try { await api('rnSetTeam', { token: auth.a, key: sel.dataset.tm, team: sel.value }); toast('바꿨어요'); } catch (err) { toast(err.message); } });
    $$('[data-sh]').forEach(sel => sel.onchange = async () => { try { await api('rnSetShop', { token: auth.a, k: sel.dataset.sh, store: sel.value }); RN.prods = null; toast('바꿨어요'); } catch (err) { toast(err.message); } });
    $$('[data-hq]').forEach(b => b.onclick = async e => { e.preventDefault(); const [q, on] = b.dataset.hq.split('|'); await api('rnHideQ', { token: auth.a, q, on }); vAdminRn(); });
    rnQStatMount($('#rnQSa'), auth.a, 0); // 12/26
  } catch (e) { view.innerHTML = adminBar('rn') + errBox(e); }
}
const RN_APPLY_S = ['quick', 'band', 'rec', 'theme1', 'theme2', 'theme3', 'popup', 'push'];
let rnStageT = null, rnStageSig = {};
async function vStage() {
  if (!auth.a) return gate('a', vStage); if (rnStageT) { clearTimeout(rnStageT); rnStageT = null; }
  const tick = async first => {
    if (location.hash !== '#/stage') return;
    try {
      const [d, a] = await Promise.all([rnData(true), api('rnAdmin', { token: auth.a })]);
      const open = RN_DAY.filter(s => a.slots[s] && a.slots[s].phase === 'open'); // 12/28 서버 배포 전 새 구좌가 없어도 안 깨지게
      const strip = open.length ? open.map(s => `🗳️ 지금 투표 — <b>${esc(a.slots[s].label)}</b> · ${(a.slots[s].tally || {}).voters || 0}명 참여`).join(' · ') : '편성 회의 — 구좌가 하나씩 채워져요';
      const sig = {}; RN_DAY.forEach(s => { sig[s] = JSON.stringify(((d.slots || {})[s] || {}).items || []); }); sig.auto = String((d.auto || {}).on);
      view.innerHTML = `<div class="rnstage"><div class="rnstrip">${strip}<span><button class="btn btn-line" id="rnLad">🪜 사다리타기</button> <a href="#/admin/rn">관리</a></span></div>${rnBar('home', d)}${rnHomeHtml(d)}</div>`;
      rnCarousel(view); rnBandRoll(); rnBundHomeFill();
      if (!first) { const map = { main: '.rnmain', quick: '.rnquick', auto: '.rnsec' }; Object.keys(sig).forEach(s => { if (rnStageSig[s] !== undefined && rnStageSig[s] !== sig[s]) { const el = $(map[s] || '.rnhome'); if (el) el.classList.add('rnflash'); toast('✨ 편성 완료 — ' + (RN_SL[s] || '중단 자동 구좌')); } }); }
      rnStageSig = sig;
      $('#rnLad').onclick = () => rnLadderShow();
    } catch (e) { if (first) view.innerHTML = errBox(e); }
    rnStageT = setTimeout(() => tick(false), 5000);
  };
  loading(); tick(true);
}
async function rnLadderShow() {
  if (!confirm('사다리타기로 기획전 탭 첫 순서를 정할까요? (다시 누르면 새로 섞여요)')) return;
  if (rnStageT) { clearTimeout(rnStageT); rnStageT = null; }
  try {
    const [q, M] = await Promise.all([api('rnLadder', { token: auth.a }), rnPromosGet(true)]); const by = {}; (M.items || []).forEach(p => { by[p.id] = p; });
    const L = q.order.map(id => by[id]).filter(Boolean);
    modal(`<div class="rnlad"><h2>🪜 기획전 탭 사다리타기</h2><div class="rnladg" id="rnLg">${L.map(p => `<span>${esc(p.name)}</span>`).join('')}</div><button class="btn btn-store" id="rnLc" style="width:auto">닫기</button></div>`);
    const g = $('#rnLg'); let k = 0; const sp = $$('span', g);
    const sh = setInterval(() => { sp.forEach(s => { s.textContent = L[Math.floor(Math.random() * L.length)].name; }); if (++k > 18) { clearInterval(sh); sp.forEach((s, i) => { s.innerHTML = `<b>${i + 1}</b> ${esc(L[i].name)}`; s.style.animationDelay = (i * 60) + 'ms'; s.classList.add('rnin'); }); } }, 110);
    $('#rnLc').onclick = () => { closeModal(); vStage(); };
  } catch (err) { toast(err.message); vStage(); }
}
function vHomeOld() {
  view.innerHTML = `
  <div class="siteBar hmbar"><a class="logo mk" href="#/"><b>H-</b>마켓</a><nav><a class="back" href="#/my">교육생 입장</a></nav></div>
  <div class="hm"><div class="hm-top"><p class="eyebrow">${esc(C.COURSE)}</p>
    <h1>예비 MD들이 기획한 상품,<br>먼저 만나 보세요</h1>
    <p class="hm-sub">마음에 드는 상품은 🛒 장바구니에, 기다려지는 프로젝트는 🔔 알림 신청으로 응원해 주세요!</p></div>
    <div class="tiles">
      <a class="tile st" href="#/store"><span class="tn">H-스토어</span><span class="td">마음에 드는 상품 장바구니 담기</span><span class="ta" aria-hidden="true">→</span></a>
      <a class="tile fd" href="#/fund"><span class="tn">H-펀딩랩</span><span class="td">오픈예정 프로젝트 알림 신청</span><span class="ta" aria-hidden="true">→</span></a>
      <a class="tile ig" href="#/feed"><span class="tn">H-피드</span><span class="td">끌리는 광고 눌러 보기</span><span class="ta" aria-hidden="true">→</span></a>
    </div>
    <p class="hm-when">H-스토어 12/8 · H-펀딩랩 12/9 오픈 · H-피드 12/10 광고 게재</p>${location.hash === '#/old' ? '<p class="hm-when"><a href="#/">← 새 H-마켓(12/24 리뉴얼)으로</a></p>' : ''}</div>
  <div class="foot"><span>H-마켓은 수업 연습용 가상 사이트 — 실제 판매 · 결제 · 배송 없음</span><a href="#/my">교육생 입장</a></div>`;
}

/* ===== 목록 ===== */
async function vList(site) {
  loading();
  const st = site === 'store';
  try {
    const { items } = await api('list', { site }); SCNT[site].team = items.filter(it => it.team !== 'ex').length;
    // 정렬: 인기순(H-스토어 장바구니 · H-펀딩랩 알림 신청) 또는 조 순서 — 예시 · 공개 전은 경쟁에서 빼고 맨 뒤
    const mode = ss.get('sort_' + site) || 'pop';
    const score = it => st ? it.carts : it.alarms;
    const hasScore = items.some(it => score(it) !== undefined); // 시트 코드가 옛것이면 장바구니 수가 없음 → 조 순서
    const pop = mode === 'pop' && hasScore;
    const ranked = items.filter(it => it.team !== 'ex').sort((a, b) => pop ? (score(b) || 0) - (score(a) || 0) || order(a.team) - order(b.team) : order(a.team) - order(b.team));
    const rank = {}; if (pop) ranked.forEach((it, k) => { if (k < 3 && (score(it) || 0) > 0) rank[it.team] = k + 1; });
    const card = it => `<a class="card pcard" href="#/${site}/${it.team}">
      ${safeUrl(it.thumb) || /^data:/.test(it.thumb || '') ? `<div class="thumb ${st ? 'st' : ''}" style="padding:0;position:relative">${img(it.thumb, it.title, 'cover')}${rank[it.team] ? `<span class="rk">${rank[it.team]}위</span>` : ''}</div>` : ph(it.team)}
      <div class="in"><span class="pill ${it.team === 'ex' ? (st ? 'p-store' : 'p-fund') : 'p-gray'}" style="width:max-content">${it.team === 'ex' ? '예시' : esc(teamLabel(it.team).replace('추가', '추가 상품') + (it.cat ? ' · ' + it.cat : ''))}</span>
      <h3>${esc(it.title)}</h3>${it.brand ? `<div class="meta">${esc(it.brand)}</div>` : ''}
      ${st ? `<div class="big num" style="font-size:18px">${won(it.price)}</div>${it.carts !== undefined && it.team !== 'ex' ? `<div class="meta num">장바구니 <b style="color:var(--store)">${it.carts}</b>${it.likes !== undefined ? ` · <span class="lkm">♥ ${it.likes}</span>` : ''}</div>` : ''}` : `<div class="meta num"><b style="color:var(--fund)">${it.alarms}명</b> 알림 신청${it.likes !== undefined && it.team !== 'ex' ? ` · <span class="lkm">♥ ${it.likes}</span>` : ''}</div>`}</div></a>`;
    const emptyT = C.TEAMS.filter(t => !items.some(i => i.team === t.t));
    const emptyH = t => `<div class="empty">${esc(t.t)}조 · ${esc(t.n)}<br>${st ? '12/8' : '12/9'} 공개 예정 · 곧 만나요 ⏳</div>`;
    const exIt = []; // 예시(하루온)는 12/8부터 목록에 노출하지 않음
    const all = pop
      ? ranked.map(card).join('') + emptyT.map(emptyH).join('') + exIt.map(card).join('')
      : ranked.map(it => [order(it.team), card(it)]).concat(emptyT.map(t => [order(t.t), emptyH(t)])).sort((x, y) => x[0] - y[0]).map(x => x[1]).concat(exIt.map(card)).join(''); // 예시(하루온)는 늘 맨 뒤(12/8)
    view.innerHTML = `${st ? storeBar() : fundBar()}${splitTab(site, 'team')}
      <div class="lhead"><div><h1 style="font-size:24px">${st ? '전체 상품' : '오픈예정 프로젝트'}</h1><div class="meta">${st ? '예비 MD 9개 팀이 직접 고르고 등록한 상품이에요 — 마음에 들면 🛒 담아 주세요' : '🔔 알림 신청하면 오픈 소식을 가장 먼저 받아요'}</div></div>
      <div class="sorttab">${[['pop', '인기순'], ['team', '조 순서']].map(x => `<button class="${(x[0] === 'pop') === pop ? 'on' : ''}" data-sort="${x[0]}" ${x[0] === 'pop' && !hasScore ? 'disabled title="곧 열림"' : ''}>${x[1]}</button>`).join('')}</div></div>
      <div class="grid3 ${st ? 'g-st' : 'g-fd'}">${all}</div>${pop ? `<p class="cap">※ 인기순 = ${st ? '장바구니 담기' : '알림 신청'} 많은 순 · 같으면 조 순서</p>` : ''}`;
    cntFill(site);
    $$('[data-sort]').forEach(b => b.onclick = () => { ss.set('sort_' + site, b.dataset.sort); vList(site); });
    // 썸네일 클릭률 — 목록 방문(한 사람 한 번) · 카드 클릭(한 사람 한 조 한 번)
    if (!ss.get('lv_' + site)) { ss.set('lv_' + site, 1); api('listView', { site, ch: CH, anon: anonId(), dk: devKind() }).catch(() => {}); }
    $$('.grid3 a.pcard').forEach(a => a.addEventListener('click', () => { const t = (a.getAttribute('href') || '').split('/')[2]; if (!t || ss.get('lc_' + site + t)) return; ss.set('lc_' + site + t, 1); api('listClick', { team: t, site, ch: CH, anon: anonId(), dk: devKind() }).catch(() => {}); }));
  } catch (e) { view.innerHTML = (st ? storeBar() : fundBar()) + errBox(e); }
}

/* ===== 상세 — H-스토어 ===== */
let cartSel = { opt: -1, qty: 1, add: false, wish: false, lines: [] };
// 직접입력형 옵션(12/9) — 등록에서 '설정함' + 옵션명을 쓰면 상품 페이지에 고객이 글자를 써넣는 칸 · 써넣은 글자는 저장 · 집계하지 않음(cartSel.dir)
const dirNames = d => d.optDirect === '설정함' ? String(d.optDirectNames || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 3) : [];
let galCtx = null; // 연습 갤러리 상세면 { site, team, name, key, self } — 반응을 개인 집계로 보냄
// 상세 맨 위 사진 — 대표이미지 + 추가이미지를 옆으로 넘겨 봄(휴대폰은 밀기 · PC는 화살표) · 오른쪽 아래 n/전체 (스마트스토어 상세와 같은 방식)
function gallery(list, name, team, cls = 'st') {
  const L = list.filter(u => safeUrl(u) || /^data:image\//.test(u || ''));
  if (!L.length) return `<div class="hero ${cls}">${ph(team, cls === 'st')}</div>`;
  return `<div class="hero ${cls} gal" style="padding:0">
    <div class="gtrack" tabindex="0" aria-label="상품 사진 ${L.length}장 — 옆으로 넘겨 보기">${L.map((u, i) => `<div class="gslide">${img(u, i ? `${name} 추가 사진 ${i}` : name, 'cover')}</div>`).join('')}</div>
    ${L.length > 1 ? `<button class="garr gprev" aria-label="이전 사진" hidden>‹</button><button class="garr gnext" aria-label="다음 사진">›</button>` : ''}
    ${L.length > 1 ? `<span class="gcnt"><b>1</b> / ${L.length}</span>` : ''}</div>`;
}
function bindGallery() {
  $$('.gal').forEach(g => {
    const tr = $('.gtrack', g), n = tr.children.length, cnt = $('.gcnt b', g), pv = $('.gprev', g), nx = $('.gnext', g);
    const cur = () => Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth));
    const upd = () => { const i = cur(); if (cnt) cnt.textContent = i + 1; if (pv) pv.hidden = i <= 0; if (nx) nx.hidden = i >= n - 1; };
    const go = d => tr.scrollTo({ left: (cur() + d) * tr.clientWidth, behavior: 'smooth' });
    tr.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    if (pv) pv.onclick = () => go(-1); if (nx) nx.onclick = () => go(1);
    tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  });
}
// 조합형 옵션 화면 — 옵션명마다 고르기(예: 색상 → 사이즈) · 다 고르면 그 조합이 선택됨
const comboOf = d => { const N = (d.optNames || []).filter(Boolean); const O = d.options || []; return d.optType === '조합형' && N.length >= 2 && O.length && O.every(o => Array.isArray(o.parts) && o.parts.length === N.length) ? N : null; };
const comboSel = (d, opts) => { const N = comboOf(d); const P = cartSel.parts || []; const P0 = P.slice(0, N.length);
  return N.map((n, j) => { const vals = [...new Set(opts.map(o => o.parts[j]))]; const last = j === N.length - 1;
    return `<div class="f"><label for="optc${j}">${esc(n)} 선택</label><select id="optc${j}" class="optc" data-j="${j}" ${j > 0 && !P0[j - 1] ? 'disabled' : ''}><option value="">${j > 0 && !P0[j - 1] ? '먼저 ' + esc(N[j - 1]) + ' 선택' : '선택하세요'}</option>${vals.map(v => { const o = last ? opts.find(x => x.parts.every((p, q) => q === j ? p === v : p === P0[q])) : null; return `<option value="${esc(v)}" ${P0[j] === v ? 'selected' : ''}>${esc(v)}${o && num(o.add) ? ' (' + (num(o.add) > 0 ? '+' : '') + num(o.add).toLocaleString('ko-KR') + '원)' : ''}</option>`; }).join('')}</select></div>`; }).join(''); };
// 옵션 여러 개 담기(12/7 — 스마트스토어처럼 옵션을 고를 때마다 선택 줄이 추가됨 · 같은 옵션은 한 번만 · 줄마다 수량 · ×로 삭제)
const maxQ = d => { const m = Math.floor(+(d && d.maxQty) || 0); return m > 0 ? Math.max(1, Math.min(3, m)) : 2; }; // 1건 최대 구매 수량 — 기본 2개 · 정하면 1~3개
const qSum = () => (cartSel.lines || []).reduce((a, x) => a + x.q, 0);
function optPick(d, i, draw) { if (i < 0) { draw(); return; } const L = cartSel.lines || (cartSel.lines = []); if (L.some(x => x.i === i)) toast('이미 선택한 옵션이에요 — 아래에서 수량을 바꿔 주세요'); else if (qSum() >= maxQ(d)) toast('1회 최대 ' + maxQ(d) + '개까지 담을 수 있어요'); else L.push({ i, q: 1 }); cartSel.opt = -1; cartSel.parts = []; draw(); }
function bindOpts(root, d, draw) {
  const o = root.querySelector('#opt'); if (o) o.onchange = e => optPick(d, +e.target.value, draw);
  root.querySelectorAll('.optd').forEach(el => el.oninput = () => { (cartSel.dir || (cartSel.dir = []))[+el.dataset.k] = el.value; });
  root.querySelectorAll('.optc').forEach(el => el.onchange = () => { const j = +el.dataset.j; const P = (cartSel.parts || []).slice(0, j); P[j] = el.value; cartSel.parts = P; const n = (d.optNames || []).filter(Boolean).length; const i = P.length === n && P.every(Boolean) ? (d.options || []).findIndex(x => x.parts.every((p, q) => p === P[q])) : -1; if (i >= 0) optPick(d, i, draw); else draw(); });
  root.querySelectorAll('[data-lm]').forEach(b => b.onclick = () => { const x = cartSel.lines[+b.dataset.lm]; x.q = Math.max(1, x.q - 1); draw(); });
  root.querySelectorAll('[data-lp]').forEach(b => b.onclick = () => { const x = cartSel.lines[+b.dataset.lp]; if (qSum() >= maxQ(d)) { toast('1회 최대 ' + maxQ(d) + '개까지 담을 수 있어요'); return; } x.q = Math.min(99, x.q + 1); draw(); });
  root.querySelectorAll('[data-lx]').forEach(b => b.onclick = () => { cartSel.lines.splice(+b.dataset.lx, 1); draw(); });
  const a = root.querySelector('#addp'); if (a) a.onchange = e => { cartSel.add = e.target.checked; draw(); };
}
// 미리보기 창 — 옵션을 고르면 실제처럼 선택 줄 · 옵션가 · 총 금액이 바뀜(장바구니 · 구매는 막힘)
function pvOpen(d, tm, site, qna, seo) { // seo = 맨 위에 검색 품질 체크(강사 보기) // qna = 맨 아래 Q&A 붙임(조 작업본 미리보기 · 다른 조 작업 보기 · 강사 보기)
  cartSel = { opt: -1, qty: 1, add: false, wish: false, lines: [] }; ftab = 'story';
  const m = modal(`<div id="pvBox" style="text-align:left;max-height:75vh;overflow:auto"></div><button class="btn btn-line" data-close>닫기</button>`); m.querySelector('.modal').classList.add('wide');
  const box = m.querySelector('#pvBox');
  const seoTop = (() => { if (!seo || site !== 'store') return ''; const L = [['상품명', 'name'], ['브랜드', 'brand'], ['검색 태그', 'tags']].flatMap(([lb, k]) => seoIssues(k, d[k], d).map(m => `<span>· <b>${lb}</b> ${esc(m)}</span>`)); return L.length ? `<div class="seo" style="margin:0 0 14px"><b>검색 품질 체크</b>${L.join('')}</div>` : ''; })();
  const draw = () => { const y = box.scrollTop; box.innerHTML = seoTop + (site === 'store' ? storeDetail(d, tm, true) : fundDetail(d, tm, true)) + (site === 'fund' && ftab !== 'story' ? '' : relBlock(d.rel, tm !== 'ex')) + (qna ? '<div class="sec qnaBox" id="qna"></div>' : ''); box.scrollTop = y; bindGallery(); if (qna) qnaMount({ team: tm, site }); box.querySelectorAll('.relcard').forEach(a => a.addEventListener('click', () => closeModal()));
    box.querySelectorAll('[data-pt]').forEach(t => t.onclick = e => { e.preventDefault(); ftab = t.dataset.pt; draw(); box.scrollTop = 0; }); // 펀딩랩 탭(스토리 · 리워드 · 정책 · 메이커)
    bindOpts(box, d, draw); };
  draw();
}
function storeDetail(d, team, preview, bare) { // bare = 위 메뉴 · 경로 없이(개인 페이지 · 광고 랜딩은 따로 붙임)
  const opts = d.options || [];
  const LS = (cartSel.lines || []).map((x, k) => ({ k, o: opts[x.i], q: x.q })).filter(x => x.o);
  const dc = d.discOn === '설정함' ? Math.min(num(d.disc), num(d.price)) : 0, P = num(d.price) - dc;
  const md = x => x ? x.slice(5).replace('-', '/') : '';
  const pre = d.preorder === '설정함' ? `예약구매 · 주문기간 ${md(d.preFrom)}~${md(d.preTo)} · ${d.shipStart ? md(d.shipStart) + '~' : ''}${md(d.shipEnd)}까지 발송` : '';
  const tot = LS.reduce((a, x) => a + (P + num(x.o.add)) * x.q, 0) + (cartSel.add ? num(d.addonPrice) : 0);
  const shipTxt = d.shipFee === '무료' || !d.shipFee ? '무료배송' : '배송비 ' + esc(d.shipFee);
  return `${preview || bare ? '' : storeBar()}${preview || bare ? '' : `<div class="crumb"><a class="back" href="#/">← H-마켓</a> · <a class="back" href="#/store">전체 상품</a></div>`}
  <div class="two">
    ${gallery([d.thumb, ...(d.extra || [])], d.name, team)}
    <div class="stack" style="gap:14px">
      <p class="soon">${isExtra(team) ? '추가 상품 · 업체 미정(연습)' : pre ? '예약구매 — 업체 합의 후 생산 · 발송' : '판매 예정 — 업체 합의 후 판매 시작'}</p>
      <div class="meta">${esc(d.brand || '')}</div>
      <h1 style="font-size:22px">${esc(d.name || '(상품명)')}</h1>
      ${(() => { const e = dc && String(d.evName || '').trim() ? rnEv({ ev: { n: String(d.evName).trim().slice(0, 12), f: d.evFrom || '', t: d.evTo || '' } }) : null; if (!e) return ''; const left = e.t ? Math.round((Date.parse(e.t + 'T00:00:00+09:00') - Date.parse(rnToday() + 'T00:00:00+09:00')) / 864e5) : null; return `<div class="rnevbox"><b>${esc(e.n)}</b><span>${e.f || e.t ? (e.f ? rnMd(e.f) : '') + ' ~ ' + (e.t ? rnMd(e.t) : '') + ' · ' : ''}행사가 ${Math.round(dc / num(d.price) * 100)}% 할인${left != null ? ' · <b>' + (left > 0 ? left + '일 남음' : '오늘까지') + '</b>' : ''}</span></div>`; })()}
      ${dc ? `<div class="meta"><s class="num">${won(d.price)}</s> <b style="color:#e8392f">${Math.round(dc / num(d.price) * 100)}%</b></div>` : ''}<div class="big num">${won(P)}</div>
      ${pre ? `<div class="meta"><b>${esc(pre)}</b></div>` : ''}
      <div class="meta">${shipTxt}${d.review ? ' · 리뷰 혜택: ' + esc(d.review) : ''}${num(d.minQty) > 1 ? ' · 최소 ' + num(d.minQty) + '개부터' : ''} · 1회 최대 ${maxQ(d)}개</div>
      ${d.gift ? `<div class="meta">사은품 · ${esc(d.gift)}</div>` : ''}
      ${comboOf(d) ? comboSel(d, opts) : opts.length ? `<div class="f"><label for="opt">${esc(d.optName || '옵션')} 선택</label><select id="opt"><option value="-1">선택하세요</option>${opts.map((x, i) => `<option value="${i}">${esc(x.name)} (${num(x.add) ? (num(x.add) > 0 ? '+' : '') + num(x.add).toLocaleString('ko-KR') + '원' : '기본'})</option>`).join('')}</select></div>` : ''}
      ${dirNames(d).map((n, k) => `<div class="f"><label for="optd${k}">${esc(n)} <small class="meta">직접 입력</small></label><input id="optd${k}" class="optd" data-k="${k}" maxlength="30" placeholder="직접 입력해 주세요(30자까지)" value="${esc((cartSel.dir || [])[k] || '')}"></div>`).join('')}
      ${LS.map(x => `<div class="rw"><div class="t"><span>${esc(x.o.name)}</span><button class="rwx" data-lx="${x.k}" aria-label="옵션 삭제">×</button></div><div style="display:flex;justify-content:space-between;align-items:center"><div class="qty"><button data-lm="${x.k}" aria-label="수량 줄이기">−</button><span class="num">${x.q}</span><button data-lp="${x.k}" aria-label="수량 늘리기">+</button></div><span class="num"><b>${won((P + num(x.o.add)) * x.q)}</b></span></div></div>`).join('')}
      ${d.addonName ? `<label class="chk"><input type="checkbox" id="addp" ${cartSel.add ? 'checked' : ''}> 추가상품 · ${esc(d.addonName)} (+${won(d.addonPrice)})</label>` : ''}
      ${tot ? `<div class="tot"><span>총 상품 금액</span><span class="num">${won(tot)}</span></div>` : ''}
      ${storeBtns(d, preview)}
    </div>
  </div>
  <div class="sec story"><h2>상세정보</h2>${ytId(d.video) ? `<div class="dimgs real"><div class="dsec">${ytFrame(d.video, d.videoTitle || d.name)}${d.videoTitle ? `<div class="dtxt"><p>${esc(d.videoTitle)}</p></div>` : ''}</div></div>` : ''}${detailImgs(d.detail, team)}</div>
  <div class="sec"><h2>상품정보 제공고시</h2><div class="kv"><div>품명 · 모델명</div><div>${esc(d.name || '')}</div><div>상품군</div><div>${esc(d.noticeGroup || '')}</div><div>제조사</div><div>${esc(d.maker || '상품상세 참조')}</div><div>원산지</div><div>${esc(d.origin || '상품상세 참조')}</div><div>A/S 안내</div><div>${esc(d.asInfo || '상품상세 참조')}</div></div></div>
  <div class="sec"><h2>배송 · 교환 · 반품</h2><div class="kv"><div>배송비</div><div>${esc(d.shipFee || '무료')}</div><div>반품 배송비(편도)</div><div>${d.retFee ? won(d.retFee) : '상품상세 참조'}</div><div>교환 배송비(왕복)</div><div>${d.exFee ? won(d.exFee) : '상품상세 참조'}</div>${d.sellerNote ? `<div>판매자 특이사항</div><div>${esc(d.sellerNote)}</div>` : ''}</div></div>`;
}
function detailImgs(list, team) {
  const L = (list || []).filter(x => x && (x.url || ytId(x.video)));
  if (!L.length) return `<div class="dimgs">${SEC7.map(s => `<div class="di slotimg"><p class="dk">${s[0]} 이미지</p><p class="ds">${esc(teamLabel(team))} 상세페이지 기획안의 '${s[0]}' 구간</p></div>`).join('')}</div>`;
  return `<div class="dimgs real">${L.map(x => { const t = String(x.alt || '').split('\n'); return `<div class="dsec">${[x.url, ...(x.more || [])].filter(Boolean).map(u => img(u, t[0] || x.sec)).join('')}${x.alt ? `<div class="dtxt"><p class="dh">${esc(t[0])}</p>${t.slice(1).map(l => `<p>${esc(l)}</p>`).join('')}</div>` : ''}${ytFrame(x.video, t[0] || x.sec)}</div>`; }).join('')}</div>`;
}

// 리워드 구성 및 옵션(12/9 — 와디즈 '리워드 구성 타입'과 같게) — 옵션 없음 / 단일 옵션(옵션명 1 · 옵션값 쉼표) / 다중 옵션(옵션명 3단계까지) / 세트 구성(구성 10개까지 · 구성마다 옵션값) / 직접 입력(안내 문구)
// H-펀딩랩은 알림 신청까지라 리워드 탭에 '고를 수 있는 옵션'으로 보여 줌(실제 선택 · 결제 없음)
const rwVals = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean);
const rwOptView = r => { const o = r.opt || '옵션 없음'; let L = [];
  if (o === '단일 옵션' || o === '다중 옵션') L = [0, 1, 2].slice(0, o === '단일 옵션' ? 1 : 3).map(j => [r['on' + j], rwVals(r['ov' + j])]).filter(x => x[0] && x[1].length).map(x => `<b>${esc(x[0])}</b>: ${x[1].map(esc).join(' / ')}`);
  else if (o === '세트 구성') L = Array.from({ length: Math.min(10, num(r.sc) || 2) }, (_, j) => [r['sn' + j], rwVals(r['sv' + j])]).filter(x => x[0]).map((x, j) => `<b>${j + 1}. ${esc(x[0])}</b>${x[1].length ? ' — ' + x[1].map(esc).join(' / ') : ''}`);
  else if (o === '직접 입력') return r.guide ? `<div class="d rwo">✏️ 직접 입력 — ${esc(r.guide)}</div>` : '';
  return L.length ? `<div class="d rwo">${o === '세트 구성' ? '📦 세트 구성' : '🎨 옵션 선택'} · ${L.join(' · ')}</div>` : ''; };
const rwOptEdit = (k, i, r) => { const o = r.opt || '옵션 없음'; const inp = (c, ph) => `<input data-row="${k}" data-i="${i}" data-c="${c}" value="${esc(r[c] || '')}" placeholder="${esc(ph)}">`;
  if (o === '단일 옵션' || o === '다중 옵션') { const n = o === '단일 옵션' ? 1 : 3;
    return `<div class="rwob"><div class="help">${o === '단일 옵션' ? '상품 하나에 고를 것이 한 가지(예: 색상)일 때 · 옵션값은 쉼표로' : '상품 하나에 고를 것이 여러 가지(예: 색상 · 사이즈)일 때 · 3단계까지 · 옵션값은 쉼표로'}</div>${Array.from({ length: n }, (_, j) => `<div class="row2"><div class="f"><label>옵션명${n > 1 ? ' ' + (j + 1) : ''}</label>${inp('on' + j, ['예: 색상', '예: 사이즈', '예: 각인'][j])}</div><div class="f"><label>옵션값</label>${inp('ov' + j, ['예: 화이트, 실버, 블랙', '예: S, M, L', '예: 있음, 없음'][j])}</div></div>`).join('')}</div>`; }
  if (o === '세트 구성') { const n = Math.min(10, num(r.sc) || 2);
    return `<div class="rwob"><div class="help">여러 상품을 묶은 세트에서 상품마다 고를 것이 있을 때(예: 1. 텀블러 — 블루, 레드 · 2. 빨대 — 실버, 골드) · 구성 10개까지 · 고를 것이 없는 구성은 옵션값을 비워 둠</div>${Array.from({ length: n }, (_, j) => `<div class="row2"><div class="f"><label>${j + 1}. 구성</label>${inp('sn' + j, j ? '예: 빨대' : '예: 텀블러')}</div><div class="f"><label>옵션값</label>${inp('sv' + j, j ? '예: 실버, 골드' : '예: 블루, 레드')}</div></div>`).join('')}${n < 10 ? `<button class="btn btn-line sm" type="button" data-setadd="${i}" style="width:auto">+ 구성 추가</button>` : ''}</div>`; }
  if (o === '직접 입력') return `<div class="rwob"><div class="f"><label>안내 문구</label>${inp('guide', '예: 각인할 이름을 영문 10자 이내로 써 주세요(예: MINA)')}<div class="help">이름 · 문구처럼 고객이 직접 써야 하는 것 · 예시를 함께 쓰면 좋아요</div></div></div>`;
  return ''; };
/* ===== 상세 — H-펀딩랩 ===== */
let ftab = 'story';
function fundDetail(d, team, preview) {
  const rw = d.rewards || [];
  const pane = {
    story: `<div class="story" style="margin-top:16px">${detailImgs(d.story, team)}</div>`,
    reward: `<div class="stack" style="margin-top:16px">${rw.map(r => `<div class="rw"><div class="t"><span>${r.badge && r.badge !== '사용 안함' ? `<span class="badge">${esc(r.badge)}</span>` : ''}${esc(r.name)}</span><span class="num">${num(r.disc) ? `<span class="strike">${won(num(r.price) + num(r.disc))}</span>` : ''}${won(r.price)}</span></div><div class="d">${esc(r.desc || '')} · 제한 수량 ${num(r.limit)}개 · 배송비 ${esc(d.shipFee || '무료')}</div>${rwOptView(r)}</div>`).join('') || '<p class="meta">리워드 준비 중</p>'}</div>`,
    policy: `<div class="kv" style="margin-top:16px"><div>발송</div><div>${esc(d.shipPlan || '')}</div><div>배송비</div><div>${esc(d.shipFee || '무료')}</div><div>교환 · 환불</div><div>${esc(d.refund || '')}</div></div>`,
    maker: `<div class="kv" style="margin-top:16px"><div>메이커명</div><div>${esc(d.maker || '')}</div><div>SNS</div><div>${safeUrl(d.sns) ? `<a href="${esc(d.sns)}" target="_blank" rel="noopener">${esc(d.sns)}</a>` : esc(d.sns || '')}</div></div>`,
  }[ftab];
  const date = s => s ? s.slice(5).replace('-', '/') : '';
  return `${preview ? '' : fundBar()}${preview ? '' : `<div class="crumb"><a class="back" href="#/">← H-마켓</a> · <a class="back" href="#/fund">오픈예정 목록</a></div>`}
  <div class="two">
    ${d.introType === '소개 영상' && ytId(d.introVideo) ? `<div class="hero wide" style="padding:0;overflow:hidden;background:#000">${ytFrame(d.introVideo, d.title)}</div>`
      : gallery(d.introType === '소개 사진' && (d.introPics || []).length ? d.introPics : [d.thumb], d.title, team, 'wide')}
    <div class="stack" style="gap:14px">
      <span class="pill p-fund" style="width:max-content">오픈예정 · ${date(d.mainFrom || PRAC.main)} 오픈</span>
      <h1 style="font-size:24px">${esc(d.title || '(프로젝트 제목)')}</h1>
      <div class="meta">${esc(d.maker || '')}${d.cat ? ' · ' + esc(d.cat) : ''}</div>
      <div class="goal"><div class="count num"><span>목표금액 <b>${won(d.goal)}</b></span></div>
        <div class="count num"><span><b>${num(d.alarms)}</b>명 알림 신청</span><span>오픈예정 ${date(d.openFrom || PRAC.from)}~${date(d.openTo || PRAC.to)}</span></div></div>
      ${fundBtns(team, d, preview)}
      ${rw[0] && rw[0].badge && rw[0].badge !== '사용 안함' ? `<div class="hint"><b>${esc(rw[0].badge)} ${num(rw[0].limit)}개</b> — ${esc(rw[0].name)} ${won(rw[0].price)}. 실제 결제는 없습니다.</div>` : ''}
    </div>
  </div>
  <div class="ptabs">${[['story', '스토리'], ['reward', '리워드'], ['policy', '정책'], ['maker', '메이커 정보']].map(x => `<a href="#" data-pt="${x[0]}" class="${x[0] === ftab ? 'on' : ''}">${x[1]}</a>`).join('')}</div>${pane}`;
}

// 피드에서 미리 받아 두기(12/11) — 광고가 화면에 보이면 그 상품 페이지 정보를 미리 받아 두고, 누르면 기다리지 않고 바로 엶(60초 안)
const PF = {};
const pfGet = (k, fn) => { const o = PF[k]; if (o && Date.now() - o.t < 60000) return o.p; const pr = fn(); pr.catch(() => { delete PF[k]; }); PF[k] = { t: Date.now(), p: pr }; return pr; };
const pfTake = k => { const o = PF[k]; if (o && Date.now() - o.t < 60000) { delete PF[k]; return o.p; } return null; };
function pfLand(land) { try { const m = String(land || '').match(/^#\/(store|fund)\/([0-9]{1,2}[ab]?)$/); if (m) pfGet('item:' + m[1] + '|' + m[2], () => api('item', { team: m[2], site: m[1], anon: anonId(), dk: devKind() })); const l = String(land || '').match(/^#\/lp\/([A-Z0-9]+)$/); if (l) pfGet('lp:' + l[1], () => api('adLanding', { ...feedArgs(), id: l[1] })); } catch (e) {} }
async function vItem(site, team) {
  loading();
  try {
    const { item, likes, liked } = await (pfTake('item:' + site + '|' + team) || api('item', { team, site, anon: anonId(), dk: devKind() }));
    if (item) { item.likes = likes || 0; item._liked = !!liked; }
    if (!item) {
      const i = teamInfo(team);
      view.innerHTML = `${site === 'store' ? storeBar() : fundBar()}<div class="two">${ph(team, true)}<div class="stack" style="gap:12px"><span class="pill p-gray" style="width:max-content">${esc(teamLabel(team))}</span><h1 style="font-size:22px">${esc(i ? i.n : '')}</h1><div class="slot">아직 공개 전입니다 — ${site === 'store' ? '12/8' : '12/9'} 등록 · 강사 확인 뒤 열립니다</div></div></div>`;
      return;
    }
    logVisit(team, site);
    const draw = () => {
      view.innerHTML = (site === 'store' ? storeDetail(item, team) : fundDetail(item, team)) + (site === 'fund' && ftab !== 'story' ? '' : relBlock(item.rel))
        + (team === 'ex' ? '' : `<div class="sec qnaBox" id="qna"></div>` + FAIRNOTE + cheerBox(site, '예비 MD ' + team + '조가 함께 기획한 ' + (site === 'store' ? '상품이에요.' : '프로젝트예요.')))
        + `<div class="fixbar" id="fixbar" aria-hidden="true"><div class="wrap">${site === 'store' ? storeBtns(item) : fundBtns(team, item)}</div></div>`;
      bindItem(site, team, item, draw);
      watchFix(); if (team !== 'ex') qnaMount({ team, site });
    };
    cartSel = { opt: -1, qty: 1, add: false, wish: false, lines: [] }; ftab = 'story';
    draw();
  } catch (e) { view.innerHTML = (site === 'store' ? storeBar() : fundBar()) + errBox(e); }
}
// 구매 버튼 — 상세 안쪽(.mbar) + 화면 아래 고정 바(.fixbar)에 같은 버튼. 안쪽 버튼이 화면에 안 보일 때(위로 지나갔거나 휴대폰에서 아직 아래에 있을 때) 고정 바가 올라옴(쇼핑몰 하단 고정 CTA)
// 상품 Q&A — 우리 반 안에서만 · 묻기(우리 조 · 내 페이지 빼고) · 답변은 그 조(개인은 본인) · 비밀글 · 강사 지우기
const qnaCache = {};
const qWho = w => String(w).includes('|') ? String(w).replace('|', '조 ') : w; // '3|홍길동' → '3조 홍길동'
async function qnaMount(t, fresh) {
  const box = $('#qna'); if (!box) return;
  const tok = (!t.pid && auth.t && baseTeam(String(ss.get('team') || '')) === baseTeam(String(t.team || ''))) ? auth.t : (auth.p || auth.t || auth.a); const key = (t.pid || t.team) + '|' + t.site + '|' + tok; // 우리 조 페이지는 조로 입장해 있으면 조 입장권으로(답변 · 비밀글) // 입장한 사람이 바뀌면 새로 불러옴
  if (!qnaCache[key] || fresh) { box.innerHTML = `<h2 class="qh">Q&A</h2><div class="qempty">불러오는 중…</div>`; try { qnaCache[key] = await api('qnaList', { ...(tok ? { token: tok } : {}), site: t.site, ...(t.pid ? { pid: t.pid } : { team: t.team }) }); } catch (e) { box.innerHTML = `<h2 class="qh">Q&A</h2><div class="qempty">${esc(e.message)}</div>`; return; } }
  const R = qnaCache[key]; if (!$('#qna')) return; const B = $('#qna');
  const n = R.items.length, done = R.items.filter(x => x.answer).length;
  B.innerHTML = `<h2 class="qh">Q&A <small>${n}개${n ? ` · 답변 ${done}` : ''}</small></h2>
    ${R.pub ? `<div class="qempty" style="margin-bottom:8px">💬 질문은 H-Academy 교육생만 쓸 수 있어요 · <a href="#/my">교육생 입장 →</a></div>` : ''}${R.canAsk ? `<form class="qform" id="qf"><textarea id="qtx" maxlength="300" rows="2" placeholder="궁금한 점을 물어보세요 — 예: 사이즈가 어떻게 되나요? 세척은 어떻게 하나요?"></textarea><div class="bar"><label class="qsec"><input type="checkbox" id="qsc"> 🔒 비밀글</label><button class="btn btn-line sm" type="submit" style="width:auto">질문하기</button></div></form>` : R.canAnswer && !R.admin ? `<div class="qempty" style="margin-bottom:8px">우리 ${t.pid ? '페이지예요' : '조 상품이에요'} — 질문에 답변을 달아 주세요 · 질문 후 24시간 안에 단 답변만 12/15 답변율에 들어가요</div>` : ''}
    ${n ? R.items.map(x => `<div class="qi"><div class="qq"><span class="qk">Q</span><div class="qb">${x.hidden ? '<span class="meta">🔒 비밀글입니다</span>' : `${x.secret ? '🔒 ' : ''}${esc(x.q)}`}<div class="qm">${esc(qWho(x.who))}${x.mine ? ' (나)' : ''} · ${esc(x.at)}${x.answer ? ' · <b class="qok">답변 완료</b>' : ' · <span class="qwait">답변 대기</span>'}${R.admin ? ` · <a href="#" data-qdel="${x.id}">지우기</a>` : ''}</div></div></div>
      ${x.mine && !x.answer && !x.hidden ? `<button type="button" class="qedit" data-qqe="${x.id}">질문 고치기</button><form class="qform qqed" data-qid="${x.id}" hidden><textarea maxlength="300" rows="2">${esc(x.q)}</textarea><div class="bar"><span class="meta">답변이 달리기 전까지만 고칠 수 있어요</span><button class="btn btn-line sm" type="submit" style="width:auto">질문 고치기</button></div></form>` : ''}
      ${x.answer && !x.hidden ? `<div class="qa"><span class="qk a">A</span><div class="qb">${esc(x.answer)}<div class="qm">${esc(x.aat)}</div></div></div>` : ''}
      ${R.canAnswer && !R.admin && x.answer ? `<button type="button" class="qedit" data-qe="${x.id}">답변 고치기</button>` : ''}${R.canAnswer && !R.admin ? `<form class="qform qans" data-qid="${x.id}" ${x.answer ? 'hidden' : ''}><textarea maxlength="500" rows="2" placeholder="${x.answer ? '답변 고치기' : '답변 쓰기 — 고객이 이해하기 쉽게'}">${x.answer ? esc(x.answer) : ''}</textarea><div class="bar"><span></span><button class="btn btn-line sm" type="submit" style="width:auto">${x.answer ? '답변 고치기' : '답변 달기'}</button></div></form>` : ''}</div>`).join('') : `<div class="qempty">아직 질문이 없어요${R.canAsk ? ' — 첫 질문을 남겨 보세요 🙋' : ''}</div>`}`;
  const f = $('#qf'); if (f) f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; try { await api('qnaAsk', { token: tok, site: t.site, ...(t.pid ? { pid: t.pid } : { team: t.team }), text: $('#qtx').value, secret: $('#qsc').checked }); toast('💬 질문을 남겼어요'); qnaMount(t, true); } catch (err) { toast(err.message); b.disabled = false; } };
  $$('.qans').forEach(g => g.onsubmit = async e => { e.preventDefault(); const b = g.querySelector('button'); b.disabled = true; try { await api('qnaAnswer', { token: tok, id: g.dataset.qid, text: g.querySelector('textarea').value }); toast('✅ 답변을 달았어요'); qnaMount(t, true); } catch (err) { toast(err.message); b.disabled = false; } });
  $$('[data-qe]').forEach(b => b.onclick = () => { const g = document.querySelector(`.qans[data-qid="${b.dataset.qe}"]`); if (g) { g.hidden = !g.hidden; if (!g.hidden) g.querySelector('textarea').focus(); } });
  $$('[data-qqe]').forEach(b => b.onclick = () => { const g = document.querySelector(`.qqed[data-qid="${b.dataset.qqe}"]`); if (g) { g.hidden = !g.hidden; if (!g.hidden) g.querySelector('textarea').focus(); } });
  $$('.qqed').forEach(g => g.onsubmit = async e => { e.preventDefault(); const b = g.querySelector('button'); b.disabled = true; try { await api('qnaEdit', { token: tok, id: g.dataset.qid, text: g.querySelector('textarea').value }); toast('질문을 고쳤어요'); qnaMount(t, true); } catch (err) { toast(err.message); b.disabled = false; } });
  $$('[data-qdel]').forEach(a => a.onclick = async e => { e.preventDefault(); try { await api('qnaDel', { token: tok, id: a.dataset.qdel }); toast('지웠어요'); qnaMount(t, true); } catch (err) { toast(err.message); } });
}
// 상세 맨 아래 응원 상자 — 끝까지 본 사람에게 한 번 더 권함(버튼은 위 장바구니 · 알림과 같은 동작)
const ga = n => { n = String(n); const c = n.charCodeAt(n.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 ? '이' : '가'; }; // 이름 뒤 조사
const cheerBox = (site, who) => { const st = site === 'store'; return `<div class="cheer"><div class="c1">${st ? '끝까지 봐 주셔서 고마워요 🙏' : '여기까지 읽어 주셔서 고마워요 🙏'}</div><div class="c2">${esc(who)} 마음에 드셨다면 ${st ? '🛒 장바구니' : '🔔 알림 신청'} 한 번으로 응원해 주세요^^<br><small>응원 수는 교육생 실습 성과로 쌓여요 · 실제 결제 · 배송 없음</small></div><button class="btn ${st ? 'btn-store b-cart' : 'btn-fund b-alarm'}" type="button">${st ? '🛒 장바구니 담고 응원하기' : '🔔 알림 신청하고 응원하기'}</button></div>`; };
const thanks = (m1, m2, site) => `<div class="m1">${m1}</div><div class="m2">응원 고마워요 🙌 ${m2}</div><div class="bar" style="justify-content:center;gap:8px"><button class="btn btn-line" data-close style="width:auto">확인</button><a class="btn ${site === 'store' ? 'btn-store' : 'btn-fund'}" href="${galCtx && !galCtx.lp ? '#/gallery/' + site : '#/' + site}" style="width:auto">다른 ${site === 'store' ? '상품' : '프로젝트'}도 구경하기 👀</a></div>`;
// 좋아요(♡) — 누르면 숫자가 세어짐 · 다시 누르면 취소 · d.likes(수) · d._liked(내가 누름)
const likeBtn = (d, preview) => `<button class="btn btn-line b-wish${d._liked ? ' on' : ''}" aria-label="좋아요" aria-pressed="${!!d._liked}" ${preview ? 'disabled' : ''}><span class="hz">${d._liked ? '♥' : '♡'}</span><span class="lk num">${num(d.likes)}</span></button>`;
const storeBtns = (d, preview) => `<div class="mbar"><div class="cta3">${likeBtn(d, preview)}<button class="btn btn-sline b-cart" ${preview ? 'disabled' : ''}>장바구니</button><button class="btn btn-store b-buy" ${preview ? 'disabled' : ''}>구매하기</button></div></div>`;
const fundBtns = (team, d, preview) => `<div class="mbar"><div class="cta2">${likeBtn(d, preview)}<button class="btn btn-fund b-alarm" ${preview ? 'disabled' : ''}>${ss.get(galCtx ? 'gal_al_' + galCtx.key : 'al_' + team) ? '알림 신청 완료' : '오픈 알림 신청하기'}${num(d.alarms) ? ` <span class="cnt">· ${num(d.alarms)}명 신청</span>` : ''}</button></div></div>`;
let fixIO = null;
function watchFix() {
  if (fixIO) { fixIO.disconnect(); fixIO = null; }
  const bar = $('#fixbar'), inl = $('.view .two .mbar');
  document.body.classList.remove('hasfix');
  if (!bar || !inl || !('IntersectionObserver' in window)) return;
  const io = fixIO = new IntersectionObserver(([e]) => {
    if (!document.body.contains(bar)) { io.disconnect(); if (fixIO === io) document.body.classList.remove('hasfix'); return; }
    const on = !e.isIntersecting;
    bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', on ? 'false' : 'true'); document.body.classList.toggle('hasfix', on);
  });
  fixIO.observe(inl);
}
function bindItem(site, team, d, draw) {
  bindGallery();
  $$('.b-wish').forEach(b => b.onclick = async () => {
    if (galCtx && galCtx.self) { toast('내 페이지예요 😊 좋아요는 다른 사람이 눌러야 쌓여요'); return; }
    if (b.dataset.busy) return; const on = !d._liked;
    d._liked = on; d.likes = Math.max(0, num(d.likes) + (on ? 1 : -1)); draw();
    if (on) toast('♥ 좋아요! 응원 고마워요 😊');
    try {
      if (galCtx) await (galCtx.lp ? api('lpReact', { ...feedArgs(), id: galCtx.lp, kind: on ? 'like' : 'unlike' }) : api('gReact', { ...feedArgs(), site, pid: galCtx.pid, kind: on ? 'like' : 'unlike' }));
      else { const r = await api('like', { team, site, anon: anonId(), on, ch: CH }); if (r && r.likes !== undefined) { d.likes = r.likes; draw(); } }
    } catch (e) { d._liked = !on; d.likes = Math.max(0, num(d.likes) + (on ? -1 : 1)); draw(); toast(e.message); }
  });
  if (site === 'store') {
    bindOpts(document, d, draw);
    const go = async (btn, buy) => {
      if ((d.options || []).length && !(cartSel.lines || []).length) { const o = $('#opt') || $$('.optc').find(x => !x.value && !x.disabled) || $('.optc'); o.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => o.focus(), 350); toast('옵션을 먼저 골라 주세요'); return; }
      { const DN = dirNames(d); const k = DN.findIndex((n, j) => !String((cartSel.dir || [])[j] || '').trim()); if (k >= 0) { const el = $('#optd' + k); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => el.focus(), 350); } toast(DN[k] + ' 칸을 채워 주세요'); return; } }
      const LS = (cartSel.lines || []).map(x => ({ o: (d.options || [])[x.i], q: x.q })).filter(x => x.o); const o = LS.length ? { name: LS.map(x => x.o.name + (x.q > 1 ? ' ×' + x.q : '')).join(' / ') } : null; const qtyAll = LS.reduce((a2, x) => a2 + x.q, 0) || cartSel.qty;
      btn.disabled = true;
      try {
        if (galCtx) { if (galCtx.self) { toast('내 페이지예요 😊 응원은 다른 사람이 눌러야 쌓여요'); return; } await (galCtx.lp ? api('lpReact', { ...feedArgs(), id: galCtx.lp, kind: 'cart' }) : api('gReact', { ...feedArgs(), site: 'store', pid: galCtx.pid, kind: 'cart' })); }
        else if (!ss.get('ct_' + team)) { await api('cart', { team, option: o ? o.name : '', qty: qtyAll, addon: cartSel.add ? d.addonName : '', ch: CH, anon: anonId(), dk: devKind() }); ss.set('ct_' + team, 1); }
        adConv(); if (buy) rnBuyRec(team);
        modal(buy ? thanks('🛍️ 구매하기를 눌렀어요!', '실제 결제는 없고, 장바구니 수에 함께 쌓여요.', 'store')
          : thanks('🛒 장바구니에 담았어요!', '교육용 실습이라 실제 구매 · 배송은 없어요.', 'store'));
      } catch (e) { toast(e.message); } finally { btn.disabled = false; }
    };
    $$('.b-cart').forEach(b => b.onclick = () => go(b, false));
    $$('.b-buy').forEach(b => b.onclick = () => go(b, true));
    rnMemoMount(team);
  } else {
    $$('[data-pt]').forEach(a => a.onclick = e => { e.preventDefault(); ftab = a.dataset.pt; draw(); });
    $$('.b-alarm').forEach(b => b.onclick = async () => {
      if (galCtx) {
        if (galCtx.self) { toast('내 페이지예요 😊 응원은 다른 사람이 눌러야 쌓여요'); return; }
        if (ss.get('gal_al_' + galCtx.key)) { toast('이미 알림 신청을 하셨습니다'); return; }
        try { await (galCtx.lp ? api('lpReact', { ...feedArgs(), id: galCtx.lp, kind: 'alarm' }) : api('gReact', { ...feedArgs(), site: 'fund', pid: galCtx.pid, kind: 'alarm' })); ss.set('gal_al_' + galCtx.key, 1); adConv(); d.alarms = num(d.alarms) + 1; draw(); modal(thanks('🔔 알림 신청 완료!', '교육생 실습 페이지라 실제 오픈 · 결제는 없어요.', 'fund')); } catch (e) { toast(e.message); }
        return;
      }
      if (ss.get('al_' + team)) { toast('이미 알림 신청을 하셨습니다'); return; }
      modal(`<div class="m1">오픈 알림 신청</div><div class="f" style="text-align:left"><label for="nick">이름 또는 별명</label><input id="nick" maxlength="20" placeholder="예: 성신"></div>
        <div class="f" style="text-align:left"><label for="want">관심 있는 리워드</label><select id="want">${(d.rewards || []).map(r => `<option>${esc((r.badge && r.badge !== '사용 안함' ? r.badge + ' · ' : '') + r.name)}</option>`).join('')}</select></div>
        <div class="m2">연락처는 받지 않아요 · 수업 연습용 가상 사전예약 🙂</div><button class="btn btn-fund" id="ok">신청하기</button>`);
      $('#ok').onclick = async () => {
        const nick = $('#nick').value.trim(); if (!nick) { $('#nick').focus(); return; }
        $('#ok').disabled = true;
        try { const r = await api('alarm', { team, nick, want: $('#want') ? $('#want').value : '', ch: CH, anon: anonId(), dk: devKind() }); ss.set('al_' + team, 1); adConv(); d.alarms = r.count; closeModal(); draw();
          modal(thanks('🔔 알림 신청 완료!', '교육용 실습이라 실제 오픈 · 결제는 없어요.', 'fund')); }
        catch (e) { toast(e.message); $('#ok').disabled = false; }
      };
    });
  }
}

/* ===== 상품관리 — 입장 ===== */
const auth = { get t() { return ss.get('tok_t'); }, get p() { return ss.get('tok_p'); }, get a() { return ss.get('tok_a'); } };
const tokT = () => auth.a || auth.t; // 조 칸 — 강사는 모든 조 · 조 입장권은 자기 조만
const viewTok = () => auth.p || auth.t || auth.a; // 반 입장권(있으면 그 사람으로 집계 · 평가) — 없으면 외부(브라우저 표시)
let meMode = false; // 개인 연습 화면이면 true(업로드 입장권 구분)
const logout = which => { which.forEach(k => sessionStorage.removeItem('tok_' + k)); if (which.includes('p')) { sessionStorage.removeItem('me'); } };
function gate(kind, next) {
  view.innerHTML = `${mgrBar()}<form class="card gate" id="gf"><h2 style="font-size:20px">${kind === 'a' ? '강사 비밀번호' : '우리 반 비밀번호'}</h2>
    <p class="meta" style="margin:0">${kind === 'a' ? '관리자 메뉴는 강사만 들어갑니다.' : '교육생 메뉴는 H-Academy 수강생만 들어갑니다. 비밀번호는 디스코드 공지에서 확인하세요.'}</p>
    <div class="f"><label for="pw">비밀번호</label><input id="pw" type="password" inputmode="numeric" autocomplete="off" required></div>
    <button class="btn btn-fund" type="submit">입장</button>${DEMO ? '<p class="cap" style="margin:0">체험 모드 — 아무 값이나 넣으면 들어갑니다</p>' : ''}</form>`;
  $('#gf').onsubmit = async e => {
    e.preventDefault(); const b = $('#gf button'); b.disabled = true;
    try { const r = await api('adminLogin', { pw: $('#pw').value }); ss.set('tok_a', r.token); next(); }
    catch (err) { toast(err.message); b.disabled = false; }
  };
}
const myTeam = () => ss.get('team') || '';
const teamOpts = (sel, withEx, bare) => `<option value="">조를 고르세요</option>${withEx ? `<option value="ex" ${sel === 'ex' ? 'selected' : ''}>예시 — 하루온 키친</option>` : ''}${C.TEAMS.map(t => `<option value="${t.t}" ${sel === t.t ? 'selected' : ''}>${t.t}조${bare ? '' : ' — ' + esc(t.n)}</option>`).join('')}`; // bare = 조 번호만(개인 연습 — 각자 고른 상품이라 조 상품명은 헷갈림)
// 입장 — 가려는 곳에 맞는 칸 하나만: 't' 조 비밀번호(조 등록 · 조 광고) / 'p' 조 + 이름 + 본인 번호(개인 연습 · 내 광고 · 발표 평가)
const LOGIN_FOR = { '#/rn': ['p', '운영MD팀 화면(12/24 리뉴얼)'], '#/review': ['p', '12/16 H-머니 리뷰'], '#/peek': ['p', '다른 조 작업 보기'], '#/rank': ['p', '정량 순위'], '#/hmoney': ['p', '내 H-머니'], '#/manage': ['t', '조 상품 등록'], '#/practice': ['p', '개인 연습(1인 1페이지)'], '#/pres': ['p', '12/15 발표 평가'], '#/ads/team': ['t', '조 광고 만들기'], '#/ads/me': ['p', '내 광고 만들기'] };
function loginPage(next) {
  next = next || location.hash || '#/my';
  const key = Object.keys(LOGIN_FOR).find(k => next.startsWith(k)); const [kind, what] = key ? LOGIN_FOR[key] : ['', ''];
  if (!kind) return go('#/my');
  const me = ss.get('me') ? JSON.parse(ss.get('me')) : {};
  view.innerHTML = `${mgrBar()}<div class="lhead"><div><h1 style="font-size:22px">${esc(what)} 입장</h1><div class="meta">${kind === 't' ? '조 비밀번호로 들어가요 — 조원 누구나 같은 비밀번호' : '나만의 입장 — 조 · 이름 · 본인 번호 4자리'}</div></div></div>
    ${kind === 't' ? `<form class="card gate" id="gt"><h2 style="font-size:19px">👥 조로 입장</h2>
        <div class="f"><label for="tTeam">조</label><select id="tTeam" required>${teamOpts(myTeam(), false)}</select></div>
        <div class="f"><label for="tPw">조 비밀번호</label><input id="tPw" type="password" inputmode="numeric" autocomplete="off" required></div>
        <button class="btn btn-fund" type="submit">입장</button><p class="ferr" id="gtMsg" role="status" aria-live="polite"></p></form>`
    : `<form class="card gate" id="gp"><h2 style="font-size:19px">🙋 나로 입장</h2>
        <div class="f"><label for="pTeam">조</label><select id="pTeam" required>${teamOpts(me.team || myTeam(), false, true)}</select></div>
        <div class="f"><label for="pName">이름</label><input id="pName" maxlength="10" autocomplete="off" value="${esc(me.name || '')}" required></div>
        <div class="f"><label for="pPin">본인 번호(숫자 4자리)</label><input id="pPin" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" required><div class="hint">처음 입장할 때 내가 정하는 번호 — 다음부터 이 번호로 들어와요 · 잊으면 강사에게</div></div>
        <div class="f"><label for="pPw">반 비밀번호 <small class="meta">(처음 한 번만)</small></label><input id="pPw" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="강사가 알려 준 반 비밀번호 — 입력한 글자가 보여요"><div class="hint">조 비밀번호와 다른 번호 · 브라우저가 자동으로 채운 값이면 지우고 직접 입력</div></div>
        <button class="btn btn-store" type="submit">입장</button><p class="ferr" id="gpMsg" role="status" aria-live="polite"></p></form>`}
    ${DEMO ? '<p class="cap" style="text-align:center">체험 모드 — 아무 값이나 넣으면 들어갑니다(본인 번호는 숫자 4자리)</p>' : ''}
    <p class="cap" style="text-align:center"><a href="#/my">← 교육생 메뉴</a> · <a href="#/guide">📖 처음이면 사용 설명서</a></p>`;
  if ($('#gt')) $('#gt').onsubmit = async e => {
    e.preventDefault(); const b = $('#gt button'), m = $('#gtMsg'); b.disabled = true; b.textContent = '확인 중…'; m.textContent = ''; m.className = 'ferr';
    try { const r = await api('teamLogin', { team: $('#tTeam').value, pw: $('#tPw').value }); if (!r || !r.token) throw new Error('입장권을 받지 못했습니다(서버 응답: ' + JSON.stringify(r).slice(0, 80) + ')'); ss.set('tok_t', r.token); ss.set('team', r.team); m.textContent = '✅ 입장했어요 — 여는 중…'; m.className = 'ferr ok'; if (location.hash === next) route(); else go(next); }
    catch (err) { m.textContent = '⚠️ ' + err.message; b.disabled = false; b.textContent = '입장'; }
  };
  if ($('#gp')) $('#gp').onsubmit = async e => {
    e.preventDefault(); const b = $('#gp button'), m = $('#gpMsg'); b.disabled = true; b.textContent = '확인 중…'; m.textContent = '';
    try { const r = await api('meLogin', { team: $('#pTeam').value, name: $('#pName').value, pin: $('#pPin').value, pw: $('#pPw').value }); ss.set('tok_p', r.token); ss.set('me', JSON.stringify({ team: r.team, name: r.name })); if (r.isNew) toast('개인 칸을 만들었어요 — 본인 번호를 꼭 기억하세요'); if (location.hash === next) route(); else go(next); setTimeout(nyCheck, 600); }
    catch (err) { m.textContent = '⚠️ ' + err.message; b.disabled = false; b.textContent = '입장'; }
  };
}
// 교육생 메뉴 — 누가(조 / 나) 무엇을 · 언제 하는지 한 화면에
function vMy() {
  const me = auth.p ? JSON.parse(ss.get('me') || '{}') : null;
  const card = (href, ic, t, d, when, id) => `<a class="card mycard" href="${href}"><span class="mi">${ic}</span><span class="mt"><b>${t}</b><small>${d}</small>${id ? `<span class="qbadge" id="${id}" hidden></span>` : ''}</span><span class="mw">${when}</span></a>`;
  view.innerHTML = `${mgrBar()}<div class="lhead"><div><h1 style="font-size:22px">교육생 메뉴</h1><div class="meta">할 일을 고르면 그 일에 맞는 입장 화면이 나와요</div></div></div>
    <a class="card mycard gcall" href="#/guide"><span class="mi">📖</span><span class="mt"><b>처음이면 사용 설명서부터</b><small>입장 · 등록 · 임시저장 · 미리보기 · 공개 · 숫자 보는 법</small></span><span class="mw">보기 →</span></a>
    ${rnLive() ? `<div class="mygrp"><h2>🏬 운영MD팀 <small>12/24 리뉴얼 · 나로 입장</small></h2>
      ${card('#/rn', '🏬', '운영MD 화면', '팀 기획전 · 내 기획전 · 구좌 신청 · 편성 투표 · 매장 관리(점검 메모 · 실패 검색어)', '12/24~')}</div>` : ''}
    <div class="mygrp"><h2>👥 조로 하는 일 <small>조 비밀번호${auth.t ? ` · ${esc(myTeam())}조로 입장 중` : ''}</small></h2>
      ${card('#/manage', '🛍️', '조 상품 등록', '우리 조 상품을 H-스토어 · H-펀딩랩에 등록하고 심사 요청', '지금부터 · 공개 12/8~9', 'qbT')}
      ${card('#/ads/team', '📣', '조 광고 만들기', 'H-광고 관리자에서 조 광고를 만들어 H-피드에 게재', '12/10')}</div>
    <div class="mygrp"><h2>🙋 나 혼자 하는 일 <small>조 · 이름 · 본인 번호${me ? ` · ${esc(me.team)}조 ${esc(me.name)}으로 입장 중` : ''}</small></h2>
      ${card('#/practice', '🌱', '내 1인 1페이지', '각자 고른 상품으로 등록 연습 → 올리면 H-마켓 개인 상품 칸에 공개', '지금부터', 'qbP')}
      ${card('#/rank', '🏆', '정량 순위', '조 순위 · 지표별 1위 · 오늘의 상승왕 · 명예의 전당 · 내 순위(점수는 가리고 순위만)', '12/8~')}
      ${card('#/peek', '👀', '다른 조 작업 보기', '심사 요청한 조 작업본을 미리보기로 — 보기만 · 반 안에서만(조로 입장해도 볼 수 있음)', '지금부터')}
      ${card('#/ads/me', '📱', '내 광고 만들기', '내 1인 1페이지로 광고를 만들어 지인에게 공유', '12/10~')}
      ${card('#/pres', '🎤', '조 발표 평가', '다른 조 발표를 PSSD 5항목으로 평가 · 우리 조는 빼고', '12/15')}</div>
    <p class="cap" style="text-align:center">구경은 <a href="#/">H-마켓</a>(H-스토어 · H-펀딩랩 · H-피드) · <a href="#/admin">강사 입장</a>${auth.t || auth.p ? ' · <a href="#" id="myout">모두 나가기</a>' : ''}</p>`;
  // 새 질문 표시 — 조(조로 입장) · 내 1인 1페이지(나로 입장)
  [['qbT', auth.t], ['qbP', auth.p]].forEach(([id, tk]) => { if (!tk) return; api('qnaMine', { token: tk }).then(q => { const n = (q.store || 0) + (q.fund || 0); const el = $('#' + id); if (el && n) { el.hidden = false; el.textContent = '💬 새 질문 ' + n; } }).catch(() => {}); });
  if ($('#myout')) $('#myout').onclick = e => { e.preventDefault(); logout(['t', 'p']); toast('나갔어요'); vMy(); };
}
// 개인 연습 홈 — 1인 1페이지(각자 고른 상품) · 갤러리에 올리면 반 안에서 반응 · 평가가 쌓임
async function vPractice() {
  if (!auth.p) return loginPage();
  const me = JSON.parse(ss.get('me') || '{}');
  view.innerHTML = `${mgrBar()}<div class="lhead"><div><h1 style="font-size:22px">개인 연습 — ${esc(me.name || '')}</h1><div class="meta">${esc(me.team || '')}조 · 각자 고른 상품으로 1인 1페이지 · 갤러리에 올리면 H-마켓 '개인 상품' 칸에 공개(조별 상품과 따로)</div></div><button class="btn btn-line sm" id="lo" style="width:auto">나가기</button></div><div class="hint" style="margin-bottom:12px">⚠ <b>같은 기기에서 새 창 · 시크릿 창을 반복한 접속은 자동으로 걸러져 집계에서 빠집니다</b> — 숫자는 지인 링크 · 광고로 데려온 진짜 고객이 만들어요</div><div id="pg"><p class="meta">불러오는 중…</p></div>`;
  $('#lo').onclick = () => { logout(['p']); go('#/manage'); };
  let st, pid;
  try { ({ stats: st, pid } = await api('meStats', { token: auth.p })); } catch (e) { if (/입장/.test(e.message)) { logout(['p']); return loginPage(); } $('#pg').innerHTML = errBox(e); return; }
  const pc = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '—';
  const card = si => { const x = st[si]; const S = si === 'store'; const state = x.on ? '공개 중' : x.saved ? '작성 중(나만 봄)' : '작성 전';
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px;padding:18px"><div class="lhead" style="margin:0"><b style="font-size:16px">${S ? 'H-스토어 상품 등록' : 'H-펀딩랩 프로젝트 만들기'}</b><span class="pill ${x.on ? (S ? 'p-store' : 'p-fund') : 'p-gray'}">${state}</span></div>
      <div class="meta">${S ? '스마트스토어 상품 등록과 같은 순서 · 지금부터 미리 연습' : '와디즈 프로젝트 만들기와 같은 메뉴 · 지금부터 미리 연습'}</div>
      ${x.on ? `<div class="kpi" style="grid-template-columns:repeat(2,1fr);margin:0"><div class="card"><div class="l">썸네일 클릭률</div><div class="v num">${pc(x.click || 0, x.lv || 0)} <small class="meta">${x.click || 0}/${x.lv || 0}</small></div></div><div class="card"><div class="l">상세 방문 · ♥ 좋아요</div><div class="v num">${x.visit || 0} <small class="meta">♥ ${x.like || 0}</small></div></div><div class="card"><div class="l">${S ? '장바구니 · 전환율' : '알림 신청 · 전환율'}</div><div class="v num">${S ? x.cart || 0 : x.alarm || 0} <small class="meta">${pc(S ? x.cart || 0 : x.alarm || 0, x.visit || 0)}</small></div></div><div class="card"><div class="l">평가 평균(100)</div><div class="v num">${x.n ? x.avg : '—'} <small class="meta">${x.n}명</small></div></div></div>
        ${(x.memo || []).length ? `<div class="hint"><b>받은 한 줄 의견</b>${x.memo.map(m => `<br>· ${esc(m.memo)} <span class="meta">(${m.total}점)</span>`).join('')}</div>` : ''}` : ''}
      <div class="bar" style="gap:8px"><a class="btn ${S ? 'btn-store' : 'btn-fund'}" href="#/practice/${si}" style="width:auto">${x.saved ? '고치기' : '등록 시작'}</a>${x.on ? `<a class="btn btn-line" href="#/gallery/${si}/${pid}" style="width:auto">내 페이지 보기</a><button class="btn btn-line" data-copy="${si}" style="width:auto">링크 복사</button><button class="btn btn-line" data-off="${si}" style="width:auto">내리기</button>` : ''}</div></div>`; };
  let EX = { items: [], max: 10 }; try { EX = await api('meExList', { token: auth.p }); } catch (e) {}
  const exSec = `<div class="sec"><h2 style="font-size:17px">H-스토어 추가 상품 <small class="meta" style="font-weight:500">${EX.items.length}/${EX.max} · 약식 등록(조 추가 상품과 같은 칸) · 대표 상품 말고 더 해 보고 싶은 상품</small></h2>
    ${EX.items.length ? `<div class="card tblw"><table><tbody>${EX.items.map(x => `<tr><td style="width:56px">${safeUrl(x.thumb) ? img(x.thumb, x.title, 'exth') : `<span class="meta">${x.n}</span>`}</td><td><b>${esc(x.title || '(이름 없음)')}</b><div class="meta">${x.on ? '공개 중' : '작성 중(나만 봄)'}${x.updated ? ' · ' + esc(x.updated) : ''}</div></td><td style="text-align:right;white-space:nowrap"><a class="btn btn-line sm" href="#/practice/store/x${x.n}">고치기</a> ${x.on ? `<a class="btn btn-line sm" href="#/gallery/store/${pid}x${x.n}">보기</a> <button class="btn btn-line sm" data-exoff="${x.n}">내리기</button>` : ''} <button class="btn btn-line sm" data-exdel="${x.n}">지우기</button></td></tr>`).join('')}</tbody></table></div>` : ''}
    ${EX.items.length < EX.max ? `<a class="btn btn-store" href="#/practice/store/xnew" style="width:auto;margin-top:8px">+ 추가 상품 만들기</a>` : '<p class="cap">10개를 다 만들었어요 — 지우고 새로 만들 수 있어요</p>'}
    <p class="cap">※ 추가 상품도 '빈칸 검사 · 갤러리에 올리기'를 누르면 개인 상품 칸에 공개 · 반 친구 평가(상세페이지 심사)는 대표 상품만 · 장바구니 · ♥ · Q&A는 추가 상품도 됨</p></div>`;
  $('#pg').innerHTML = `<div class="mgr two">${card('store')}${card('fund')}</div>${exSec}
    <div class="hint" style="margin-top:14px"><b>이렇게 씁니다</b><br>· 내가 고른 상품을 실제 등록 화면과 똑같이 채우고 저장 — 저장만 하면 나만 봄<br>· '빈칸 검사'를 통과하면 <b>갤러리에 올리기</b> — H-스토어 · H-펀딩랩의 <b>개인 상품</b> 칸에 공개(조별 상품 목록에는 안 섞임)<br>· 반 친구는 장바구니 · 알림 신청 · 평가(상세페이지 심사 50점) · 외부 지인은 장바구니 · 알림 신청으로 응원 — '링크 복사'로 보내도 됨<br>· 밖에서 보면 이름 가운데 글자를 가림(홍○동) · 공개하기 싫으면 '내리기'<br>· 고친 뒤 다시 올리면 공개본이 바뀜 · 반응 숫자는 그대로 이어짐<br>· <a href="#/gallery/store">개인 상품 보러 가기 →</a></div>`;
  $$('[data-copy]').forEach(b => b.onclick = async () => { const u = location.origin + location.pathname + '#/gallery/' + b.dataset.copy + '/' + pid; try { await navigator.clipboard.writeText(u); toast('🔗 링크를 복사했어요 — 지인에게 보내 응원을 받아 보세요!'); } catch (e) { modal(`<div class="m1">내 페이지 링크</div><input class="ro" readonly value="${esc(u)}" onfocus="this.select()" style="width:100%"><button class="btn btn-line" data-close>닫기</button>`); } });
  $$('[data-exoff]').forEach(b => b.onclick = async () => { try { await api('meExPublish', { token: auth.p, n: +b.dataset.exoff, on: false }); toast('내렸어요 — 이제 나만 봐요'); vPractice(); } catch (e) { toast(e.message); } });
  $$('[data-exdel]').forEach(b => b.onclick = () => { modal(`<div class="m1">추가 상품 ${b.dataset.exdel}번을 지울까요?</div><div class="m2">작성본과 공개본이 모두 사라지고 되돌릴 수 없어요</div><div class="bar" style="justify-content:center;gap:8px"><button class="btn btn-line" data-close style="width:auto">취소</button><button class="btn btn-store" id="exDelGo" style="width:auto">지우기</button></div>`); $('#exDelGo').onclick = async () => { try { await api('meExDel', { token: auth.p, n: +b.dataset.exdel }); closeModal(); toast('지웠어요'); vPractice(); } catch (e) { toast(e.message); } }; });
  $$('[data-off]').forEach(b => b.onclick = async () => { try { await api('mePublish', { token: auth.p, site: b.dataset.off, on: false }); toast('내렸습니다 — 이제 나만 봅니다'); vPractice(); } catch (e) { toast(e.message); } });
}
// 반 친구 평가 진행 현황(12/16 개별 심사) — 전체 대표 상품(H-스토어 · H-펀딩랩)을 다 평가하도록 · 내 페이지 · 추가 상품 제외 · 조 순서
async function rateInfo() {
  const me = JSON.parse(ss.get('me') || '{}');
  const [gs, gf, m] = await Promise.all([api('gList', { ...feedArgs(), site: 'store' }), api('gList', { ...feedArgs(), site: 'fund' }), api('gMine', { token: auth.p })]);
  if (!gs.rate) return null; // 반 친구 평가 닫힘(12/16 개별 심사 때 강사가 엶)
  const done = new Set((m.scored || []).map(x => x.site + '|' + x.pid)); const o = { done };
  ['store', 'fund'].forEach(s => { const L = (s === 'store' ? gs : gf).items.filter(it => !it.extra && !(it.team === me.team && it.name === me.name)).sort((a, b) => order(a.team) - order(b.team) || a.name.localeCompare(b.name, 'ko')); o[s] = { all: L.length, n: L.filter(it => done.has(s + '|' + it.pid)).length, todo: L.filter(it => !done.has(s + '|' + it.pid)) }; });
  o.next = site => { const s2 = site === 'store' ? 'fund' : 'store'; const a = o[site].todo[0]; if (a) return [site, a]; const b = o[s2].todo[0]; return b ? [s2, b] : null; };
  return o;
}
const rateCard = (R, site) => { const all = R.store.all + R.fund.all, n = R.store.n + R.fund.n; const nx = R.next(site);
  return `<div class="card" id="rateBox" style="padding:16px 18px;margin:0 0 14px"><b style="font-size:16px">📝 반 친구 평가 — 전체 대표 상품을 모두 평가해 주세요</b> <span class="meta">(12/16 개별 심사 정성 50 · 수업에 못 와도 어디서나 입장해서 평가할 수 있어요)</span>
    <div class="bgrow"><div class="bgl"><b class="num">${n} / ${all}</b> <span class="meta">H-스토어 ${R.store.n}/${R.store.all} · H-펀딩랩 ${R.fund.n}/${R.fund.all}</span></div><div class="bgbar"><i style="width:${all ? n / all * 100 : 0}%"></i></div></div>
    <div style="margin-top:10px">${nx ? `<a class="btn ${nx[0] === 'store' ? 'btn-store' : 'btn-fund'}" style="width:auto;display:inline-block" href="#/gallery/${nx[0]}/${encodeURIComponent(nx[1].pid)}">다음 평가할 페이지 → ${esc(nx[1].team)}조 ${esc(nx[1].name)} · ${nx[0] === 'store' ? 'H-스토어' : 'H-펀딩랩'}</a>` : '<b>🎉 모든 대표 상품을 평가했어요 — 고마워요!</b>'}</div></div>`; };
// 개인 상품 갤러리 — 누구나 봄(입장 없이) · 조별 상품 목록과 탭으로 나눔 · 인기순 / 평가순 / 조 순서
async function vGallery(site) {
  const st = site === 'store'; loading();
  const bar = st ? storeBar() : fundBar();
  try {
    const { items, rate } = await api('gList', { ...feedArgs(), site }); SCNT[site].me = items.length;
    const R = auth.p && rate ? await rateInfo().catch(() => null) : null; // 서버 새 버전 배포 전이면 null(현황 없이 그대로)
    let mode = ss.get('gsort_' + site) || 'pop'; if ((mode === 'todo' && !R) || (mode === 'score' && !rate)) mode = 'pop';
    const rated = it => R && R.done.has(site + '|' + it.pid);
    const me = auth.p ? JSON.parse(ss.get('me') || '{}') : null;
    const mine = it => me && me.team === it.team && me.name === it.name;
    const sc = it => st ? it.cart : it.alarm;
    const L = items.filter(it => mode !== 'todo' || (!it.extra && !mine(it) && !rated(it))).sort((a, b) => mode === 'score' ? b.avg - a.avg || b.n - a.n : mode === 'pop' ? sc(b) - sc(a) || order(a.team) - order(b.team) : order(a.team) - order(b.team) || a.name.localeCompare(b.name, 'ko'));
    view.innerHTML = `${bar}${splitTab(site, 'me')}<div class="lhead"><div><h1 style="font-size:24px">${st ? '개인 상품' : '개인 프로젝트'}</h1><div class="meta">🌱 예비 MD가 각자 고른 상품으로 혼자 만든 1인 1페이지예요 · 조별 ${st ? '상품과' : '프로젝트와'} 별개 · ${items.length}개 — 마음에 드는 ${st ? '상품에 🛒' : '프로젝트에 🔔'} 응원을!</div></div>
      <div class="sorttab">${[['pop', '인기순'], ...(rate ? [['score', '평가순']] : []), ['team', '조 순서'], ...(R ? [['todo', '평가 안 한 것']] : [])].map(x => `<button class="${x[0] === mode ? 'on' : ''}" data-gs="${x[0]}">${x[1]}</button>`).join('')}</div></div>
      ${me ? `<p class="cap" style="margin:0 0 12px">${esc(me.team)}조 ${esc(me.name)}으로 입장 중 · <a href="#/practice">내 개인 연습 →</a></p>` : rate ? `<p class="cap" style="margin:0 0 12px">🙋 우리 반 교육생이면 <a href="#/my">교육생 입장</a> 후 반 친구 페이지를 평가할 수 있어요 — 수업에 못 와도 어디서나 돼요</p>` : ''}
      ${R ? rateCard(R, site) : ''}
      ${mode === 'todo' && !L.length ? `<div class="empty" style="padding:40px 16px;aspect-ratio:auto">🎉 이 목록은 다 평가했어요</div>` : L.length ? `<div class="grid3 ${st ? 'g-st' : 'g-fd'}">${L.map(it => `<a class="card pcard" href="#/gallery/${site}/${encodeURIComponent(it.pid)}">
        ${safeUrl(it.thumb) || /^data:/.test(it.thumb || '') ? `<div class="thumb ${st ? 'st' : ''}" style="padding:0">${img(it.thumb, it.title, 'cover')}</div>` : ph(it.team)}
        <div class="in"><span class="pill ${mine(it) ? (st ? 'p-store' : 'p-fund') : 'p-me'}" style="width:max-content">개인 · ${esc(it.team)}조 ${esc(it.name)}${it.extra ? ' · 추가' : ''}${mine(it) ? ' (나)' : ''}</span>
        <h3>${esc(it.title || '(이름 없음)')}</h3>${it.brand ? `<div class="meta">${esc(it.brand)}</div>` : ''}${st ? `<div class="big num" style="font-size:18px">${won(it.price)}</div>` : ''}
        <div class="meta num">${st ? '장바구니' : '알림 신청'} <b style="color:var(--${st ? 'store' : 'fund'})">${sc(it)}</b> · <span class="lkm">♥ ${it.like || 0}</span>${rate ? ` · 평가 ${it.n ? it.avg + '점' : '—'}` : ''}</div>${rated(it) ? '<div class="meta" style="color:var(--' + (st ? 'store' : 'fund') + ');font-weight:700">✓ 내가 평가함</div>' : ''}</div></a>`).join('')}</div>`
      : `<div class="empty" style="padding:40px 16px;aspect-ratio:auto">🌱 교육생 1인 1페이지가 곧 올라와요 — 조금만 기다려 주세요!</div>`}
      <p class="cap">※ 수업 연습용 가상 페이지 — 실제 판매 · 결제 · 배송 없음${rate ? ' · 평가 = 우리 반 교육생이 상세페이지 심사 배점(50점)으로 남긴 평균' : ''}</p>`;
    cntFill(site);
    $$('[data-gs]').forEach(b => b.onclick = () => { ss.set('gsort_' + site, b.dataset.gs); vGallery(site); });
    // 썸네일 클릭률(개인 상품) — 목록 방문 한 사람 한 번 · 카드 클릭 한 사람 한 페이지 한 번
    if (!ss.get('glv_' + site)) { ss.set('glv_' + site, 1); api('listView', { site, gal: 1, ch: CH, anon: anonId(), dk: devKind() }).catch(() => {}); }
    $$('.grid3 a.pcard').forEach(a => a.addEventListener('click', () => { const pid = decodeURIComponent((a.getAttribute('href') || '').split('/')[3] || ''); if (!pid || ss.get('glc_' + site + pid)) return; ss.set('glc_' + site + pid, 1); api('gReact', { ...feedArgs(), site, pid, kind: 'click' }).catch(() => {}); }));
  } catch (e) { view.innerHTML = bar + splitTab(site, 'me') + errBox(e); }
}
// 개인 페이지 상세 — 실제 상세와 같은 화면 + 평가 칸(반 친구만) · 주소는 페이지 번호(옛 주소 조/이름도 열림)
// 데모 — 개별 심사 정량(서버 personQuant_와 같은 계산을 데모 숫자로)
function dPq(L) { const f = { ask: x => (x.asked || {}).pages || 0, visit: x => (x.stats.store.visit || 0) + (x.stats.fund.visit || 0), thumb: x => { const lv = (x.stats.store.lv || 0) + (x.stats.fund.lv || 0); return lv ? ((x.stats.store.click || 0) + (x.stats.fund.click || 0)) / lv : 0; }, cartRate: x => x.stats.store.visit ? (x.stats.store.cart || 0) / x.stats.store.visit : 0, alarmRate: x => x.stats.fund.visit ? (x.stats.fund.alarm || 0) / x.stats.fund.visit : 0, ctr: () => 0, qna: () => 0 };
  L.forEach(x => { x.pq = { pts: {}, quant: 0 }; }); Object.keys(f).forEach(m => L.forEach(x => { const v = f[m](x), rank = 1 + L.filter(u => f[m](u) > v).length, pt = v > 0 ? Math.round(PW_P[m] * (L.length - rank + 1) / L.length * 10) / 10 : 0; x.pq.pts[m] = { v, rank, pt }; x.pq.quant += pt; })); L.forEach(x => { x.pq.quant = Math.round(x.pq.quant * 10) / 10; }); return L; }
const AD_TOTAL = 100000; // 총예산(가상) — 조 광고 조당 · 개인 대표 상품 광고 인당 · 개인 추가 상품 광고 따로 · 서버와 같게
const dayN = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5) + 1;
const kstDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
// 광고 한 개가 총예산에서 차지하는 돈 — before = 오늘 전까지 쓴 돈 · 진행 중이면 + (오늘 또는 시작일 ~ 종료일) × 일일 예산
// 총예산은 평가 기간에만 셈 — 조 12/8~12/14 · 개인 12/8~12/15 · 그 전 · 뒤(~12/31)는 일일 예산만
const adWin = owner => ['2026-12-08', String(owner || '').includes('|') ? '2026-12-15' : '2026-12-14'];
const adPlanOf = (a, before, cost, day) => { if (a.on === false || !a.end || a.end < day) return cost; const w = adWin(a.owner); const from = [day, a.start || day, w[0]].sort().pop(), to = a.end < w[1] ? a.end : w[1]; return before + Math.min(+a.budget || 0, 100000) * (from <= to ? dayN(from, to) : 0); };
const PW_T = { visit: 5, thumb: 7.5, cartRate: 10, alarmRate: 10, ctr: 7.5, qna: 5, ask: 5 }, PW_P = { visit: 5, thumb: 7.5, cartRate: 10, alarmRate: 10, ctr: 7.5, qna: 5, ask: 5 }; // 정량 50점 가중치 — 서버와 같게
// 개별 심사 정성 5항목 — 12/1 일경험 상세페이지 평가표(배점 절반) · 정의 = 16일차 교안 '개별 심사 — 정성 평가 항목과 기준' 장과 같은 문장
const SCORE_ITEMS = [['상품 이해도·USP', 25, '제품의 핵심 특징과 차별점을 정확히 이해했나 / 무엇을 소구 포인트로 잡았나'], ['기획력·흐름', 10, '고객 고민 → 문제 제기 → 솔루션 → 근거 → 구매 설득 흐름이 자연스럽나 / 구간마다 역할이 분명한가'], ['콘텐츠·메시지', 5, '정보의 순서가 맞나 / 메인·서브 카피가 바로 읽히나 / 제품 특징을 쉽게 풀었나'], ['가독성', 5, '이미지·그래픽이 내용을 잘 보여 주나 / 레이아웃이 읽기 쉽나'], ['구매전환·완성도', 5, '사고 싶어지나 / 전체가 하나의 완성된 페이지로 보이나']];
const SCORE_DIR = '디자인보다, 장점과 차별점을 고객 관점에서 설득력 있게 전달했나';
// 세부 질문 10개(12/11) — 질문마다 1~5점 · 항목 점수 = 그 항목 질문 평균 ÷ 5 × 배점(서버 SCORE_QMAP과 같은 순서) · [항목 번호, H-스토어 문장, H-펀딩랩 문장(다를 때만), 쇼미 자주 묻는 질문 번호]
const SCORE_QS = [
  [0, '첫 화면(후킹 구간)만 봐도 무엇을 · 누구에게 파는지 바로 알 수 있다'],
  [0, '이 상품만의 차별점(USP)이 한 문장으로 분명하게 보인다', '', 3],
  [0, '차별점에 근거(수치 · 인증 · 테스트 · 사용 전후 · 후기)가 붙어 있다 — 증명 구간', '', 0],
  [1, '공감 구간이 타깃 고객의 실제 상황 · 고민을 구체적으로 짚는다'],
  [1, '후킹 → 공감 → 제품 소개 → 증명 → 판매 구성 → 안심 → 행동유도 순서가 자연스럽고, 구간마다 할 말이 겹치지 않는다', '후킹 → 공감 → 제품 소개 → 증명 → 리워드 구성 → 안심 → 행동유도 순서가 자연스럽고, 구간마다 할 말이 겹치지 않는다'],
  [2, '구간마다 메인 카피(크게)와 서브 카피(풀어 쓴 말)가 바로 읽히고, 어려운 말을 쉽게 풀었다'],
  [2, '문구와 이미지가 서로 맞고, 근거 없는 최고 · 1위 · 100% 같은 과장 표현이 없다(표시광고법)'],
  [3, '휴대폰 화면에서 글자 크기 · 줄 간격 · 색 대비가 편하고, 한 장에 정보가 몰려 있지 않다'],
  [4, '판매 구성(옵션 · 가격 · 사은품)이 한눈에 비교되고, 어떤 걸 사면 될지 알 수 있다', '리워드 구성(가격 · 혜택 · 제한 수량)이 한눈에 비교되고, 어떤 걸 고르면 될지 알 수 있다', 1],
  [4, '배송 · 교환 · 반품 · A/S 안내가 빠짐없고, 마지막 행동유도가 지금 사야 할 이유를 준다', '배송 예정일 · 환불 정책이 분명하고, 마지막 행동유도가 지금 참여할 이유를 준다', 2]];
const SCORE_SCALE = ['전혀 아니다', '아니다', '보통', '그렇다', '매우 그렇다'];
const scoreFromAns = ans => { if (!Array.isArray(ans) || ans.length !== SCORE_QS.length) return null; const a = ans.map(x => Math.round(+x)); if (a.some(x => !(x >= 1 && x <= 5))) return null; return { a, sc: SCORE_ITEMS.map((it, k) => { const v = a.filter((x, q) => SCORE_QS[q][0] === k); return Math.round(v.reduce((t, x) => t + x, 0) / v.length / 5 * it[1] * 10) / 10; }) }; };
// 쇼미(AI 쇼핑 도우미 · 12/11) 자주 묻는 질문 — 서버 SHOP_Q와 같은 문장
const SHOP_QS = { store: ['핵심 장점이 뭐예요?', '이 가격이면 뭐가 들어 있어요?', '배송 · 교환 · 반품은 어떻게 돼요?', '다른 제품과 뭐가 달라요?'], fund: ['핵심 장점이 뭐예요?', '리워드는 어떻게 구성돼 있어요?', '언제 받고, 환불은 어떻게 돼요?', '다른 제품과 뭐가 달라요?'] };
async function vGalItem(site, a, b) {
  loading();
  const st = site === 'store'; const bar = st ? storeBar() : fundBar();
  try {
    const r = await api('gItem', { ...feedArgs(), site, ...(b ? { team: a, name: b } : { pid: a }) });
    const team = r.team, name = r.name, pid = r.pid;
    const key = site + '|' + pid;
    galCtx = { site, team, name, pid, key, self: r.self, x: r.extra || 0 };
    if (!r.self && !ss.get('gv_' + key)) { ss.set('gv_' + key, 1); api('gReact', { ...feedArgs(), site, pid, kind: 'visit', ...(relHit('#/gallery/' + site + '/' + pid) || relHit('#/gallery/' + site + '/' + a) ? { ch: 'rel' } : {}) }).catch(() => {}); }
    if ((r.reacted || []).includes('alarm')) ss.set('gal_al_' + key, 1);
    const item = { ...r.item, alarms: r.stats.alarm, likes: r.stats.like || 0, _liked: (r.reacted || []).includes('like') };
    const rateDone = !r.rateOpen && Date.now() >= Date.parse('2026-12-16T09:00:00+09:00'); // 12/17 강사 결정: 개별 심사가 끝난 뒤에는 반 친구 · 강사에게도 숫자 공개
    const numLine = `방문 ${r.stats.visit} · ♥ ${r.stats.like || 0} · ${st ? '장바구니 ' + r.stats.cart : '알림 신청 ' + r.stats.alarm} · 반 친구 평가 ${r.stats.n ? r.stats.avg + '점(' + r.stats.n + '명 · 50점 만점)' : '없음'}`;
    const scoreBox = () => r.self ? `<div class="hint">내 페이지입니다 — 방문 ${r.stats.visit} · ♥ ${r.stats.like || 0} · ${st ? '장바구니 ' + r.stats.cart : '알림 신청 ' + r.stats.alarm}${r.rateOpen || rateDone ? ` · 평가 ${r.stats.n ? r.stats.avg + '점(' + r.stats.n + '명 · 50점 만점)' : '아직 없음'}` : ''} · <a href="#/practice/${site}${r.extra ? '/x' + r.extra : ''}">고치러 가기 →</a></div>`
      : !r.inClass ? cheerBox(site, `예비 MD ${team}조 ${name}님이 혼자 기획한 첫 ${st ? '상품이에요.' : '프로젝트예요.'}`) + (r.stats.n ? `<p class="cap" style="text-align:center">반 친구 평가 평균 ${r.stats.avg}점(${r.stats.n}명 · 상세페이지 심사 50점)</p>` : '')
      : r.extra ? cheerBox(site, `반 친구 ${team}조 ${name}의 추가 상품이에요.`) + '<p class="cap" style="text-align:center">※ 반 친구 평가(상세페이지 심사)는 대표 상품에만 남겨요</p>' : !r.rateOpen ? cheerBox(site, `반 친구 ${team}조 ${name}의 1인 1페이지예요.`) + (rateDone ? `<div class="hint" style="text-align:center">📊 개별 심사가 끝났어요 — ${numLine}</div>` : '<p class="cap" style="text-align:center">📝 반 친구 평가(상세페이지 심사)는 12/16 개별 심사 때 열려요</p>') : cheerBox(site, `반 친구 ${team}조 ${name}의 1인 1페이지예요.`) + `<form class="card" id="scf" style="display:flex;flex-direction:column;gap:10px;padding:18px"><b style="font-size:16px">평가 — 상세페이지 심사 50점 <span class="meta" style="font-weight:500">(${r.mine ? '내가 준 점수 · 고칠 수 있음' : '반 친구만 · 외부에는 평균만 보임'})</span></b>
        <div class="hint" style="margin:0">🎯 <b>평가 방향</b> — ${esc(SCORE_DIR)}</div>
        <div class="hint" style="margin:0">질문마다 <b>1(전혀 아니다) ~ 5(매우 그렇다)</b>를 골라 주세요 — 페이지를 끝까지 보고 고르기 · 항목 점수는 자동 계산 · 막히면 🛍 <b>쇼미</b>에게 고객처럼 물어보세요(페이지에 없으면 "확인할 수 없어요"라고 답해요 — 그것도 평가 근거)</div>
        ${SCORE_ITEMS.map((x, k) => `<fieldset class="scg"><legend><b>${esc(x[0])}</b> <small class="meta">(${x[1]}점)</small><span class="scv" id="scv${k}">— / ${x[1]}</span></legend><div class="scd">${esc(x[2])}</div>${SCORE_QS.map((q, i) => q[0] !== k ? '' : `<div class="scq" id="scq${i}"><p class="scqt">${i + 1}. ${esc(!st && q[2] ? q[2] : q[1])}${q[3] != null ? ` <button type="button" class="scshop" data-shk="${q[3]}">🛍 쇼미에게 「${esc(SHOP_QS[site][q[3]])}」</button>` : ''}</p><div class="scr" role="radiogroup" aria-label="${i + 1}번 질문 점수">${SCORE_SCALE.map((l, j) => `<label title="${l}"><input type="radio" name="sq${i}" value="${j + 1}"${r.mine && r.mine.answers && r.mine.answers[i] === j + 1 ? ' checked' : ''}><span>${j + 1}</span></label>`).join('')}</div></div>`).join('')}</fieldset>`).join('')}
        <div class="scrl" aria-hidden="true"><span>1 전혀 아니다</span><span>3 보통</span><span>5 매우 그렇다</span></div>
        <div class="f" style="margin:0"><label for="scm">한 줄 의견 <small class="meta">(받는 사람에게만 이름 없이 보임)</small></label><input id="scm" maxlength="120" value="${esc(r.mine ? r.mine.memo : '')}" placeholder="예: 첫 화면 문장이 고객 고민부터 시작해서 좋음 · 증명 사진이 약함"></div>
        <div class="bar"><span class="meta" id="sct">합계 —</span><button class="btn ${st ? 'btn-store' : 'btn-fund'}" type="submit" style="width:auto">${r.mine ? '점수 고치기' : '평가 남기기'}</button></div></form>` + (r.mine && auth.p ? `<div style="text-align:center;margin-top:12px"><button class="btn ${st ? 'btn-store' : 'btn-fund'}" id="nextRate" type="button" style="width:auto">다음 평가할 페이지 →</button><div class="meta" id="rateCnt" style="margin-top:6px"></div></div>` : '');
    const draw = () => {
      view.innerHTML = bar + `<div class="pbanner"><span class="pill p-me">🌱 개인 실습</span><a href="#/gallery/${site}">← 개인 ${st ? '상품' : '프로젝트'} 목록</a><div class="pb1"><b>${esc(team)}조 ${esc(name)}</b>님이 혼자 기획한 ${r.extra ? '추가 상품이에요' : '1인 1페이지예요'} ✨</div><div class="pb2">마음에 들면 ${st ? '🛒 장바구니로' : '🔔 알림 신청으로'} 응원해 주세요! · 조별 ${st ? '상품과' : '프로젝트와'} 별개 · 실제 판매 없음</div></div>`
        + (st ? storeDetail(item, team, false, true) : fundDetail(item, team))
        + (!st && ftab !== 'story' ? '' : relBlock(item.rel))
        + `<div class="sec qnaBox" id="qna"></div>${FAIRNOTE}${hmBox(r)}<div class="sec">${scoreBox()}</div>`
        + `<div class="fixbar" id="fixbar" aria-hidden="true"><div class="wrap">${st ? storeBtns(item) : fundBtns(team, item)}</div></div>`;
      bindItem(site, team, item, draw); watchFix(); qnaMount({ pid, site });
      if (r.inClass && !r.extra && viewTok() && (r.rateOpen || auth.a || r.self)) shopMount(site, pid, `${team}조 ${name}`); hmBind(r, pid, draw); // 12/16 반 친구 평가를 열 때 함께 보임(그 전에는 강사만)
      const nb = $('#nextRate');
      if (nb) { rateInfo().then(R => { const all = R.store.all + R.fund.all, n = R.store.n + R.fund.n; if ($('#rateCnt')) $('#rateCnt').textContent = `평가 진행 ${n} / ${all} — 전체 대표 상품을 모두 평가해 주세요`; nb.onclick = () => { const x = R.next(site); if (!x) { toast('🎉 모든 대표 상품을 평가했어요 — 고마워요!'); return; } location.hash = '#/gallery/' + x[0] + '/' + encodeURIComponent(x[1].pid); }; }).catch(() => { nb.onclick = () => { location.hash = '#/gallery/' + site; }; }); }
      const f = $('#scf');
      if (f) {
        const ans = () => SCORE_QS.map((q, i) => { const c = f.querySelector(`input[name="sq${i}"]:checked`); return c ? +c.value : 0; });
        const tot = () => { const A = ans(); SCORE_ITEMS.forEach((x, k) => { const v = A.filter((a2, i) => SCORE_QS[i][0] === k); $('#scv' + k).textContent = (v.every(Boolean) ? Math.round(v.reduce((t, a2) => t + a2, 0) / v.length / 5 * x[1] * 10) / 10 : '—') + ' / ' + x[1]; }); const F = scoreFromAns(A); const n = A.filter(Boolean).length; $('#sct').textContent = F ? '합계 ' + Math.round(F.sc.reduce((t, a2) => t + a2, 0) * 10) / 10 + '점 / 50' : `${n} / ${SCORE_QS.length}개 고름`; };
        f.addEventListener('change', e => { if (e.target.name && e.target.name.startsWith('sq')) { const q = e.target.closest('.scq'); if (q) q.classList.remove('miss'); tot(); } }); tot();
        $$('#scf [data-shk]').forEach(b => b.onclick = () => shopOpen(+b.dataset.shk));
        f.onsubmit = async e => { e.preventDefault(); const A = ans(); const miss = A.map((a2, i) => a2 ? -1 : i).filter(i => i >= 0);
          if (miss.length) { miss.forEach(i => $('#scq' + i).classList.add('miss')); $('#scq' + miss[0]).scrollIntoView({ behavior: 'smooth', block: 'center' }); toast(`아직 고르지 않은 질문이 ${miss.length}개 있어요 — ${miss.map(i => i + 1).join(' · ')}번`); return; }
          const btn = $('#scf button[type=submit]'); btn.disabled = true;
          try { const q = await api('gScore', { token: viewTok(), site, pid, answers: A, memo: $('#scm').value }); r.mine = { scores: scoreFromAns(A).sc, answers: A, memo: $('#scm').value }; toast('평가를 남겼습니다 — 합계 ' + q.total + '점'); draw(); }
          catch (err) { toast(err.message); btn.disabled = false; } };
      }
    };
    cartSel = { opt: -1, qty: 1, add: false, wish: false, lines: [] }; ftab = 'story';
    draw();
  } catch (e) { view.innerHTML = bar + errBox(e) + `<p class="cap"><a href="#/gallery/${site}">← 개인 ${st ? '상품' : '프로젝트'} 목록</a></p>`; }
}
async function vManage() {
  if (!tokT()) return loginPage();
  const tm = myTeam();
  view.innerHTML = `${mgrBar()}<div class="lhead"><h1 style="font-size:22px">우리 조 상품관리</h1>${auth.a ? `<div class="f" style="min-width:230px"><select id="teamSel" aria-label="조 선택 — 강사">${teamOpts(tm, true)}</select></div>` : `<div class="bar" style="gap:8px;align-items:center"><span class="pill p-fund">${esc(teamLabel(tm))}</span><button class="btn btn-line sm" id="lo" style="width:auto">나가기</button></div>`}</div><div id="mg"></div>`;
  if ($('#teamSel')) $('#teamSel').onchange = e => { ss.set('team', e.target.value); vManage(); };
  if ($('#lo')) $('#lo').onclick = () => { logout(['t']); route(); };
  const box = $('#mg');
  if (!tm) { box.innerHTML = '<div class="hint">먼저 위에서 우리 조를 고르세요. 다른 조 상품은 고치지 않습니다.</div>'; return; }
  box.innerHTML = '<p class="meta">불러오는 중…</p>';
  try {
    const { mine } = await api('mine', { token: tokT(), team: tm });
    const s = mine.stats || {}; const pc = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '—';
    const base = location.origin + location.pathname;
    box.innerHTML = `<div id="qnaAlert"></div><div class="hint" style="margin-bottom:12px">⚠ <b>같은 기기에서 새 창 · 시크릿 창을 반복한 접속은 자동으로 걸러져 집계에서 빠집니다</b> — 숫자는 지인 링크 · 광고로 데려온 진짜 고객이 만들어요</div><div class="hint" style="margin-bottom:12px">📝 <b>지금부터 미리 등록해 보세요</b> — 임시저장하고 <b>미리보기</b>로 실제 화면처럼 보면서 고치기 · 다 되면 '저장하기(심사 요청)' → 강사가 공개(12/8 · 12/9) · 공개 뒤에도 고칠 수 있어요 · 심사 요청한 작업본은 반 친구들도 '다른 조 작업 보기'에서 볼 수 있어요</div><div class="mgr">
      <a class="mbtn" href="#/manage/store"><b>H-스토어 상품 등록</b><span>스마트스토어 상품 등록과 같은 순서 · 미리 등록 가능 · 공개 12/8</span><span class="pill ${pill(mine.store)}" style="width:max-content">${esc(mine.store)}</span></a>
      <a class="mbtn" href="#/manage/fund"><b>H-펀딩랩 프로젝트 만들기</b><span>와디즈 프로젝트 만들기와 같은 메뉴 · 미리 등록 가능 · 공개 12/9</span><span class="pill ${pill(mine.fund)}" style="width:max-content">${esc(mine.fund)}</span></a>
      <a class="mbtn adm" href="#/admin"><b>관리자 메뉴</b><span>강사 전용 · 심사 · 공개 · 집계</span></a></div>
      ${(mine.extras || []).length ? `<div class="sec"><h2>추가 상품 <small class="meta" style="font-weight:500">시간이 남는 조 · H-스토어만 · 2개까지 · 공개된 것만 목록에 노출됨</small></h2><div class="mgr two">${mine.extras.map((x, i) => `<a class="mbtn" href="#/manage/store/${x.id.slice(-1)}"><b>추가 상품 ${i + 1}${x.name ? ' — ' + esc(x.name) : ''}</b><span>약식 등록 · 상품명 · 가격 · 대표 이미지 · 상세 1~3장${x.stats && x.stats.sv ? ' · 방문 ' + x.stats.sv + ' · 장바구니 ' + (x.stats.cart || 0) : ''}</span><span class="pill ${pill(x.status)}" style="width:max-content">${esc(x.status)}</span></a>`).join('')}</div>${mine.extras.some(x => x.note) ? `<div class="hint" style="margin-top:12px"><b>강사가 돌려준 고칠 곳</b>${mine.extras.map((x, i) => x.note ? '<br>추가 상품 ' + (i + 1) + ' — ' + esc(x.note) : '').join('')}</div>` : ''}</div>` : ''}
      ${mine.noteStore || mine.noteFund ? `<div class="hint" style="margin-top:12px"><b>강사가 돌려준 고칠 곳</b>${mine.noteStore ? '<br>H-스토어 — ' + esc(mine.noteStore) : ''}${mine.noteFund ? '<br>H-펀딩랩 — ' + esc(mine.noteFund) : ''}</div>` : ''}
      <div class="sec"><h2>${esc(teamLabel(tm))} 반응</h2><div class="kpi">
        <div class="card"><div class="l">H-스토어 방문</div><div class="v num">${s.sv || 0}</div></div>
        <div class="card"><div class="l">장바구니 담기 전환율</div><div class="v num">${pc(s.cart || 0, s.sv || 0)}</div></div>
        <div class="card"><div class="l">H-펀딩랩 방문</div><div class="v num">${s.fv || 0}</div></div>
        <div class="card"><div class="l">알림 신청 전환율</div><div class="v num">${pc(s.alarm || 0, s.fv || 0)}</div></div></div></div>
      <div class="sec"><h2>공유 링크 — 채널마다 다른 주소</h2><div class="chgrid">
        ${['store', 'fund'].map(si => `<div class="card chbox ${si === 'store' ? 'st' : 'fd'}"><div class="chh">${si === 'fund' ? 'H-펀딩랩 <small>프로젝트 링크 4개</small>' : 'H-스토어 <small>상품 링크 4개</small>'}</div>
          ${[['인스타 게시물', 'insta'], ['인스타 프로필 링크', 'bio'], ['카카오톡 · 지인', 'kakao'], ['메타 광고(연습)', 'ad']].map(c => { const u = `${base}?s=${si}&t=${tm}&ch=${c[1]}`; return `<div class="chl"><span class="chn">${c[0]}</span><code>${esc(u)}</code><button class="btn btn-line copy" data-u="${esc(u)}" style="width:auto;padding:6px 12px;font-size:12.5px">복사</button></div>`; }).join('')}
        </div>`).join('')}
      </div><p class="cap">※ 어느 채널에서 몇 명이 들어와 담았는지 · 신청했는지가 조별로 따로 집계됨</p></div>`;
    if (auth.t && !auth.a) api('qnaMine', { token: auth.t }).then(q => { const el = $('#qnaAlert'); const n = (q.store || 0) + (q.fund || 0); if (el && n) el.innerHTML = `<div class="hint qalert">💬 <b>답변 기다리는 질문 ${n}개</b> — ${q.store ? `H-스토어 ${q.store}개 ` : ''}${q.fund ? `H-펀딩랩 ${q.fund}개 ` : ''}· 등록 화면 <b>미리보기</b> 맨 아래(공개 뒤에는 상품 페이지) Q&A에서 답변 · <b>질문 후 24시간 안에 단 답변만</b> 12/15 답변율에 들어가요</div>`; }).catch(() => {});
    $$('.copy').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.u); toast('복사했습니다'); } catch (e) { toast('주소를 길게 눌러 복사하세요'); } });
  } catch (e) { if (/입장/.test(e.message)) { logout(['t']); return loginPage(); } box.innerHTML = errBox(e); }
}
const pill = s => s === '공개' ? 'p-ok' : /심사|고칠/.test(s) ? 'p-warn' : 'p-gray';

/* ===== 등록 양식 (스마트스토어 · 와디즈 순서) ===== */
const NA = '<span class="tag">연습에서는 입력 안 함</span>';
// 스마트스토어 상품 등록 메뉴 순서(2026-11 사용자 화면으로 확인): 카테고리 · 예약구매 · 상품명 · 판매가 · N배송 · 재고수량 · 옵션 · 상품이미지/동영상 · 상세설명 · 상품 주요정보 · 사이즈 · 상품정보제공고시 · 배송 · 반품/교환 · A/S, 특이사항 · 추가상품 · 구매/리뷰 혜택 조건 (+ 검색설정 · 판매자코드 · 노출 채널)
const STORE_SEC = [
  ['cat', '카테고리', [['cat', 'text', '카테고리', '카테고리명 검색 — 최종 카테고리까지 · 예: 생활/건강 > 주방용품 > 텀블러 · 상품과 맞지 않는 카테고리에 등록하면 강제 이동되거나 판매중지 · 판매금지될 수 있음', 1], ['catShort', 'select', '분류(H-스토어 목록 표시용)', 'H-마켓에만 있는 칸', 1, ['패션', '뷰티', '식품', '리빙', '잡화', '가전']]]],
  ['pre', '예약구매', [['preorder', 'radio', '예약구매', '연습에서는 설정안함 — 예약구매는 실제로 입고 전에 팔 때 쓰는 기능(주문을 먼저 받고 정한 날짜에 발송) · 주문기간 중 마감일 · 발송기간을 바꿔도 이미 받은 주문은 처음 기간이 유지됨', 1, ['설정함', '설정안함']],
    ['preFrom', 'date', '주문기간 — 시작', '', 1, null, null, ['preorder', '설정함']], ['preTo', 'date', '주문기간 — 마감', '', 1, null, null, ['preorder', '설정함']],
    ['preAfter', 'radio', '예약구매 기간 종료 후 상품 판매 상태', '판매 중을 고르면 주문기간이 끝난 뒤 일반 상품으로 판매 중 상태가 됨', 1, ['판매종료', '판매 중'], null, ['preorder', '설정함']],
    ['shipStart', 'date', '발송시작일', '', 0, null, null, ['preorder', '설정함']], ['shipEnd', 'date', '발송완료일', '이 날짜까지 모든 예약 주문을 발송', 1, null, null, ['preorder', '설정함']],
    ['gift', 'text', '사은품', '예: 세척솔 1개 증정 · 없으면 비워 둠'], ['_giftImg', 'na', '사은품이미지(0/3)', '권장 500×500 · 사은품 이미지에는 제품과 관련 없거나 글자가 든 이미지를 등록할 수 없음']]],
  ['name', '상품명', [['name', 'text', '상품명', '검색 SEO 가이드에 맞게 — 브랜드 · 속성 · 상품 · 용량 · 구성만 간결하게(예: 하루온 보온 보냉 텀블러 500ml 2개 세트) · 특수문자 · 같은 단어 반복 · 홍보 문구는 검색 품질 체크에 걸림', 1]]],
  ['price', '판매가', [['price', 'number', '판매가', '판매 구성표의 기본 가격 · 허위 · 과장 정가 표시는 표시광고법 위반', 1, null, '판매 구성표'],
    ['discOn', 'radio', '즉시할인', '', 0, ['설정함', '설정안함']], ['disc', 'number', '할인 금액(원)', '판매가에서 바로 빼는 금액 · 최저 판매가 아래로 내리지 않기', 1, null, null, ['discOn', '설정함']],
    ['evName', 'text', '행사명(숏컷필터)', '행사계획서의 행사 이름 — 예: 연휴 행사(12자까지) · 가격 아래 표시 · 매장 · 검색의 숏컷필터 버튼 · 검색어로도 찾힘 · 비우면 할인 엠블럼(할인율)만', 0, null, null, ['discOn', '설정함']], ['evFrom', 'date', '행사 시작일', '', 0, null, null, ['discOn', '설정함']], ['evTo', 'date', '행사 종료일', '이 날이 지나면 행사명 · 숏컷필터가 자동으로 내려감(할인 금액은 그대로 — 끝나면 즉시할인을 직접 되돌리기)', 0, null, null, ['discOn', '설정함']],
    ['vat', 'radio', '부가세', '공산품은 대부분 과세상품 · 가공하지 않은 농축수산물 등은 면세', 1, ['과세상품', '면세상품', '영세상품']], ['_tariff', 'na', '관부가세', '해외 구매대행 상품만 — 국내 상품은 부과 대상 아님']]],
  ['fbn', 'N배송으로 판매하기', [['_fbn', 'na', '네이버 풀필먼트', '네이버 물류센터에 맡겨 보관 · 포장 · 배송 — N배송 FBN 신청 후 이용']]],
  ['stock', '재고수량', [['stock', 'number', '재고수량', '옵션 재고수량을 쓰면 옵션 재고 합계로 자동 입력 · 가합의 수량과 같게', 1]]],
  ['opt', '옵션', [['optUse', 'radio', '선택형', '', 1, ['설정함', '설정안함']], ['_optInput', 'na', '옵션 입력방식', '직접 입력하기'],
    ['optType', 'radio', '옵션 구성타입', '단독형 = 옵션 하나만 고름(예: 구성) · 조합형 = 색상 × 사이즈처럼 옵션명이 2~3개 — 고객이 색상 → 사이즈 순서로 고름 · 조합별 옵션가 · 재고', 1, ['단독형', '조합형'], null, ['optUse', '설정함']],
    ['optName', 'text', '옵션명', '단독형 예: 구성 · 조합형은 아래에서 옵션명 1~3개를 따로 씀(적용하면 여기 저절로 채워짐)', 1, null, null, ['optUse', '설정함']],
    ['optCombo', 'optcombo', '조합형 옵션 만들기', '옵션명마다 옵션값을 쉼표로 · 적용하면 아래 옵션목록에 조합이 자동으로 만들어짐(최대 100개)', 0, null, null, ['optType', '조합형']],
    ['options', 'options', '옵션목록(옵션값 · 옵션가 · 재고수량)', '판매 구성표 4단계 · 옵션가 = 그 구성 가격 − 판매가 · 옵션가 0원인 옵션이 모두 품절되면 상품이 품절로 바뀜', 1, null, '판매 구성표', ['optUse', '설정함']],
    ['optDirect', 'radio', '직접입력형', '고객이 글자를 직접 써넣는 옵션(각인 문구 등)', 0, ['설정함', '설정안함']],
    ['optDirectNames', 'text', '직접입력형 옵션명', '예: 각인 문구 · 여러 개면 쉼표로(3개까지) · 상품 페이지에 고객이 글자를 써넣는 칸이 생김', 1, null, null, ['optDirect', '설정함']]]],
  ['img', '상품이미지/동영상', [['thumb', 'image', '대표이미지', '1:1 정사각형 · 권장 1000×1000 · 글자 없이 제품 한 컷 가운데 크게 · 가격 · 할인율 · 배송비 · 홍보 문구 · 로고 · 워터마크 넣지 않기 · 판매 상품과 같은 것만(어기면 네이버쇼핑 검색 노출 제한) · 직접 찍은 사진이나 업체 제공 사진만', 1], ['extra', 'images', '추가이미지(0/9)', '권장 1000×1000 · 최대 9장 · 대표이미지 옆으로 넘겨 보는 사진 — 옵션별 사진(색상 · 구성)과 사용 장면을 한 장씩 · 글자 없이'],
    ['video', 'text', '동영상', '(선택) 유튜브 주소 · 권장 길이 최대 1분 · 상세정보 맨 위에서 재생 — 실제 스마트스토어는 파일을 올리면 10초 GIF가 자동으로 만들어짐'], ['videoTitle', 'longtext', '동영상 타이틀', '동영상을 넣을 때만 · 상품 상세 및 통합 검색 노출 때 쓰는 문구 · 상품과 관련 없는 내용은 판매금지될 수 있음', 0, [20, '']]]],
  ['detail', '상세설명', [['detail', 'detail7', '상세설명 — 7구간', '구간마다 사진 1~6장(한 장 세로 2,000px까지) + 글 — 핵심 문장(헤드카피)은 사진에 넣어도 됨(같은 문장을 글에도 한 번) · 가격 · 구성 · 배송 · 교환 조건은 꼭 글로 · 안심 · 행동유도는 H-스토어용(발송 · 교환 · 환불 / 장바구니 담기) · 개인정보(전화번호 · 이메일) · 외부 링크 넣지 않기', 1]]],
  ['main', '상품 주요정보', [['_model', 'na', '모델명', '카탈로그 찾기 — 가격비교 상품만'], ['brand', 'text', '브랜드', '조가 정한 브랜드명', 1], ['maker', 'text', '제조사', '모르면 상품상세 참조'], ['attr', 'text', '상품속성', '용량 · 재질 · 색상 — 주요 속성 위주로(많이 고르면 검색 노출이 안 됨)'],
    ['kc', 'radio', 'KC인증', '인증 대상인데 인증 없이 팔면 3년 이하 징역 또는 3천만 원 이하 벌금(전기생활용품안전법) · 대상 여부는 국가기술표준원 · 제품안전정보센터에서 확인 · 어린이제품은 꼭', 0, ['KC인증 있음', 'KC인증 없음']], ['_cert', 'na', '인증정보 · 인증기관 · 인증번호', ''],
    ['origin', 'text', '원산지', '예: 국산 · 중국 · 수입산 — 모르면 상품상세 참조', 1], ['cond', 'radio', '상품상태', '중고 · 리퍼 · 전시 상품은 중고상품으로', 1, ['신상품', '중고상품']],
    ['_mfg', 'na', '맞춤제작 · 제조일자 · 유효일자', ''], ['adultBuy', 'radio', '미성년자 구매', '주류 · 성인용품 등은 불가', 1, ['가능', '불가능']]]],
  ['size', '사이즈', [['_size', 'na', '사이즈 · 사이즈 분류 · 모델 정보', '패션 상품만 — 실측 사이즈는 상세설명 글로']]],
  ['notice', '상품정보제공고시', [['noticeGroup', 'text', '상품군', '예: 주방용품 · 화장품 · 의류 · 가공식품', 1], ['notice', 'text', '항목 입력', '예: 상품상세 참조로 전체 입력']]],
  ['ship', '배송', [['_shipHow', 'na', '배송여부 · 배송방법 · 배송속성 · 택배사', '배송 · 택배 · 일반배송 — 예약구매는 일반배송만'], ['bundle', 'radio', '묶음배송', '예약구매는 묶음배송을 할 수 없음', 0, ['가능', '불가(개별계산)']],
    ['shipFee', 'select', '상품별 배송비', '손익표 배송비를 판매자가 부담하면 무료', 1, ['무료', '유료 3,000원', '조건부 무료']], ['island', 'radio', '제주/도서산간 추가배송비', '', 0, ['설정함', '설정안함']], ['_install', 'na', '별도 설치비 · 출고지', '']]],
  ['ret', '반품/교환', [['_retCourier', 'na', '반품/교환 택배사', ''], ['retFee', 'number', '반품배송비(편도)', '처음 배송비가 무료면 왕복 배송비가 청구됨', 1], ['exFee', 'number', '교환배송비(왕복)', '', 1], ['_retaddr', 'na', '반품/교환지', '']]],
  ['as', 'A/S, 특이사항', [['_astel', 'na', 'A/S전화번호', '실제 번호 넣지 않음'], ['asInfo', 'text', 'A/S안내', '예: 상품상세 참조 · 법에 없는 임의의 A/S · 청약철회 기준을 쓰면 이용정지될 수 있음', 1], ['sellerNote', 'textarea', '판매자 특이사항', '청약철회 · 배송기간 · 교환/반품 추가비용 등 특이사항이 있을 때만']]],
  ['addon', '추가상품', [['addonName', 'text', '추가상품명', '기본 상품과 함께 사면 좋은 상품 · 기본 상품과 같은 상품은 등록할 수 없음 · 없으면 비워 둠'], ['addonPrice', 'number', '추가상품가', '']]],
  ['benefit', '구매/리뷰 혜택 조건', [['minQty', 'number', '최소구매수량', '2개부터 입력 · 비우면 1개'], ['maxQty', 'number', '최대구매수량', '1건(1회 주문)에 담을 수 있는 최대 수량 · 1~3개 · 비우면 2개 · 넘는 수량은 추정 매출로 세지 않음'], ['_point', 'na', '포인트', ''], ['multiDisc', 'radio', '복수구매할인', '', 0, ['설정함', '설정안함']], ['review', 'text', '리뷰 포인트', '예: 텍스트 리뷰 500원 — 판매자 부담']]],
  ['search', '검색설정', [['tags', 'text', '태그(최대 10개)', '쉼표로 나눔 · 사용 용도 · 사용자 특성 · 시즌 · 감성 단어로(예: 출근길텀블러, 커플선물, 겨울텀블러) · 브랜드 · 카테고리 · 무료배송 · 할인은 넣지 않음']]],
  ['code', '판매자코드', [['sellerCode', 'text', '판매자코드', '판매자만 봄 · 매입처 · 매입가 메모']]],
  ['display', '노출 채널 · 전시상태', [['display', 'radio', '전시상태', '', 0, ['전시중', '전시중지']]]],
];
const EXTRA_SEC = [
  ['name', '상품명', [['name', 'text', '상품명', '브랜드 + 상품 + 특징 + 구성 · 30자 안팎', 1], ['brand', 'text', '브랜드명', '조가 정한 브랜드명', 1]]],
  ['cat', '카테고리', [['catShort', 'select', '분류(목록 표시용)', '', 1, ['패션', '뷰티', '식품', '리빙', '잡화', '가전']]]],
  ['price', '판매가', [['price', 'number', '판매가', '추가 상품 약식 시트의 판매가', 1, null, '약식 시트'],
    ['discOn', 'radio', '즉시할인', '', 0, ['설정함', '설정안함']], ['disc', 'number', '할인 금액(원)', '판매가에서 바로 빼는 금액 · 최저 판매가 아래로 내리지 않기', 1, null, null, ['discOn', '설정함']],
    ['evName', 'text', '행사명(숏컷필터)', '행사계획서의 행사 이름 — 예: 연휴 행사(12자까지) · 가격 아래 표시 · 매장 · 검색의 숏컷필터 버튼 · 검색어로도 찾힘 · 비우면 할인 엠블럼(할인율)만', 0, null, null, ['discOn', '설정함']], ['evFrom', 'date', '행사 시작일', '', 0, null, null, ['discOn', '설정함']], ['evTo', 'date', '행사 종료일', '이 날이 지나면 행사명 · 숏컷필터가 자동으로 내려감(할인 금액은 그대로 — 끝나면 즉시할인을 직접 되돌리기)', 0, null, null, ['discOn', '설정함']]]], // 12/24 추가 상품도 즉시할인 · 행사명
  ['opt', '옵션', [['optName', 'text', '옵션명', '구성이 하나면 비워 둠'], ['options', 'options', '옵션값', '구성이 여러 개일 때만 · 옵션가 = 그 구성 가격 − 판매가']]],
  ['img', '상품이미지', [['thumb', 'image', '대표이미지', '1:1 정사각형 · 글자 없이 제품 한 컷 가운데 크게 · 가격 · 홍보 문구 · 로고 · 워터마크 넣지 않기 · 직접 찍은 사진이나 업체 제공 사진만', 1]]],
  ['detail', '상세설명', [['detail', 'detail3', '상세 이미지 1~3장', '약식 — 후킹은 꼭 · 제품 소개 · 판매 구성은 있으면 · 사진 + 글(핵심 문장은 사진에 넣어도 됨 · 가격 · 구성은 글로)', 1]]],
  ['ship', '배송', [['shipFee', 'select', '배송비', '손익표 배송비는 판매자 부담이면 무료', 1, ['무료', '유료 3,000원', '조건부 무료']]]],
  ['search', '검색설정', [['tags', 'text', '태그(최대 10개)', '쉼표로 나눔 · 사용 용도 · 사용자 특성 · 시즌 · 감성 단어로(예: 출근길텀블러, 커플선물, 겨울텀블러) · 브랜드 · 카테고리 · 무료배송 · 할인은 넣지 않음']]], // 12/24 추가 상품도 검색 태그
];
// 와디즈 메이커 스튜디오 '작성 현황' 메뉴 순서(2026-11 확인): 서비스 요금 · 프로젝트 정보 · 스토리 · 리워드 · 정책 · 메이커 정보 → 오픈 예약하기
const FUND_SEC = [
  ['fee', '서비스 요금', [['consult', 'radio', '컨설팅 서비스', '와디즈 서비스 수수료 12% · 결제 · 정산 수수료 3% + 99,000원(부가세 별도) · 컨설팅은 선택(약 10%) — 연습에서는 목표금액 계산에만 씀', 1, ['사용 안 함', '사용']]]],
  ['info', '프로젝트 정보', [
    ['type', 'radio', '프로젝트 유형', '펀딩 = 어디에도 판매된 적 없는 제품을 처음 공개(성공 시 선정산 가능) · 프리오더 = 이미 출시된 제품을 특별한 혜택으로 · 프리오더-앵콜 = 와디즈에서 성공한 프로젝트를 다시', 1, ['펀딩', '프리오더', '프리오더-앵콜']],
    ['agree', 'checks', '리워드 필수 조건 동의', '리워드 필수 조건 위반 시 프로젝트 취소 및 위약벌이 청구될 수 있어요.', 1, ['자사몰이나 다른 채널에서 한 번도 판매된 적 없는 리워드예요.', '배송이 완료되고 7일까지 와디즈에서만 리워드를 판매해요.'], null, ['type', '펀딩']],
    ['preBenefit', 'radio', '프리오더 필수 조건', '특별구성 · 한국단독 · 한정판 중 한 가지 혜택을 포함하고, 서포터에게 와디즈만의 혜택을 제공해야 해요. 한국단독은 프로젝트 성공 후 일부 금액을 선정산 받을 수 있고, 특별구성 · 한정판은 배송 및 환불 완료 후 정산받을 수 있어요.', 1, ['특별구성', '한국단독', '한정판'], null, ['type', '프리오더']],
    ['projIntro', 'longtext', '프로젝트 소개', '준비하고 계신 리워드의 특별한 점을 작성해 주세요. 기존 제품 · 서비스 · 콘텐츠를 개선했다면 어떤 점이 달라졌는지 작성해 주세요.', 0, [500, '- OOO한 내용을 기획/개발해 와디즈에서 최초 공개 하고자 합니다.\n- 우리집 아이가 OO 소재의 이불을 좋아하는 모습을 보고, OO 소재로 만들어진 인형을 만들게 되었습니다.\n- 우리 회사에서 판매하고 있는 기존 모델에 OO 기능을 추가하였습니다.'], null, ['type', ['펀딩', '프리오더']]],
    ['goal', 'number', '목표 금액', '프로젝트 진행에 필요한 최소 금액 · 100% 이상 달성하면 결제, 못 하면 결제 없이 종료 · 제작비 + 포장비 + 배송비 + 서비스 요금 + 예비비로 계산', 1, null, '판매 구성표 · 손익표'],
    ['_country', 'na', '메이커 유형 · 사업자 등록증 기준 국가', ''], ['bizType', 'radio', '사업자 유형', '연습에서는 고르기만 · 실제로는 사업자 유형에 맞는 서류를 냄', 0, ['개인', '개인사업자', '법인사업자']],
    ['_idcard', 'na', '신분증 · 대표자명 · 세금계산서 발행 이메일 · 대표자 이메일 · 거주지', ''],
    ['cat', 'select', '대표 카테고리', '고객이 찾아 들어오는 곳', 1, ['패션 · 잡화', '뷰티', '푸드', '홈 · 리빙', '가전 · 디지털']], ['cat2', 'select', '보조 카테고리(선택)', '더 많은 카테고리에 보이게', 0, ['패션 · 잡화', '뷰티', '푸드', '홈 · 리빙', '가전 · 디지털']],
    ['catShort', 'select', '분류(H-펀딩랩 목록 표시용)', 'H-마켓에만 있는 칸', 1, ['패션', '뷰티', '식품', '리빙', '잡화', '가전']],
    ['adult', 'radio', '성인 인증 필요 여부(선택)', '19세 이상만 쓸 수 있는 리워드(주류 · 전통주 등)가 있을 때만', 0, ['해당 없음', '성인 인증이 필요한 리워드가 있음']],
    ['shipType', 'radio', '배송 유형', '택배 · 화물 · 직접 배송이면 배송 있음', 1, ['배송 있음', '배송 없이 전달']],
    ['_docs', 'na', '필수 자료', '카테고리에 따라 리워드 부품 · 구성품의 필수 서류(시험 성적서 · 인증서 등)를 냄 — 서류가 없거나 거짓이면 프로젝트 중단'],
  ]],
  ['story', '스토리', [['adAgree', 'adagree', '광고 심사 동의', '와디즈에서 제공하는 광고 심사 가이드를 반드시 확인해 주세요.', 1],
    ['title', 'longtext', '프로젝트 제목', '고객이 얻는 것 + 상품 · 12/4 카피에서', 1, [40, '프로젝트 제목을 입력해 주세요'], null, ['_storyOpen', true]],
    ['thumb', 'image', '대표 이미지', '와디즈 및 포털 검색 결과, SNS 타겟 광고 등에 노출할 대표 이미지 · 가로형 1200×675 픽셀 이상 · 3MB 이하 · 글자 없이 실물 제품 한 컷 가운데 크게 · 합성 · 전후 비교 · 테두리 · 인증 마크 · 로고 넣지 않기(심사 때 수정 안내) · H-펀딩랩 목록에도 이 이미지', 1, null, null, ['_storyOpen', true]],
    ['introType', 'radio', '소개 영상 · 사진', '프로젝트 상세페이지 최상단에 노출되는 영역 · 사진과 영상 중 한 가지만', 1, ['소개 영상', '소개 사진'], null, ['_storyOpen', true]],
    ['introPics', 'images', '소개 사진(최대 10장)', '800×480 픽셀 이상 · 리워드 특징이 드러나고 텍스트가 포함되지 않은 이미지 · 프로젝트 맨 위에 가로형으로 보임(1200×675 권장) · 여러 장이면 옆으로 넘겨 봄', 1, null, null, ['introType', '소개 사진']],
    ['introVideo', 'text', '소개 영상 주소', '유튜브 주소(일부 공개도 됨) — 넣으면 상세 맨 위에서 재생 · 가로형 영상', 1, null, null, ['introType', '소개 영상']],
    ['intro', 'longtext', '프로젝트 요약', 'AI가 요약하거나 검색할 때 참고하는 글 · 핵심 단어로 매력적인 요약 메시지를', 1, [100, '요약을 입력해 주세요'], null, ['_storyOpen', true]],
    ['story', 'detail7', '프로젝트 스토리 — 7구간', '구간마다 사진 1~6장(한 장 세로 2,000px까지) + 글 — 와디즈 가이드는 핵심 문구 · 상품 정보를 텍스트로 권장 → 헤드카피는 사진에 넣어도 되지만 같은 내용을 글로도 · 리워드 · 가격 · 배송 조건은 꼭 글로 · 이미지 너비 740px 이상 · 움짤 속 글자는 넣지 않기 · 도서산간 배송비는 명확하게 · \'100%\' · \'무조건\' 등 금지 표현 주의 · 안심 · 행동유도는 H-펀딩랩용(오픈 후 발송 일정 / 알림 신청)', 1, null, null, ['_storyOpen', true]],
    ['openStory', 'openstory', '오픈예정 스토리', '오픈예정 스토리를 통해 사전에 프로젝트 매력을 살려 알림 신청자들을 모아보세요.', 1, null, null, ['_storyOpen', true]],
    ['tags', 'text', '검색용 태그(#)', '프로젝트가 더 잘 검색될 수 있도록 연관성이 높은 태그 · 최대 10개 · 쉼표로 나눔 · 예) 캠핑의자 → 캠핑', 1, null, null, ['_storyOpen', true]]]],
  ['reward', '리워드', [['rewards', 'rewards', '리워드', '판매 구성표 4단계 = 리워드 4개 · 단계 · 구성 · 가격 · 수량을 표와 같은 숫자로', 1, null, '판매 구성표']]],
  ['policy', '정책', [['shipPlan', 'text', '발송 예정', '예: 오픈 후 7일 안에', 1], ['shipFee', 'select', '배송비', '', 1, ['무료', '유료 3,000원']], ['refund', 'textarea', '교환 · 환불', '', 1]]],
  ['maker', '메이커 정보', [['maker', 'text', '메이커명', '조가 정한 브랜드명 · 실제 업체 이름 아님', 1], ['_mail', 'na', '문의 이메일 · 연락처', '실제 연락처 넣지 않음'], ['sns', 'text', '카카오톡 채널 · 홈페이지 · SNS', '12/10 만드는 조 인스타그램 주소'], ['_settle', 'na', '대표자 · 사업자 · 정산 계좌', '실제 와디즈에서는 넣는 칸 — 연습에서는 화면만 봄']]],
];

let draft = {}, curSite = '', curSec = '';
const ui = { _storyOpen: false };
const valOf = k => k[0] === '_' ? ui[k] : draft[k];
const inStory = f => ['introPics', 'introVideo'].includes(f[0]);
const shown = f => (!inStory(f) || ui._storyOpen) && (!f[7] || (Array.isArray(f[7][1]) ? f[7][1].includes(valOf(f[7][0])) : valOf(f[7][0]) === f[7][1]));
const shownReq = f => !f[7] || f[7][0][0] === '_' || (inStory(f) ? (Array.isArray(f[7][1]) ? f[7][1].includes(valOf(f[7][0])) : valOf(f[7][0]) === f[7][1]) : shown(f)); // 화면 전환(스토리 작성 열기)과 상관없이 필수 검사
function fieldHtml(f) {
  const [k, type, label, help, req, opts, from] = f;
  if (!shown(f)) return '';
  const v = draft[k];
  const lab = `<label for="f_${k}">${esc(type === 'images' ? label.replace(/\(\d+\/(\d+)\)/, (m, mx) => `(${(v || []).length}/${mx})`) : label)}${req ? '<span class="req">*</span>' : ''}${from ? `<span class="from ${curSite === 'store' ? 'st' : ''}">${esc(from)}</span>` : ''}${type === 'na' ? NA : ''}</label>`;
  const hp = help ? `<div class="help">${esc(help)}</div>` : '';
  switch (type) {
    case 'text': case 'number': case 'date':
      return `<div class="f">${lab}<input id="f_${k}" data-k="${k}" type="${type === 'number' ? 'text' : type}" ${type === 'number' ? 'inputmode="numeric"' : ''} value="${esc(type === 'number' && v !== undefined && v !== '' ? num(v).toLocaleString('ko-KR') : v ?? '')}">${hp}${seoOn(k) ? `<div class="seo" data-seo="${k}" aria-live="polite">${seoHtml(k, v)}</div>` : ''}</div>`;
    case 'textarea': return `<div class="f">${lab}<textarea id="f_${k}" data-k="${k}">${esc(v ?? '')}</textarea>${hp}</div>`;
    case 'select': return `<div class="f">${lab}<select id="f_${k}" data-k="${k}"><option value="">선택</option>${opts.map(o => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${hp}</div>`;
    case 'radio': return `<div class="f">${lab}<div class="radio">${opts.map(o => `<label><input type="radio" name="r_${k}" data-k="${k}" value="${esc(o)}" ${v === o ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div>${hp}</div>`;
    case 'longtext': return `<div class="f">${lab}<div class="help" style="margin:0 0 6px">${esc(help)}</div><textarea id="f_${k}" data-k="${k}" maxlength="${opts[0]}" rows="${opts[0] <= 40 ? 1 : opts[0] <= 100 ? 2 : 6}" style="${opts[0] <= 100 ? 'min-height:0' : ''}" placeholder="${esc(opts[1])}">${esc(v ?? '')}</textarea><div class="help" style="text-align:right"><span data-cnt="${k}">${opts[0] - String(v || '').length}</span> 자 남음</div></div>`;
    case 'adagree': {
      if (ui._storyOpen) return `<a href="#" class="back" data-storyback>← 언어별 스토리 관리로 돌아가기</a><h3 style="font-size:17px;margin:14px 0 4px">한국어 스토리</h3>`;
      const sf = FUND_SEC.find(x => x[0] === 'story')[2].filter(x => x[0] !== 'adAgree');
      const kst = !missing([['story', '스토리', sf]]).length ? '작성 완료' : sf.some(x => { const w = draft[x[0]]; return Array.isArray(w) ? w.some(y => y && y.url) : w; }) ? '작성 중' : '작성 전';
      const langs = `<div class="f"><label>언어별 스토리 관리<span class="req">*</span></label><div class="langinfo"><div>◆ 언어별 맞춤형 스토리를 직접 작성하고 관리할 수 있어요</div><div>◎ 작성하지 않은 언어들은 AI가 자동으로 번역해 드려요</div></div>
        <div class="wzrow" style="border:1px solid var(--line);border-radius:10px;padding:14px 16px;margin-top:10px"><span class="wzck ${kst === '작성 완료' ? 'on' : ''}" aria-hidden="true">✓</span><div><b>한국어</b><div class="meta">${kst}</div></div><button class="btn btn-fund sm" data-storyopen ${v ? '' : 'disabled'}>작성하기</button></div>
        <button class="btn btn-line sm" disabled style="width:auto;margin-top:10px">+ 언어 추가</button><div class="help">H-마켓은 한국어만</div></div>`;
      const ad = `<div class="f" style="margin-top:28px">${lab}<div class="help" style="margin:0 0 8px">${esc(help)}</div><div class="help" style="margin:0 0 6px;font-weight:700;color:var(--body)">광고 심사 가이드</div><div class="adg">${['공통', '푸드', '뷰티', '홈리빙 · 패션잡화', '테크 · 가전', '클래스 · 컨설팅'].map(g => `<span>${g} ↓</span>`).join('')}</div><div class="help">H-마켓은 연습용이라 내려받기는 안 됨 — 실제 가이드는 와디즈 메이커 스튜디오에서</div>${v ? '<p class="pill p-ok" style="width:max-content;margin-top:10px">✓ 동의 완료</p>' : `<button class="btn btn-fund" data-adagree style="width:auto;padding:10px 18px;margin-top:10px">✓ 동의하기</button>`}</div>`;
      return v ? langs + ad : ad + `<div class="adlock"><b>언어별 스토리 관리</b><span>한국어 · 작성 전 — 광고 심사에 동의하면 작성할 수 있어요</span></div>`;
    }
    case 'openstory': return `<div class="f">${lab}<div class="help" style="margin:0 0 8px">${esc(help)}</div><label class="chk" style="opacity:.55"><input type="checkbox" disabled> 오픈예정을 진행하지 않을게요. <span class="meta">(H-펀딩랩은 오픈예정까지만 — 꼭 진행)</span></label><div class="hint" style="margin:10px 0"><b>오픈예정 스토리 작성 가이드</b><br>· 매력적인 리워드는 미리 공개! — 얼리버드 혜택을 예고하면 알림 신청 동기가 생겨요<br>· 리워드 설명은 본펀딩만큼 꼼꼼하게! — 미리 보고 오픈 즉시 참여하니, 기능 · 특징 · 스펙을 성의 있게<br>· 알림 신청 유도 이벤트는 필수! — 이벤트로 즉각적인 행동을 유도하면 알림 신청자가 늘어나요</div><div class="stack" style="gap:8px"><div><span class="pill p-gray">TIP 1</span> 오픈예정 스토리 작성이 막막하다면 기본 템플릿을 활용해 보세요. <button class="btn btn-line sm" disabled style="width:auto">기본 템플릿 사용하기</button></div><div><span class="pill p-fund">TIP 2</span> 프로젝트 스토리에 작성한 내용을 오픈예정 스토리에 그대로 가져올 수 있어요. <button class="btn btn-line sm" data-openstory style="width:auto">${v ? '✓ 가져옴' : '프로젝트 스토리 가져오기'}</button></div></div></div>`;
    case 'checks': return `<div class="f">${lab}<div class="hint" style="margin:0 0 8px">${esc(help)}</div><div class="stack" style="gap:8px">${opts.map((o, i) => `<label class="chk"><input type="checkbox" data-chk="${k}" value="${esc(o)}" ${(v || []).includes(o) ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div></div>`;
    case 'na': return `<div class="f na">${lab}<input disabled placeholder="연습에서는 입력 안 함">${hp}</div>`;
    case 'image': return `<div class="f">${lab}<div class="upone">${v ? img(v, label, 'upimg') : '<div class="upth">사진</div>'}<input type="file" accept="image/*" data-img="${k}" data-w="${curSite === 'fund' && k === 'thumb' ? 1200 : 1000}"></div>${hp}</div>`;
    case 'images': return `<div class="f">${lab}<div class="upmany">${(v || []).map((u, i) => `<div class="upwrap">${img(u, label + (i + 1), 'upimg')}<button class="x" data-delimg="${k}" data-i="${i}" aria-label="삭제">×</button></div>`).join('')}${(v || []).length < (k === 'introPics' ? 10 : 9) ? `<input type="file" accept="image/*" data-imgs="${k}" data-w="${k === 'introPics' ? 1200 : 1000}" multiple>` : ''}</div>${hp}</div>`;
    case 'detail3':
    case 'detail7': {
      const D = type === 'detail3' ? SEC3 : SEC7; const nReq = type === 'detail3' ? 1 : 5;
      const list = v && v.length ? v : D.map(s => ({ sec: s[0], url: '', alt: '' }));
      return `<div class="hint">${esc(help)}</div>${list.map((x, i) => { const P = [x.url, ...(x.more || [])].filter(Boolean); return `<div class="uprow">${P.length ? img(P[0], x.sec, 'upth upimg') : `<div class="upth">${i + 1}</div>`}<div class="f" style="flex:1;min-width:0"><label>${i + 1}. ${esc(x.sec)} <small class="meta">사진 ${P.length}/6</small>${i < nReq ? '<span class="req">*</span>' : ''}${x.sec === '판매 구성' ? `<span class="from ${curSite === 'store' ? 'st' : ''}">판매 구성표</span>` : ''}</label>${P.length ? `<div class="d7th">${P.map((u, j) => `<span class="d7i">${img(u, x.sec + ' ' + (j + 1))}<button type="button" class="x" data-d7del="${k}" data-n="${D.length}" data-i="${i}" data-j="${j}" aria-label="${j + 1}번째 사진 지우기">×</button></span>`).join('')}</div>` : ''}${P.length < 6 ? `<input type="file" accept="image/*" multiple data-d7="${k}" data-n="${D.length}" data-i="${i}" data-w="860">` : '<div class="help" style="margin:0">6장 다 찼어요 — 바꾸려면 × 로 지우고 올리기</div>'}<textarea data-d7alt="${k}" data-n="${D.length}" data-i="${i}" rows="2" style="min-height:0" placeholder="이 구간의 글 — 첫 줄 = 핵심 문장(굵게) · 둘째 줄부터 설명">${esc(x.alt || '')}</textarea><input data-d7vid="${k}" data-n="${D.length}" data-i="${i}" placeholder="(선택) 유튜브 주소 — 넣으면 글 아래에 영상이 붙음" value="${esc(x.video || '')}"><div class="help">${esc((D[i] || [])[1] || '')}</div></div></div>`; }).join('')}<div class="help">핵심 문장 1~2개는 사진에 넣어도 됨(휴대폰에서 읽히는 크기로 · 같은 내용을 위 글 칸에도) · 가격 · 구성 · 배송 · 교환 · 리워드 조건은 글로 · 사진 속 문구도 광고 — 과장 · 허위 금지(표시광고법) · 가로폭은 모두 같게 · 직접 찍은 사진이나 업체 제공 사진만 · 문장은 위 글 칸에(사진 아래에 글로 보임) · 움직이는 GIF는 2MB까지 — 사용 방법 · 동작을 보여 줄 때만, 속에 글자 없이 · 영상은 유튜브에 올리고(일부 공개 가능) 주소만</div>`;
    }
    case 'optcombo': {
      if (valOf('optUse') !== '설정함') return '';
      const N = draft.optNames || [], V = draft.optVals || [];
      return `<div class="f">${lab}<div class="combo">${[0, 1, 2].map(i => `<div class="combo-r"><input data-cn="${i}" value="${esc(N[i] || '')}" placeholder="${['예: 색상', '예: 사이즈', '(선택)'][i]}" aria-label="옵션명 ${i + 1}"><input data-cv="${i}" value="${esc(V[i] || '')}" placeholder="${['블랙, 네이비, 아이보리', 'S, M, L, XL', ''][i]}" aria-label="옵션값 ${i + 1}"></div>`).join('')}</div>
        <button class="btn btn-line sm" type="button" data-combo style="width:auto;margin-top:6px">옵션목록으로 적용 ↓</button>${hp}</div>`;
    }
    case 'options': {
      const L = v && v.length ? v : [{ name: '', add: 0, stock: 0 }];
      return `<div class="f">${lab}<div class="tblw"><table class="edt"><thead><tr><th>옵션값</th><th class="r">옵션가</th><th class="r">재고</th><th></th></tr></thead><tbody>${L.map((o, i) => `<tr><td><input data-row="${k}" data-i="${i}" data-c="name" value="${esc(o.name)}" placeholder="예: 첫 판매 가격 · 2개 세트" ${o.parts && valOf('optType') === '조합형' ? 'readonly title="조합형 — 위에서 고쳐 다시 적용"' : ''}></td><td><input data-row="${k}" data-i="${i}" data-c="add" inputmode="numeric" value="${esc(o.add ?? '')}" style="text-align:right"></td><td><input data-row="${k}" data-i="${i}" data-c="stock" inputmode="numeric" value="${esc(o.stock ?? '')}" style="text-align:right"></td><td><button class="x" data-delrow="${k}" data-i="${i}" aria-label="줄 삭제">×</button></td></tr>`).join('')}</tbody></table></div><button class="btn btn-line" data-addrow="${k}" style="width:auto;padding:8px 14px;font-size:13px;margin-top:8px">+ 옵션 추가</button>${hp}<div class="help">재고 합계: <b class="num">${L.reduce((a, o) => a + num(o.stock), 0).toLocaleString('ko-KR')}개</b> · 스마트스토어는 옵션가에 판매가 기준 한도가 있음 — 넘으면 별도 상품으로</div></div>`;
    }
    case 'rewards': {
      const L = v && v.length ? v : [{ name: '', badge: '사용 안함', price: '', disc: '', desc: '', limit: '', opt: '옵션 없음' }];
      return `<div class="hint">${esc(help)}</div>${L.map((r, i) => `<div class="card rwed"><div class="rwh"><b>리워드 ${i + 1}</b><button class="x" data-delrow="${k}" data-i="${i}" aria-label="리워드 삭제">×</button></div>
        <div class="row2"><div class="f"><label>리워드 금액<span class="req">*</span></label><input data-row="${k}" data-i="${i}" data-c="price" inputmode="numeric" value="${esc(r.price ?? '')}"></div><div class="f"><label>할인 표시(원)</label><input data-row="${k}" data-i="${i}" data-c="disc" inputmode="numeric" value="${esc(r.disc ?? '')}"><div class="help">정가 = 리워드 금액 + 할인</div></div></div>
        <div class="row2"><div class="f"><label>리워드명<span class="req">*</span></label><input data-row="${k}" data-i="${i}" data-c="name" value="${esc(r.name)}"></div><div class="f"><label>얼리버드 혜택 뱃지</label><select data-row="${k}" data-i="${i}" data-c="badge">${['사용 안함', '얼리버드', '슈퍼얼리버드', '울트라얼리버드'].map(b => `<option ${r.badge === b ? 'selected' : ''}>${b}</option>`).join('')}</select></div></div>
        <div class="f"><label>리워드 설명<span class="req">*</span></label><input data-row="${k}" data-i="${i}" data-c="desc" value="${esc(r.desc || '')}"></div>
        <div class="row2"><div class="f"><label>제한 수량<span class="req">*</span></label><input data-row="${k}" data-i="${i}" data-c="limit" inputmode="numeric" value="${esc(r.limit ?? '')}"></div><div class="f"><label>리워드 구성 및 옵션</label><select data-row="${k}" data-i="${i}" data-c="opt">${['옵션 없음', '단일 옵션', '다중 옵션', '세트 구성', '직접 입력'].map(b => `<option ${r.opt === b ? 'selected' : ''}>${b}</option>`).join('')}</select></div></div>${rwOptEdit(k, i, r)}</div>`).join('')}<button class="btn btn-line" data-addrow="${k}" style="width:auto;padding:8px 14px;font-size:13px">+ 리워드 추가</button>`;
    }
  }
  return '';
}
const DEPK = ['type', 'introType', 'preorder', 'discOn', 'optUse', 'optType', 'optDirect'];
const NUMK = ['price', 'stock', 'retFee', 'exFee', 'addonPrice', 'goal', 'disc', 'minQty', 'maxQty'];
// 스마트스토어 '검색 품질 체크'처럼 상품명 · 태그를 쓰는 동안 바로 안내(저장은 막지 않음) — 네이버 검색 SEO 가이드 요점
const SEO_PROMO = ['무료배송', '무배', '할인', '세일', '특가', '최저가', '신상품', '신상', '주문폭주', '이벤트', '증정', '사은품', '당일발송', '품절임박', '1+1', '2+1', '초특가', '대박', '인기', '추천', '베스트'];
const SEO_TAGX = ['무료배송', '무배', '할인', '세일', '특가', '최저가', '이벤트', '증정', '사은품'];
const seoOn = k => curSite === 'store' && (k === 'name' || k === 'tags' || k === 'brand');
function seoIssues(k, v, src) { // src = 작성본 객체(강사 미리보기) — 없으면 등록 화면 입력 칸
  v = String(v || '').trim(); if (!v) return [];
  const out = [];
  if (k === 'brand') { // 12/7 — 브랜드 칸에 조 번호 · 괄호 메모가 들어가면 태그 · 상품명의 브랜드 체크가 빗나감
    if (/\d+\s*조|\([^)]*\)/.test(v)) out.push(`'${v}' — 브랜드 칸에는 브랜드명만(조 번호 · 괄호 메모는 빼기)`);
  } else if (k === 'name') {
    const sp = [...new Set(v.match(/[★☆♥♡♣♠◆◇■□●○◎▶◀▲▼△▽※→←↑↓↔~!@#$^*=|\\<>?{}\[\]「」『』【】♬♪—–…]|\p{Extended_Pictographic}/gu) || [])];
    if (sp.length) out.push(`특수문자 ${sp.join(' ')} — 상품명에는 쓰지 않음`);
    const w = v.toLowerCase().split(/[\s,·/()]+/).filter(x => x.length >= 2); const dup = [...new Set(w.filter((x, i) => w.indexOf(x) !== i))];
    if (dup.length) out.push(`같은 단어 반복 '${dup.join("' · '")}' — 한 번만`);
    const pr0 = SEO_PROMO.filter(x => v.includes(x)), pr = pr0.filter(x => !pr0.some(y => y !== x && y.includes(x))); if (pr.length) out.push(`홍보 문구 '${pr.join("' · '")}' — 상품명에서 빼고 할인 · 배송비 · 사은품은 각 칸에`);
    if (/(^|\s)(st|ST|스타일|느낌)(\s|$)/.test(v)) out.push(`'st · 스타일 · 느낌' — 다른 브랜드를 따라한 표현(이미테이션)은 쓰지 않음`);
    const ag = v.match(/\d0대|중년|노년/g); if (ag) out.push(`연령 타겟 '${[...new Set(ag)].join("' · '")}' — 상품명에 넣지 않음`);
    if (v.length > 50) out.push(`${v.length}자 — 너무 김 · 브랜드 · 속성 · 상품 · 용량 · 구성만 간결하게`);
  } else {
    const tags = v.split(/[,#\n]+/).map(x => x.trim()).filter(Boolean);
    if (tags.length > 10) out.push(`태그 ${tags.length}개 — 최대 10개`);
    const fv = k2 => { if (src) return src[k2]; const e = $('#f_' + k2); return e ? e.value : draft[k2]; };
    const br = String(fv('brand') || '').trim(), br1 = br.split(/\s+/)[0] || '';
    const bad = tags.filter(t => br && (t.includes(br.replace(/\s+/g, '')) || (br1.length >= 2 && t.includes(br1))));
    if (bad.length) out.push(`브랜드 '${bad.join("' · '")}' — 태그가 아니라 브랜드 칸에 입력`);
    // 12/7 — 브랜드 칸과 달라도 잡기: 상품명 맨 앞 단어(브랜드 자리) · 제조사와 같은 태그
    const nm0 = String(fv('name') || '').trim().split(/\s+/)[0] || '', mk = String(fv('maker') || '').trim().replace(/\s+/g, '');
    const bad2 = tags.filter(t => !bad.includes(t) && ((nm0.length >= 2 && t === nm0) || (mk.length >= 2 && !/상품상세|참조/.test(mk) && t.replace(/\s+/g, '') === mk)));
    if (bad2.length) out.push(`'${bad2.join("' · '")}' — 상품명 맨 앞(브랜드 자리) · 제조사와 같은 단어 · 브랜드명이면 태그가 아니라 브랜드 칸에`);
    const px = tags.filter(t => SEO_TAGX.some(x => t.includes(x))); if (px.length) out.push(`'${px.join("' · '")}' — 배송비 · 할인 · 사은품은 각 칸에 입력`);
    const cats = [fv('catShort'), ...String(fv('cat') || '').split('>').map(x => x.trim())].filter(x => x && x.length >= 2);
    const cx = tags.filter(t => cats.includes(t)); if (cx.length) out.push(`카테고리 이름 '${cx.join("' · '")}' — 카테고리 칸에 이미 있음 · 용도 · 사용자 · 시즌 · 감성 단어로`);
    const dup = [...new Set(tags.filter((x, i) => tags.indexOf(x) !== i))]; if (dup.length) out.push(`같은 태그 반복 '${dup.join("' · '")}'`);
  }
  return out;
}
const seoHtml = (k, v) => { const m = seoIssues(k, v); return m.length ? `<b>검색 품질 체크</b>${m.map(x => `<span>· ${esc(x)}</span>`).join('')}` : ''; };
function bindForm(rerender) {
  $$('[data-seo]').forEach(box => { const inp = $('#f_' + box.dataset.seo); if (inp) inp.addEventListener('input', () => { box.innerHTML = seoHtml(box.dataset.seo, inp.value); }); });
  const tg = $('[data-seo="tags"]'); if (tg) ['#f_brand', '#f_name', '#f_maker'].forEach(q => { const e = $(q); if (e) e.addEventListener('input', () => { tg.innerHTML = seoHtml('tags', $('#f_tags') ? $('#f_tags').value : draft.tags); }); });
  $$('[data-k]').forEach(el => {
    const k = el.dataset.k;
    const ev = el.type === 'radio' || el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(ev, () => { draft[k] = NUMK.includes(k) ? num(el.value) : el.value; dirty(true); const c = $(`[data-cnt="${k}"]`); if (c) c.textContent = (+el.maxLength || 0) - el.value.length; if (DEPK.includes(k)) rerender(); });
    if (NUMK.includes(k)) el.addEventListener('blur', () => { if (el.value) el.value = num(el.value).toLocaleString('ko-KR'); });
  });
  $$('[data-adagree]').forEach(b => b.onclick = e => {
    e.preventDefault();
    const items = [['와디즈 심사 가이드라인을 숙지하여야 합니다', '개설자(이하 "메이커")는 와디즈(주)(이하 "와디즈")가 게시 및 안내하는 심사 가이드라인을 확인하고 이를 숙지하여야 합니다. 이를 확인하지 않거나 오인하여 발생한 손해에 대한 책임은 메이커가 부담하여야 합니다. 메이커는 증명 불가능한 내용이나, 비현실적인 결과를 예정하는 등의 내용을 스토리에 게재해서는 안됩니다.'], ['와디즈는 담당기관의 해석을 우선시합니다', '와디즈에서 제공하는 가이드라인은 심사를 담당하는 기관 및 기관 담당자에 따라 해석이 달라질 수 있으며, 이 경우 와디즈는 해당 기관 및 기관 담당자의 해석을 우선시합니다. 또한 와디즈가 기관 및 기관 담당자를 통해 직접 삭제 또는 수정 권고를 받은 경우 와디즈는 임의 삭제 또는 수정 등의 조치를 할 수 있습니다.'], ['관계 법령을 준수하여야 합니다', '메이커는 표시광고의 공정화에 관한 법률, 식품위생법, 화장품법, 전기용품 및 생활용품 안전관리법, 상표법, 저작권법 등 스토리 작성과 관련하여 법령이 요구하는 사항을 준수해야 하며, 법령을 준수하지 않아 발생하는 손해에 대한 책임은 메이커가 부담하여야 합니다. 와디즈는 메이커가 법령을 준수하지 않음으로써 브랜드 이미지 실추 등의 손해를 입을 수 있는 바, 이를 대비하기 위해 법령을 준수하지 않은 사항에 대하여 임의 삭제 또는 수정 등의 조치를 할 수 있습니다.'], ['제3자의 지적재산권을 침해하지 않아야 합니다', '메이커는 개설한 프로젝트 및 구성 리워드가 제 3자의 지식재산권을 침해하거나 침해할 가능성이 없음을 진술 및 보증하여야 합니다. 와디즈 지식재산권 보호정책을 위반하여 제 3자의 권리를 침해하거나 침해할 가능성이 있는 경우, 메이커는 이와 관련된 법적 책임을 지며 와디즈의 해당 프로젝트 중단/취소 등의 제한 조치에 응할 것을 확인합니다.']];
    modal(`<div class="m1" style="text-align:left">광고 심사 동의를 진행하고 스토리 작성을 시작해 주세요.</div><div style="text-align:left;max-height:55vh;overflow:auto" class="stack">${items.map((x, i) => `<div class="card" style="padding:0"><label class="chk" style="padding:12px 14px;border-bottom:1px solid var(--line)"><input type="checkbox" class="adck"> ${esc(x[0])}</label><p class="help" style="padding:10px 14px;margin:0;line-height:1.6">${esc(x[1])}</p></div>`).join('')}<label class="chk" style="padding:4px 2px;align-items:flex-start"><input type="checkbox" class="adck"> <span>본인은 스토리 작성에 있어 광고 심사에 대한 설명 및 전문을 제공받고 그 내용을 충분히 이해하였으며, 동의합니다.<br><u class="meta">전문 보기</u></span></label></div><button class="btn btn-fund" id="adgo" disabled>스토리 작성 시작하기</button><button class="btn btn-line" data-close>취소</button>`);
    const go2 = $('#adgo');
    $$('.adck').forEach(c => c.onchange = () => { go2.disabled = !$$('.adck').every(x => x.checked); });
    go2.onclick = () => { draft.adAgree = true; dirty(true); closeModal(); rerender(); };
  });
  $$('[data-openstory]').forEach(b => b.onclick = e => { e.preventDefault(); draft.openStory = '프로젝트 스토리 가져옴'; dirty(true); rerender(); });
  $$('[data-storyopen]').forEach(b => b.onclick = e => {
    e.preventDefault();
    const open = () => { closeModal(); ui._storyOpen = true; rerender(); scrollTo(0, 0); };
    if (ui._guideSeen) return open();
    const G = [['이미지 안에 텍스트를 넣지 말고, 분리해서 작성해 주세요.', ['설명글은 스토리 편집기에서 텍스트로 직접 입력해 주세요.', '특히 가격, 구성품, 배송 조건 등 중요한 정보는 텍스트로 따로 입력해 주세요.'], '왜 분리해서 작성해야 하나요?', ['텍스트로 설명글을 입력해야 와디즈 검색은 물론, 외부 포털 검색에도 잘 노출돼요.', '통이미지로 구성된 스토리는 로딩 속도가 느려 서포터가 상세페이지를 벗어날 확률이 높아요.', '텍스트를 따로 작성하면 가독성이 좋아지고, 펀딩 참여 확률도 높아져요.']],
      ['영상 형식 이미지는 동작을 이해시키기 위한 목적으로만 사용해 주세요.', ['GIF, WebP, MP4와 같이 영상 형식 이미지는 제품 및 서비스의 사용 방법, 동작 등을 이해시키기 위한 용도로만 사용해 주세요.', '영상 형식 이미지 속에 설명을 위한 텍스트는 꼭 제거해 주세요.'], '왜 텍스트가 포함된 영상 형식 이미지를 쓰면 안 되나요?', ['움직이는 이미지에 텍스트가 들어가면, 가독성이 떨어지고 참여율에도 영향을 줄 수 있어요.', '가이드를 지키지 않은 경우, 공개 후 심사 과정에서 수정 요청을 받거나 프로젝트가 일시 중단될 수 있어요.']],
      ['스토리 작성 방법에 대해 더 알고 싶으시다면 아래 영상을 확인해 주세요!', ['와디즈 스토리 기획부터 작성 꿀팁까지 그동안 메이커님이 고민했던 부분들을 모두 설명해 드릴게요.', '글로벌 프로젝트 오픈을 고려하는 메이커님을 위해 글로벌 펀딩을 위한 스토리 꿀팁도 담았어요.'], '영상', ['「와디즈 스토리 A to Z」 — 와디즈 스토리란 · 중요한 이유 · 잘 쓰는 법 (약 14분, 실제 와디즈 화면에서 재생)']]];
    let st = 0;
    const draw = () => { const g = G[st]; modal(`<div class="m1" style="text-align:left">스토리 작성 가이드를 꼭 확인해 주세요!</div><div style="text-align:left"><p style="font-weight:700;margin:0 0 8px"><span style="color:var(--fund)">${st + 1}</span>/3 ${esc(g[0])}</p><ul class="help" style="margin:0 0 10px;padding-left:18px;line-height:1.7">${g[1].map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="hint"><b>${esc(g[2])}</b><br>${g[3].map(x => '· ' + esc(x)).join('<br>')}</div></div><div class="bar" style="justify-content:stretch">${st ? '<button class="btn btn-line" id="gprev" style="width:auto">이전</button>' : ''}<button class="btn btn-fund" id="gnext" style="flex:1">${st < 2 ? '다음' : '스토리 작성 시작하기'}</button></div>`);
      if ($('#gprev')) $('#gprev').onclick = () => { st--; draw(); };
      $('#gnext').onclick = () => { if (st < 2) { st++; draw(); } else { ui._guideSeen = true; open(); } }; };
    draw();
  });
  $$('[data-storyback]').forEach(b => b.onclick = e => { e.preventDefault(); ui._storyOpen = false; rerender(); });
  $$('[data-chk]').forEach(el => el.addEventListener('change', () => { const k = el.dataset.chk; draft[k] = $$(`[data-chk="${k}"]`).filter(x => x.checked).map(x => x.value); dirty(true); }));
  // 조합형 옵션 — 옵션명 · 값(쉼표) → 조합 자동 생성(같은 조합의 옵션가 · 재고는 그대로 이어 받음)
  $$('[data-cn]').forEach(el => el.addEventListener('input', () => { draft.optNames = draft.optNames || []; draft.optNames[+el.dataset.cn] = el.value; dirty(true); }));
  $$('[data-cv]').forEach(el => el.addEventListener('input', () => { draft.optVals = draft.optVals || []; draft.optVals[+el.dataset.cv] = el.value; dirty(true); }));
  $$('[data-combo]').forEach(b => b.onclick = e => { e.preventDefault();
    const N = draft.optNames || [], V = draft.optVals || [];
    const lv = [0, 1, 2].map(i => ({ n: String(N[i] || '').trim(), v: String(V[i] || '').split(/[,，]/).map(x => x.trim()).filter(Boolean) })).filter(x => x.n && x.v.length);
    if (!lv.length) { toast('옵션명과 옵션값을 하나 이상 써 주세요'); return; }
    let rows = [[]]; lv.forEach(x => { rows = rows.flatMap(r => x.v.map(v => r.concat(v))); });
    if (rows.length > 100) { toast('조합이 ' + rows.length + '개예요 — 100개까지만 만들 수 있어요'); return; }
    const old = {}; (draft.options || []).forEach(o => { old[o.name] = o; });
    draft.options = rows.map(r => { const nm = r.join(' / '); const o = old[nm] || {}; return { name: nm, add: num(o.add), stock: num(o.stock), parts: r }; });
    draft.optName = lv.map(x => x.n).join(' / '); draft.optNames = lv.map(x => x.n); draft.optVals = lv.map(x => x.v.join(', '));
    dirty(true); rerender(); toast('조합 ' + rows.length + '개를 만들었어요 — 옵션가 · 재고를 채워 주세요'); });
  $$('[data-row]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
    const k = el.dataset.row, i = +el.dataset.i, c = el.dataset.c;
    draft[k] = draft[k] && draft[k].length ? draft[k] : [{}];
    draft[k][i] = draft[k][i] || {};
    draft[k][i][c] = ['add', 'stock', 'price', 'disc', 'limit'].includes(c) ? num(el.value) : el.value; dirty(true);
    if (k === 'rewards' && c === 'opt') rerender(); // 구성 타입을 바꾸면 그 타입의 입력 칸으로
  }));
  $$('[data-setadd]').forEach(b => b.onclick = e => { e.preventDefault(); const r = draft.rewards[+b.dataset.setadd]; r.sc = Math.min(10, (num(r.sc) || 2) + 1); dirty(true); rerender(); });
  $$('[data-addrow]').forEach(b => b.onclick = e => { e.preventDefault(); const k = b.dataset.addrow; draft[k] = draft[k] && draft[k].length ? draft[k] : [k === 'rewards' ? { badge: '사용 안함', opt: '옵션 없음' } : {}]; draft[k].push(k === 'rewards' ? { badge: '사용 안함', opt: '옵션 없음' } : { name: '', add: 0, stock: 0 }); dirty(true); rerender(); });
  $$('[data-delrow]').forEach(b => b.onclick = e => { e.preventDefault(); const k = b.dataset.delrow; (draft[k] || []).splice(+b.dataset.i, 1); dirty(true); rerender(); });
  $$('[data-delimg]').forEach(b => b.onclick = e => { e.preventDefault(); draft[b.dataset.delimg].splice(+b.dataset.i, 1); dirty(true); rerender(); });
  $$('[data-d7del]').forEach(b => b.onclick = e => { e.preventDefault(); const k = b.dataset.d7del; ensure7(k, +b.dataset.n); const x = draft[k][+b.dataset.i]; const P = [x.url, ...(x.more || [])].filter(Boolean); P.splice(+b.dataset.j, 1); x.url = P[0] || ''; x.more = P.slice(1); dirty(true); rerender(); });
  $$('[data-d7vid]').forEach(el => el.addEventListener('input', () => { const k = el.dataset.d7vid; ensure7(k, +el.dataset.n); draft[k][+el.dataset.i].video = el.value.trim(); dirty(true); }));
  $$('[data-d7alt]').forEach(el => el.addEventListener('input', () => { const k = el.dataset.d7alt; ensure7(k, +el.dataset.n); draft[k][+el.dataset.i].alt = el.value; dirty(true); }));
  $$('input[type=file]').forEach(el => el.addEventListener('change', async () => {
    const files = [...el.files]; if (!files.length) return;
    try {
      for (const f of files) {
        toast('이미지 올리는 중…');
        const url = await uploadImg(f, +el.dataset.w || 1000, !!el.dataset.d7);
        if (el.dataset.img) draft[el.dataset.img] = url;
        if (el.dataset.imgs) { const k = el.dataset.imgs; draft[k] = (draft[k] || []).concat(url).slice(0, k === 'introPics' ? 10 : 9); }
        if (el.dataset.d7) { const k = el.dataset.d7; ensure7(k, +el.dataset.n); const x = draft[k][+el.dataset.i]; const P = [x.url, ...(x.more || [])].filter(Boolean); if (P.length >= 6) { el._cap = 1; break; } P.push(url); x.url = P[0]; x.more = P.slice(1); }
      }
      dirty(true); toast(el._cap ? '구간마다 사진 6장까지예요 — 넘친 사진은 빼고 올렸어요 · 저장을 눌러야 반영됩니다' : '올렸습니다 — 저장을 눌러야 반영됩니다'); el._cap = 0; rerender();
    } catch (e) { toast(e.message); }
  }));
}
function ensure7(k, n) { if (!draft[k] || !draft[k].length) draft[k] = (n === 3 ? SEC3 : SEC7).map(s => ({ sec: s[0], url: '', alt: '' })); }
async function uploadImg(file, maxW, allowGif) {
  if (!/^image\//.test(file.type)) throw new Error('이미지 파일만 올릴 수 있습니다');
  if (file.type === 'image/gif' && allowGif) { // 움직이는 GIF는 그대로(와디즈 기준 2MB)
    if (file.size > 2 * 1024 * 1024) throw new Error('GIF는 2MB까지 올릴 수 있습니다');
    const b64g = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = () => rej(new Error('GIF를 읽지 못했습니다')); fr.readAsDataURL(file); });
    const rg = await api('upload', { token: meMode ? auth.p : tokT(), team: myTeam(), name: file.name, mime: 'image/gif', b64: b64g });
    return rg.url;
  }
  const bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('이미지를 읽지 못했습니다')); im.src = URL.createObjectURL(file); });
  const w = Math.min(maxW, bmp.naturalWidth); const h = Math.round(bmp.naturalHeight * w / bmp.naturalWidth);
  const maxH = allowGif ? 2000 : 6000; // 상세 · 스토리 구간 사진은 가로 860 기준 세로 2,000px까지(한 장에 한 메시지)
  if (h > maxH) throw new Error(`사진이 너무 길어요(세로 ${h.toLocaleString('ko-KR')}px) — 한 장은 세로 ${maxH.toLocaleString('ko-KR')}px까지 · 나눠서 최대 6장으로 올려 주세요`);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(bmp, 0, 0, w, h);
  const b64 = cv.toDataURL('image/jpeg', 0.85).split(',')[1];
  const r = await api('upload', { token: meMode ? auth.p : tokT(), team: myTeam(), name: file.name, mime: 'image/jpeg', b64 });
  return r.url;
}
let isDirty = false;
function dirty(v) { isDirty = v; const s = $('#saveState'); if (s) s.textContent = v ? '저장 안 됨' : '저장됨'; }
window.addEventListener('beforeunload', e => { if (isDirty) { e.preventDefault(); e.returnValue = ''; } });

function missing(secs) {
  const miss = [];
  secs.forEach(([, title, fields]) => fields.forEach(f => {
    if (!f[4] || !shownReq(f)) return; const v = draft[f[0]];
    const empty = f[1] === 'detail7' ? !((v || []).length >= 5 && v.slice(0, 5).every(x => x && x.url && x.alt)) : f[1] === 'detail3' ? !(((v || [])[0] || {}).url && ((v || [])[0] || {}).alt) : f[1] === 'checks' ? (v || []).length < f[5].length : f[1] === 'options' || f[1] === 'rewards' ? !(v || []).length || (v || []).some(x => !x.name) : v === undefined || v === '' || (Array.isArray(v) && !v.length) || v === 0 && f[1] !== 'number';
    if (empty) miss.push(title + ' · ' + f[2]);
  }));
  return miss;
}

// 함께 보면 좋은 상품(넛징) — 개인 페이지 아래에 우리 조 상품 · 내 다른 상품을 카드로 연결 · 공개된 페이지만 · 10개까지 · 고를 때의 이름 · 사진을 그대로 저장
let relCand = null;
async function relMount(site, xk, meI, tm) { // tm = 조 작업 화면(조 상품 · 조 추가 상품) — 없으면 개인 연습
  const box = $('#relBox'); if (!box) return;
  const rel = draft.rel || { msg: '', items: [] };
  const paint = () => {
    const on = new Set((rel.items || []).map(x => x.href));
    box.innerHTML = `<h2 style="font-size:18px;margin:0">🔗 함께 보면 좋은 상품 <small class="meta" style="font-weight:500">선택 · ${tm ? '우리 조' : '내'} 페이지 맨 아래 카드로 노출됨</small></h2>
      <div class="f" style="margin:10px 0 0"><label for="relMsg">권하는 문구</label><input id="relMsg" maxlength="40" value="${esc(rel.msg || '')}" placeholder="예: 산책 갈 때 이것도 함께 챙기세요 👀"></div>
      ${relCand === null ? '<p class="meta">불러오는 중…</p>' : !relCand.length ? (tm ? '<p class="meta">아직 고를 수 있는 상품이 없어요 — 우리 조 다른 상품(강사 공개 뒤)이나 조원 개인 상품(갤러리에 올린 것)이 생기면 여기에 나와요</p>' : '<p class="meta">아직 고를 수 있는 상품이 없어요 — 우리 조 상품(강사 공개 뒤)이나 내 다른 상품을 갤러리에 올리면 여기에 나와요</p>')
        : `<div class="relpick">${relCand.map((c, i) => `<label class="relc${on.has(c.href) ? ' on' : ''}"><input type="checkbox" data-ri="${i}" ${on.has(c.href) ? 'checked' : ''}>${c.thumb ? img(c.thumb, c.title) : '<span class="relph"></span>'}<span class="rt"><small>${esc(c.tag)}</small>${esc(c.title)}</span></label>`).join('')}</div>`}
      <p class="cap" style="margin:6px 0 0">10개까지 · 공개된 페이지만 고를 수 있음 · ${tm ? '저장하고 심사 요청 → 강사가 다시 공개하면 H-마켓 페이지에 반영(미리보기로 먼저 확인)' : '저장하고 갤러리에 다시 올려야 공개 페이지에 반영'}</p>`;
    $('#relMsg').oninput = e => { rel.msg = e.target.value; draft.rel = rel; dirty(true); };
    $$('#relBox [data-ri]').forEach(cb => cb.onchange = () => { const c = relCand[+cb.dataset.ri]; rel.items = (rel.items || []).filter(x => x.href !== c.href);
      if (cb.checked) { if (rel.items.length >= 10) { cb.checked = false; toast('10개까지 고를 수 있어요'); return; } rel.items.push({ href: c.href, title: c.title, thumb: c.thumb, tag: c.tag }); }
      draft.rel = rel; dirty(true); paint(); });
  };
  paint();
  if (relCand === null) {
    try {
      const [ts, tf, gs, gf] = await Promise.all([api('list', { site: 'store' }), api('list', { site: 'fund' }), api('gList', tm ? { ...feedArgs(), site: 'store' } : { token: auth.p, site: 'store' }), api('gList', tm ? { ...feedArgs(), site: 'fund' } : { token: auth.p, site: 'fund' })]);
      const c = [];
      if (tm) { const bt = baseTeam(tm); // 조: 우리 조 다른 상품(H-스토어 ↔ H-펀딩랩 · 조 추가 상품) + 조원 개인 상품(대표 · 추가)
        [[ts, 'store'], [tf, 'fund']].forEach(([r, si]) => (r.items || []).filter(x => baseTeam(x.team) === bt && !(si === site && x.team === tm)).forEach(x => c.push({ href: '#/' + si + '/' + x.team, title: x.title || '', thumb: x.thumb || '', tag: '우리 조 · ' + (si === 'store' ? 'H-스토어' : 'H-펀딩랩') + (x.team !== bt ? ' 추가' : '') })));
        [[gs, 'store'], [gf, 'fund']].forEach(([r, si]) => (r.items || []).filter(x => x.team === bt).forEach(x => c.push({ href: '#/gallery/' + si + '/' + x.pid, title: x.title || '', thumb: x.thumb || '', tag: '조원 ' + x.name + ' · ' + (si === 'store' ? 'H-스토어' : 'H-펀딩랩') + (x.extra ? ' 추가' : '') })));
        relCand = c; if ($('#relBox')) paint(); return; }
      [[ts, 'store'], [tf, 'fund']].forEach(([r, si]) => (r.items || []).filter(x => baseTeam(x.team) === meI.team).forEach(x => c.push({ href: '#/' + si + '/' + x.team, title: x.title || '', thumb: x.thumb || '', tag: '우리 조 · ' + (si === 'store' ? 'H-스토어' : 'H-펀딩랩') + (x.team !== meI.team ? ' 추가' : '') })));
      [[gs, 'store'], [gf, 'fund']].forEach(([r, si]) => (r.items || []).filter(x => x.team === meI.team && x.name === meI.name).forEach(x => {
        const isX = /x\d+$/.test(x.pid); if (si === site && (xk ? x.pid.endsWith(xk) : !isX)) return; // 지금 이 페이지는 빼기
        c.push({ href: '#/gallery/' + si + '/' + x.pid, title: x.title || '', thumb: x.thumb || '', tag: '내 상품 · ' + (si === 'store' ? 'H-스토어' : 'H-펀딩랩') + (isX ? ' 추가' : '') }); }));
      relCand = c;
    } catch (e) { relCand = []; }
    if ($('#relBox')) paint();
  }
}
const relBlock = (rel, pv) => !rel || !(rel.items || []).length ? (pv ? `<div class="sec relbox"><h2>이것도 함께 보세요 👀</h2><div class="qempty">🔗 아직 고른 상품이 없어요 · 등록 화면 맨 아래 '함께 보면 좋은 상품'에서 10개까지 골라 주세요(미리보기에만 보이는 안내)</div></div>` : '') : `<div class="sec relbox"><h2>${esc(rel.msg || '이것도 함께 보세요 👀')}</h2><div class="relrow">${rel.items.map(x => `<a class="card relcard" href="${esc(/^#\//.test(x.href) ? x.href : '#/')}">${x.thumb ? img(x.thumb, x.title) : '<span class="relph"></span>'}<span class="rt"><small>${esc(x.tag || '')}</small>${esc(x.title || '')}</span></a>`).join('')}</div></div>`;
async function vStudio(site, ext, me) {
  meMode = !!me; relCand = null;
  if (me ? !auth.p : !tokT()) return loginPage();
  const meInfo = me ? JSON.parse(ss.get('me') || '{}') : null;
  const base = me ? meInfo.team : myTeam(); if (!base) { go('#/manage'); return; }
  if (ext && (site !== 'store' || base === 'ex' || (me && !/^x/.test(ext)) || (!me && /^x/.test(ext)))) { go(me ? '#/practice' : '#/manage'); return; }
  const tm = ext && !me ? base + ext : base; let exN = me && ext && ext !== 'xnew' ? +ext.slice(1) : 0; // 개인 추가 상품 번호(새로 만들 때 0)
  curSite = site; loading();
  try {
    let row;
    if (me && ext) { const r = exN ? await api('meExLoad', { token: auth.p, n: exN }) : { draft: null }; row = { draft: r.draft, note: '', status: exN ? '추가 상품 ' + exN : '새 추가 상품' }; }
    else if (me) { const r = await api('meLoad', { token: auth.p, site }); row = { draft: r.draft, note: '', status: '비공개 연습' }; }
    else row = (await api('load', { token: tokT(), team: tm, site })).row;
    draft = row.draft || (tm === 'ex' ? JSON.parse(JSON.stringify(site === 'store' ? EX_STORE : EX_FUND)) : {});
    const note = row.note; const status = row.status;
    const secs = ext ? EXTRA_SEC : site === 'store' ? STORE_SEC : FUND_SEC;
    curSec = curSec && (secs.some(s => s[0] === curSec) || (curSec === 'status' && site === 'fund' && !ext)) ? curSec : (site === 'fund' && !ext ? 'status' : secs[0][0]);
    const head = `${site === 'store' ? storeBar() : fundBar()}
      ${me ? `<div class="hint" style="margin-bottom:10px"><b>개인 연습 · 내가 고른 상품</b> — 저장만 하면 나만 봅니다. 빈칸 검사를 통과해 갤러리에 올리면 H-마켓 '개인 상품' 칸에 공개됩니다(조별 상품과 따로 · 밖에서는 이름 가운데 글자 가림).</div>` : ''}
      <div class="lhead"><div><h1 style="font-size:22px">${ext ? '추가 상품 등록(약식)' : site === 'store' ? '상품 등록' : '프로젝트 만들기'}${me ? ' — 연습' : ''}</h1><div class="meta">${me ? esc(meInfo.name) + ' · ' + esc(meInfo.team) + '조' : esc(teamLabel(tm))} · 상태 <span class="pill ${pill(status)}">${esc(status)}</span> · <span id="saveState">저장됨</span></div></div><div class="bar" style="gap:8px;align-items:center"><a class="back" href="${me ? '#/practice' : '#/manage'}">← ${me ? '개인 연습' : '상품관리'}</a></div></div>
      ${note ? `<div class="hint" style="margin-bottom:12px"><b>강사가 돌려준 고칠 곳</b> — ${esc(note)}</div>` : ''}`;
    const actions = (me || tm !== 'ex' ? `<div class="card form" id="relBox" style="margin-top:16px"></div>` : '') + `<div class="card form aic" id="aicBox" style="margin-top:16px"></div>` + `<div class="bar" style="margin-top:16px"><button class="btn btn-line" id="pv">미리보기</button><button class="btn btn-line" id="sv">${site === 'store' ? '임시저장' : '저장'}</button><button class="btn ${site === 'store' ? 'btn-store' : 'btn-fund'}" id="sb">${me ? '빈칸 검사 · 갤러리에 올리기' : site === 'store' ? '저장하기(심사 요청)' : '오픈 예약하기(심사 요청)'}</button></div>
      <p class="cap">※ ${me ? '임시저장(저장)은 나와 강사만 봄 · 빈칸 검사를 통과해 갤러리에 올리면 강사 확인 없이 바로 H-마켓 개인 상품 칸에 공개 · 강사는 문제가 있으면 내릴 수 있음' : ext ? '추가 상품은 약식 — 스마트스토어 메뉴 중 꼭 필요한 칸만 · 11/26 추가 상품 약식 시트를 옮김 · 강사가 확인하고 공개하면 H-스토어 목록에 노출됨(공개 전에는 노출 안 됨)' : '메뉴 이름 · 순서는 ' + (site === 'store' ? '스마트스토어 상품 등록' : '와디즈 프로젝트 만들기') + ' 기준 · 꼬리표 = 판매 구성표에서 옮겨 오는 칸 · 회색 = 연습에서는 입력 안 함 · 강사가 확인하고 공개하면 ' + (site === 'store' ? 'H-스토어' : 'H-펀딩랩') + '에 노출됨'}</p>`;
    const render = () => {
      if (site === 'store') {
        view.innerHTML = head + `<div class="stack st-from">${secs.map(([id, title, fields]) => `<details class="acc" data-sec="${id}" ${curSec === id ? 'open' : ''}><summary>${title}${fields.every(f => f[1] === 'na') ? '<span class="pill p-gray">연습 없음</span>' : ''}</summary><div class="bd">${fields.map(fieldHtml).join('')}</div></details>`).join('')}</div>` + actions;
        $$('details.acc').forEach(d => d.addEventListener('toggle', () => { if (d.open) curSec = d.dataset.sec; }));
      } else {
        const secState = sc => { if (!missing([sc]).length) return '작성 완료'; return sc[2].some(f => { const v = draft[f[0]]; return Array.isArray(v) ? v.some(x => x && (x.url || x.name)) : v !== undefined && v !== '' && v !== 0; }) ? '작성 중' : '작성 전'; };
        const sec = secs.find(s => s[0] === curSec);
        const statusPane = `<div class="card form"><h2 style="font-size:22px">작성 현황</h2><p class="meta" style="margin:0 0 14px">프로젝트를 공개하는 데 필요한 내용을 작성해 주세요. 모든 필수 항목을 작성하면 [오픈 예약하기]로 심사를 요청할 수 있어요.</p>${secs.map(sc => { const st = secState(sc); return `<div class="wzrow"><span class="wzck ${st === '작성 완료' ? 'on' : ''}" aria-hidden="true">✓</span><b>${sc[1]}</b><span class="meta">${st}</span><button class="btn btn-fund sm" data-go="${sc[0]}">작성하기</button></div>`; }).join('')}</div>`;
        view.innerHTML = head + `<div class="studio"><div class="card side"><a href="#" data-sec="status" class="${curSec === 'status' ? 'on' : ''}"><span>작성 현황</span></a>${secs.map(([id, title]) => `<a href="#" data-sec="${id}" class="${id === curSec ? 'on' : ''}"><span>${title}</span></a>`).join('')}</div>
          ${curSec === 'status' ? statusPane : `<div class="card form"><h2 style="font-size:18px">${sec[1]}</h2>${sec[2].map(fieldHtml).join('')}</div>`}</div>` + actions;
        $$('[data-go]').forEach(b => b.onclick = () => { curSec = b.dataset.go; ui._storyOpen = false; render(); });
        $$('.side a').forEach(a => a.onclick = e => { e.preventDefault(); curSec = a.dataset.sec; ui._storyOpen = false; render(); });
      }
      bindForm(render); dirty(isDirty); if (me) relMount(site, ext ? 'x' + exN : '', meInfo); else if (tm !== 'ex') relMount(site, '', null, tm);
      aicMount(secs, site, ext ? exN || 1 : 0, me ? auth.p : tokT(), (me ? 'p' : tm) + site + (ext ? 'x' + exN : ''));
      $('#sv').onclick = () => doSave(false);
      $('#sb').onclick = () => { const m = missing(secs); if (m.length) { modal(`<div class="m1">아직 비어 있는 칸</div><div style="text-align:left;font-size:14px;line-height:1.7">${m.map(x => '· ' + esc(x)).join('<br>')}</div><button class="btn btn-line" data-close>채우러 가기</button>`); return; } if (me) { modal(`<div class="m1">빈칸 없음</div><div class="m2">실제였다면 심사 요청을 할 수 있는 상태입니다. 갤러리에 올리면 H-마켓 '개인 상품' 칸에 공개되어 반 친구 · 지인이 장바구니 · 알림 신청을, 반 친구는 평가까지 남깁니다.</div><div class="bar" style="justify-content:center"><button class="btn btn-line" data-close>나중에</button><button class="btn ${site === 'store' ? 'btn-store' : 'btn-fund'}" id="pub">저장하고 갤러리에 올리기</button></div>`);
          $('#pub').onclick = async () => { $('#pub').disabled = true; try { let pr; if (ext) { const sr = await api('meExSave', { token: auth.p, n: exN, data: draft }); exN = sr.n; pr = await api('meExPublish', { token: auth.p, n: exN, on: true }); } else { await api('meSave', { token: auth.p, site, data: draft }); pr = await api('mePublish', { token: auth.p, site, on: true }); } dirty(false); closeModal(); toast('🎉 갤러리에 올렸어요 — 개인 상품 칸에 공개됐어요'); go('#/gallery/' + site + '/' + pr.pid); } catch (e) { toast(e.message); $('#pub').disabled = false; } };
          return; } doSave(true); };
      $('#pv').onclick = () => pvOpen({ ...draft, alarms: 0 }, tm, site, !me);
    };
    const doSave = async submit => {
      const b = submit ? $('#sb') : $('#sv'); b.disabled = true;
      try {
        if (me && ext) { const r = await api('meExSave', { token: auth.p, n: exN, data: draft }); dirty(false); toast('저장했습니다(비공개)'); if (!exN) { exN = r.n; history.replaceState(null, '', '#/practice/store/x' + r.n); } return; }
        if (me) { await api('meSave', { token: auth.p, site, data: draft }); dirty(false); toast('저장했습니다(비공개)'); return; }
        const r = await api(submit ? 'submit' : 'save', { token: tokT(), team: tm, site, data: draft }); dirty(false); toast(submit ? '심사 요청을 보냈습니다' : '저장했습니다'); if (submit || r.status !== status) vStudio(site, ext);
      }
      catch (e) { if (/입장/.test(e.message)) { logout([me ? 'p' : 't']); toast('다시 입장해 주세요 — 입력한 내용은 이 화면에 남아 있습니다'); } else toast(e.message); }
      finally { b.disabled = false; }
    };
    isDirty = false; ui._storyOpen = false; render();
  } catch (e) { if (/입장/.test(e.message)) { logout([me ? 'p' : 't']); return loginPage(); } view.innerHTML = mgrBar() + errBox(e); }
}

/* ===== 관리자 ===== */
// 강사 메뉴 — 탭 4개(수업 순서): 심사 · 공개(12/8~) · 반응 숫자 · 광고(12/10~) · 발표 평가(12/15)
const adminBar = cur => `<div class="siteBar"><div class="logo">강사</div><nav><a class="back" href="#/my">교육생 화면</a><a class="back" href="#/">H-마켓</a></nav></div><div class="sorttab split atabs">${[['review', '#/admin', '✅ 심사'], ['stats', '#/admin/stats', '📊 반응'], ['ads', '#/admin/ads', '📣 광고'], ['pres', '#/admin/pres', '🎤 발표'], ['rn', '#/admin/rn', '🏬 리뉴얼']].map(x => `<a class="${x[0] === cur ? 'on' : ''}" href="${x[1]}">${x[2]}</a>`).join('')}</div>`;
async function vAdmin(tab = 'review') {
  if (!auth.a) return gate('a', () => vAdmin(tab));
  loading();
  try {
    const { rows, stats, persons = [], ads = [], brought = {}, rateOpen = false, rateFrom = '', hmClosed = false } = await admApi('adminList');
    const gst = (x, si) => { const v = (x.stats || {})[si] || {}; return `${v.lv ? (((v.click || 0) / v.lv * 100).toFixed(1) + '%') : '—'} · ${v.visit || 0} · ♥${v.like || 0} · ${si === 'store' ? v.cart || 0 : v.alarm || 0}${v.out ? `<small class="meta">(외부 ${v.out})</small>` : ''} · ${v.n ? v.avg + '(' + v.n + ')' : '—'}`; };
    const pc = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '—';
    const xs = [...new Set(rows.map(r => r.team).filter(isExtra))];
    const teams = ['ex', ...C.TEAMS.map(t => t.t), ...xs].sort((a, b) => order(a) - order(b));
    const R = (t, s) => rows.find(r => r.team === t && r.site === s) || { status: '작성 전' };
    const tot = teams.reduce((a, t) => { const x = stats[t] || {}; a.sv += x.sv || 0; a.fv += x.fv || 0; a.cart += x.cart || 0; a.alarm += x.alarm || 0; return a; }, { sv: 0, fv: 0, cart: 0, alarm: 0 });
    const cell = (t, s) => { const r = R(t, s); return `<span class="pill ${pill(r.status)}">${esc(r.status)}</span>${r.hasDraft ? ` <button class="btn btn-line sm" data-pv="${t}|${s}">보기</button> <button class="btn ${s === 'store' ? 'btn-store' : 'btn-fund'} sm" data-pub="${t}|${s}">공개</button> <button class="btn btn-line sm" data-fix="${t}|${s}">고칠 곳</button>` : ''}${r.hasPub ? ` <button class="btn btn-line sm" data-down="${t}|${s}">내리기</button>` : ''}${r.note ? `<div class="fixnote">📝 <b>고칠 곳</b> · ${esc(r.note)}</div>` : ''}`; };
    // 개별 심사(12/16) — 정량 50(대표 상품 · 12/8~12/15 · 6개 지표 순위 점수) + 정성 50(반 친구 평가 평균 · 12/16 강사 결정: H-스토어만 · 펀딩랩 평가는 남아도 계산에서 뺌)
    const pqSec = () => {
      if (!persons.length) return '';
      const qual = x => { const o = (x.stats || {}).store || {}; return o.n ? Math.round((+o.avg || 0) * 10) / 10 : 0; };
      const PG = persons.filter(x => x.gStore).length;
      const L = persons.map(x => { const q = x.pq ? x.pq.quant : 0, l = qual(x); return { x, q, l, t: Math.round((q + l) * 10) / 10 }; }).sort((a, b) => b.t - a.t);
      const pc1 = v => Math.round(v * 1000) / 10 + '%';
      const M = [['ctr', '광고<br>CTR', pc1], ['thumb', '썸네일<br>클릭률', pc1], ['visit', '방문', v => Math.round(v * 10) / 10], ['cartRate', '장바구니<br>전환율', pc1], ['alarmRate', '알림 신청<br>전환율', pc1], ['qna', 'Q&A<br>답변율', v => Math.round(v * 100) + '%'], ['ask', 'Q&A<br>질문 수', v => v + '개']];
      return `<div class="sec"><h2>개별 심사(12/16) <small class="meta" style="font-weight:500">정량 50(대표 상품 · 12/8~12/15) + 정성 50(반 친구 평가 · H-스토어만)</small></h2><div class="bar" style="margin:0 0 10px;gap:10px;justify-content:flex-start"><b>반 친구 평가</b> <span class="pill ${rateOpen ? 'p-fund' : 'p-me'}">${rateOpen ? '열림' : '닫힘'}</span><button class="btn ${rateOpen ? 'btn-line' : 'btn-fund'} sm" data-rate="${rateOpen ? '' : 'Y'}" style="width:auto">${rateOpen ? '평가 닫기' : '평가 열기'}</button><span class="meta">${rateFrom ? '처음 연 시각 ' + esc(rateFrom) + ' · 그 전에 남긴 평가는 점수에서 뺌' : '열기 전에는 교육생 화면에 평가 칸 · 현황이 안 보이고 서버도 받지 않음 · 처음 연 시각 전에 남긴 평가는 점수에서 뺌'}</span></div><div class="bar" style="margin:0 0 10px;gap:10px;justify-content:flex-start"><b><span class="shmlogo">AI</span> 쇼미</b> <button class="btn btn-line sm" id="shopB" type="button" style="width:auto">대표 상품 미리 읽기</button><span class="meta" id="shopBs">상세 이미지 속 글자 · 자주 묻는 질문 4개 답을 미리 만들어 두면 교육생이 누를 때 바로 답함 · 14일 상품 확정 뒤 한 번(바뀐 페이지만 다시 읽음 · 페이지당 30초~1분)</span></div><div class="bar" style="margin:0 0 10px;gap:10px;justify-content:flex-start;flex-wrap:wrap"><b>💰 H-머니</b> <button class="btn btn-line sm" id="hmC" type="button" style="width:auto" data-on="${hmClosed ? '' : 'Y'}">${hmClosed ? '다시 열기' : '마감 · 결과 공개'}</button><a class="btn btn-line sm" href="#/hmoney" style="width:auto">결과 보기(강사)</a><button class="btn btn-line sm" id="hmCsv" type="button" style="width:auto">구매 기록 CSV</button><span class="meta">반 친구 평가를 열면 함께 열림 · ${hmClosed ? '<b>마감됨 — 교육생에게 결과 공개 중</b>' : '마감하면 더 못 바꾸고 결과(구매자 수 · 이유 — 이름 없이)가 공개'}</span></div><div class="card tblw"><table><thead><tr><th class="r">순위</th><th>조</th><th>이름</th>${M.map(m => `<th class="r">${m[1]}<br><small>${PW_P[m[0]]}</small></th>`).join('')}<th class="r">정량<br><small>50</small></th><th class="r">정성<br><small>50 · 스토어</small></th><th class="r">합계</th><th class="r">평가 참여<br><small>스토어</small></th></tr></thead><tbody>${L.map((o, i) => `<tr><td class="r num">${i + 1}</td><td>${esc(o.x.team)}조</td><td><b>${esc(o.x.name)}</b></td>${M.map(m => { const p = o.x.pq && o.x.pq.pts[m[0]]; return `<td class="r num">${p ? `<b>${p.pt}</b><br><small class="meta">${p.v > 0 ? m[2](p.v) + ' · ' + p.rank + '위' : '기록 없음'}</small>` : '—'}</td>`; }).join('')}<td class="r num"><b>${o.q}</b></td><td class="r num"><b>${o.l}</b></td><td class="r num"><b>${o.t}</b></td><td class="r num">${o.x.ratedS == null ? '<small class="meta">서버 배포 후</small>' : o.x.ratedS} / ${PG - (o.x.gStore ? 1 : 0)}</td></tr>`).join('')}</tbody></table></div><p class="cap">※ 정성 = H-스토어 대표 상품이 받은 반 친구 평가 평균(H-펀딩랩 평가는 점수에 넣지 않음) · ※ 평가 참여 = 내가 평가한 반 친구 H-스토어 대표 상품 수 / 평가할 수(전체 H-스토어 대표 상품 − 내 페이지) · ※ 정량 = 7개 지표를 반 전체 순위로 매겨 지표 배점(머리글 숫자)까지 · 1위 = 배점 전부 → 꼴찌로 갈수록 줄어듦 · 기록이 0이면 0점 · Q&A 질문 수 = 내가 질문한 서로 다른 상품 수(12/15까지) · 대표 상품(H-스토어 1 · H-펀딩랩 1)만 · 추가 상품의 방문 · 장바구니 · Q&A · 광고는 빠짐 · 12/8~12/15 집계 · 정성 = 반 친구 평가(50점 배점) 평균 — H-스토어 · H-펀딩랩 둘 다 있으면 두 평균의 평균 · 12/5 전에 100점 배점으로 남긴 평가는 반으로 계산</p></div>`;
    };
    const T = {
      review: `<div class="kpi"><div class="card"><div class="l">공개 (스토어 · 펀딩랩)</div><div class="v num">${rows.filter(r => r.site === 'store' && r.hasPub).length} · ${rows.filter(r => r.site === 'fund' && r.hasPub).length}</div></div>
      <div class="card"><div class="l">심사 요청</div><div class="v num">${rows.filter(r => r.status === '심사 요청').length}</div></div></div>
      <div class="sec"><h2>심사 · 공개</h2><div class="card tblw"><table><thead><tr><th>조</th><th>H-스토어</th><th>H-펀딩랩</th></tr></thead><tbody>${teams.map(t => `<tr><td><b>${esc(teamLabel(t))}</b> ${esc(isExtra(t) ? ((R(t, 'store').draft || {}).name || '') : (teamInfo(t) || {}).n || '')}</td><td>${cell(t, 'store')}</td><td>${isExtra(t) ? '<span class="meta">추가 상품은 H-스토어만</span>' : cell(t, 'fund')}</td></tr>`).join('')}</tbody></table></div></div>`,
      stats: `<div class="sec"><h2>H-마켓 일별 추정 매출 <small class="meta" style="font-weight:500">강사만 보여요 · 교육생 화면의 추정 매출을 날짜별로 · 마켓 입장 기준 구매 전환율</small></h2><div id="sdBox"><button class="btn btn-line" id="sdBtn">불러오기</button> <small class="meta" id="sdSt"></small></div></div>
      <div class="kpi"><div class="card"><div class="l">장바구니 담기 전환율(전체)</div><div class="v num">${pc(tot.cart, tot.sv)}</div></div>
      <div class="card"><div class="l">알림 신청 전환율(전체)</div><div class="v num">${pc(tot.alarm, tot.fv)}</div></div></div>
      ${[['store', 'H-스토어', '장바구니', 'cart', 'sv', 'slike', 'sclick'], ['fund', 'H-펀딩랩', '알림 신청', 'alarm', 'fv', 'flike', 'fclick']].map(([si, nm, rl, rk, vk, lk, ck]) => { const lv = (stats._lv || {})[si] || 0; return `<div class="sec"><h2>${nm} 조별 반응 <small class="meta" style="font-weight:500">목록 방문 ${lv}명</small></h2><div class="card tblw"><table><thead><tr><th>조</th><th class="r">썸네일 클릭</th><th class="r">클릭률</th><th class="r">상세 방문</th><th class="r">♥</th><th class="r">${rl}</th><th class="r">전환율</th></tr></thead><tbody>
      ${teams.map(t => { const x = stats[t] || {}; return `<tr><td>${esc(teamLabel(t))}</td><td class="r num">${x[ck] || 0}</td><td class="r num"><b>${pc(x[ck] || 0, lv)}</b></td><td class="r num">${x[vk] || 0}</td><td class="r num">${x[lk] || 0}</td><td class="r num">${x[rk] || 0}</td><td class="r num"><b>${pc(x[rk] || 0, x[vk] || 0)}</b></td></tr>`; }).join('')}
      </tbody></table></div></div>`; }).join('')}
      <p class="cap">※ 클릭률 = 썸네일 클릭 ÷ 목록 방문(목록에서 그 조 카드를 누른 사람 비율 · 썸네일 · 상품명 · 가격의 힘) · 상세 방문 = 상세페이지를 연 사람(목록 클릭 + 공유 링크 · 광고로 바로 들어온 사람) · 전환율 = ${'장바구니(알림 신청) ÷ 상세 방문'} · ♥ = 좋아요(취소하면 빠짐) · 모두 한 사람 한 번씩 셈</p>
      <div class="sec"><h2>채널별 <small class="meta" style="font-weight:500">상세 방문 / 반응(장바구니 + 알림 신청)</small></h2><div class="card tblw"><table><thead><tr><th>조</th><th>채널별</th></tr></thead><tbody>${teams.map(t => { const x = stats[t] || {}; const chs = Object.entries(x.ch || {}).map(([c, v]) => `${esc(c)} ${v.sv + v.fv}/${v.cart + v.alarm}`).join(' · '); return `<tr><td>${esc(teamLabel(t))}</td><td class="meta">${chs || '—'}</td></tr>`; }).join('')}</tbody></table></div><p class="cap">※ 반응은 그 브라우저가 그 조 페이지에 들어온 경로로 나눔(브라우저 번호가 없는 예전 기록은 공유 링크 기준 · 나머지는 직접) · 원본 기록은 구글 시트 목록방문 · 썸네일클릭 · 방문 · 좋아요 · 장바구니 · 알림신청 탭 · 12/14 중간 집계 · 12/15 심사 근거</p></div>
      <div class="sec"><h2>개인 연습 <small class="meta" style="font-weight:500">각자 고른 상품 · ${persons.length}명 · 갤러리 H-스토어 ${persons.filter(x => x.gStore).length} · H-펀딩랩 ${persons.filter(x => x.gFund).length} · <a href="#/gallery/store">개인 갤러리 →</a></small></h2>${persons.length ? `<div class="card tblw"><table><thead><tr><th>조</th><th>이름</th><th class="r">Q&A 질문<br><small>상품 수 · 질문 수</small></th><th>H-스토어</th><th class="r">클릭률 · 방문 · ♥ · 장바구니 · 평가</th><th>H-펀딩랩</th><th class="r">클릭률 · 방문 · ♥ · 알림 · 평가</th><th>추가 상품<br><small>개수 · 공개</small></th><th>수정 시각</th></tr></thead><tbody>${persons.slice().sort((a, b) => order(a.team) - order(b.team) || a.name.localeCompare(b.name, 'ko')).map(x => `<tr><td>${esc(x.team)}조</td><td><b>${esc(x.name)}</b></td><td class="r num">${(x.asked || {}).n ? `<b>${x.asked.pages}</b> <small class="meta">· ${x.asked.n}</small>` : '—'}</td><td>${x.store ? `${x.gStore ? `<span class="pill p-store">공개 중</span> <button class="btn btn-line sm" data-moff="${esc(x.team)}|${esc(x.name)}|store">내리기</button> ` : ''}<button class="btn btn-line sm" data-mpv="${esc(x.team)}|${esc(x.name)}|store">보기</button>` : '<span class="meta">—</span>'}</td><td class="r num">${gst(x, 'store')}</td><td>${x.fund ? `${x.gFund ? `<span class="pill p-fund">공개 중</span> <button class="btn btn-line sm" data-moff="${esc(x.team)}|${esc(x.name)}|fund">내리기</button> ` : ''}<button class="btn btn-line sm" data-mpv="${esc(x.team)}|${esc(x.name)}|fund">보기</button>` : '<span class="meta">—</span>'}</td><td class="r num">${gst(x, 'fund')}</td><td>${(x.extras || []).length ? `${x.extras.length} · ${x.extras.filter(e => e.on).length} <button class="btn btn-line sm" data-exm="${esc(x.team)}|${esc(x.name)}">관리</button>` : '<span class="meta">—</span>'}</td><td class="meta">${esc(x.updated || '')}</td></tr>`).join('')}</tbody></table></div><p class="cap">※ Q&A 질문 = 나로 입장해서 다른 조 · 친구 상품에 남긴 질문(상품 수 = 서로 다른 상품 · 한 상품에 몰아 쓴 건 1 · 지운 질문 제외 · 8글자 이상만 등록) · 보기 = 저장된 연습본 · (외부 n) = 반 밖 지인이 누른 장바구니 · 알림 수 · 평가 = 반 친구 평균(평가한 사람 수) · 누가 몇 점을 줬는지 · 한 줄 의견은 시트 '개인평가' 탭 · 본인 번호를 잊은 교육생은 시트 '개인' 탭 그 줄 번호 칸을 지우면 다음 입장 때 반 비밀번호와 함께 새로 정함</p>` : '<p class="meta">아직 개인 연습 칸을 만든 사람이 없습니다.</p>'}</div>${pqSec()}`,
      ads: `${(() => { // 조별 유입(12/14 사용자) — 지인 링크(by)로 들어온 서로 다른 지인 수 · 조 광고 + 조원 개인 광고 합계 · 확인된 반복 접속은 빠진 숫자
        const TT = C.TEAMS.map(t => t.t); const isT = (o, t) => o === t || o.indexOf(t + '|') === 0;
        const L = TT.map(t => { const tl = +brought[t] || 0; const pl = Object.keys(brought).filter(k => k.indexOf(t + '|') === 0).reduce((a, k) => a + (+brought[k] || 0), 0); const A = ads.filter(a => isT(String(a.owner), t)); const m = A.reduce((o, a) => { const x = adMetrics(a.stats), f = adMetrics(a.stats, 'f'); o.imp += x.imp; o.click += x.click; o.conv += x.conv; o.fconv += f.conv; return o; }, { imp: 0, click: 0, conv: 0, fconv: 0 }); return { t, tl, pl, sum: tl + pl, n: A.length, m }; }).sort((a, b) => b.sum - a.sum || b.m.fconv - a.m.fconv || order(a.t) - order(b.t));
        return `<div class="sec"><h2>조별 유입 <small class="meta" style="font-weight:500">지인 링크로 들어온 지인 · 조 광고 + 조원 개인 광고</small></h2><div class="card tblw"><table><thead><tr><th>순위</th><th>조</th><th class="r">조 링크</th><th class="r">개인 링크</th><th class="r">지인 합계</th><th class="r">광고 수</th><th class="r">노출</th><th class="r">클릭</th><th class="r">클릭률</th><th class="r">전환</th><th class="r">전환율</th><th class="r">그중 지인 전환</th></tr></thead><tbody>${L.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(teamLabel(x.t))}</b> <small class="meta">${esc((teamInfo(x.t) || {}).n || '')}</small></td><td class="r num">${x.tl}</td><td class="r num">${x.pl}</td><td class="r num"><b>${x.sum}</b></td><td class="r num">${x.n}</td><td class="r num">${x.m.imp}</td><td class="r num">${x.m.click}</td><td class="r num">${adPct(x.m.click, x.m.imp)}</td><td class="r num">${x.m.conv}</td><td class="r num">${adPct(x.m.conv, x.m.click)}</td><td class="r num">${x.m.fconv}</td></tr>`).join('')}</tbody></table></div><p class="cap">※ 클릭률 = 클릭 ÷ 노출 · 전환율 = 전환 ÷ 클릭 · 지인 = 조 · 개인이 보낸 H-피드 링크(주소 끝 by=…)로 들어와 광고를 본 서로 다른 브라우저 수 · 링크를 보낸 횟수는 기록되지 않음 · 확인된 반복 접속 · 자동 보류는 빠진 숫자 · 개인별은 아래 광고 표에서</p></div>`; })()}<div class="sec"><h2>광고 연습 <small class="meta" style="font-weight:500">${ads.length}개 · 진행 ${ads.filter(a => a.on).length} · <a href="#/feed">피드 →</a></small></h2>${ads.length ? (() => { const M = ads.map(a => ({ a, m: adMetrics(a.stats) })); const best = (f, low) => { const c = M.filter(x => f(x) !== null); if (!c.length) return '—'; c.sort((p, q) => low ? f(p) - f(q) : f(q) - f(p)); const top = c.filter(y => f(y) === f(c[0])); return top.map(x => esc(x.a.owner.replace('|', '조 ') + (x.a.owner.includes('|') ? '' : '조')) + ' · ' + esc(x.a.title)).join('<br>'); }; return `<div class="kpi"><div class="card"><div class="l">CTR 1등 <small class="meta">(노출 20회 이상)</small></div><div class="v" style="font-size:14px">${best(x => x.m.imp >= 20 ? x.m.click / x.m.imp : null)}</div></div><div class="card"><div class="l">CVR 1등 <small class="meta">(클릭 5회 이상)</small></div><div class="v" style="font-size:14px">${best(x => x.m.click >= 5 ? x.m.conv / x.m.click : null)}</div></div><div class="card"><div class="l">CPA 1등 <small class="meta">(전환당 비용 · 낮을수록 · 클릭 5회 이상)</small></div><div class="v" style="font-size:14px">${best(x => x.m.conv && x.m.click >= 5 ? x.m.cpa : null, true)}</div></div><div class="card"><div class="l">노출 1등</div><div class="v" style="font-size:14px">${best(x => x.m.imp || null)}</div></div></div>
        <div style="display:flex;justify-content:flex-end;margin:6px 0"><label class="meta" style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" id="adsplit"> 반 친구 · 지인 나눠 보기</label></div><div class="card tblw adtbl"><table><thead><tr><th>주인</th><th>광고</th><th class="r">노출</th><th class="r">클릭</th><th class="r">CTR</th><th class="r">전환</th><th class="r">CVR</th><th class="r">지출(가정)</th><th class="r">CPA(가정)</th></tr></thead><tbody>${M.sort((p, q) => order(p.a.owner.split('|')[0]) - order(q.a.owner.split('|')[0])).map(({ a, m }) => `<tr><td>${esc(a.owner.includes('|') ? a.owner.replace('|', '조 ') : a.owner + '조')}</td><td><b>${esc(a.title)}</b> <small class="meta">${a.site === 'store' ? 'H-스토어' : 'H-펀딩랩'}${+a.x ? ' · 추가 상품 ' + a.x + '(참고)' : ''} · ${a.on ? '진행' : '중지'}</small></td><td class="r num">${m.imp}</td><td class="r num">${m.click}</td><td class="r num">${m.ctr}</td><td class="r num">${m.conv}</td><td class="r num">${m.cvr}</td><td class="r num">${won(m.cost)}</td><td class="r num">${m.cpa ? won(m.cpa) : '—'}</td></tr>${[['c', '반 친구'], ['f', '지인']].map(([w, lb]) => { const n = adMetrics(a.stats, w); return `<tr class="adsub"><td></td><td class="meta" style="padding-left:18px">└ ${lb}</td><td class="r num">${n.imp}</td><td class="r num">${n.click}</td><td class="r num">${n.ctr}</td><td class="r num">${n.conv}</td><td class="r num">${n.cvr}</td><td class="r num">${won(n.cost)}</td><td class="r num">${n.cpa ? won(n.cpa) : '—'}</td></tr>`; }).join('')}`).join('')}</tbody></table></div><p class="cap">※ CTR = 클릭 ÷ 노출 · CVR = 전환 ÷ 클릭 · 지출 = 노출 × 10원(모든 광고 같은 단가 — CPM 10,000원) · CPA = 지출 ÷ 전환(장바구니 · 알림 신청)<br>※ 용어 — CTR(Click-Through Rate, 클릭률) / CVR(Conversion Rate, 전환율) / CPM(Cost Per Mille, 노출 1,000회당 비용) / CPA(Cost Per Action, 전환 1건당 비용)</p>
        <p class="cap">※ 현대 프로젝트2는 CTR · CPA · CVR · CPM 각 1등 — 여기서는 CPM이 가정 단가로 모두 같아(10,000원) 노출 수로 대신 · 원본은 시트 '광고' · '광고기록' 탭</p>`; })() : '<p class="meta">아직 만든 광고가 없습니다.</p>'}</div>`,
    };
    view.innerHTML = adminBar(tab) + T[tab];
    const act = async (key, status, note) => { const [team, site] = key.split('|'); try { await api('adminSet', { token: auth.a, team, site, status, note }); toast(status + ' 완료'); vAdmin(); } catch (e) { toast(e.message); } };
    $$('[data-pub]').forEach(b => b.onclick = () => act(b.dataset.pub, '공개'));
    $$('[data-down]').forEach(b => b.onclick = () => { modal(`<div class="m1">공개를 내릴까요?</div><div class="m2">H-마켓 목록에서 사라지고 작성본은 남습니다.</div><div class="bar" style="justify-content:center"><button class="btn btn-line" data-close>취소</button><button class="btn btn-fund" id="yes">내리기</button></div>`); $('#yes').onclick = () => { closeModal(); act(b.dataset.down, '내리기'); }; });
    $$('[data-fix]').forEach(b => b.onclick = () => { modal(`<div class="m1">고칠 곳 한 줄</div><div class="f" style="text-align:left"><textarea id="note" maxlength="300" placeholder="예: 판매 구성 이미지의 첫 판매 가격이 판매 구성표와 다름">${esc((R(...b.dataset.fix.split('|')).note) || '')}</textarea></div><div class="bar" style="justify-content:center"><button class="btn btn-line" data-close>취소</button><button class="btn btn-fund" id="yes">보내기</button></div>`); $('#yes').onclick = () => { const n = $('#note').value.trim(); if (!n) { toast('고친 걸 확인했으면 「공개」를 누르세요 — 공개하면 고칠 곳이 자동으로 지워져요'); return; } closeModal(); act(b.dataset.fix, '고칠 곳', n); }; });
    $$('[data-exm]').forEach(b => b.onclick = () => { const [t, n] = b.dataset.exm.split('|'); const P = persons.find(x => x.team === t && x.name === n) || {};
      const draw = () => { modal(`<div class="m1">${esc(t)}조 ${esc(n)} · 추가 상품</div><div style="text-align:left;font-size:14px;line-height:1.9">${(P.extras || []).map(e => `${e.n}. ${esc(e.title || '(이름 없음)')} — ${e.on ? `<b>공개 중</b> <button class="btn btn-line sm" data-exo="${e.n}">내리기</button>` : '<span class="meta">작성 중</span>'}`).join('<br>')}</div><button class="btn btn-line" data-close>닫기</button>`);
        $$('[data-exo]').forEach(z => z.onclick = async () => { try { await api('adminExOff', { token: auth.a, team: t, name: n, n: +z.dataset.exo }); (P.extras.find(e => e.n === +z.dataset.exo) || {}).on = false; toast('내렸어요'); draw(); } catch (e) { toast(e.message); } }); }; draw(); });
    $$('[data-moff]').forEach(b => b.onclick = () => { const [t, n, si] = b.dataset.moff.split('|');
      modal(`<div class="m1">${esc(t)}조 ${esc(n)}의 ${si === 'store' ? 'H-스토어' : 'H-펀딩랩'} 개인 페이지를 내릴까요?</div><div class="m2">H-마켓 '개인 상품' 칸에서 바로 사라져요 · 저장본은 그대로 남아 교육생이 고쳐서 다시 올릴 수 있어요</div><div class="bar" style="justify-content:center;gap:8px"><button class="btn btn-line" data-close style="width:auto">취소</button><button class="btn btn-store" id="moffGo" style="width:auto">내리기</button></div>`);
      $('#moffGo').onclick = async () => { try { await api('adminPersonOff', { token: auth.a, team: t, name: n, site: si }); closeModal(); toast('내렸어요 — 교육생에게 고칠 점을 알려 주세요'); vAdmin(tab); } catch (e) { toast(e.message); } }; });
    $$('[data-mpv]').forEach(b => b.onclick = async () => { const [t, n, s] = b.dataset.mpv.split('|'); try { const { peers } = await api('peers', { token: auth.a, team: t, site: s }); const x = peers.find(y => y.name === n); const d = { ...((x && x.draft) || {}), alarms: 0 }; modal(`<div class="m2" style="margin-bottom:8px">개인 연습 · ${esc(t)}조 ${esc(n)} · 비공개</div><div style="text-align:left;max-height:75vh;overflow:auto">${s === 'store' ? storeDetail(d, t, true) : fundDetail(d, t, true)}</div><button class="btn btn-line" data-close>닫기</button>`).querySelector('.modal').classList.add('wide'); bindGallery(); } catch (e) { toast(e.message); } });
    if ($('#sdBtn')) $('#sdBtn').onclick = async () => { const b = $('#sdBtn'), st = $('#sdSt'); b.disabled = true; st.textContent = '불러오는 중…'; // 12/16 — H-마켓 일별 추정 매출(강사만)
      try { const r = await api('salesDaily', { token: auth.a }); const L = r.days || [], nf = n => (+n || 0).toLocaleString('ko-KR'), p1 = (a, c) => c ? (a / c * 100).toFixed(1) + '%' : '—', md = d => +d.slice(5, 7) + '/' + +d.slice(8, 10) + '(' + '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()] + ')';
        const T = L.reduce((a, x) => { ['traffic', 'orders', 'sales', 'entries', 'buyers'].forEach(k => { a[k] += +x[k] || 0; }); return a; }, { traffic: 0, orders: 0, sales: 0, entries: 0, buyers: 0 });
        const row = (lb, x, bold) => `<tr${bold ? ' style="font-weight:700;border-top:2px solid var(--line,#CDD2D9)"' : ''}><td>${lb}</td><td class="r num">${nf(x.traffic)}</td><td class="r num">${nf(x.orders)}</td><td class="r num"><b>${p1(x.orders, x.traffic)}</b></td><td class="r num">${x.orders ? won(Math.round(x.sales / x.orders)) : '—'}</td><td class="r num"><b>${won(x.sales)}</b></td><td class="r num">${nf(x.entries)}</td><td class="r num">${nf(x.buyers)}</td><td class="r num"><b>${p1(x.buyers, x.entries)}</b></td></tr>`;
        $('#sdBox').innerHTML = `<div class="card tblw"><table><thead><tr><th>날짜</th><th class="r">트래픽<br><small class="meta">상세 방문</small></th><th class="r">주문</th><th class="r">전환율<br><small class="meta">주문 ÷ 트래픽</small></th><th class="r">객단가</th><th class="r">추정 매출</th><th class="r">마켓 입장<br><small class="meta">사람</small></th><th class="r">산 사람</th><th class="r">구매 전환율<br><small class="meta">산 사람 ÷ 입장</small></th></tr></thead><tbody>${L.map(x => row(md(x.day), x)).join('')}${row('합계', T, 1)}</tbody></table></div><p class="cap">※ ${esc(r.at || '')} 기준 · 트래픽 · 주문 · 추정 매출은 교육생 화면 'H-마켓 추정 매출'과 같은 규칙(날짜별 합 = 화면 합계) · 주문은 처음 담은(신청한) 날에 셈<br>※ 마켓 입장 = 그날 H-마켓에 들어온 서로 다른 사람(목록을 연 사람 + 카톡 · 광고 링크로 상세에 바로 들어온 사람 · 같은 브라우저는 하루 1번) · 산 사람 = 그날 장바구니 · 알림 신청이 주문으로 잡힌 서로 다른 사람<br>※ 반 친구가 개인 갤러리에 나로 입장해 보면 이름으로 따로 세어, 같은 사람이 하루 두 번 잡힐 수 있음 → 구매 전환율은 실제보다 조금 낮게 나올 수 있음 · 합계의 입장 · 산 사람은 날마다 센 수를 더한 값(사람 × 날)</p>`; }
      catch (e) { st.textContent = /알 수 없는 요청/.test(e.message) ? '서버(Code.gs)를 새 버전으로 배포하면 보여요' : e.message; b.disabled = false; } };
    if ($('#adsplit')) $('#adsplit').onchange = e => document.querySelector('.adtbl').classList.toggle('split', e.target.checked);
    if ($('#hmC')) $('#hmC').onclick = async () => { const b = $('#hmC'); const on = b.dataset.on === 'Y'; if (on && !confirm('H-머니를 마감할까요? 마감하면 교육생이 더 못 바꾸고 결과가 공개돼요.')) return; b.disabled = true; try { await api('hmClose', { token: auth.a, on: on ? 'Y' : 'N' }); toast(on ? 'H-머니 마감 — 결과 공개' : 'H-머니 다시 열기'); route(); } catch (e) { toast(e.message); b.disabled = false; } };
    if ($('#hmCsv')) $('#hmCsv').onclick = async () => { try { const R = await api('hmResult', { token: auth.a }); const L = [['시각', '산 사람', '조', '이름', '상품명', '가격', '종류', '이유', '취소']].concat(R.log || []); const csv = '\ufeff' + L.map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n'); const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const x = document.createElement('a'); x.href = u; x.download = 'H머니_구매기록.csv'; document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); } catch (e) { toast(e.message); } };
    if ($('#shopB')) $('#shopB').onclick = async () => { const b = $('#shopB'), st = $('#shopBs'); b.disabled = true; let errs = [];
      try { for (let n = 0; n < 40; n++) { st.textContent = '읽는 중… (창을 닫지 마세요)'; const r = await api('shopBuild', { token: auth.a }); if (r.nokey) { st.textContent = '설정 탭에 GEMINI_KEY가 없어요'; return; } errs = errs.concat(r.errs || []); st.textContent = `준비 ${r.total - r.left} / ${r.total}` + (r.left ? ' · 이어서 읽는 중…' : ' · 모두 준비됨') + (errs.length ? ' · 못 읽은 곳: ' + errs.slice(-3).join(' / ') : ''); if (!r.left || (!r.done && (r.errs || []).length)) break; } }
      catch (e) { st.textContent = e.message; } finally { b.disabled = false; } };
    $$('[data-rate]').forEach(b => b.onclick = async () => { try { await api('rateOpen', { token: auth.a, on: b.dataset.rate }); toast(b.dataset.rate ? '📝 반 친구 평가를 열었어요' : '반 친구 평가를 닫았어요'); vAdmin(tab); } catch (e) { toast(e.message); } });
    $$('[data-pv]').forEach(b => b.onclick = () => { const [t, s] = b.dataset.pv.split('|'); const r = R(t, s); pvOpen({ ...(r.draft || {}), alarms: 0 }, t, s, true, true); });
  } catch (e) { if (/입장/.test(e.message)) { sessionStorage.removeItem('tok_a'); return gate('a', () => vAdmin(tab)); } view.innerHTML = errBox(e); }
}


/* ===== H-피드 · H-광고 관리자 — 광고 연습(메타 시뮬레이션) =====
 * H-피드: 인스타그램 피드처럼 광고만 보는 곳 — 우리 반 + 지인(입장 없이 · 브라우저 표시로 중복 막음)
 * H-광고 관리자: 메타 광고 관리자 3단계(캠페인 → 광고 세트 → 광고)를 같은 이름 · 순서로 — 조 · 개인 입장권
 * 현대 일경험 프로젝트2 규격(1:1 · 4:5 · 기본 문구 1~2문장 · 제목 25자 안팎 · 광고 5개) · 실제 집행 · 결제 없음
 * 노출 · 클릭 · 전환은 실제 반응, 비용 · CPM · CPA는 가상 단가(가정 — 노출 1회 10원 = CPM 10,000원) */
const AD_CPM = 10000;
const AD_BANDS = ['18~24', '25~34', '35~44', '45~54', '55~64', '65+'];
const AD_AGEOPT = Array.from({ length: 48 }, (_, k) => 18 + k);
const AD_INTS = ['패션', '뷰티', '헤어케어', '식품', '홈 · 리빙', '주방', '육아', '운동 · 아웃도어', '반려동물', '가전 · 디지털', '여행', '건강'];
const AD_CTA = ['더 알아보기', '지금 구매하기', '쇼핑하기', '알림 받기', '신청하기'];
const AD_GOALS = [['인지도', '도달 극대화', 1], ['트래픽', '링크 클릭수 극대화', 1], ['참여', '', 0], ['잠재 고객', '', 0], ['앱 홍보', '', 0], ['판매', '전환수 극대화', 1]];
const adPct = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '—';
const adMetrics = (x, who) => { x = x || {}; const f = who === 'f', c = who === 'c'; const imp = f ? x.fimp || 0 : c ? (x.imp || 0) - (x.fimp || 0) : x.imp || 0; const click = f ? x.fclick || 0 : c ? (x.click || 0) - (x.fclick || 0) : x.click || 0; const conv = f ? x.fconv || 0 : c ? (x.conv || 0) - (x.fconv || 0) : x.conv || 0; const cost = Math.round(imp * AD_CPM / 1000); return { imp, click, conv, ctr: adPct(click, imp), cvr: adPct(conv, click), cost, cpm: imp ? AD_CPM : 0, cpa: conv ? Math.round(cost / conv) : 0 }; };
// 기기 종류(12/8) — 브라우저 종류 · 화면 크기 등으로 만든 짧은 값(개인 정보 아님) · 한 사람이 새 창을 반복하면 같은 값이 줄줄이 찍힘
const devKind = () => { try { const n = navigator, sc = screen; const s = [n.userAgent, sc.width + 'x' + sc.height, window.devicePixelRatio, n.language, n.hardwareConcurrency || '', n.maxTouchPoints || '', sc.colorDepth].join('|'); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); } catch (e) { return ''; } };
const anonId = () => { let a = ''; try { a = localStorage.getItem('hanon') || ''; if (!a) { a = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('hanon', a); } } catch (e) { a = ss.get('hanon') || (Math.random().toString(36).slice(2, 10) + Date.now().toString(36)); ss.set('hanon', a); } return a.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24); };
const feedArgs = () => ({ token: viewTok(), anon: anonId(), dk: devKind(), by: ss.get('feedby') || '' });
const isFriend = () => !viewTok();
// 광고를 누르고 들어온 페이지에서 장바구니 · 구매 · 알림 신청 → 그 광고의 전환
function adConv() { const id = ss.get('adref:' + location.hash); if (!id) return; sessionStorage.removeItem('adref:' + location.hash); api('adEvent', { ...feedArgs(), id, kind: 'conv' }).catch(() => {}); }
const feedBar = () => `<div class="siteBar fdbar"><a class="logo ig" href="#/feed">H-피드</a><nav>${viewTok() ? '<a class="back" href="#/ads">광고 관리자</a><a class="back" href="#/my">교육생</a>' : ''}<a class="back" href="#/">H-마켓</a></nav></div>`;
const adsBar = () => `<div class="siteBar adbar"><a class="logo mt" href="#/ads"><b>H-</b>광고 관리자</a><nav><a class="back" href="#/feed">H-피드 보기</a><a class="back" href="#/my">교육생</a><a class="back" href="#/">H-마켓</a></nav></div>`;
const adCard = (a, preview) => `<article class="igpost" data-ad="${esc(a.id || '')}">
  <div class="ighd"><span class="igav">${esc((a.brand || '?').replace(/[^가-힣A-Za-z0-9]/g, '').slice(0, 1) || '?')}</span><div><b>${esc(a.brand || '')}</b><small>광고${a.ex ? ' · 예시' : ''}</small></div><span class="igdots">···</span></div>
  <div class="igimg" style="aspect-ratio:${a.fmt === '4:5' ? '4/5' : '1/1'}">${a.img ? img(a.img, a.title || '광고 이미지', 'cover') : '<span class="meta">미디어(이미지)</span>'}</div>
  <a class="igcta ${a.site === 'fund' ? 'fd' : 'st'}" href="${preview ? '#' : esc(a.land || '#')}" data-adclick="${esc(a.id || '')}"><span><b>${esc(a.title || '제목')}</b>${a.desc ? `<small>${esc(a.desc)}</small>` : ''}</span><em>${esc(a.cta || '더 알아보기')} ›</em></a>
  <div class="igact"><button type="button" class="adlk" aria-label="좋아요"${preview ? ' tabindex="-1"' : ''}>♡</button> &nbsp;💬 &nbsp;➤</div>
  <p class="igtxt"><b>${esc(a.brand || '')}</b> ${esc(a.text || '기본 문구')}</p></article>`;
// H-피드 — '오늘의 나(고객 역할)'를 고르면 그 타깃 광고만 노출됨 · 지인도 입장 없이
// 예시 광고(하루온 텀블러) — 늘 피드 맨 뒤에 · 눌러도 집계 없음 · H-스토어 예시 상품으로 연결
const EX_AD = { id: 'EX', ex: true, site: 'store', fmt: '4:5', img: 'img/ex/ad_ex.jpg?v=2', brand: '예시 — 하루온 키친', title: '보온 보냉 텀블러 2개 세트', desc: '첫 판매 가격 · 무료배송', cta: '지금 구매하기', text: '출근길에 담은 커피가 점심까지 따뜻해요. 둘이 하나씩 각자 색으로 들고 나가세요.', land: '#/store/ex', ageMin: 25, ageMax: 44, gender: '전체', interests: ['주방', '홈 · 리빙'] };
// 예시 광고 2(12/10 사용자) — 18일차 1인 1페이지 기획안 예시 '반려견 산책 가방' · 연결 페이지 없음(누르면 안내만) · 집계 없음
const EX_AD2 = { id: 'EX2', ex: true, site: 'store', fmt: '1:1', img: 'img/ex/ad_dog.jpg?v=1', brand: '예시 — 개인 상품', title: '반려견 산책 허리 가방 3포켓', desc: '29,900원 · 배변봉투 1롤 증정 · 무료배송', cta: '지금 구매하기', text: '목줄 잡고, 봉투 꺼내고, 휴대폰은? 배변봉투 · 물병 · 휴대폰을 허리 하나에. 오늘 산책부터 두 손 자유롭게.', land: '', ageMin: 25, ageMax: 54, gender: '전체', interests: ['반려동물', '운동 · 아웃도어'] };
const EX_ADS = [EX_AD, EX_AD2];
const exAdFits = (P, A = EX_AD) => { const B = { '18~24': [18, 24], '25~34': [25, 34], '35~44': [35, 44], '45~54': [45, 54], '55~64': [55, 64], '65+': [65, 65] }[P.age]; return (!B || !(B[1] < A.ageMin || B[0] > A.ageMax)) && (!P.gender || A.gender === '전체' || A.gender === P.gender) && (!P.interest || A.interests.includes(P.interest)); };
// H-피드 일반 게시물(12/9 사용자 — 피드가 진짜처럼 보이게 · 광고와 1:1로 섞음) — 지어낸 일상 계정만 · 실제 브랜드 · 인물 없음 · 노출 · 클릭 집계 없음 · ♥는 이 화면에서만
const ORG = [
  { id: 'onday.cafe', img: 'img/org/cafe.jpg', c: ['#E9D8C4', '#C9A27E'], fg: '#4A3426', em: '☕', big: '오늘의 라떼', sub: '우유 거품 드디어 성공', cap: '라떼아트 3주 연습한 결과: 하트… 라고 우기는 중 ☕ 사장님이 "오~ 구름이네요" 하심', tag: '#카페기록 #라떼 #아침루틴', lk: 128, t: '2시간 전' , cn: 23, cm: ['latte.lover', '구름 맞는데요 ㅋㅋㅋ 근데 맛있어 보임']},
  { id: 'seoul.weather.note', img: 'img/org/snow.jpg', c: ['#CFE3F7', '#7FA9D6'], fg: '#1F3A5A', em: '🧣', big: '내일 아침 영하 5도', sub: '출근길 장갑 · 목도리 챙기세요', cap: '내일 아침 체감 영하 9도 🥶 패딩 지퍼 끝까지, 목도리 두 바퀴. 귀는 소중하니까요', tag: '#날씨 #출근길 #한파', lk: 342, t: '3시간 전' , cn: 41, cm: ['chulgeun.zombie', '이불 밖은 위험하다는 과학적 근거']},
  { id: 'jachi.recipe', img: 'img/org/rice.jpg', c: ['#FFE7B8', '#F5B754'], fg: '#5A3A00', em: '🍳', big: '10분 계란볶음밥', sub: '밥 1공기 · 계란 2개 · 대파 반 대', cap: '대파 기름 → 밥 → 계란 한쪽 스크램블 → 굴소스 반 스푼. 끝. 설거지는 프라이팬 하나 🍳', tag: '#자취요리 #계란볶음밥 #10분요리', lk: 517, t: '5시간 전' , cn: 57, cm: ['jachi.3year', '굴소스 반 스푼이 핵심이었네… 지금 바로 해봄']},
  { id: 'maeil.hanjul', c: ['#2E3A4F', '#1B2433'], fg: '#F3F5F8', em: '', big: '작게 시작해도\n매일 하면 커진다', sub: '', cap: '저장해 두고 하기 싫은 날 다시 보기. 오늘은 딱 한 줄만 해도 성공 ✌️', tag: '#오늘의한줄 #동기부여', lk: 1024, t: '6시간 전' , cn: 88, cm: ['dream.md.2026', '오늘 한 줄: 포트폴리오 표지 만들기 ✅']},
  { id: 'dubu.the.cat', img: 'img/org/cat.jpg', c: ['#FBE3E8', '#E9A6B6'], fg: '#5A2533', em: '🐈', big: '두부, 오늘도 식빵 굽는 중', sub: '난로 앞 자리는 양보 못 함', cap: '집사 퇴근 기다리다 식빵 굽고 잠든 두부 🍞 난로 앞 자리는 월세 안 내도 두부 거', tag: '#고양이 #집사일기 #냥스타그램', lk: 893, t: '8시간 전' , cn: 142, cm: ['cat.butler.j', '식빵 굽는 자세 너무 완벽한데요']},
  { id: 'weekend.hike', img: 'img/org/hike.jpg', c: ['#D7EBD9', '#7DB38A'], fg: '#1F4A2A', em: '⛰️', big: '주말 산행 3시간 완주', sub: '정상에서 먹은 컵라면이 최고', cap: '정상 컵라면 > 미슐랭. 반박 시 다음 주 같이 올라가서 드셔 보셈 ⛰️', tag: '#등산 #주말산행 #등린이', lk: 211, t: '어제' , cn: 19, cm: ['san.lover', '인정합니다 정상 라면은 반칙']},
  { id: 'run.with.me', img: 'img/org/run.jpg', c: ['#FFD9C7', '#FF8A5B'], fg: '#5A1F00', em: '🏃', big: '오늘 5km 32분', sub: '지난주보다 1분 빨라짐', cap: '5km 32분! 지난주보다 1분 빨라짐 🏃 이번 달 50km 목표 중 31km… 남은 건 의지와 날씨', tag: '#러닝 #러닝기록 #오운완', lk: 176, t: '어제' , cn: 27, cm: ['slow.runner', '저는 32분 동안 이불 속에서 계획만 세움']},
  { id: 'bookmark.daily', img: 'img/org/books.jpg', c: ['#EDE6F7', '#A98BD6'], fg: '#35225A', em: '📚', big: '12월에 읽은 책 3권', sub: '소설 1 · 에세이 1 · 경제 1', cap: '퇴근길 지하철 30분 = 독서 시간 📚 사실 10분은 졸았지만 3권 완독은 완독', tag: '#독서기록 #책스타그램 #연말목표', lk: 264, t: '어제' , cn: 35, cm: ['book.worm.s', '졸다가 내릴 역 지나친 적 저만 있나요']},
  { id: 'honja.tip', img: 'img/org/tip.jpg', c: ['#DDF1F1', '#6CC0C0'], fg: '#0E4848', em: '🏠', big: '겨울철 결로 막는 법', sub: '환기 하루 2번 · 가구는 벽에서 5cm', cap: '창문 문풍지 + 하루 두 번 10분 환기 = 곰팡이 안녕 👋 겨울 자취방 생존 꿀팁', tag: '#자취꿀팁 #겨울철 #결로', lk: 689, t: '2일 전' , cn: 64, cm: ['first.jachi', '이거 보고 오늘 문풍지 주문함']},
  { id: 'dongne.bap', img: 'img/org/bap.jpg', c: ['#F6E0CF', '#D98B5F'], fg: '#4F2410', em: '🍲', big: '동네 국밥 한 그릇', sub: '추운 날엔 역시 뜨끈한 국물', cap: '깍두기 리필 무한 🍲 점심엔 줄 서니까 11시 반 전에 가세요. 사장님 혹시 이거 보시면 깍두기 레시피 좀…', tag: '#동네맛집 #국밥 #점심메뉴', lk: 305, t: '2일 전' , cn: 48, cm: ['gukbap.lover', '국밥은 과학입니다']},
  { id: 'trip.log.k', img: 'img/org/sea.jpg', c: ['#CDE8F5', '#4FA3D1'], fg: '#0B3550', em: '🌊', big: '겨울 바다, 생각보다 좋다', sub: '사람 없고 바람만 많음', cap: '겨울 바다는 사람 없고 바람만 많아요 🌊 사진은 감성, 현실은 머리카락 산발', tag: '#겨울바다 #국내여행 #주말여행', lk: 452, t: '3일 전' , cn: 31, cm: ['wind.hair', '머리카락 산발 공감 1000%']},
  { id: 'yearend.list', img: 'img/org/todo.jpg', c: ['#FFF1C9', '#E8C25A'], fg: '#4D3B00', em: '📝', big: '올해 남은 날, 할 일 3가지', sub: '대청소 · 사진 정리 · 고마운 사람에게 연락', cap: '올해 남은 날, 이 3개만 하면 성공 📝 1번 대청소는 내일부터(라고 3주째 말하는 중)', tag: '#연말 #투두리스트 #정리', lk: 198, t: '3일 전' , cn: 52, cm: ['todo.later', '내일부터 = 영원히 오지 않는 날']},
  { id: 'monday.vs.friday', c: ['#FFE3D3', '#FF9E7A'], fg: '#4A1A0A', em: '🫠', big: '월요일 9시의 나\nvs\n금요일 6시의 나', sub: '같은 사람 맞습니다', cap: '월요일엔 좀비, 금요일엔 아이돌. 주 4일제 제발 🙏', tag: '#직장인공감 #월요병', lk: 2310, t: '1시간 전', cn: 186, cm: ['friday.idol', '금요일 6시 59분의 나는 이미 퇴근 중'] },
  { id: 'cart.collector', c: ['#E4F0FF', '#7EA7E6'], fg: '#14305A', em: '🛒', big: '장바구니 담기 = 내 취미\n결제하기 = 남의 일', sub: '담은 것만 37개', cap: '오늘도 장바구니에 담고 사라지는 사람 손 🙋 (MD님들 이런 고객 어떻게 잡나요)', tag: '#장바구니 #쇼핑공감', lk: 1580, t: '4시간 전', cn: 97, cm: ['md.wannabe', '첫 구매 쿠폰 오면 바로 결제하는 타입 ㅋㅋ'] },
  { id: 'alarm.x5', c: ['#EDE7FF', '#9C86E6'], fg: '#2A1A5A', em: '⏰', big: '알람 5개 맞추고\n5개 다 끈 사람', sub: '접니다', cap: '6:00 6:10 6:20 6:30 6:40 … 일어난 시간 7:20 😇', tag: '#아침형인간실패 #알람', lk: 3045, t: '7시간 전', cn: 254, cm: ['snooze.king', '알람 끄는 손가락만 아침형 인간'] },
  { id: 'lunch.decide', c: ['#E2F5E9', '#6CC18E'], fg: '#0F3D22', em: '🍱', big: '점심 메뉴 고르기 =\n오늘의 가장 큰\n의사결정', sub: '30분 고민 → 어제 먹은 거', cap: '결정 장애 직장인의 하루 중 가장 어려운 문제. 오늘 뭐 드셨어요?', tag: '#점심메뉴 #결정장애', lk: 967, t: '어제', cn: 73, cm: ['kimchi.jjigae', '고민하다 결국 김치찌개'] },
  { id: 'excel.hero', c: ['#DFF3EC', '#4FB08A'], fg: '#0B3A28', em: '📊', big: 'VLOOKUP\n처음 성공한 날', sub: '나 오늘 천재인 듯', cap: '#N/A만 30번 보다가 드디어 값이 떴다… 이 맛에 엑셀 배우나 봐요 🥹', tag: '#엑셀 #직장인스킬', lk: 744, t: '2일 전', cn: 58, cm: ['sheet.master', '다음 단계: 피벗테이블이 기다립니다'] },
  { id: 'bungeo.vote', poll: ['🫘 팥', '🍮 슈크림', 612, 588], c: ['#FFF0D9', '#F2B35C'], fg: '#4D2E00', em: '🐟', big: '붕어빵 근본은?', sub: '눌러서 투표하기', cap: '겨울 국룰 논쟁 시작합니다. 팥 vs 슈크림, 당신의 선택은? 🐟', tag: '#붕어빵 #겨울간식 #투표', lk: 1203, t: '2시간 전', cn: 341, cm: ['bungeo.fan', '피자붕어빵 파는 집 아는 사람?'] },
  { id: 'winter.snack.vote', poll: ['🍠 군고구마', '🥞 호떡', 455, 503], c: ['#F7E1D6', '#D98A63'], fg: '#4A1C08', em: '🔥', big: '겨울 간식 최강자는?', sub: '눌러서 투표하기', cap: '손 시린 날 길에서 사 먹는 그 맛. 하나만 고르세요 🔥', tag: '#겨울간식 #투표', lk: 688, t: '5시간 전', cn: 129, cm: ['hotteok.lover', '호떡 꿀에 혀 데어 봐야 진짜 겨울'] },
  { id: 'shopping.vote', poll: ['⭐ 리뷰부터', '💰 가격부터', 731, 402], c: ['#E3ECFF', '#6F8FE0'], fg: '#152B66', em: '🔍', big: '쇼핑할 때\n제일 먼저 보는 것은?', sub: '눌러서 투표하기', cap: '상세페이지 열자마자 어디부터 보세요? 솔직하게 투표해 주세요 👀', tag: '#쇼핑습관 #투표', lk: 902, t: '어제', cn: 167, cm: ['review.reader', '별점 1개짜리 리뷰부터 읽는 사람 ✋'] }
];
const orgCard = o => `<article class="igpost igorg"><div class="ighd"><span class="igav" style="background:${o.c[1]}">${esc(o.id.charAt(0).toUpperCase())}</span><div><b>${esc(o.id)}</b><small>${esc(o.t)}</small></div><span class="igdots">···</span></div>
  ${o.poll ? `<div class="igimg igposter igpoll" data-poll="${esc(o.id)}" style="aspect-ratio:1/1;background:linear-gradient(160deg,${o.c[0]},${o.c[1]});color:${o.fg}"><span class="pe">${o.em}</span><b>${esc(o.big).replace(/\n/g, '<br>')}</b><div class="pollb">${[0, 1].map(i => `<button type="button" data-pv="${i}" data-n="${o.poll[2 + i]}"><span class="pl">${esc(o.poll[i])}</span><span class="pp"></span><i></i></button>`).join('')}</div><span class="ps">${esc(o.sub)}</span></div>` : o.img ? `<div class="igimg" style="aspect-ratio:1/1"><img src="${o.img}" alt="${esc(o.big.replace(/\n/g, ' '))}" loading="lazy"></div>` : `<div class="igimg igposter" style="aspect-ratio:1/1;background:linear-gradient(160deg,${o.c[0]},${o.c[1]});color:${o.fg}">${o.em ? `<span class="pe">${o.em}</span>` : ''}<b>${esc(o.big).replace(/\n/g, '<br>')}</b>${o.sub ? `<span class="ps">${esc(o.sub)}</span>` : ''}</div>`}
  <div class="igact"><button type="button" class="orglk" aria-label="좋아요">♡</button> &nbsp;💬 &nbsp;➤</div><p class="iglk">좋아요 <b>${o.lk.toLocaleString()}</b>개</p>
  <p class="igtxt"><b>${esc(o.id)}</b> ${o.img ? esc(o.big.replace(/\n/g, ' ') + (o.em ? ' ' + o.em : '') + (o.sub ? ' — ' + o.sub : '')) + '\n' : ''}${esc(o.cap)}\n<span class="igtag">${esc(o.tag)}</span></p>${o.cm ? `<p class="igcm"><span class="meta">댓글 ${o.cn.toLocaleString()}개 모두 보기</span><br><b>${esc(o.cm[0])}</b> ${esc(o.cm[1])}</p>` : ''}</article>`; // 그림 게시물(12/9 일러스트)은 그림만 · 제목은 본문 첫 줄로
// 빈도(12/9) — 일일 예산이 크면 피드 아래쪽에 한 번 더 나옴: 1만 원 이상 2번 · 3만 원 이상 3번(서버가 rep로 줌) · 돌 때마다 순서를 다시 섞고, 같은 광고가 바로 붙지 않게
const adRep = a => +a.rep || (+a.budget >= 30000 ? 3 : +a.budget >= 10000 ? 2 : 1);
const adRounds = ads => { const out = ads.slice(); for (let r = 2; r <= 3; r++) { const R = ads.filter(a => adRep(a) >= r).map(a => ({ a, w: Math.random() * Math.sqrt(+a.budget || 10000) })).sort((p, q) => q.w - p.w).map(x => x.a); R.forEach(a => { let k = out.length; while (k > 0 && ((out[k - 1] || {}).id === a.id || (out[k] || {}).id === a.id)) k--; out.splice(k, 0, a); }); } return out; }; // 같은 광고가 바로 붙으면 한 칸씩 앞으로
// 인스타그램처럼 캡션은 2줄까지만 보이고 '… 더 보기'를 누르면 펼침(12/10 — 실제 피드 광고도 약 125자 · 2줄 뒤 잘림)
function capClamp(root) { (root || document).querySelectorAll('.igtxt:not([data-cl])').forEach(p => { p.dataset.cl = 1; p.classList.add('clamp'); if (p.scrollHeight <= p.clientHeight + 2) { p.classList.remove('clamp'); return; } const m = document.createElement('button'); m.type = 'button'; m.className = 'igmore'; m.textContent = '더 보기'; m.onclick = () => { p.classList.remove('clamp'); m.remove(); }; p.after(m); }); }
const orgMix = ads => { const o = ORG.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return adRounds(ads).map((a, i) => orgCard(o[i % o.length]) + adCard(a)).join(''); }; // 일반 1 : 광고 1 — 일반 게시물로 시작
let feedP = {}; // 걸러 보기 조건 — 이 화면에서만(다시 들어오면 늘 '전체'부터)
async function vFeed() {
  const P = feedP; const fr = isFriend();
  view.innerHTML = `${feedBar()}<div class="lhead"><div><h1 style="font-size:22px">${fr ? '오늘 볼 광고' : 'H-피드'}</h1><div class="meta">${fr ? '👀 「광고」 표시가 붙은 게시물이 H-Academy 교육생들이 직접 만든 연습 광고예요 — 끌리면 눌러 보고 🛒 · 🔔 로 응원해 주세요! (실제 판매 · 결제 없음)' : '인스타그램처럼 일반 게시물 사이에 광고가 섞여 나와요 · 우리 반 + 지인 · 고르면 그 타깃 광고만 남음(메타 타겟 원리)'}</div></div></div>
    <div class="fbar"><span class="fbl">${fr ? '나에게 맞는 광고만' : '고객 역할로 걸러 보기'}</span>
      <div class="fsel"><select id="pa" aria-label="연령" class="${P.age ? 'on' : ''}"><option value="">연령</option>${AD_BANDS.map(x => `<option value="${x}" ${P.age === x ? 'selected' : ''}>${x === '65+' ? '65세 이상' : x + '세'}</option>`).join('')}</select>
      <select id="pgd" aria-label="성별" class="${P.gender ? 'on' : ''}"><option value="">성별</option>${['여성', '남성'].map(x => `<option ${P.gender === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      <select id="pi" aria-label="관심사" class="${P.interest ? 'on' : ''}"><option value="">관심사</option>${AD_INTS.map(x => `<option ${P.interest === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>
    <div id="feed" class="igfeed"></div>`;
  const ch = () => { feedP = { age: $('#pa').value, gender: $('#pgd').value, interest: $('#pi').value }; vFeed(); };
  ['#pa', '#pgd', '#pi'].forEach(k => $(k).onchange = ch);
  $('#feed').innerHTML = '<p class="meta">불러오는 중…</p>';
  try {
    const { ads } = await api('adFeed', { ...feedArgs(), persona: P });
    EX_ADS.forEach(A => { if (exAdFits(P, A)) ads.push(A); });
    const any = P.age || P.gender || P.interest;
    if (!ads.length) {
      const total = any ? (await api('adFeed', { ...feedArgs(), persona: {} }).catch(() => ({ ads: [] }))).ads.length + EX_ADS.length : 0;
      $('#feed').innerHTML = total ? `<div class="hint">이 조건(연령 · 성별 · 관심사)으로 설정된 광고는 없습니다 — 전체 광고 ${total}개 · <a href="#" id="pclr">조건 지우고 전체 보기</a></div>`
        : `<div class="hint">아직 게재된 광고가 없습니다.${fr ? ' 잠시 뒤 다시 들러 주세요.' : ' 광고 관리자에서 광고를 게시하면 여기에 뜹니다(12/10 광고 만들기).'}</div>`;
      if ($('#pclr')) $('#pclr').onclick = e => { e.preventDefault(); feedP = {}; vFeed(); };
      return;
    }
    $('#feed').innerHTML = `<p class="meta" style="margin:0 0 4px">${any ? '조건에 맞는 광고' : '전체 광고'} ${ads.length}개${any ? ` · <a href="#" id="pclr">조건 지우기</a>` : ''}</p>` + orgMix(ads) + `<p class="cap" style="text-align:center">${fr ? '※ 교육용 연습 광고 · 이름 · 연락처는 받지 않습니다' : '※ 내 광고 · 우리 조 광고는 노출 · 클릭이 세지지 않음 · 노출 = 화면에 1초 이상 절반 넘게 보였을 때 · 한 사람 하루 한 번'} · 일반 게시물은 연습용 가상 계정(집계 없음)</p>`;
    capClamp($('#feed'));
    $$('.adlk').forEach(b => b.onclick = () => { const on = b.classList.toggle('on'); b.textContent = on ? '♥' : '♡'; }); // 광고 ♡ — 이 화면에서만(집계 없음)
    $$('.igpoll').forEach(P => P.querySelectorAll('[data-pv]').forEach(b => b.onclick = () => { if (P.classList.contains('done')) return; const B = [...P.querySelectorAll('[data-pv]')]; const n = B.map(x => +x.dataset.n + (x === b ? 1 : 0)); const tot = n[0] + n[1]; B.forEach((x, i) => { const pc = Math.round(n[i] / tot * 100); x.querySelector('.pp').textContent = pc + '%'; x.querySelector('i').style.width = pc + '%'; x.classList.toggle('me', x === b); }); P.classList.add('done'); P.querySelector('.ps').textContent = '투표 완료 · ' + tot.toLocaleString() + '명 참여'; })); // 투표 게시물 — 이 화면에서만(집계 없음)
    $$('.orglk').forEach(b => b.onclick = () => { const on = b.classList.toggle('on'); b.textContent = on ? '♥' : '♡'; const n = b.closest('.igorg').querySelector('.iglk b'); n.textContent = (parseInt(n.textContent.replace(/,/g, ''), 10) + (on ? 1 : -1)).toLocaleString(); });
    if ($('#pclr')) $('#pclr').onclick = e => { e.preventDefault(); feedP = {}; vFeed(); };
    const seen = new Set();
    const io = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target; const id = el.dataset.ad;
      if (/^EX/.test(id)) return;
      if (e.isIntersecting) { const cta = el.querySelector('[data-adclick]'); if (cta) pfLand(cta.getAttribute('href')); el._t = setTimeout(() => { if (seen.has(id)) return; seen.add(id); const k = 'adimp:' + id + ':' + new Date().toISOString().slice(0, 10); if (ss.get(k)) return; ss.set(k, 1); api('adEvent', { ...feedArgs(), id, kind: 'imp' }).catch(() => {}); }, 1000); }
      else clearTimeout(el._t);
    }), { threshold: 0.5 });
    $$('.igpost[data-ad]').forEach(el => io.observe(el)); // 일반 게시물(igorg)은 노출 집계 안 함
    $$('[data-adclick]').forEach(a => a.onclick = async e => {
      e.preventDefault(); const id = a.dataset.adclick; const land = a.getAttribute('href');
      if (/^EX/.test(id)) { if (!land || land === '#') toast('예시 광고예요 — 기획안 예시(반려견 산책 가방)라 연결된 상품 페이지는 없어요'); else location.hash = land; return; }
      pfLand(land); api('adEvent', { ...feedArgs(), id, kind: 'click' }).catch(() => {}); // 클릭 기록은 보내 두고 기다리지 않고 바로 이동(12/11)
      ss.set('adref:' + land, id); ss.set('lpback', '#/feed'); location.hash = land;
    });
  } catch (e) { $('#feed').innerHTML = errBox(e); }
}
// 개인 광고 랜딩 — 개인 상품 페이지와 같은 내용 · 광고로 들어온 반응을 광고 성과로 따로 셈
async function vLanding(id) {
  loading();
  try {
    const r = await (pfTake('lp:' + id) || api('adLanding', { ...feedArgs(), id }));
    if (r.redirect) { ss.set('adref:' + r.redirect, ss.get('adref:#/lp/' + id) || id); location.hash = r.redirect; return; }
    const site = r.site, team = r.team;
    ss.set('adref:' + location.hash, ss.get('adref:' + location.hash) || id);
    galCtx = { site, team, name: r.name, key: 'lp|' + id, self: r.self, lp: id };
    if (!r.self && !ss.get('lpv_' + id)) { ss.set('lpv_' + id, 1); api('lpReact', { ...feedArgs(), id, kind: 'visit' }).catch(() => {}); }
    if ((r.reacted || []).includes('alarm')) ss.set('gal_al_' + galCtx.key, 1);
    const item = { ...r.item, alarms: r.alarms, likes: r.likes || 0, _liked: (r.reacted || []).includes('like') };
    const draw = () => {
      view.innerHTML = (site === 'store' ? storeBar() : fundBar()) + `<div class="pbanner"><span class="pill p-me">📣 광고 보고 오셨네요!</span><a href="#/feed">← H-피드로</a><div class="pb1"><b>${esc(team)}조 ${esc(r.name)}</b>님이 혼자 기획한 연습 ${site === 'store' ? '상품' : '프로젝트'}이에요 ✨</div><div class="pb2">마음에 들면 ${site === 'store' ? '🛒 장바구니로' : '🔔 알림 신청으로'} 응원해 주세요! · 실제 판매 · 결제 없음</div></div>`
        + (site === 'store' ? storeDetail(item, team, false, true) : fundDetail(item, team)) + (site === 'fund' && ftab !== 'story' ? '' : relBlock(item.rel))
        + (r.self ? '' : cheerBox(site, `${team}조 ${r.name}님이 혼자 기획한 연습 ${site === 'store' ? '상품이에요.' : '프로젝트예요.'}`))
        + `<div class="fixbar" id="fixbar" aria-hidden="true"><div class="wrap">${site === 'store' ? storeBtns(item) : fundBtns(team, item)}</div></div>`;
      bindItem(site, team, item, draw); watchFix();
    };
    cartSel = { opt: -1, qty: 1, add: false, wish: false, lines: [] }; ftab = 'story';
    draw();
  } catch (e) { view.innerHTML = feedBar() + errBox(e); }
}
// AI 튜터(12/9) — H-광고 관리자 오른쪽 아래 버튼 · 궁금한 것 묻고 답 받기(구글 Gemini · 서버가 강사 키로 호출) · 우리 반만 · 하루 질문 수 제한
// 키가 없거나 한도 · 오류일 때는 아래 자주 묻는 질문(AI_FAQ)에서 찾아 보여 줌 · 대화는 이 창에서만(새로고침하면 지워짐)
let aiHist = []; let aiCtx = null;
const AI_FAQ = [
  [['ctr', '클릭률'], 'CTR이 뭐예요?', 'CTR(클릭률) = 클릭 ÷ 노출이에요. 광고가 100번 보이고 3번 눌렸으면 3%예요. 조별 · 개별 심사의 「광고 CTR」이 이 숫자예요. 첫 화면(이미지 · 제목)이 눈에 띌수록 올라가요.'],
  [['노출', '세지', '카운트'], '노출은 언제 세져요?', '광고가 화면에 1초 이상, 절반 넘게 보였을 때 1번 세져요. 한 사람은 하루에 한 번만 세지고, 내 광고는 내가 봐도 세지지 않아요.'],
  [['예산', '나눠', '일일', '하루'], '예산은 어떻게 나눠요?', '광고마다 일일 예산(1천~10만 원)과 시작일 · 종료일을 정해요. 평가 기간에 쓸 돈의 합계가 총예산(10만 원) 안이어야 저장돼요. 예: 2만 원 × 5일, 또는 3만 원 × 3일 + 5천 원 × 2일. 비용은 노출 1,000회당 1만 원으로 가정해요. 일일 예산이 1만 원 이상이면 피드에 2번, 3만 원 이상이면 3번 나와요 — 크게 짧게 할지 작게 오래 할지가 전략이에요.'],
  [['넘', '초과', '저장 안', '저장이 안'], '총예산을 넘으면 어떻게 돼요?', '계획 합계가 총예산을 넘으면 저장이 안 돼요. 일일 예산을 줄이거나 기간을 줄여 보세요. 쓴 돈이 총예산에 닿으면 그 묶음 광고가 평가 기간 동안 모두 멈춰요.'],
  [['타깃', '연령', '나이', '성별', '관심사'], '타깃(연령 · 성별 · 관심사)은 어떻게 정해요?', '먼저 타깃 상황(고객 장면) — 누가 · 언제 · 왜 사는지 한 줄을 떠올리고, 그 장면을 H-피드 선택지로 옮겨요. 관심사는 패션 · 뷰티 · 헤어케어 · 식품 · 홈 · 리빙 · 주방 · 육아 · 운동 · 아웃도어 · 반려동물 · 가전 · 디지털 · 여행 · 건강 12개 중 5개까지예요. 너무 좁히면 노출이 줄어드니 처음엔 넓게 시작해 숫자를 보고 좁혀 보세요.'],
  [['몇 개', '개수', '몇개'], '광고를 몇 개까지 만들 수 있어요?', '조 광고 5개(조당 10만 원), 내 대표 상품 광고 5개(인당 10만 원), 내 추가 상품 광고는 따로 5개(따로 10만 원)예요.'],
  [['추가 상품', '추가상품'], '추가 상품 광고는 점수에 들어가요?', '아니요. 추가 상품 광고는 예산 · 개수가 따로이고 참고용이에요. 개별 심사 「광고 CTR」은 대표 상품 광고만 세요.'],
  [['안 보', '안보', '안 나와', '안나와', '피드'], '광고가 H-피드에 안 보여요', '확인해 보세요: 게재 상태가 「켜짐」인지, 오늘이 시작일~종료일 안인지, 예산이 남았는지, 그리고 H-피드에서 고른 연령 · 성별 · 관심사가 광고 타깃과 맞는지요. 조건을 지우고 「전체」로 보면 나와야 해요.'],
  [['기본 문구', '문구', '카피'], '기본 문구는 어떻게 써요?', '1~2문장으로 짧게, 고객이 겪는 장면이나 바뀌는 점을 먼저 써요. 예: "출근길에 담은 커피가 점심까지 따뜻해요." 가격 · 할인보다 왜 필요한지가 먼저예요.'],
  [['제목', '몇 자', '글자'], '제목은 몇 자가 좋아요?', '25자 안팎이 한눈에 읽혀요. 무엇을 파는지 + 가장 큰 장점 하나를 넣어 보세요.'],
  [['행동 유도', '버튼', 'cta'], '행동 유도 버튼은 뭘 골라요?', 'H-스토어 페이지로 보내면 「지금 구매하기」 · 「쇼핑하기」, H-펀딩랩 페이지로 보내면 「알림 받기」가 잘 맞아요. 목표가 알아보기면 「더 알아보기」예요.'],
  [['이미지', '사진', '크기', '비율'], '이미지는 어떤 크기로 올려요?', '1:1(정사각형) 또는 4:5(세로), 한 변 1,080px 이상이에요. 움직이는 GIF도 2MB까지 올릴 수 있어요. 피드에서 스크롤을 멈추게 할 한 장면을 크게 보여 주세요.'],
  [['내가 눌', '내 광고', '셀프'], '내 광고를 내가 눌러도 되나요?', '내 광고와 우리 조 광고는 내가(조로 입장하든 나로 입장하든) 보거나 눌러도 노출 · 클릭에 세지지 않아요. 다른 사람도 같은 광고는 하루 한 번만 세요.'],
  [['공개', '걸 수 없', '연결'], '광고를 걸 페이지가 안 골라져요', '광고는 공개된 페이지에만 걸 수 있어요. 조 상품은 강사님이 공개한 뒤, 개인 상품은 「갤러리에 올리기」를 한 뒤에 골라져요.']
];
const aiFaq = q => { const t = String(q || '').toLowerCase(); let best = null, sc = 0; AI_FAQ.forEach(f => { const n = f[0].filter(k => t.includes(k)).length; if (n > sc) { sc = n; best = f; } }); return best; };
// 상세페이지 AI 점검(12/10) — 등록 화면에서 지금 입력한 글 · 칸 값을 '라벨: 값'으로 모아 보냄(이미지 주소는 빼고) · 18일차 셀프 점검 10줄 기준 · 1인 하루 10회
function aiFormText(secs) {
  const pic = v => typeof v === 'string' && /^(data:|https?:)/.test(v);
  const val = (f, v) => {
    if (f[1] === 'options') { const b = Math.max(0, num(draft.price) - (draft.discOn === '설정함' ? num(draft.disc) : 0)); return (v || []).filter(o => o && o.name).map(o => `\n  ${o.name} · 옵션가 ${num(o.add)}원 → 고객 결제 금액 ${(b + num(o.add)).toLocaleString('ko-KR')}원(판매가 ${b.toLocaleString('ko-KR')} + 옵션가) · 재고 ${num(o.stock)}`).join(''); }
    if (f[1] === 'rewards') return (v || []).filter(r => r && (r.name || r.price)).map(r => `${r.name || '(이름 없음)'} · 리워드 금액 ${num(r.price)}원${num(r.disc) ? ' · 할인 표시 ' + num(r.disc) + '원(정가 표시 ' + (num(r.price) + num(r.disc)).toLocaleString('ko-KR') + '원)' : ''} · 제한 수량 ${num(r.limit)}${r.desc ? ' · 설명: ' + r.desc : ''}${r.opt && r.opt !== '옵션 없음' ? ' · ' + r.opt : ''}`).join('\n  ');
    if (f[1] === 'detail7' || f[1] === 'detail3') return (v || []).map((x, i) => x && x.alt ? `\n  [구간 ${i + 1}${x.sec ? ' · ' + x.sec : ''}] ${String(x.alt).replace(/\n/g, ' / ')}` : '').join('');
    if (Array.isArray(v)) return v.filter(x => !pic(x) && typeof x !== 'object').join(', ');
    if (v && typeof v === 'object') return Object.keys(v).filter(k => !pic(v[k]) && typeof v[k] !== 'object').map(k => v[k]).join(' / ');
    return pic(v) ? '' : String(v ?? '');
  };
  const L = [];
  secs.forEach(([, title, fields]) => fields.forEach(f => { if (f[1] === 'na' || f[1] === 'image' || f[1] === 'images' || f[1] === 'adagree' || f[1] === 'checks' || f[0][0] === '_') return; if (f[7] && !shownReq(f)) return; const v = val(f, draft[f[0]]); L.push(`${title} > ${f[2]}: ${String(v).trim() ? v : '(비어 있음)'}`); }));
  return L.join('\n').slice(0, 14000);
}
const aicLast = {}; // 다시 그려도 결과가 남게(화면 key별)
function aicMount(secs, site, x, tok, keyName) {
  const box = $('#aicBox'); if (!box) return;
  const fmt = t => String(t).split('\n').filter(l => l.trim()).map(l => `<div class="${/^\s+/.test(l) ? 'aicd' : /^먼저 고칠 곳|^10줄 모두/.test(l.trim()) ? 'aicz' : 'aicl'}">${esc(l.trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</div>`).join('');
  const out = () => aicLast[keyName] ? `<div class="aicout">${fmt(aicLast[keyName].a)}</div><p class="cap" style="margin:8px 0 0">${esc(aicLast[keyName].at)} 점검 · ${aicLast[keyName].left == null ? '강사 확인용(횟수 제한 없음)' : `오늘 남은 횟수 ${aicLast[keyName].left}/${aicLast[keyName].lim}${/^\d+[ab]?$/.test(keyName.replace(/(store|fund).*$/, '')) ? '(조 입장 — 조원이 함께 씀)' : ''}`} · 저장하지 않은 내용도 지금 화면 기준으로 봐요</p>` : '';
  box.innerHTML = `<div class="aich"><b>🤖 AI 점검</b> <small class="meta">등록 전 셀프 점검 10줄 기준 · 하루 10회(조 화면은 조당 · 개인 화면은 1인당)</small><button class="btn btn-line" id="aicGo" style="margin-left:auto;width:auto;padding:8px 16px;font-size:14px">${aicLast[keyName] ? '다시 점검' : 'AI 점검 받기'}</button></div>
    <p class="cap" style="margin:6px 0 0">지금 입력한 글 · 칸 값을 읽고 고칠 곳만 짚어 줘요(이미지 속 글자는 못 읽음 · 고치는 건 직접) · 통과해도 반 친구 평가 점수가 정해지는 건 아니에요</p><div id="aicRes">${out()}</div>`;
  $('#aicGo').onclick = async () => { const b = $('#aicGo'); b.disabled = true; $('#aicRes').innerHTML = '<div class="meta" style="margin-top:10px">읽는 중… (10~20초)</div>';
    try { const r = await api('aiCheck', { token: tok, site, x: x || 0, team: keyName.replace(/(store|fund).*$/, '').replace(/[ab]$/, ''), txt: aiFormText(secs) });
      if (r.nokey) { $('#aicRes').innerHTML = '<div class="meta" style="margin-top:10px">AI 점검이 아직 준비되지 않았어요 — 강사님께 알려 주세요</div>'; return; }
      if (r.limit) { $('#aicRes').innerHTML = `<div class="meta" style="margin-top:10px">오늘 AI 점검 ${r.lim}회를 다 썼어요 — 내일 다시 쓸 수 있어요. 그동안은 셀프 점검 10줄로 직접 확인해 주세요</div>${out()}`; return; }
      if (r.busy) { $('#aicRes').innerHTML = `<div class="meta" style="margin-top:10px">지금 AI가 붐벼요 — 1분쯤 뒤 다시 눌러 주세요(횟수는 줄지 않았어요)</div>${out()}`; return; }
      aicLast[keyName] = { a: r.a, left: r.left, lim: r.lim, at: new Date().toTimeString().slice(0, 5) }; $('#aicRes').innerHTML = out(); b.textContent = '다시 점검';
    } catch (e) { $('#aicRes').innerHTML = `<div class="meta" style="margin-top:10px">${esc(e.message)}</div>${out()}`; } finally { b.disabled = false; } };
}
const aiFmt = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^\s*[\*\-]\s+/gm, '· ').replace(/\n/g, '<br>');
function aiTutorMount(tok) {
  if (!view.querySelector('#aitBtn')) view.insertAdjacentHTML('beforeend', `<button type="button" id="aitBtn" class="aitbtn">🤖 AI 튜터</button><div id="aitBox" class="aitbox" hidden><div class="aith"><b>🤖 AI 튜터</b><small>광고 만들며 궁금한 것 물어보세요</small><button type="button" id="aitX" aria-label="닫기">×</button></div><div id="aitMsgs" class="aitmsgs"></div><div class="aitchips">${['CTR이 뭐예요?', '예산은 어떻게 나눠요?', '타깃은 어떻게 정해요?', '내 광고 문구 봐 주세요'].map(x => `<button type="button" data-aq="${esc(x)}">${esc(x)}</button>`).join('')}</div><label class="aitctx" id="aitCtxL"><input type="checkbox" id="aitCtx" checked> <span>지금 쓰는 광고 · 연결한 상품 정보도 같이 보내기</span><small id="aitCtxH"></small></label><form id="aitF" class="aitf"><textarea id="aitQ" rows="2" maxlength="500" placeholder="예: 20대 직장인이 타깃이면 관심사는 뭘 고르면 좋아요?"></textarea><button class="btn btn-meta" type="submit">보내기</button></form><p class="aitcap">AI 답은 틀릴 수 있어요 — 규칙은 강사님 안내가 먼저 · 이름 · 연락처 같은 개인 정보는 쓰지 마세요</p></div>`);
  const box = $('#aitBox'), msgs = $('#aitMsgs');
  const paint = () => { msgs.innerHTML = aiHist.length ? aiHist.map(h => `<div class="aitm ${h.r === 'a' ? 'a' : 'u'}">${aiFmt(h.t)}</div>`).join('') : '<div class="aitm a">안녕하세요! 광고 만들기 · 예산 · 타깃 · 문구 · CTR 같은 궁금한 것을 물어보세요 🙂</div>'; msgs.scrollTop = msgs.scrollHeight; const cb = $('#aitCtx'); cb.disabled = !aiCtx; if (!aiCtx) cb.checked = false; else if (cb.dataset.off !== '1') cb.checked = true; $('#aitCtxL').classList.toggle('off', !aiCtx); $('#aitCtxH').textContent = aiCtx ? '' : '광고를 만들거나 고칠 때 켤 수 있어요'; }; // 체크 줄은 늘 보임(교안 화면과 같게) · 광고 작성 화면에서만 켤 수 있음
  const ask = async q => {
    q = String(q || '').trim(); if (!q) return; const sendCtx = aiCtx && $('#aitCtx').checked;
    aiHist.push({ r: 'u', t: q }); aiHist.push({ r: 'a', t: '생각하는 중… 💭 (보통 5~15초)', wait: 1 }); paint(); $('#aitQ').value = ''; $('#aitF button').disabled = true;
    let ans = '';
    try {
      const r = await api('aiTutor', { token: tok, q, hist: aiHist.filter(h => !h.wait).slice(0, -1).slice(-6).map(h => ({ r: h.r, t: h.t })), ctx: sendCtx ? aiCtx() : null });
      if (r.a) ans = r.a + (r.left <= 3 ? `\n\n(오늘 남은 질문 ${r.left}개)` : '');
      else { const f = aiFaq(q); const why = r.limit ? `오늘 질문 ${r.lim}개를 다 썼어요. 내일 다시 물어볼 수 있어요.` : r.busy ? 'AI 튜터에 질문이 몰려 잠깐 쉬는 중이에요. 1분 뒤 다시 물어봐 주세요.' : 'AI 튜터가 아직 준비 중이에요.'; ans = why + (f ? `\n\n자주 묻는 질문에서 찾았어요 — ${f[1]}\n${f[2]}` : `\n\n자주 묻는 질문: ${AI_FAQ.slice(0, 6).map(x => x[1]).join(' / ')}`); }
    } catch (e) { const f = aiFaq(q); ans = e.message + (f ? `\n\n자주 묻는 질문에서 찾았어요 — ${f[1]}\n${f[2]}` : ''); }
    aiHist = aiHist.filter(h => !h.wait); aiHist.push({ r: 'a', t: ans }); paint(); $('#aitF button').disabled = false;
  };
  $('#aitBtn').onclick = () => { box.hidden = !box.hidden; if (!box.hidden) { paint(); setTimeout(() => $('#aitQ').focus(), 50); } };
  $('#aitX').onclick = () => { box.hidden = true; };
  $('#aitCtx').onchange = e => { e.target.dataset.off = e.target.checked ? '' : '1'; };
  $$('#aitBox [data-aq]').forEach(b => b.onclick = () => ask(b.dataset.aq));
  $('#aitF').onsubmit = e => { e.preventDefault(); ask($('#aitQ').value); };
  $('#aitQ').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask($('#aitQ').value); } };
}
// H-머니 구매 체험(12/11 · 12/16 개별 심사 때 반 친구 평가와 함께 열림) — 1인 15만 · 대표 상품(H-스토어)만 · 상품당 1개 · 이유 한 줄 · 예산을 넘는 상품은 갖고 싶어요(1인 1개)
const hmw = n => (+n || 0).toLocaleString('ko-KR');
const hmBox = r => { const h = r.hm; if (!h || !(h.open || h.closed)) return '';
  const head = `<div class="hmh"><b>💰 H-머니로 사기</b><span>남은 H-머니 <b class="num">${hmw(h.left)}</b> / ${hmw(h.budget)}</span></div>`;
  const link = `<a class="hmlink" href="#/hmoney">내 H-머니 보기 →</a>`;
  if (h.closed) return `<div class="sec"><div class="card hmbox">${head}<p class="hmt">H-머니 구매가 마감됐어요${h.buy ? ' — 이 상품을 샀어요 ✅' : h.wish ? ' — 갖고 싶어요 💜' : ''}</p><a class="hmlink" href="#/hmoney">결과 보기 →</a></div></div>`;
  let body;
  if (h.buy) body = `<p class="hmt">✅ <b>${hmw(h.price)} H-머니로 샀어요</b></p><p class="hmwhy">이유: ${esc(h.buy.why)}</p><button class="btn btn-line sm" type="button" data-hmc="buy" style="width:auto">구매 취소</button>`;
  else if (h.over && h.wish) body = `<p class="hmt">💜 <b>갖고 싶어요를 눌렀어요</b></p><p class="hmwhy">이유: ${esc(h.wish.why)}</p><button class="btn btn-line sm" type="button" data-hmc="wish" style="width:auto">갖고 싶어요 취소</button>`;
  else if (h.over) body = `<p class="hmt">이 상품(${hmw(h.price)}원)은 예산 ${hmw(h.budget)} H-머니를 넘어서 살 수 없어요 — 대신 <b>갖고 싶어요</b>를 1인 1개 누를 수 있어요(안 눌러도 돼요)${h.wishOther ? `<br><small>지금 「${esc(h.wishOther)}」에 눌러 두었어요 — 여기로 바꾸면 그건 취소돼요</small>` : ''}</p><textarea id="hmWhy" rows="2" maxlength="100" placeholder="갖고 싶은 이유 한 줄(10자 이상) — 예: 겨울 출근길에 딱 입고 싶은 디자인"></textarea><button class="btn btn-fund" type="button" id="hmGo" data-k="wish">💜 갖고 싶어요</button>`;
  else if (h.left < h.price) body = `<p class="hmt">이 상품은 <b>${hmw(h.price)} H-머니</b> — 남은 H-머니가 모자라요. 다른 상품 구매를 취소하면 살 수 있어요.</p>`;
  else body = `<p class="hmt">이 상품을 <b>${hmw(h.price)} H-머니</b>로 살까요? 상품당 1개 · 사면 남는 H-머니 ${hmw(h.left - h.price)}</p><textarea id="hmWhy" rows="2" maxlength="100" placeholder="산 이유 한 줄(10자 이상) — 예: 출근길에 쓰기 딱 좋은 크기"></textarea><button class="btn btn-store" type="button" id="hmGo" data-k="buy">H-머니로 사기</button>`;
  return `<div class="sec"><div class="card hmbox">${head}${body}${link}<p class="hmcap">실제 결제 아님 · 추정 매출 · 점수와 무관 · 마감 전까지 취소하고 다시 살 수 있어요 · 마감 뒤 구매자 수와 이유가 이름 없이 공개돼요</p></div></div>`; };
function hmBind(r, pid, draw) {
  if (!r.hm || !viewTok()) return;
  const go = async (kind, why, what) => { try { const q = await api('hmAct', { token: viewTok(), site: 'store', pid, kind, why, what }); const m = q.mine; const b = m.buys.find(x => x.pid === pid); const w = m.wish && m.wish.pid === pid ? m.wish : null;
      r.hm = { ...r.hm, left: m.left, buy: b ? { why: b.why } : null, wish: w ? { why: w.why } : null, wishOther: m.wish && !w ? m.wish.title : '' };
      toast(kind === 'buy' ? `샀어요 — 남은 H-머니 ${hmw(m.left)}` : kind === 'wish' ? (q.switched ? `갖고 싶어요를 여기로 바꿨어요(「${q.switched}」는 취소)` : '갖고 싶어요를 눌렀어요') : '취소했어요'); draw(); }
    catch (e) { toast(e.message); $$('#hmGo,[data-hmc]').forEach(b => { b.disabled = false; }); } };
  const g = $('#hmGo'); if (g) g.onclick = () => { const w = ($('#hmWhy').value || '').trim(); if (w.replace(/\s+/g, ' ').length < 10) { toast('이유를 10자 이상 써 주세요'); $('#hmWhy').focus(); return; } g.disabled = true; go(g.dataset.k, w); };
  $$('[data-hmc]').forEach(b => b.onclick = () => { b.disabled = true; go('cancel', '', b.dataset.hmc); });
}
/* 12/16 H-머니 리뷰 — 반 친구(H-머니) vs 손님(12/17~오늘) · 매장별 · 우리 반만 */
async function rnReviewView() {
  const tok = auth.p || auth.a; if (!tok) return loginPage('#/review'); loading();
  try {
    const r = await api('rnReview', { token: tok }); const S = r.stores || [];
    const won0 = n => n ? won(n) : '—';
    view.innerHTML = `${mgrBar()}<div class="lhead"><div><h1 style="font-size:22px">📊 12/16 H-머니 리뷰 — 반 친구 vs 손님</h1><div class="meta">지금 매장 배정 기준 · 손님 = 12/17~오늘(${esc(String(r.at).slice(5, 16))}) · 반복 접속 제외</div></div></div>
      <div class="sec"><h2>① 12/16 H-머니 — 우리 매장 첫 고객(반 친구)</h2><div class="card"><div class="tblw"><table class="rntbl"><tr><th>매장</th><th>상품 수</th><th>최다 구매 상품(수량)</th><th>전체 구매자 수</th><th>전체 구매 수량</th></tr>${S.map(x => `<tr><td><b>${esc(x.name)}</b><br><small class="meta">운영${x.team}팀</small></td><td class="num">${x.items.length}개</td><td>${x.hmTop ? esc(x.hmTop.title) + ` <small class="meta">(${x.hmTop.n}개)</small>` : '—'}</td><td class="num">${x.hmPeople}명</td><td class="num">${x.hmBuys}개</td></tr>`).join('')}</table></div><p class="cap">※ 우리 팀 줄 찾기 → 최다 구매 상품 · 산 이유(아래 펼치기) → 우리 매장 손님은 누구?</p></div></div>
      <div class="sec"><h2>② 반 친구 1위 vs 손님 1위 — 같은 상품이 잘 팔렸나</h2><div class="card"><div class="tblw"><table class="rntbl"><tr><th>매장(팀)</th><th>반 친구 1위(H-머니)</th><th>손님 1위(장바구니)</th><th>같나</th><th>손님 장바구니</th><th>손님 찜</th><th>추정 매출</th></tr>${S.map(x => `<tr><td><b>${esc(x.name)}</b></td><td>${x.hmTop ? esc(x.hmTop.title) : '—'}</td><td>${x.cTop ? esc(x.cTop.title) + ` <small class="meta">(${x.cTop.n})</small>` : '—'}</td><td>${x.hmTop && x.cTop ? (x.same ? '✅ 같음' : '↔ 다름') : '—'}</td><td class="num">${x.cart}</td><td class="num">${x.like}</td><td class="num">${won0(x.sales)}</td></tr>`).join('')}</table></div><p class="cap">※ 손님 = 개인 상품은 반 친구 입장 기록을 뺀 것 · 조 상품 장바구니는 누가 담았는지 안 남아 전부 · 추정 매출 = 손님 장바구니 × 판매가(조 상품은 담은 수량까지)<br>※ 반 친구 = MD 눈으로 고름 · 손님 = 손님 눈으로 고름 → 다르면 왜 다른지가 오늘 팀 기획전 1번 상품의 근거</p></div></div>
      <div class="sec"><h2>③ 매장별 상품 — 펼쳐 보기</h2>${S.map(x => `<details class="card hmd"><summary><b>${esc(x.name)}</b> <small class="meta">운영${x.team}팀 · 상품 ${x.items.length}개 · H-머니 ${x.hmBuys} · 손님 장바구니 ${x.cart}</small></summary><div class="tblw"><table class="rntbl"><tr><th>상품</th><th>H-머니 산 사람</th><th>갖고 싶어요</th><th>손님 장바구니</th><th>손님 찜</th></tr>${x.items.map(o => `<tr><td><a href="${esc(o.url)}">${esc(o.title)}</a>${o.why.length ? `<br><small class="meta">산 이유: ${o.why.map(esc).join(' / ')}</small>` : ''}</td><td class="num">${o.hb}</td><td class="num">${o.hw}</td><td class="num">${o.cart}</td><td class="num">${o.like}</td></tr>`).join('')}</table></div></details>`).join('')}</div>`;
  } catch (e) { if (/입장/.test(e.message)) return loginPage('#/review'); view.innerHTML = mgrBar() + errBox(e); }
}
async function vHMoney() {
  const tok = auth.p || auth.a; if (!tok) return loginPage('#/hmoney');
  loading();
  try {
    const R = await api('hmResult', { token: tok }); let M = null;
    if (auth.p) { try { M = await api('hmMine', { token: auth.p }); } catch (e) {} }
    const mine = M ? M.mine : null;
    const mineHtml = !mine ? '' : `<div class="sec"><h2>내 H-머니 <small class="meta" style="font-weight:500">${M.closed ? '마감됨' : M.open ? '진행 중 · 마감 전까지 바꿀 수 있어요' : '12/16 개별 심사 때 열려요'}</small></h2>
      <div class="card hmbox"><div class="hmh"><b>남은 H-머니</b><span><b class="num" style="font-size:22px">${hmw(mine.left)}</b> / ${hmw(mine.budget)}</span></div><div class="hmgauge"><i style="width:${Math.min(100, mine.used / mine.budget * 100)}%"></i></div>
      ${mine.buys.length ? mine.buys.map(x => `<div class="hmrow"><a href="#/gallery/store/${encodeURIComponent(x.pid)}"><b>${esc(x.title)}</b><small>${esc(x.team)}조 ${esc(x.name)} · ${hmw(x.price)}</small></a><p class="hmwhy">${esc(x.why)}</p></div>`).join('') : '<p class="meta">아직 산 상품이 없어요 — 개인 상품 페이지에서 \'H-머니로 사기\'</p>'}
      ${mine.wish ? `<div class="hmrow"><a href="#/gallery/store/${encodeURIComponent(mine.wish.pid)}"><b>💜 ${esc(mine.wish.title)}</b><small>${esc(mine.wish.team)}조 ${esc(mine.wish.name)} · ${hmw(mine.wish.price)} · 갖고 싶어요</small></a><p class="hmwhy">${esc(mine.wish.why)}</p></div>` : ''}
      <p class="cap">취소는 각 상품 페이지에서 · <a href="#/gallery/store">개인 상품 보러 가기</a></p></div></div>`;
    let res = '';
    if (R.closed === false) res = `<div class="sec"><div class="hint">결과(상품별 구매자 수 · 이유)는 강사가 마감하면 공개돼요</div></div>`;
    else { const top = R.items.filter(x => x.buy > 0).slice(0, 10), wl = R.items.filter(x => x.wish > 0).sort((a, b) => b.wish - a.wish);
      res = `<div class="sec"><h2>H-머니 결과 ${R.closed ? '' : '<small class="meta">(강사 화면 — 마감 전 · 교육생에게는 아직 안 보임)</small>'}</h2><p class="meta">참여 ${R.people}명 · 구매 ${R.buys}건 · 갖고 싶어요 ${R.wishes}건 · 순위는 금액이 아니라 산 사람 수</p>
        <div class="card hmlist">${top.map((x, i) => `<div class="hmrank"><span class="hmn">${i + 1}</span><a href="#/gallery/store/${encodeURIComponent(x.pid)}"><b>${esc(x.title)}</b><small>${esc(x.team)}조 ${esc(x.name)} · ${hmw(x.price)}</small></a><b class="num">${x.buy}명</b></div>`).join('') || '<p class="meta">아직 구매가 없어요</p>'}</div>
        ${wl.length ? `<h3 style="margin:16px 0 8px">💜 갖고 싶어요 <small class="meta">예산을 넘는 상품</small></h3><div class="card hmlist">${wl.map(x => `<div class="hmrank"><span class="hmn">💜</span><a href="#/gallery/store/${encodeURIComponent(x.pid)}"><b>${esc(x.title)}</b><small>${esc(x.team)}조 ${esc(x.name)} · ${hmw(x.price)}</small></a><b class="num">${x.wish}명</b></div>`).join('')}</div>` : ''}
        <h3 style="margin:16px 0 8px">상품별 이유 <small class="meta">이름 없이</small></h3>${R.items.filter(x => x.why.length).map(x => `<details class="card hmd"><summary><b>${esc(x.title)}</b> <small class="meta">${esc(x.team)}조 ${esc(x.name)} · 구매 ${x.buy} · 갖고 싶어요 ${x.wish}</small></summary><ul>${x.why.map(w => `<li>${w.k === 'wish' ? '💜 ' : ''}${esc(w.t)}</li>`).join('')}</ul></details>`).join('')}
        ${R.items.filter(x => !x.buy && !x.wish).length ? `<p class="cap">아직 아무도 안 산 상품 ${R.items.filter(x => !x.buy && !x.wish).length}개</p>` : ''}</div>`; }
    view.innerHTML = `${mgrBar()}<a class="card mycard" href="#/review" style="margin-bottom:10px"><span class="mi">📊</span><span class="mt"><b>H-머니 리뷰 — 매장별 · 반 친구 vs 손님</b><small>12/16 결과를 지금 매장 기준으로 · 손님 장바구니 · 찜과 비교</small></span><span class="mw">→</span></a><div class="lhead"><div><h1 style="font-size:22px">💰 H-머니 구매 체험</h1><div class="meta">1인 ${hmw((mine || R).budget || 150000)} H-머니 · 개인 대표 상품(H-스토어) · 상품당 1개 · 예산을 넘는 상품은 갖고 싶어요(1인 1개) · 실제 결제 아님</div></div></div>${mineHtml}${res}`;
  } catch (e) { if (/입장/.test(e.message)) { logout(['p']); return loginPage('#/hmoney'); } view.innerHTML = mgrBar() + errBox(e); }
}
// 쇼미 — AI 쇼핑 도우미(12/11 · 현대H몰 AI 쇼핑 어시스턴트처럼) · 우리 반 입장 · 개인 대표 상품 페이지 · 이 페이지 내용으로만 답함(평가 · 비교 · 추천 안 함)
const shmHist = {}; let shmCur = null;
function shopOpen(k) { const b = $('#shmBox'); if (!b || !shmCur) return; b.hidden = false; shmHist[shmCur.key].open = true; shmCur.paint(); if (k != null) shmCur.ask(SHOP_QS[shmCur.site][k], k); }
function shopMount(site, pid, who) {
  const tok = viewTok(); if (!tok) return;
  const key = site + '|' + pid; const H = shmHist[key] = shmHist[key] || { msgs: [], open: false };
  view.insertAdjacentHTML('beforeend', `<button type="button" id="shmBtn" class="aitbtn shmbtn" aria-label="쇼미 — AI 쇼핑 도우미 열기"><span class="shmlogo">AI</span> 쇼미</button><div id="shmBox" class="aitbox shmbox" hidden><div class="aith"><b><span class="shmlogo">AI</span> 쇼미</b><small>AI 쇼핑 도우미 · 이 페이지 내용으로만 답해요</small><button type="button" id="shmX" aria-label="닫기">×</button></div><div id="shmMsgs" class="aitmsgs"></div><div class="aitchips">${SHOP_QS[site].map((x, k) => `<button type="button" data-shq="${k}">${esc(x)}</button>`).join('')}</div><form id="shmF" class="aitf"><textarea id="shmQ" rows="2" maxlength="300" placeholder="예: 1인 가구가 쓰기에 크기는 어때요?"></textarea><button class="btn btn-meta" type="submit">보내기</button></form><p class="aitcap">AI 답은 틀릴 수 있어요 — 페이지를 직접 확인하고 평가해 주세요</p></div>`);
  const box = $('#shmBox');
  const paint = () => { const msgs = $('#shmMsgs'); if (!msgs) return; msgs.innerHTML = (H.msgs.length ? H.msgs : [{ r: 'a', t: `안녕하세요, 쇼미예요 🛍\n${who}님 페이지에 적힌 내용으로 고객 질문에 답해 드려요. 아래 자주 묻는 질문을 누르거나 직접 물어보세요.` }]).map(h => `<div class="aitm ${h.r === 'a' ? 'a' : 'u'}${h.wait ? ' wait' : ''}">${aiFmt(h.t)}</div>`).join(''); msgs.scrollTop = msgs.scrollHeight; };
  const busyMsg = r => r.reading ? '다른 분이 묻는 바람에 쇼미가 이 페이지를 지금 읽고 있어요. 30초쯤 뒤 다시 눌러 주세요.' : r.busy ? '쇼미에게 질문이 몰려 잠깐 쉬는 중이에요. 1분쯤 뒤 다시 물어봐 주세요(횟수는 줄지 않았어요).' : r.nokey ? '쇼미가 아직 준비 중이에요 — 강사님께 알려 주세요.' : r.limit ? `오늘 직접 질문 ${r.lim}개를 다 썼어요. 자주 묻는 질문 버튼은 계속 쓸 수 있어요.` : '';
  let going = false;
  const ask = async (q, k) => {
    q = String(q || '').trim(); if (!q || going) return; going = true;
    H.msgs.push({ r: 'u', t: q }); H.msgs.push({ r: 'a', t: '페이지를 살펴보는 중… 🔎 (처음 묻는 페이지는 쇼미가 상세 이미지를 읽느라 1분쯤 걸려요)', wait: 1 }); paint();
    $('#shmQ').value = ''; $$('#shmBox button').forEach(b => { if (b.id !== 'shmX') b.disabled = true; });
    let ans;
    try {
      const hist = H.msgs.filter(h => !h.wait).slice(0, -1).slice(-6).map(h => ({ r: h.r, t: h.t }));
      const r = await api('shopAsk', { token: tok, site, pid, ...(k != null ? { k } : { q, hist }) });
      ans = r.a ? r.a + (r.left != null && r.left <= 3 ? `\n\n(오늘 남은 직접 질문 ${r.left}개)` : '') : busyMsg(r) || '답을 받지 못했어요 — 다시 물어봐 주세요.';
    } catch (e) { ans = e.message; }
    H.msgs = H.msgs.filter(h => !h.wait); H.msgs.push({ r: 'a', t: ans }); going = false;
    if (!$('#shmBox')) return; paint(); $$('#shmBox button').forEach(b => { b.disabled = false; });
  };
  shmCur = { site, key, ask, paint };
  if (H.open) { box.hidden = false; paint(); }
  $('#shmBtn').onclick = () => { box.hidden = !box.hidden; H.open = !box.hidden; if (!box.hidden) { paint(); setTimeout(() => $('#shmQ').focus(), 50); } };
  $('#shmX').onclick = () => { box.hidden = true; H.open = false; };
  $$('#shmBox [data-shq]').forEach(b => b.onclick = () => ask(SHOP_QS[site][+b.dataset.shq], +b.dataset.shq));
  $('#shmF').onsubmit = e => { e.preventDefault(); ask($('#shmQ').value); };
  $('#shmQ').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask($('#shmQ').value); } };
}
// H-광고 관리자 — 캠페인 → 광고 세트 → 광고 (메타 광고 관리자와 같은 이름 · 순서) · 성과(반 친구 / 지인)
async function vAds(owner, editId) {
  if (!owner && !auth.p && !auth.t) return go('#/my'); // 조 광고 / 내 광고를 교육생 메뉴에서 고름
  if (!owner) owner = auth.p ? 'me' : 'team';
  if (owner === 'me' && !auth.p) return loginPage('#/ads/me'); if (owner === 'team' && !auth.t) return loginPage('#/ads/team');
  meMode = owner === 'me'; const tok = owner === 'me' ? auth.p : auth.t;
  const who = owner === 'me' ? JSON.parse(ss.get('me') || '{}') : { team: myTeam() };
  const brand = owner === 'me' ? `${who.team}조 ${who.name}` : `${who.team}조`;
  view.innerHTML = adsBar() + '<p class="meta">불러오는 중…</p>';
  let res;
  try { res = await api('adMine', { token: tok, owner }); } catch (e) { if (/입장/.test(e.message)) { logout([owner === 'me' ? 'p' : 't']); return loginPage(owner === 'me' ? '#/ads/me' : '#/ads/team'); } view.innerHTML = adsBar() + errBox(e); return; }
  const ads = res.ads; const ownerKey = res.owner || (owner === 'me' ? who.team + '|' + who.name : who.team);
  let EXL = []; if (owner === 'me') { try { EXL = (await api('meExList', { token: auth.p })).items.filter(x => x.on); } catch (e) {} }
  const nX = ads.filter(a => +a.x).length, nM = ads.length - nX; const canNew = owner === 'me' ? nM < 5 || (nX < 5 && EXL.length) : ads.length < 5;
  const share = location.origin + location.pathname + '?feed=1&by=' + encodeURIComponent(ownerKey);
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const cur = editId === 'new' ? { x: 0, site: 'store', goal: '판매', fmt: '1:1', cta: '지금 구매하기', ageMin: 18, ageMax: 65, gender: '전체', interests: [], budget: 10000, on: true, placement: 'Advantage+', start: today, end: '2026-12-31', campaign: '', adset: '', adname: '', desc: '' } : ads.find(a => a.id === editId);
  const tabs = auth.p && auth.t ? `<div class="sorttab">${[['me', '내 광고(개인)'], ['team', '우리 조 광고']].map(x => `<a class="${x[0] === owner ? 'on' : ''}" href="#/ads/${x[0]}" style="text-decoration:none">${x[1]}</a>`).join('')}</div>` : '';
  const mrow = (a, w, lab) => { const m = adMetrics(a.stats, w); return `<td class="meta">${lab}</td><td class="r num">${m.imp}</td><td class="r num">${m.click}</td><td class="r num">${m.ctr}</td><td class="r num">${m.conv}</td><td class="r num">${m.cvr}</td><td class="r num">${won(m.cost)}</td><td class="r num">${m.cpa ? won(m.cpa) : '—'}</td>`; };
  const rowsH = ads.length ? `<div class="card tblw"><table><thead><tr><th>광고</th><th>게재</th><th></th><th class="r">노출</th><th class="r">클릭</th><th class="r">CTR</th><th class="r">전환</th><th class="r">CVR</th><th class="r">지출<small>(가정)</small></th><th class="r">CPA<small>(가정)</small></th><th></th></tr></thead><tbody>${ads.map(a => `<tr class="adtop"><td rowspan="3"><b>${esc(a.adname || a.title)}</b><br><small class="meta">${esc(a.campaign || '')}${a.campaign ? ' · ' : ''}${a.site === 'store' ? 'H-스토어' : 'H-펀딩랩'}${+a.x ? ' · 추가 ' + a.x + '(참고)' : ''} · ${esc(a.goal)} · ${a.fmt}</small></td><td rowspan="3"><span class="pill ${a.on ? 'p-ok' : 'p-gray'}">${a.on ? '진행 중' : '중지'}</span></td>${mrow(a, '', '<b>전체</b>')}<td rowspan="3"><a class="btn btn-line sm" href="#/ads/${owner}/${a.id}" style="width:auto">수정</a></td></tr><tr>${mrow(a, 'c', '반 친구')}</tr><tr>${mrow(a, 'f', '지인')}</tr>`).join('')}</tbody></table></div>`
    : `<div class="adwrap" style="grid-template-columns:minmax(0,1fr) 320px"><div class="hint">아직 만든 광고가 없습니다. [+ 만들기]로 시작하세요.<br><br><b>예시 — 하루온 텀블러 광고</b><br>· 캠페인 목표: 판매 · 연결 페이지: H-스토어<br>· 타겟: 25~44 · 전체 · 주방, 홈 · 리빙<br>· 미디어: 세로 4:5 — 광고 이미지에는 문구를 넣어도 됨<br>· 제목: ${esc(EX_AD.title)}<br>· 설명: ${esc(EX_AD.desc)}<br>· 기본 문구: ${esc(EX_AD.text)}<br>· 행동 유도: ${esc(EX_AD.cta)}</div><div>${adCard({ ...EX_AD, land: '#/store/ex' })}</div></div>`;
  // 총예산 현황 — 쓴 돈 · 계획(진행 중 광고의 남은 날까지) · 남은 돈
  const BG = res.budget || { main: { total: 100000, spent: 0, plan: 0 }, extra: { total: 100000, spent: 0, plan: 0 } };
  const bgRow = (lab, b) => { const sp = Math.min(100, b.spent / b.total * 100), pl = Math.min(100, Math.max(0, b.plan - b.spent) / b.total * 100); return `<div class="bgrow"><div class="bgl"><b>${lab}</b> <span class="meta">총예산 ${won(b.total)} · 쓴 돈 <b>${won(b.spent)}</b> · 계획 합계 ${won(b.plan)} · 아직 계획 안 한 돈 <b>${won(Math.max(0, b.total - b.plan))}</b></span></div><div class="bgbar"><i style="width:${sp}%"></i><i class="pl" style="width:${pl}%"></i></div></div>`; };
  const budgetCard = () => `<div class="card" style="padding:14px 16px;margin-bottom:14px"><b>총예산(가상)</b> <span class="meta">광고마다 일일 예산 · 기간을 정해 나눠 씀 — 예: 2만 원 × 5일, 또는 3만 원 × 3일 + 5천 원 × 2일(광고 두 개로 나누거나 중간에 일일 예산을 고침)</span>
      ${owner === 'me' ? bgRow('대표 상품 광고', BG.main) + bgRow('추가 상품 광고(참고용)', BG.extra) : bgRow('조 광고', BG.main)}
      <p class="cap" style="margin:6px 0 0">평가 기간 ${owner === 'me' ? '12/8~12/15' : '12/8~12/14'}에 쓰는 돈만 셈 · 진한 막대 = 쓴 돈(노출 1회 = 10원) · 연한 막대 = 평가 기간 남은 날까지 계획한 돈 · 쓴 돈이 총예산에 닿으면 평가 기간 끝날 때까지 그 묶음 광고 멈춤 · 평가 기간 뒤(~12/31)는 총예산 없이 일일 예산만 — 종료일을 12/31로 두면 다시 설정할 필요 없음</p></div>`;
  const ageSel = (id, v) => `<select id="${id}" style="width:110px">${AD_AGEOPT.map(n => `<option value="${n}" ${+v === n ? 'selected' : ''}>${n === 65 ? '65+' : n}</option>`).join('')}</select>`;
  view.innerHTML = `${adsBar()}<div class="lhead"><div><h1 style="font-size:22px">광고 관리자 — ${esc(brand)}</h1><div class="meta">메타 광고 관리자와 같은 순서(캠페인 → 광고 세트 → 광고) · H-피드에 게재 · 실제 집행 · 결제 없음 · ${owner === 'me' ? `대표 상품 광고 ${nM}/5 · 추가 상품 광고 ${nX}/5` : `광고 ${ads.length}/5`}</div></div>${tabs}</div>
    <div class="card" style="padding:14px 16px;margin-bottom:14px"><b>지인에게 보낼 H-피드 링크</b> <span class="meta">이 링크로 들어온 지인 <b>${res.brought || 0}명</b>${owner === 'me' ? '' : ' <small>(정량 점수엔 안 들어가지만 조 종합 순위가 같으면 많은 조가 앞)</small>'} — 입장 없이 연령 · 성별 · 관심사를 고르고 광고를 봄 · 반 친구 / 지인 숫자가 따로 집계됨</span>
      <div class="chl" style="margin-top:8px"><code>${esc(share)}</code><button class="btn btn-line copy" data-u="${esc(share)}" style="width:auto;padding:6px 12px;font-size:12.5px">복사</button></div></div>
    ${budgetCard()}
    <div class="sec" style="margin-top:0"><div class="lhead" style="margin:0 0 8px"><h2 style="margin:0">광고 성과</h2><div class="bar" style="gap:8px">${canNew ? `<a class="btn btn-meta sm" href="#/ads/${owner}/new" style="width:auto">+ 만들기</a>` : ''}</div></div>${rowsH}
      <p class="cap">※ CTR = 클릭 ÷ 노출 · CVR = 전환(장바구니 · 구매하기 · 알림 신청) ÷ 클릭 · 지출 = 노출 × 10원(가정 — CPM 10,000원) · CPA = 지출 ÷ 전환 · 현대 프로젝트2와 같은 지표 이름<br>※ 용어 — CTR(Click-Through Rate, 클릭률) / CVR(Conversion Rate, 전환율) / CPM(Cost Per Mille, 노출 1,000회당 비용) / CPA(Cost Per Action, 전환 1건당 비용)</p></div>
    ${cur ? `<div class="sec"><h2>${cur.id ? '광고 수정' : '새 광고 만들기'}</h2><div class="adwrap"><form class="card form" id="adf" style="padding:18px">
      <div class="adstep"><span>1</span><b>캠페인</b></div>
      <div class="f"><label for="cn">캠페인 이름</label><input id="cn" maxlength="40" value="${esc(cur.campaign)}" placeholder="예: 12월_하루온 텀블러_판매"></div>
      <div class="f"><label>캠페인 목표</label><div class="goals">${AD_GOALS.map(g => `<label class="${g[2] ? '' : 'off'}"><input type="radio" name="goal" value="${g[0]}" ${cur.goal === g[0] ? 'checked' : ''} ${g[2] ? '' : 'disabled'}> ${g[0]}${g[2] ? '' : ' <small>연습 없음</small>'}</label>`).join('')}</div><div class="hint">판매 = 장바구니 · 알림 신청 늘리기 · 트래픽 = 상품 페이지 방문 늘리기 · 인지도 = 많이 보이기</div></div>
      <div class="adstep"><span>2</span><b>광고 세트</b></div>
      <div class="f"><label for="asn">광고 세트 이름</label><input id="asn" maxlength="40" value="${esc(cur.adset)}" placeholder="예: 25~44 여성_주방"></div>
      <div class="f"><label>전환 위치</label><div class="ro">웹사이트 — <b id="landName"></b></div></div>
      <div class="f"><label>연결할 페이지</label><div class="radios">${[['store', 'H-스토어'], ['fund', 'H-펀딩랩']].map(x => `<label><input type="radio" name="site" value="${x[0]}" ${cur.site === x[0] ? 'checked' : ''}> ${x[1]}</label>`).join('')}</div><div class="hint">${owner === 'me' ? '광고를 누르면 가는 곳 — 내 대표 상품의 H-스토어 페이지 또는 H-펀딩랩 페이지(추가 상품은 H-스토어만)' : '광고를 누르면 가는 곳 — 강사가 공개한 우리 조 대표 상품의 H-스토어 페이지 또는 H-펀딩랩 페이지 · 조 광고 5개까지 · 이 광고 숫자가 조별 심사 점수에 반영 · 내 상품 광고는 나로 입장해 내 광고 만들기에서'}</div></div>${owner === 'me' ? `<div class="f"><label for="adx">광고할 상품</label><select id="adx"><option value="0" ${!+cur.x ? 'selected' : ''}>대표 상품 — 점수에 반영 (만든 광고 ${nM}/5)</option>${EXL.map(e => `<option value="${e.n}" ${+cur.x === e.n ? 'selected' : ''}>추가 상품 ${e.n} · ${esc(e.title || '')} — 참고용 (만든 광고 ${nX}/5)</option>`).join('')}</select><div class="hint"><b>대표 상품</b> — 광고 5개까지 · 이 광고 숫자가 개별 심사 점수에 반영<br><b>추가 상품</b> — 광고 따로 5개까지 · 점수에는 반영 안 됨(참고용) · H-스토어 상품만 · 갤러리에 올린 추가 상품만 목록에 노출됨<br><b>조 상품</b> — 여기서는 못 고름 · 조로 입장해 <b>조 광고 만들기</b>에서 따로(조별 심사 점수)</div></div>` : ''}
      <div class="f"><label>성과 목표</label><div class="ro" id="perf"></div></div>
      <div class="f"><label>예산 및 일정</label><div class="pgrid"><div class="f" style="margin:0"><label for="bud" class="sub">일일 예산(가상 · 원)</label><input id="bud" type="number" min="1000" max="100000" step="1000" value="${cur.budget}" inputmode="numeric"></div><div class="f" style="margin:0"><label for="sd" class="sub">시작 날짜</label><input id="sd" type="date" value="${esc(cur.start)}"></div><div class="f" style="margin:0"><label for="ed" class="sub">종료 날짜</label><input id="ed" type="date" max="2026-12-31" value="${esc(cur.end)}"></div></div><div class="hint" id="bplan"></div><div class="hint">총예산 10만 원(가상)은 <b>평가 기간(${owner === 'me' ? '12/8~12/15' : '12/8~12/14'})에 쓰는 돈</b>만 셈 — 그 안에서 광고마다 나눠 씀 · 그 전 · 뒤(~12/31)는 일일 예산만 있고 총예산 제한 없음(연습) · 일일 예산(1,000~100,000원)을 다 쓰면 그날은 피드에서 빠짐 · 일일 예산이 클수록 피드 앞쪽에 노출될 확률이 높고, 1만 원 이상이면 피드에 2번 · 3만 원 이상이면 3번 나옴(노출 · 비용은 한 사람 하루 한 번) · 시작 전 · 종료 뒤에는 노출 안 됨</div></div>
      <div class="f"><label>타겟</label><div class="tgt">
        <div><span class="sub">위치</span><div class="ro">대한민국</div></div>
        <div><span class="sub">연령</span><div style="display:flex;gap:8px;align-items:center;flex-wrap:nowrap">${ageSel('amin', cur.ageMin)}<span>~</span>${ageSel('amax', cur.ageMax)}</div></div>
        <div><span class="sub">성별</span><div class="radios">${['전체', '남성', '여성'].map(x => `<label><input type="radio" name="gender" value="${x}" ${cur.gender === x ? 'checked' : ''}> ${x}</label>`).join('')}</div></div>
        <div><span class="sub">상세 타겟팅 — 관심사 <small class="meta">(안 고르면 전체 · 최대 5개)</small></span><div class="radios">${AD_INTS.map(x => `<label><input type="checkbox" name="ints" value="${x}" ${cur.interests.includes(x) ? 'checked' : ''}> ${x}</label>`).join('')}</div></div></div>
        <div class="hint">타겟을 좁히면 맞는 사람에게만 보여 노출은 줄고 클릭률은 오를 수 있음 — H-피드에서 보는 사람이 고른 '연령 · 성별 · 관심사'와 맞아야 노출됨</div></div>
      <div class="f"><label>노출 위치</label><div class="radios"><label><input type="radio" name="pl" value="Advantage+" ${cur.placement !== '수동' ? 'checked' : ''}> Advantage+ 노출 위치(권장)</label><label><input type="radio" name="pl" value="수동" ${cur.placement === '수동' ? 'checked' : ''}> 수동 노출 위치</label></div><div class="hint">연습에서는 어느 쪽이든 H-피드(인스타그램 피드 모양) 한 곳에 게재</div></div>
      <div class="adstep"><span>3</span><b>광고</b></div>
      <div class="f"><label for="adn">광고 이름</label><input id="adn" maxlength="40" value="${esc(cur.adname)}" placeholder="예: 출근길 커피_1:1_A"></div>
      <div class="f"><label>광고 설정 — 계정</label><div class="ro">${esc(brand)}(인스타그램 계정 대신 연습 이름)</div></div>
      <div class="f"><label>형식</label><div class="radios"><label><input type="radio" checked disabled> 단일 이미지(움직이는 GIF 가능)</label><label class="off"><input type="radio" disabled> 슬라이드 <small>연습 없음</small></label><label class="off"><input type="radio" disabled> 컬렉션 <small>연습 없음</small></label></div><div class="help">슬라이드 = 옆으로 넘겨 보는 카드 여러 장(최대 10장, 카드마다 이미지·링크 따로) / 컬렉션 = 위에 대표 이미지, 아래 상품 사진 3~4개(누르면 전체 화면 상품 목록) / 연습은 모두 단일 이미지 — 같은 형식이어야 CTR을 공정하게 비교할 수 있어요</div></div>
      <div class="f"><label>미디어 <small class="meta">(이미지 · 움직이는 GIF 2MB까지 · 한 변 1,080px 이상)</small></label><div class="radios">${[['1:1', '정사각형 1:1'], ['4:5', '세로 4:5']].map(x => `<label><input type="radio" name="fmt" value="${x[0]}" ${cur.fmt === x[0] ? 'checked' : ''}> ${x[1]}</label>`).join('')}</div><input type="file" accept="image/*" id="adimg" style="margin-top:6px"><div class="hint">고른 비율로 가운데가 잘려 보임 — 미리 1:1 또는 4:5로 잘라 올리면 정확 · 광고 이미지에는 문구를 넣어도 됨(글자가 너무 많으면 노출이 줄 수 있음)</div></div>
      <div class="f"><label for="adtx">기본 문구 <small class="meta" id="adtxn"></small></label><textarea id="adtx" maxlength="300" rows="3" placeholder="1~2문장 — 고객의 고민에서 시작">${esc(cur.text || '')}</textarea></div>
      <div class="f"><label for="adti">제목 <small class="meta" id="adtin"></small></label><input id="adti" maxlength="40" value="${esc(cur.title || '')}" placeholder="25자 안팎"></div>
      <div class="f"><label for="adde">설명 <small class="meta">(선택)</small></label><input id="adde" maxlength="60" value="${esc(cur.desc || '')}" placeholder="예: 첫 판매 가격 · 2개 세트"></div>
      <div class="f"><label for="adcta">행동 유도</label><select id="adcta">${AD_CTA.map(x => `<option ${cur.cta === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="f"><label>웹사이트 URL</label><div class="ro" id="landUrl"></div></div>
      ${cur.id ? `<div class="f"><label>게재 상태</label><div class="radios"><label><input type="radio" name="on" value="1" ${cur.on ? 'checked' : ''}> 진행 중</label><label><input type="radio" name="on" value="0" ${!cur.on ? 'checked' : ''}> 중지</label></div></div>` : ''}
      <div class="bar"><a class="btn btn-line" href="#/ads/${owner}" style="width:auto">닫기</a><button class="btn btn-meta" type="submit" style="width:auto">${cur.id ? '게시(수정)' : '게시'}</button></div></form>
      <div><div class="meta" style="margin-bottom:6px">광고 미리보기 — 인스타그램 피드</div><div id="adpv"></div></div></div></div>` : ''}`;
  $$('.copy').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.u); toast('복사했습니다 — 카톡 · 문자로 지인에게 보내세요'); } catch (e) { toast('주소를 길게 눌러 복사하세요'); } });
  aiCtx = null; aiTutorMount(tok);
  if (!cur) return;
  let imgUrl = cur.img || '';
  const val = () => ({ id: cur.id || '', campaign: $('#cn').value, adset: $('#asn').value, adname: $('#adn').value, x: owner === 'me' && $('#adx') ? +$('#adx').value : 0, site: owner === 'me' && $('#adx') && +$('#adx').value ? 'store' : $('input[name=site]:checked').value, goal: ($('input[name=goal]:checked') || {}).value || '판매', fmt: $('input[name=fmt]:checked').value, img: imgUrl, text: $('#adtx').value, title: $('#adti').value, desc: $('#adde').value, cta: $('#adcta').value, ageMin: +$('#amin').value, ageMax: +$('#amax').value, gender: $('input[name=gender]:checked').value, interests: $$('input[name=ints]:checked').map(x => x.value).slice(0, 5), budget: +$('#bud').value || 10000, start: $('#sd').value, end: $('#ed').value, placement: $('input[name=pl]:checked').value, on: cur.id ? $('input[name=on]:checked').value === '1' : true });
  const pv = () => {
    const a = { ...val(), brand }; $('#adpv').innerHTML = adCard(a, true); capClamp($('#adpv'));
    const t = $('#adti').value.length, x = $('#adtx').value; $('#adtin').textContent = `${t}자${t > 25 ? ' — 25자 안팎으로' : ''}`;
    const sent = x.split(/[.!?。]\s*|\n/).filter(y => y.trim()).length; $('#adtxn').textContent = `${x.length}자 · ${sent}문장${sent > 2 ? ' — 1~2문장으로' : ''}`;
    const g = AD_GOALS.find(z => z[0] === a.goal) || AD_GOALS[5]; $('#perf').textContent = g[1];
    const sn = a.site === 'store' ? 'H-스토어' : 'H-펀딩랩'; $('#landName').textContent = sn + (owner === 'me' ? ' 내 페이지' : ' 우리 조 상품');
    $$('input[name=site]').forEach(r => { r.disabled = !!a.x; if (a.x) r.checked = r.value === 'store'; });
    { // 예산 계획 — 이 광고 + 다른 광고 계획 합계 ≤ 총예산
      const k = a.x ? 'extra' : 'main'; const day = res.today || today; const before = cur.before || 0;
      const other = BG[k].plan - (cur.id && (+cur.x ? 'extra' : 'main') === k ? (cur.plan || 0) : 0);
      const w = adWin(ownerKey); const from = [day, a.start || day, w[0]].sort().pop(), to = a.end && a.end < w[1] ? a.end : w[1]; const n = a.end && from <= to ? dayN(from, to) : 0; const dly = Math.min(+a.budget || 0, 100000);
      const me = a.on === false ? before : before + dly * n; const tot = other + me; const over = tot > BG[k].total;
      $('#bplan').innerHTML = !a.end ? '⚠️ 종료 날짜를 정해 주세요 — 총예산 안에서 계획을 세워야 저장됩니다'
        : `이 광고 계획 <b>${won(me)}</b> = ${before ? '이미 쓴 돈 ' + won(before) + ' + ' : ''}일일 ${won(dly)} × 평가 기간 ${n}일 · 다른 광고 계획 ${won(other)} · 합계 <b style="color:${over ? '#C0392B' : 'inherit'}">${won(tot)}</b> / 총예산 ${won(BG[k].total)}${over ? ' — <b style="color:#C0392B">넘어서 저장 안 됨</b>' : ' · 남는 돈 ' + won(BG[k].total - tot)}`;
    }
    $('#landUrl').textContent = owner === 'me' ? `${sn} — ${who.team}조 ${who.name} ${a.x ? '추가 상품 ' + a.x : '개인 상품(대표)'} 페이지(광고로 들어온 수를 따로 셈)` : `${location.origin}${location.pathname}#/${a.site}/${who.team}`;
  };
  $('#adf').addEventListener('input', pv); $('#adf').addEventListener('change', pv); pv();
  aiCtx = () => { const a = val(); return { 목표: a.goal, 연결: a.site === 'fund' ? 'H-펀딩랩' : 'H-스토어', 추가상품: a.x || 0, 연령: (a.ageMin || '') + '~' + (a.ageMax || ''), 성별: a.gender, 관심사: a.interests, 일일예산: a.budget, 시작일: a.start, 종료일: a.end, 형식: a.fmt, 기본문구: a.text, 제목: a.title, 설명: a.desc, 행동유도: a.cta }; };
  $('#adimg').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const bmp = await new Promise((res2, rej) => { const im = new Image(); im.onload = () => res2(im); im.onerror = rej; im.src = URL.createObjectURL(f); }); if (Math.min(bmp.naturalWidth, bmp.naturalHeight) < 1080) toast(`이미지가 ${bmp.naturalWidth}×${bmp.naturalHeight}px — 한 변 1,080px 이상 권장`); toast('올리는 중…'); imgUrl = await uploadImg(f, 1440, f.type === 'image/gif'); pv(); toast(f.type === 'image/gif' ? '움직이는 GIF를 올렸습니다' : '이미지를 올렸습니다'); } catch (err) { toast(err.message || '이미지를 올리지 못했습니다'); } };
  $('#adf').onsubmit = async e => { e.preventDefault(); const b = $('#adf button[type=submit]'); b.disabled = true; try { await api('adSave', { token: tok, owner, ad: val() }); toast(cur.id ? '수정했습니다' : '게시했습니다 — H-피드에 노출됩니다'); go('#/ads/' + owner); } catch (err) { toast(err.message); b.disabled = false; } };
}

/* ===== 교육생 사용 설명서 (#/guide) — 입장 없이 누구나 · 수업에서 띄워 설명하고 보면서 따라 하기 ===== */
function vGuide() {
  const G = 'img/guide/';
  const step = (n, t, lines, pic) => `<div class="gstep"><div class="gtx"><div class="gh"><span class="gn">${n}</span><b>${t}</b></div><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul></div>${pic ? `<img class="gpic" src="${G}${pic}.jpg" alt="${esc(t)} 화면" loading="lazy">` : ''}</div>`;
  const sec = (id, ic, t, sub, body) => `<section class="gsec" id="g-${id}"><h2>${ic} ${t}${sub ? ` <small>${sub}</small>` : ''}</h2>${body}</section>`;
  const toc = [['map', '🗺️ 한눈에'], ['in', '🔑 입장'], ['team', '🛍️ 조 상품 등록'], ['me', '🌱 1인 1페이지'], ['ad', '📣 광고'], ['pres', '🎤 발표 평가'], ['num', '📊 숫자 보는 법'], ['faq', '❓ 막힐 때']];
  view.innerHTML = `${mgrBar()}<div class="lhead"><div><h1 style="font-size:24px">📖 H-마켓 사용 설명서</h1><div class="meta">H-스토어 · H-펀딩랩 · H-피드 — 교육생이 등록하고 연습하는 법 · 이 화면을 옆에 켜 두고 따라 해 보세요</div></div></div>
    <div class="gtoc">${toc.map(x => `<button type="button" data-to="g-${x[0]}">${x[1]}</button>`).join('')}</div>
    ${sec('map', '🗺️', 'H-마켓 한눈에', '', `<div class="gmap"><div class="card"><b>누구나 보는 곳</b><small>입장 없이 · 지인에게 링크 공유</small><p>H-마켓 첫 화면 → <b>H-스토어</b>(스마트스토어처럼) · <b>H-펀딩랩</b>(와디즈 오픈예정처럼) · <b>H-피드</b>(인스타그램 광고처럼)<br>스토어 · 펀딩랩은 위쪽 탭으로 <b>조별 상품 / 개인 상품</b>이 나뉨</p></div>
      <div class="card"><b>교육생만 들어가는 곳</b><small>H-마켓 첫 화면 맨 아래 '교육생 입장'</small><p>👥 <b>조로 하는 일</b> — 조 상품 등록 · 조 광고 만들기<br>🙋 <b>나 혼자 하는 일</b> — 내 1인 1페이지 · 내 광고 만들기 · 조 발표 평가</p></div></div>
      <div class="gwhen"><span><b>지금부터</b> 미리 등록 · 임시저장</span><span><b>12/8</b> H-스토어 공개</span><span><b>12/9</b> H-펀딩랩 공개</span><span><b>12/10</b> 광고 게재</span><span><b>12/15</b> 조 발표 · 평가</span></div>`)}
    ${sec('in', '🔑', '입장하기', '할 일을 먼저 고르면 맞는 칸이 하나만 나와요', step(1, 'H-마켓 첫 화면 맨 아래 「교육생 입장」', ['교육생 메뉴에서 할 일을 고릅니다', '<b>👥 조로 하는 일</b>은 조 비밀번호, <b>🙋 나 혼자 하는 일</b>은 나만의 번호로 들어가요'], 'my')
      + step(2, '👥 조로 입장 — 조 비밀번호', ['조를 고르고 조 비밀번호(디스코드 공지)를 넣습니다', '조원 누구나 같은 비밀번호 · 같은 화면을 함께 고쳐요'], 'login_team')
      + step(3, '🙋 나로 입장 — 조 · 이름 · 본인 번호', ['<b>처음</b>: 조 · 이름을 쓰고 본인 번호(숫자 4자리)를 <b>내가 정함</b> + 반 비밀번호', '<b>다음부터</b>: 조 · 이름 · 본인 번호만', '본인 번호는 꼭 기억하기 — 잊으면 강사에게(다시 정할 수 있게 지워 줌)'], 'login_me'))}
    ${sec('team', '🛍️', '조 상품 등록', 'H-스토어 = 스마트스토어 · H-펀딩랩 = 와디즈와 같은 메뉴 · 순서', step(1, '우리 조 화면에서 고르기', ['<b>H-스토어 상품 등록</b> / <b>H-펀딩랩 프로젝트 만들기</b> 중 하나를 누름', '오른쪽 위 표시: 작성 전 → 작성 중 → 심사 요청 → 공개'], 'manage')
      + step(2, '실제 등록 화면처럼 칸 채우기', ['카테고리 → 상품명 → 판매가 → 옵션 → 이미지 → 상세설명 … 실제와 같은 순서', '칸마다 회색 안내 글 · 빨간 경고(검색 품질)를 보며 고치기 — 경고가 있어도 저장은 됨', '<b>옵션</b>: 패션처럼 색상 × 사이즈면 옵션 구성타입 <b>조합형</b> → 옵션명 · 값(쉼표) 쓰고 「옵션목록으로 적용」', '<b>이미지</b>: 대표이미지 1장(글자 없이 · 스토어 1:1 · 펀딩랩 16:9) · 추가이미지 9장까지 · 상세는 <b>구간마다 그 구간 사진 1~6장 + 글</b>(가로 860 · 한 장 세로 2,000px까지)'], 'studio')
      + step(3, '임시저장 → 미리보기 → 고치기', ['수시로 <b>임시저장</b>(펀딩랩은 저장) — H-마켓에는 아직 노출 안 됨', '<b>미리보기</b>로 손님이 볼 화면을 확인하고 고치기를 반복', '다 되면 <b>저장하기(심사 요청)</b> → 강사가 확인 후 <b>공개</b>', '심사 요청한 작업본은 반 친구들도 교육생 메뉴 <b>👀 다른 조 작업 보기</b>에서 볼 수 있어요(보기만 · 반 안에서만) — 다른 조 것도 참고하되 그대로 베끼지 않기', '🔗 <b>함께 보면 좋은 상품</b>(선택) — 등록 화면 맨 아래에서 권하는 문구 + 카드 10개까지(우리 조 다른 상품 · 조원 개인 상품, 공개된 것만) · 미리보기 맨 아래에서 확인 · 강사 공개 뒤 H-마켓에 반영'], 'studio_bottom')
      + step(4, '공개 뒤에도 고칠 수 있어요', ['고쳐서 저장하면 상태가 「공개(수정 중)」 — H-마켓에는 <b>지난 공개본이 그대로</b>', '다시 심사 요청 → 강사가 공개하면 고친 내용으로 바뀜 · 장바구니 · 알림 숫자는 그대로 이어짐', '강사가 「고칠 곳」을 적어 돌려보내면 우리 조 화면에 한 줄로 보여요'])
      + step(5, '상품 Q&A — 묻고 답하기', ['상품 상세 맨 아래 <b>Q&A</b> — 우리 반만 보고 씀(외부 손님에게는 안 보임) · 공개 전에도 심사 요청한 작업본이면 「다른 조 작업 보기」 미리보기에서 질문 가능', '다른 조 상품에 궁금한 점을 질문 · 🔒 비밀글도 가능 · 우리 조 상품에는 질문하지 않음', '우리 조 상품에 온 질문은 조로 입장해서 등록 화면 <b>미리보기</b> 맨 아래(공개 뒤에는 상품 페이지)에서 <b>답변 달기</b> — 교육생 메뉴 카드 · 조 화면에 「💬 새 질문 ○」 표시', '<b>질문 후 24시간 안에 단 답변만</b> 12/15 답변율에 반영 · 개인 1인 1페이지 질문은 본인이 답변']))}
    ${sec('me', '🌱', '내 1인 1페이지', '각자 고른 상품으로 혼자 만드는 연습 페이지', step(1, '나로 입장 → 개인 연습', ['H-스토어 · H-펀딩랩 카드에서 <b>등록 시작</b> — 조 상품 등록과 같은 화면', '저장만 하면 <b>나와 강사만</b> 봄', '대표 상품(H-스토어 · H-펀딩랩 각 1개) 말고도 <b>H-스토어 추가 상품을 10개까지</b> — 개인 연습 화면 「+ 추가 상품 만들기」(약식 · 평가는 대표 상품만)'], 'practice')
      + step(2, '빈칸 검사 · 갤러리에 올리기', ['빈칸이 없으면 <b>갤러리에 올리기</b> → H-마켓 <b>「개인 상품」 탭</b>에 공개(조별 상품과 따로)', '밖에서 보면 이름 가운데 글자를 가림(홍○동) · 싫으면 언제든 <b>내리기</b>', '<b>링크 복사</b>로 지인에게 보내 응원 받기 — 반 친구는 평가(상세페이지 심사 50점 · 12/16부터)까지', '🔗 <b>함께 보면 좋은 상품</b>(선택) — 개인 연습 화면 맨 아래에서 우리 조 상품 · 내 다른 상품을 10개까지 · 갤러리에 다시 올리면 반영', '📝 <b>반 친구 대표 상품을 모두 평가</b> — <b>12/16 개별 심사 때 강사가 열면</b> 평가 칸이 나타남 · 개인 상품 목록 위 「평가 진행 n / 전체」 · <b>다음 평가할 페이지 →</b> · 「평가 안 한 것」 탭 · 수업에 못 와도 어디서나 나로 입장해 평가'], 'gallery'))}
    ${sec('ad', '📣', '광고 만들기', '12/10 · 메타 광고 관리자와 같은 순서', step(1, '조 광고 / 내 광고 고르기', ['교육생 메뉴 → <b>조 광고 만들기</b>(조 비밀번호) 또는 <b>내 광고 만들기</b>(나로 입장)', '캠페인(목표) → 광고 세트(타겟 · 예산 · 일정) → 광고(이미지 · 문구 · 버튼) — 쓰는 대로 피드 미리보기가 함께 보임', '<b>총예산 10만 원(가상)</b> — 조 광고 조당 / 내 대표 상품 광고 인당 / 내 추가 상품 광고 따로 · <b>평가 기간(조 12/8~12/14 · 개인 12/8~12/15)에 쓰는 돈만 셈</b> · 광고마다 일일 예산 · 기간을 정해 나눠 씀(예: 2만 원 × 5일, 또는 3만 원 × 3일 + 5천 원 × 2일) · 계획 합계가 총예산을 넘으면 저장 안 됨 · 쓴 돈이 총예산에 닿으면 평가 기간 동안 멈춤 · 평가 기간 뒤(~12/31)는 일일 예산만', '<b>광고 개수</b> — 조 광고 5개 / 내 대표 상품 광고 5개(개별 심사 반영) / 내 추가 상품 광고 따로 5개(참고 · 점수 빠짐) · 내 광고는 광고 세트의 <b>「광고할 상품」</b>에서 대표 · 추가 n번을 골라 상품마다 따로 걸 수 있음', '게시하면 <b>H-피드</b>에 노출됨 · 광고를 누르면 조 상품(내 광고는 내 1인 1페이지)으로 감', '광고 관리자 맨 위 <b>지인에게 보낼 H-피드 링크</b> → 반 친구 / 지인 숫자가 따로 집계']))}
    ${sec('pres', '🎤', '조 발표 평가', '12/15 · 나로 입장 · 한 사람 한 표', step(1, '발표가 끝나면 강사가 그 조를 열어요', ['교육생 메뉴 → <b>조 발표 평가</b> → 화면을 켜 두면 열린 조가 저절로 나타남', 'PSSD 5항목(P 문제 인식 · S 실현 가능성 · S 성장 전략 · D 향후 발전방안 · Q 질의응답) 1~5점 + 한 줄 의견', '<b>우리 조는 평가하지 않음</b> · 강사가 닫기 전까지 점수 고치기 가능', '최종 = H-마켓 정량 50 + 정성 50(교육생 평균 25 + 강사 25)'], 'pres'))}
    ${sec('num', '📊', '숫자 보는 법', '조 화면 · 개인 연습 화면 · 조별 · 개별 심사 점수', `<div class="card tblw"><table><thead><tr><th>숫자</th><th>뜻</th><th>무엇의 힘</th></tr></thead><tbody>
      <tr><td><b>썸네일 클릭률</b></td><td>목록에 들어온 사람 중 우리 카드를 누른 비율</td><td>대표이미지 · 상품명 · 가격</td></tr>
      <tr><td><b>상세 방문</b></td><td>상세페이지를 연 사람(목록 · 공유 링크 · 광고 · 연계 카드로 들어온 사람 모두)</td><td>노출 · 홍보</td></tr>
      <tr><td><b>전환율</b></td><td>상세 방문 중 장바구니(펀딩랩은 알림 신청)를 누른 비율</td><td>상세페이지 · 판매 구성</td></tr>
      <tr><td><b>♥ 좋아요</b></td><td>하트를 누른 사람(다시 누르면 취소)</td><td>호감</td></tr>
      <tr><td><b>광고 CTR</b></td><td>광고를 본 사람 중 누른 비율</td><td>광고 이미지 · 문구 · 타겟</td></tr>
      <tr><td><b>Q&A 답변율</b></td><td>우리 상품에 온 질문 중 24시간 안에 답변한 비율</td><td>고객 응대</td></tr><tr><td><b>Q&A 질문 수</b></td><td>내가 질문한 서로 다른 상품 수(조는 조원 1인당 평균 · 조로 입장해 남긴 질문도 조 합계에 더함)</td><td>다른 상품에 대한 관심</td></tr></tbody></table></div>
      <p class="cap">※ 모두 한 사람 한 번씩 셈 · 내가 내 페이지를 누른 건 개인 페이지 · 광고에서 빠짐 · ♥ 빼고 7개가 정량 지표 — 순위대로 배점까지(1위 = 배점 전부 · 기록이 0이면 0점) · 대표 상품만 셈(추가 상품 빠짐)</p>
      <div class="card tblw"><table><thead><tr><th>묶음</th><th>정량 50 배점 <small class="meta">— 조별 · 개별 같음</small></th><th class="r">배점</th></tr></thead><tbody>
      <tr><td rowspan="2" style="vertical-align:middle"><b style="color:var(--brand,#2B5EA7)">유입 15</b></td><td>광고 CTR</td><td class="r">7.5</td></tr><tr><td>썸네일 클릭률</td><td class="r">7.5</td></tr>
      <tr><td rowspan="1" style="vertical-align:middle"><b style="color:var(--brand,#2B5EA7)">방문 5</b></td><td>상세 방문 <small class="meta">— 광고 · 썸네일과 겹쳐 낮춤 · 조는 1인당 방문(÷ 조원 수) · 개인은 연계 카드 방문만 조 크기로 보정(× 반 평균 조원 수 ÷ 우리 조원 수)</small></td><td class="r">5</td></tr>
      <tr><td rowspan="2" style="vertical-align:middle"><b style="color:var(--brand,#2B5EA7)">전환 20</b></td><td>장바구니 전환율</td><td class="r">10</td></tr><tr><td>알림 신청 전환율</td><td class="r">10</td></tr>
      <tr><td rowspan="2" style="vertical-align:middle"><b style="color:var(--brand,#2B5EA7)">소통 10</b></td><td>Q&A 답변율</td><td class="r">5</td></tr><tr><td>Q&A 질문 수 <small class="meta">— 질문한 서로 다른 상품 수 · 조는 조원 1인당 평균(조 입장 질문 포함)</small></td><td class="r">5</td></tr>
      <tr><td><b>합계</b></td><td><b>정량 50점</b></td><td class="r"><b>50</b></td></tr></tbody></table></div>
      <div class="card tblw" style="margin-top:12px"><table><thead><tr><th>심사</th><th>정량 50</th><th>정성 50</th></tr></thead><tbody>
      <tr><td><b>조별 심사</b><br><small class="meta">12/15</small></td><td>조 상품 · 조 광고 · 조원 질문<br><small class="meta">12/8~12/14 · 9개 조 순위</small></td><td>발표 평가 — 교육생 25 + 강사 25</td></tr>
      <tr><td><b>개별 심사</b><br><small class="meta">12/16</small></td><td>내 대표 상품 · 내 광고 · 내 질문<br><small class="meta">12/8~12/15 · 반 전체 순위</small></td><td>반 친구 상세페이지 평가 평균<br><small class="meta">상품 이해도·USP(25) / 기획력·흐름(10) / 콘텐츠·메시지(5) / 가독성(5) / 구매전환·완성도(5)</small></td></tr></tbody></table></div>
      <div class="card tblw" style="margin-top:12px"><table><thead><tr><th>항목(배점)</th><th>무엇을 보나 <small class="meta">— 개별 심사 정성 50</small></th></tr></thead><tbody>${SCORE_ITEMS.map(x => `<tr><td><b>${esc(x[0])}(${x[1]})</b></td><td style="white-space:normal">${esc(x[2])}</td></tr>`).join('')}</tbody></table></div>
      <p class="cap">🎯 평가 방향 — ${esc(SCORE_DIR)} · 12/1 일경험 상세페이지 평가표와 같은 항목(배점은 절반)</p>`)}
    ${sec('faq', '❓', '막힐 때', '', `<div class="card tblw"><table><tbody>
      <tr><td><b>본인 번호를 잊었어요</b></td><td>강사에게 — 번호를 지워 주면 다음 입장 때 반 비밀번호와 함께 새로 정함</td></tr>
      <tr><td><b>「저장 안 됨」이 떠요</b></td><td>임시저장(저장)을 누르기 전 — 창을 닫기 전에 꼭 저장</td></tr>
      <tr><td><b>이미지가 안 올라가요</b></td><td>사진 파일만 올라감(크면 자동으로 줄임) · 상세 사진은 한 장 세로 2,000px까지 — 길면 나눠서 구간마다 최대 6장 · 움직이는 GIF는 상세 구간에만 2MB까지</td></tr>
      <tr><td><b>조원이 동시에 고쳤어요</b></td><td>마지막에 저장한 내용이 남음 — 한 사람이 저장하고 나머지는 미리보기로 확인</td></tr>
      <tr><td><b>공개했는데 H-마켓에 안 보여요</b></td><td>심사 요청만으로는 노출 안 됨 — 강사가 「공개」를 눌러야 노출됨</td></tr>
      <tr><td><b>개인 페이지를 숨기고 싶어요</b></td><td>개인 연습 → 「내리기」 — 바로 나만 보는 상태로</td></tr></tbody></table></div>`)}
    <p class="cap" style="text-align:center;margin-top:20px">H-마켓은 수업 연습용 가상 사이트 — 실제 판매 · 결제 · 배송 없음 · <a href="#/my">교육생 메뉴로 →</a></p>`;
  $$('[data-to]').forEach(b => b.onclick = () => { const el = document.getElementById(b.dataset.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

// 정량 순위 → 교육생에게 보낼 모양(12/7 확정) — 점수 · 수치는 빼고 순위만 · 지표별 1위 · 오늘의 상승왕 · 다음 순위까지 가장 차이 나는 지표 · 개인은 명예의 전당(지표별 TOP 3) + 내 순위(나만) · 막판 블라인드(조 12/13~ · 개인 12/14~)
function rankShape_(F, myTeam, myKey, prev, today, prev2) { // prev = 어젯밤 순위 · prev2 = 그젯밤 순위(어제의 상승왕)
  const K = ['ctr', 'thumb', 'visit', 'cartRate', 'alarmRate', 'qna', 'ask'];
  const BT = today >= '2026-12-13' && today < '2026-12-15', BP = today >= '2026-12-14';
  const rk = (x, k) => (x.pts[k] && x.pts[k].v > 0) ? x.pts[k].rank : null;
  const ranks = x => { const o = {}; K.forEach(k => { o[k] = rk(x, k); }); return o; };
  const gap = (L, x) => { if (!x) return null; const up = L.filter(y => y.r < x.r).sort((a, b) => b.r - a.r)[0]; if (!up) return { top: true }; let best = null, d = 0; K.forEach(k => { const g = ((up.pts[k] || {}).pt || 0) - ((x.pts[k] || {}).pt || 0); if (g > d) { d = g; best = k; } }); return best ? { to: up.r, k: best } : null; };
  const pv = (m, id, i) => { const v = m && m[id]; if (v === undefined || v === null) return 0; return Array.isArray(v) ? (v[i] || 0) : (i === 0 ? v : 0); }; // 저장된 어제 순위 [종합, 지표 7개] · 0 = 기록 없음
  const rise = (L, m, i) => { if (!m) return []; const R = L.map(x => { const now = i === 0 ? x.r : rk(x, K[i - 1]), was = pv(m, x.id, i); return { x: x, d: now && was ? was - now : 0 }; }).filter(o => o.d > 0); const mx = R.reduce((a, o) => Math.max(a, o.d), 0); return mx ? R.filter(o => o.d === mx).slice(0, 3) : []; };
  const riseK = (L, m, f) => { const o = {}; K.forEach((k, j) => { o[k] = rise(L, m, j + 1).map(f); }); return o; };
  const riseY = (L, m2, m1, i) => { if (!m2 || !m1) return []; const R = L.map(x => { const was = pv(m2, x.id, i), now = pv(m1, x.id, i); return { x: x, d: was && now ? was - now : 0 }; }).filter(o => o.d > 0); const mx = R.reduce((a, o) => Math.max(a, o.d), 0); return mx ? R.filter(o => o.d === mx).slice(0, 3) : []; }; // 어제 하루(그젯밤 → 어젯밤)
  const riseYK = (L, m2, m1, f) => { const o = { _all: riseY(L, m2, m1, 0).map(f) }; K.forEach((k, j) => { o[k] = riseY(L, m2, m1, j + 1).map(f); }); return o; };
  const empty = L => L.every(x => K.every(k => !rk(x, k)));
  const T = F.teams.slice().sort((a, b) => a.r - b.r), P = F.persons;
  const mt = myTeam ? T.find(x => x.team === myTeam) : null, mp = myKey ? P.find(x => x.id === myKey) : null;
  const hall = {}; K.forEach(k => { hall[k] = P.filter(x => rk(x, k) && rk(x, k) <= 3).sort((a, b) => rk(a, k) - rk(b, k)).slice(0, 5).map(x => ({ team: x.team, name: x.name, rank: rk(x, k) })); });
  const FL = F.flags || { teams: {}, persons: {} }; // 의심 활동(공개 표시)
  return { ok: true, at: F.at, from: F.from, to: F.to, pqTo: F.pqTo, blindT: BT, blindP: BP, myTeam: myTeam || '',
    flags: { teams: Object.keys(FL.teams || {}).map(t => ({ team: t, n: FL.teams[t].n, at: FL.teams[t].at })), persons: Object.keys(FL.persons || {}).map(k => { const i = k.indexOf('|'); return { team: k.slice(0, i), name: k.slice(i + 1), n: FL.persons[k].n, at: FL.persons[k].at }; }) },
    emptyT: empty(T), emptyP: empty(P), hasPrev: !!prev,
    teams: BT ? null : T.map(x => ({ team: x.team, r: x.r, ranks: ranks(x), pr: pv(prev && prev.t, x.id, 0) || 0 })),
    teamRiseY: BT ? {} : riseYK(T, prev2 && prev2.t, prev && prev.t, o => ({ team: o.x.team, d: o.d })), personRiseY: BP ? {} : riseYK(P, prev2 && prev2.p, prev && prev.p, o => ({ team: o.x.team, name: o.x.name, d: o.d })),
    teamGap: BT || !mt ? null : gap(T, mt), teamRise: BT ? [] : rise(T, prev && prev.t, 0).map(o => ({ team: o.x.team, d: o.d })), teamRiseK: BT ? {} : riseK(T, prev && prev.t, o => ({ team: o.x.team, d: o.d })),
    hall: BP ? null : hall, nP: P.length,
    myVals: mt ? { v: (() => { const o = {}; K.forEach(k => { o[k] = (mt.pts[k] || {}).v || 0; }); return o; })(), raw: mt.raw || null, lv: F.lv || 0 } : null,
    me: BP || !mp ? null : { r: mp.r, ranks: ranks(mp), gap: gap(P, mp), rise: pv(prev && prev.p, mp.id, 0) ? pv(prev.p, mp.id, 0) - mp.r : null },
    personRise: BP ? [] : rise(P, prev && prev.p, 0).map(o => ({ team: o.x.team, name: o.x.name, d: o.d })), personRiseK: BP ? {} : riseK(P, prev && prev.p, o => ({ team: o.x.team, name: o.x.name, d: o.d })) };
}
/* ===== 정량 순위 (#/rank) — 12/8~ 조(12/8~12/14) · 개인(12/8~12/15) 정량 50점 · 7개 지표별 순위 · 반 안에서만 · 5분마다 갱신 ===== */
// 12/17 강사 결정: 개별 심사가 끝난 뒤 '내 순위'에 내 점수 전부 공개(나만 보임) — 지표별 실제 수치 · 점수 · 순위 + 정량 · 정성 · 합계
const PW_SHOW = { ctr: 7.5, thumb: 7.5, visit: 5, cartRate: 10, alarmRate: 10, qna: 5, ask: 5 };
function myDetail(d) {
  if (!d || !d.pts) return '';
  const val = (k, v) => k === 'visit' ? (+v || 0).toLocaleString('ko-KR') : k === 'ask' ? (+v || 0) + '개' : ((+v || 0) * 100).toFixed(1) + '%';
  const rows = RK.map(([k, lb]) => { const p = d.pts[k] || {}; return `<tr><td>${lb}</td><td class="r num">${p.v ? val(k, p.v) : '<span class="meta">기록 없음</span>'}</td><td class="r num"><b>${p.pt || 0}</b> <small class="meta">/ ${PW_SHOW[k]}</small></td><td class="r num">${p.v ? p.rank + '위' : '—'}</td></tr>`; }).join('');
  return `<div style="margin-top:12px"><div class="meta" style="margin-bottom:6px"><b>내 개별 심사 점수</b> <small>(나만 보여요 · 개별 심사가 끝나 공개)</small></div><div class="tblw"><table><thead><tr><th>지표</th><th class="r">실제 수치</th><th class="r">점수</th><th class="r">반 순위</th></tr></thead><tbody>${rows}<tr style="font-weight:700"><td>정량</td><td></td><td class="r num">${d.quant} <small class="meta">/ 50</small></td><td></td></tr><tr style="font-weight:700"><td>정성 <small class="meta">반 친구 평가 · H-스토어</small></td><td></td><td class="r num">${d.qual} <small class="meta">/ 50</small></td><td></td></tr><tr style="font-weight:700"><td>합계</td><td></td><td class="r num">${d.total} <small class="meta">/ 100</small></td><td class="r num">${d.trank}위</td></tr></tbody></table></div><p class="cap">※ 대표 상품 12/8~12/15 기록 · 지표마다 반 순위로 점수(1위 = 배점 전부 · 기록 없으면 0점) · 정성은 평가를 연 뒤 받은 H-스토어 반 친구 평가 평균</p></div>`;
}
const RK = [['ctr', '광고 CTR'], ['thumb', '썸네일 클릭률'], ['visit', '상세 방문'], ['cartRate', '장바구니 전환율'], ['alarmRate', '알림 신청 전환율'], ['qna', 'Q&A 답변율'], ['ask', 'Q&A 질문 수']];
const rkName = k => (RK.find(x => x[0] === k) || [k, k])[1];
let rkTab = 't'; // 심사 지표 탭(조 · 개인)
async function vRank() {
  const tok = auth.a || auth.p || auth.t; // 강사 로그인이 있으면 강사로(블라인드 없이 · 12/14)
  if (!tok) return loginPage('#/rank');
  loading();
  try {
    const R = await api('rankClass', { token: tok });
    const FL = R.flags || { teams: [], persons: [] };
    const md = x => x ? x.slice(5).replace('-', '/') : '';
    const tn = t => (C.TEAMS.find(x => x.t === t) || {}).n || '';
    const rc = v => v ? (v === 1 ? '<b class="crown">👑 1위</b>' : `<b>${v}위</b>`) : '<span class="meta">—</span>';
    const blind = when => `<div class="card blindc">🙈 <b>블라인드 기간</b> — 마지막 이틀은 순위를 가려요 · <b>${when}</b> 발표 날 공개 · 끝까지 뒤집힐 수 있어요</div>`;
    const riseBox = (title, all, K, f, Y) => { const hd = t => `<summary><b>🚀 오늘의 상승왕</b> <small class="meta">${title}</small>${t ? ` <span class="rsum">${t}</span>` : ''}</summary>`; if (!R.hasPrev) return `<details class="card rise">${hd('')}<div class="meta" style="margin-top:6px">하루치 기록이 쌓이면 내일부터 보여요</div></details>`;
      Y = Y || {}; const rows = [['종합', all || [], Y._all || []]].concat(RK.map(([k, lb]) => [lb, (K || {})[k] || [], Y[k] || []]));
      if (!rows.some(r => r[1].length || r[2].length)) return `<details class="card rise">${hd('')}<div class="meta" style="margin-top:8px">아직 어젯밤보다 오른 곳이 없어요 — 오늘 첫 상승왕을 노려 보세요!</div></details>`;
      const who = L => L.map(x => `<b>${f(x)}</b> <small style="color:#1a7f37">▲${x.d}</small>`).join(' · ');
      const line = ([lb, L, LY]) => `<div class="rsl"><span class="meta">${lb}</span><span>${L.length ? who(L) : LY.length ? `${who(LY)} <small class="meta">(어제)</small>` : '<span class="meta">변동 없음</span>'}</span></div>`;
      const top = rows[0][1].length ? '종합 ' + who(rows[0][1]) : rows[0][2].length ? '종합 ' + who(rows[0][2]) + ' <small class="meta">(어제)</small>' : '';
      return `<details class="card rise">${hd(top)}<div class="rsls">${rows.map(line).join('')}</div></details>`; };
    const mv = (pr, r) => !pr || !r ? '' : pr > r ? ` <small style="color:#1a7f37">▲${pr - r}</small>` : pr < r ? ` <small style="color:#C0392B">▼${r - pr}</small>` : ' <small class="meta">=</small>';
    const emptyC = what => `<div class="card blindc" style="background:var(--surface);border-color:var(--line)">⏳ <b>집계 전</b> — 12/8부터 ${what} 기록이 쌓이면 순위가 보여요</div>`;
    const gapTxt = (g, who) => !g ? '' : g.top ? `${who} <b>1위</b> — 지키려면 모든 지표를 고르게` : `<b>${g.to}위</b>까지 가장 차이 나는 지표 → <b>${rkName(g.k)}</b> · 여기를 올리면 가장 빨리 올라가요`;
    let teamSec;
    const myCard = R.myVals ? (() => { const V = R.myVals, W = V.raw, p1 = v => (v * 100).toFixed(1) + '%', n = (a, b) => W ? ` <small class="meta">${a}/${b}</small>` : '';
      const L = [['ctr', '광고 CTR', p1(V.v.ctr) + (W ? n(W.click, W.imp) : '')], ['thumb', '썸네일 클릭률', p1(V.v.thumb) + (W ? n(W.lc, V.lv) : '')], ['visit', '상세 방문(1인당)', V.v.visit + (W ? n(W.visit, W.mem + '명') : '')], ['cartRate', '장바구니 전환율', p1(V.v.cartRate) + (W ? n(W.cart, W.sv) : '')], ['alarmRate', '알림 신청 전환율', p1(V.v.alarmRate) + (W ? n(W.alarm, W.fv) : '')], ['qna', 'Q&A 답변율', p1(V.v.qna) + (W ? n(W.qa, W.qn) : '')], ['ask', 'Q&A 질문 수(1인당)', String(V.v.ask)]];
      return `<div class="card rkme" style="margin-top:10px"><div class="meta">우리 조 지표 <small>(우리 조만 보여요 · 다른 조 숫자는 공개하지 않음)</small></div><div class="kpi" style="margin:8px 0 0">${L.map(x => `<div class="card"><div class="l">${x[1]}</div><div class="v num">${x[2]}</div></div>`).join('')}</div><p class="cap" style="margin:8px 0 0">※ 점수 계산과 같은 기준 — 12/8~12/14 · 같은 기기는 하루 한 번 · 반복 접속 제외 · 썸네일 클릭률 = 우리 카드를 누른 사람 ÷ 목록 방문(H-스토어 + H-펀딩랩) · 5분마다 갱신</p></div>`; })() : ''; // 12/15 강사 — 블라인드와 상관없이 우리 조 지표 숫자는 계속 보임
    if (R.blindT) teamSec = blind('12/15') + myCard;
    else if (R.emptyT) teamSec = emptyC('조 상품');
    else {
      const T = R.teams || [], crowns = RK.map(([k, lb]) => { const w = T.filter(x => x.ranks[k] === 1); return w.length ? `<span class="chip">👑 ${lb} <b>${w.map(x => x.team + '조').join(' · ')}</b></span>` : ''; }).join('');
      const my = T.find(x => x.team === R.myTeam);
      teamSec = `${crowns ? `<div class="chips">${crowns}</div>` : ''}
        ${my ? `<div class="card rkme" style="margin-bottom:10px"><div class="meta">우리 조</div>${!RK.some(([k]) => my.ranks[k]) ? '<div class="meta" style="margin-top:6px">아직 쌓인 기록이 없어요 — 첫 방문 · 장바구니 · 알림 신청부터</div>' : ''}<div class="big" ${!RK.some(([k]) => my.ranks[k]) ? 'hidden' : ''}>${my.r}위 <small class="meta">/ ${T.length}개 조</small>${mv(my.pr, my.r)}</div><div ${!RK.some(([k]) => my.ranks[k]) ? 'hidden' : ''}>${gapTxt(R.teamGap, '지금')}</div></div>` : ''}
        ${myCard}
        ${riseBox('어제보다 가장 많이 오른 조', R.teamRise, R.teamRiseK, x => esc(x.team) + '조', R.teamRiseY)}
        <div class="tblw"><table class="rank"><thead><tr><th>순위 <small class="meta">(어젯밤 대비)</small></th><th>조</th>${RK.map(([k, lb]) => `<th class="r">${lb}</th>`).join('')}</tr></thead><tbody>${T.map(x => `<tr class="${x.team === R.myTeam ? 'mine' : ''}"><td>${RK.some(([k]) => x.ranks[k]) ? `<b>${x.r}</b>${mv(x.pr, x.r)}` : '<span class="meta">—</span>'}</td><td><b>${esc(x.team)}조</b> <span class="meta">${esc(tn(x.team))}</span>${FL.teams.some(f => f.team === x.team) ? ' <b style="color:#C0392B">⚠ 의심 활동</b>' : ''}</td>${RK.map(([k]) => `<td class="r">${rc(x.ranks[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <p class="cap">※ 점수는 가리고 순위만 · 상세 방문은 1인당 · Q&A 질문 수는 조원 평균(조로 입장해 남긴 질문 포함) · 광고 CTR은 조 광고 · 종합 순위가 같으면 지인 링크로 데려온 지인이 많은 조가 앞 · 12/13~12/14는 블라인드</p>`;
    }
    let perSec;
    if (R.blindP) perSec = blind('12/16');
    else if (R.emptyP) perSec = emptyC('개인 대표 상품');
    else {
      const me = R.me;
      perSec = `${me ? `<div class="card rkme" style="margin-bottom:10px"><div class="meta">${me.detail ? '내 정량 순위' : '내 순위'} <small>(나만 보여요)</small></div><div class="big" ${!RK.some(([k]) => me.ranks[k]) ? 'hidden' : ''}>${me.r}위 <small class="meta">/ ${R.nP}명</small>${me.rise != null ? mv(me.r + me.rise, me.r) : ''}</div><div ${!RK.some(([k]) => me.ranks[k]) ? 'hidden' : ''}>${gapTxt(me.gap, '지금')}</div><div class="chips" style="margin-top:8px">${RK.map(([k, lb]) => me.ranks[k] ? `<span class="chip">${lb} ${me.ranks[k] === 1 ? '👑 ' : ''}<b>${me.ranks[k]}위</b></span>` : '').join('') || '<span class="meta">아직 쌓인 기록이 없어요</span>'}</div>${myDetail(me.detail)}</div>` : `<div class="card rkme" style="margin-bottom:10px"><div class="meta">내 순위</div><div class="meta" style="margin-top:6px">개인(조 · 이름 · 본인 번호)으로 입장하면 내 순위가 보여요</div></div>`}
        ${riseBox('어제보다 가장 많이 오른 사람', R.personRise, R.personRiseK, x => esc(x.team) + '조 ' + esc(x.name), R.personRiseY)}
        <h3 style="margin:18px 0 8px">🏛️ 명예의 전당 <small class="meta" style="font-weight:500">지표별 TOP 3</small></h3>
        <div class="hall">${RK.map(([k, lb]) => { const L = (R.hall || {})[k] || []; return `<div class="card"><div class="meta"><b>${lb}</b></div>${L.length ? L.map(x => `<div class="hrow ${R.me && R.myTeam === x.team && false ? 'mine' : ''}">${x.rank === 1 ? '🥇' : x.rank === 2 ? '🥈' : '🥉'} ${esc(x.team)}조 ${esc(x.name)}</div>`).join('') : '<div class="meta" style="margin-top:6px">아직 없음 — 첫 주인공이 되어 보세요</div>'}</div>`; }).join('')}</div>
        <p class="cap">※ 대표 상품 기준 · 점수는 가리고 순위만 · 반 전체 개인 순위는 공개하지 않아요 · 12/14~12/15는 블라인드 · 정성 50(반 친구 평가)은 12/16에 더해요</p>`;
    }
    const S = R.sales, nf = v => (+v || 0).toLocaleString('ko-KR'), won = v => nf(v) + '원', cvr = (o, t) => t ? (o / t * 100).toFixed(1) + '%' : '—', aov = (v, o) => o ? won(Math.round(v / o)) : '—';
    const kpi = (lb, v, sub, hi) => `<div class="skpi${hi ? ' hi' : ''}"><div class="meta">${lb}</div><b>${v}</b><small class="meta">${sub}</small></div>`, op = x => `<span class="kop">${x}</span>`;
    const pct = v => v == null ? '<span class="meta">목표 없음</span>' : Math.round(v * 100) + '%';
    const cmLine = x => x.cm != null ? `<div class="meta">추정 공헌이익 <b>${won(x.cm)}</b> <small>(공헌이익률 ${(x.cmRate * 100).toFixed(1)}% · ${x.team === R.myTeam ? '우리 조' : '강사'}만 보여요)</small></div>` : '';
    const teamBars = !S ? '' : !S.teams ? `${blind('12/15')}${S.my ? `<div class="sbm"><div class="meta">우리 조 (나만 보여요)</div><b>${won(S.my.sales)}</b> · 목표 달성률 <b>${pct(S.my.rate)}</b>${cmLine(Object.assign({ team: R.myTeam }, S.my))}</div>` : ''}` : (() => { const mx = Math.max(1, ...S.teams.map(x => x.sales)); return S.teams.map((x, i, L) => { const r = 1 + L.filter(y => y.sales > x.sales).length; return `<details class="sbar${x.team === R.myTeam ? ' mine' : ''}"><summary><span class="sr">${x.sales ? (r === 1 ? '👑' : r) : '—'}</span><span class="sn"><b>${esc(x.team)}조</b> <small class="meta">${esc(tn(x.team))}</small></span><span class="sb"><i style="width:${Math.round(x.sales / mx * 100)}%"></i></span><span class="sv"><b>${won(x.sales)}</b><small class="meta">${x.rate == null ? '목표 없음' : '달성 ' + pct(x.rate)}</small></span></summary><div class="sdet">트래픽 <b>${nf(x.traffic)}</b> · 전환율 <b>${cvr(x.orders, x.traffic)}</b> · 객단가 <b>${aov(x.sales, x.orders)}</b> · 목표 매출 <b>${x.goal ? won(x.goal) : '—'}</b>${cmLine(x)}</div></details>`; }).join(''); })();
    const topBox = !S ? '' : S.top === undefined ? '<div class="meta" style="margin:8px 0">곧 보여요 — 집계 준비 중</div>' : !S.top ? blind('12/16') : `${S.top.length ? S.top.map(x => `<div class="stop${R.me && false ? ' mine' : ''}"><span class="sr">${x.r === 1 ? '🥇' : x.r === 2 ? '🥈' : x.r === 3 ? '🥉' : x.r}</span><span>${esc(x.team)}조 <b>${esc(x.name)}</b></span><b>${won(x.sales)}</b></div>`).join('') : '<div class="meta" style="margin:8px 0">아직 없음 — 첫 주인공이 되어 보세요</div>'}${S.me ? `<div class="stop me"><span class="sr">나</span><span>${S.me.r ? `<b>${S.me.r}위</b> <small class="meta">/ ${nf(S.nP)}명 · 나만 보여요</small>` : '<span class="meta">아직 매출 없음 · 나만 보여요</span>'}</span><b>${won(S.me.sales)}</b></div>` : ''}`;
    const salesSec = !S ? '' : `<div class="sec"><h2>🛒 H-마켓 추정 매출 <small class="meta" style="font-weight:500">${md(S.from)}~지금 · 스토어 장바구니 + 펀딩 예약(알림 신청)</small></h2>
      <div class="card kpis">${kpi('트래픽', nf(S.total.traffic), '상세 페이지 방문', 0)}${op('×')}${kpi('전환율', cvr(S.total.orders, S.total.traffic), `주문 ${nf(S.total.orders)}건 ÷ 트래픽`, 0)}${op('×')}${kpi('객단가', aov(S.total.sales, S.total.orders), '추정 매출 ÷ 주문', 0)}${op('=')}${kpi('추정 매출', won(S.total.sales), `조 ${won(S.team.sales)} · 개인 ${won(S.person.sales)}`, 1)}</div>
      <div class="dash2"><div class="card"><div class="sdh"><b>조 추정 매출</b> <small class="meta">누르면 트래픽 · 전환율 · 객단가 · 목표</small></div>${teamBars}</div>
      <div class="card"><div class="sdh"><b>개인 추정 매출 TOP 10</b> <small class="meta">개인 상품</small></div>${topBox}</div></div>
      <p class="cap">※ 실제 결제가 아닌 가상 매출 · 지금 등록된 판매가(할인 · 옵션 추가금 포함) · 1건 최대 ${S.maxQ || 2}개(최대구매수량을 정하면 1~3개 안에서 그 값) · 펀딩은 고른 리워드 금액 · 달성률 = 추정 매출 ÷ 목표 매출(지금 재고 × 판매가 + 펀딩 목표 금액) · 추정 공헌이익 = 추정 매출 × 판매 구성표의 공헌이익률 · 트래픽은 같은 브라우저가 한 페이지를 하루 1번 · 반복 장바구니 · 신청은 1번 · 확인된 의심 기기는 빼고 · 정량 점수에는 들어가지 않아요</p></div>`;
    const flagBox = (FL.teams.length || FL.persons.length) ? `<div class="seo" style="margin:0 0 14px"><b>⚠ 의심 활동 감지 — 강사 확인 중</b>${FL.teams.map(x => `<span>· <b>${esc(x.team)}조</b> — ${esc(x.at)}부터 10분 동안 같은 기기 종류에서 새 창 ${x.n}개가 한꺼번에 들어옴</span>`).join('')}${FL.persons.map(x => `<span>· <b>${esc(x.team)}조 ${esc(x.name)}</b> — ${esc(x.at)}부터 10분 동안 같은 기기 종류에서 새 창 ${x.n}개가 한꺼번에 들어옴</span>`).join('')}<span style="color:var(--sub)">한 사람이 새 창을 반복한 흔적 · 확인되면 그 지표는 0점 · 같은 브라우저의 반복 방문 · 장바구니 · 알림 신청은 원래 1번만 셉니다</span></div>` : '';
    view.innerHTML = `${mgrBar()}<div class="lhead"><div><h1 style="font-size:22px">🏆 정량 순위</h1><div class="meta">정량 50점 지표 7개의 순위 · 점수는 가리고 순위만 · 우리 반 안에서만 · 5분마다 갱신${R.at ? ' · ' + esc(R.at.slice(5, 16)) + ' 기준' : ''}</div></div></div>
      ${flagBox}${salesSec}<div class="sec"><h2>📊 심사 지표 <small class="meta" style="font-weight:500">정량 50점 · 지표 7개의 순위</small></h2>
      <div class="sorttab rktab" role="tablist"><button data-rt="t" class="${rkTab === 't' ? 'on' : ''}">조 <small>${md(R.from)}~${md(R.to)} · 12/15 조별 심사</small></button><button data-rt="p" class="${rkTab === 'p' ? 'on' : ''}">개인 <small>${md(R.from)}~${md(R.pqTo)} · 12/16 개별 심사</small></button></div>
      <div data-rp="t" ${rkTab === 't' ? '' : 'hidden'}>${teamSec}</div><div data-rp="p" ${rkTab === 'p' ? '' : 'hidden'}>${perSec}</div></div>`;
    view.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { rkTab = b.dataset.rt; view.querySelectorAll('[data-rt]').forEach(x => x.classList.toggle('on', x === b)); view.querySelectorAll('[data-rp]').forEach(x => { x.hidden = x.dataset.rp !== rkTab; }); });
  } catch (e) { if (/입장/.test(e.message)) { if (tok === auth.a) { logout(['a']); return vRank(); } logout(['p', 't']); return loginPage('#/rank'); } view.innerHTML = mgrBar() + errBox(e); }
}
/* ===== 다른 조 작업 보기 (#/peek) — 심사 요청한 조 작업본만 · 반 입장권으로 보기만 ===== */
async function vPeek() {
  const tok = auth.p || auth.t || auth.a;
  if (!tok) return loginPage('#/peek');
  loading();
  try {
    const { items } = await api('peek', { token: tok });
    const L = items.slice().sort((a, b) => order(a.team) - order(b.team) || (a.site === 'store' ? -1 : 1));
    view.innerHTML = `${mgrBar()}<div class="lhead"><div><h1 style="font-size:22px">👀 다른 조 작업 보기</h1><div class="meta">조가 '저장하기(심사 요청)'를 누른 작업본만 보여요 · 보기만 가능 · 우리 반 안에서만 · 공개 전 작업본이라 바뀔 수 있어요</div></div></div>
      ${L.length ? `<div class="grid3 g-st">${L.map(x => `<a class="card pcard" href="#" data-peek="${esc(x.team)}|${x.site}">
        ${safeUrl(x.thumb) ? `<div class="thumb st" style="padding:0">${img(x.thumb, x.title, 'cover')}</div>` : ph(x.team)}
        <div class="in"><span class="pill ${x.site === 'store' ? 'p-store' : 'p-fund'}" style="width:max-content">${esc(teamLabel(x.team))} · ${x.site === 'store' ? 'H-스토어' : 'H-펀딩랩'}</span><h3>${esc(x.title || '(이름 없음)')}</h3>${x.updated ? `<div class="meta">${esc(x.updated)} 저장</div>` : ''}</div></a>`).join('')}</div>`
      : `<div class="empty" style="padding:40px 16px;aspect-ratio:auto">아직 심사 요청한 조가 없어요 — 조가 '저장하기(심사 요청)'를 누르면 여기에 보여요</div>`}
      <p class="cap">※ 참고는 좋지만 문구 · 사진을 그대로 가져가면 안 돼요 — 우리 조 상품 · 고객에 맞게 · 작업본은 공개 전이라 손님에게는 노출 안 됨</p>`;
    $$('[data-peek]').forEach(a => a.onclick = async e => { e.preventDefault(); const [t, si] = a.dataset.peek.split('|');
      try { const r = await api('peekItem', { token: tok, team: t, site: si }); pvOpen({ ...(r.draft || {}), alarms: 0 }, t, si, true); } catch (err) { toast(err.message); } });
  } catch (e) { if (/입장/.test(e.message)) { logout(['p', 't']); return loginPage('#/peek'); } view.innerHTML = mgrBar() + errBox(e); }
}

/* ===== 12/15 조 발표 평가 (§40) — PSSD 5항목 · 각 1~5점 · 강사가 연 조만 · 우리 조는 못 함 ===== */
const PSSD = [
  ['P', '문제 인식', '누구의 어떤 문제인가 · 왜 이 상품인가', '시장조사 · 고객 장면 · 경쟁 · USP'],
  ['S', '실현 가능성', '업체 · 손익 · 상품화로 실제로 만들고 팔 수 있나', '업체 조건 · 의향 · 판매 구성 · 공헌이익 · 상세페이지 · 고객 테스트'],
  ['S', '성장 전략', '판매 채널 · H-마켓 숫자 · 1/14 오픈예정까지 일정', 'H-스토어 · H-펀딩랩 · H-피드 숫자'],
  ['D', '향후 발전방안', '숫자 · 피드백으로 고친 것과 고칠 것', '12/16 협상에서 확인할 것'],
  ['Q', '질의응답', '질문에 근거를 들어 답하나', '숫자 · 산출물로 답함'],
];
const PSC = ['', '아쉬움', '조금 아쉬움', '보통', '좋음', '아주 좋음'];
let presTimer = null, presLoad = null;
const presBar = () => `<div class="siteBar"><a class="logo" href="#/pres">🎤 발표 평가</a><nav>${auth.a ? '<a class="back" href="#/admin/pres">평가 관리</a>' : ''}<a class="back" href="#/">H-마켓</a></nav></div>`;
async function vPres() {
  if (!auth.p && !auth.a) return loginPage('#/pres');
  const me = auth.p ? JSON.parse(ss.get('me') || '{}') : null;
  let st = null, sel = [0, 0, 0, 0, 0], memo = '', shown = null;
  const tn = t => { const i = teamInfo(t); return i ? i.n : ''; };
  const draw = () => {
    const open = st.open, mine = !!open && open === st.myTeam, done = st.done.includes(open);
    const chips = C.TEAMS.map(t => { const k = t.t === open ? 'now' : t.t === st.myTeam ? 'my' : st.done.includes(t.t) ? 'ok' : ''; return `<span class="pchip ${k}">${t.t}조 ${k === 'now' ? '🎤 발표 중' : k === 'my' ? '우리 조' : k === 'ok' ? '✓' : ''}</span>`; }).join('');
    const tot = sel.reduce((a, b) => a + b, 0), full = sel.every(x => x > 0);
    const form = `<form class="card pform" id="pf">
      ${PSSD.map((x, k) => `<div class="pitem"><div class="ph1"><span class="pk">${x[0]}</span><b>${x[1]}</b><span class="pv">${sel[k] ? sel[k] + '점 · ' + PSC[sel[k]] : ''}</span></div><div class="ph2">${x[2]}<small> — ${x[3]}</small></div>
        <div class="sc5" role="radiogroup" aria-label="${x[1]}">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="${sel[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${sel[k] === v}">${v}</button>`).join('')}</div></div>`).join('')}
      <div class="f" style="margin:0"><label for="pmemo">한 줄 의견 <small class="meta">(선택 · 발표 조에게 이름 없이 전달)</small></label><input id="pmemo" maxlength="120" value="${esc(memo)}" placeholder="예: 손익 근거가 분명해서 설득됨 · 1/14 일정이 더 구체적이면 좋겠음"></div>
      <div class="bar"><span class="ptot num">합계 <b>${tot}</b> / 25</span><button class="btn btn-fund" type="submit" style="width:auto" ${full ? '' : 'disabled'}>${st.mine ? '점수 고치기' : full ? '평가 보내기 🚀' : '다섯 항목을 모두 골라 주세요'}</button></div></form>`;
    view.innerHTML = `${presBar()}<div class="lhead"><div><h1 style="font-size:22px">12/15 조 발표 평가</h1><div class="meta">PSSD 5항목 · 각 1~5점 · 우리 조 발표는 평가하지 않아요 · 강사가 닫기 전까지 고칠 수 있어요</div></div>${me ? `<button class="btn btn-line sm" id="plo" style="width:auto">나가기</button>` : ''}</div>
      <p class="cap" style="margin:0 0 10px">${me ? `${esc(me.team)}조 ${esc(me.name)}으로 입장 중` : '강사로 입장 중 — 강사 점수는 25점으로 따로 들어가요'}</p>
      <div class="pchips">${chips}</div>
      ${!open ? `<div class="pwait"><div class="pw1">⏳ 지금 평가할 발표가 없어요</div><div class="pw2">발표가 끝나면 강사가 평가를 열어요 — 이 화면을 켜 두면 15초 안에 저절로 바뀌어요</div></div>`
        : `<div class="pnow"><span class="pill p-fund">🎤 지금 발표</span><b>${esc(open)}조</b> <span class="meta">${esc(tn(open))}</span></div>
           ${mine ? `<div class="pwait"><div class="pw1">🙌 우리 조 발표 차례예요</div><div class="pw2">우리 조는 평가하지 않아요 — 발표 잘하세요! 다른 조 발표 때 다시 열려요</div></div>`
           : (done ? `<div class="hint" style="margin-bottom:10px">✅ 평가를 보냈어요 — 합계 ${st.mine ? st.mine.scores.reduce((a, b) => a + b, 0) : ''}점 · 닫히기 전까지 고칠 수 있어요</div>` : '') + form}`}`;
    if ($('#plo')) $('#plo').onclick = () => { logout(['p']); go('#/'); };
    $$('.sc5 button').forEach(b => b.onclick = () => { memo = $('#pmemo').value; sel[+b.dataset.k] = +b.dataset.v; draw(); });
    const f = $('#pf');
    if (f) f.onsubmit = async e => { e.preventDefault(); memo = $('#pmemo').value; const btn = $('#pf button[type=submit]'); btn.disabled = true;
      try { const r = await api('presScore', { token: auth.p || auth.a, team: open, scores: sel, memo }); st.mine = { scores: sel.slice(), memo }; if (!st.done.includes(open)) st.done.push(open); toast(`✅ 평가를 보냈어요 — 합계 ${r.total}점`); draw(); }
      catch (err) { toast(err.message); btn.disabled = false; if (/평가 시간이 아닙니다/.test(err.message)) load(); } };
  };
  const load = async () => {
    try {
      const r = await api('presState', { token: auth.p || auth.a });
      const changed = !st || r.open !== st.open;
      st = r;
      if (changed) { sel = r.mine ? r.mine.scores.slice() : [0, 0, 0, 0, 0]; memo = r.mine ? r.mine.memo : ''; draw(); if (shown !== null && r.open) toast(`🎤 ${r.open}조 평가가 열렸어요`); shown = r.open; }
    } catch (e) { if (/입장/.test(e.message)) { logout(['p']); if (presTimer) { clearInterval(presTimer); presTimer = null; } return loginPage('#/pres'); } if (!st) view.innerHTML = presBar() + errBox(e); }
  };
  loading(); await load();
  if (presTimer) clearInterval(presTimer);
  // 15초마다 확인 · 다른 창을 보고 있을 때는 멈춤 · 돌아오면 바로 확인
  presTimer = setInterval(() => { if (!document.hidden && location.hash.startsWith('#/pres') && !location.hash.startsWith('#/pres/admin')) load(); }, 15000);
  if (!window._presVis) { window._presVis = 1; document.addEventListener('visibilitychange', () => { if (!document.hidden && presTimer && location.hash === '#/pres') presLoad && presLoad(); }); }
  presLoad = load;
}
// 강사 — 평가 열기 · 닫기 · 결과(정량 50 + 교육생 25 + 강사 25)
async function vPresAdmin() {
  if (!auth.a) return gate('a', vPresAdmin);
  loading();
  let R;
  try { R = await admApi('presAdmin'); } catch (e) { view.innerHTML = adminBar('pres') + errBox(e); return; }
  const pc = x => (x * 100).toFixed(1) + '%';
  const rows = R.rows.slice();
  const BR = R.brought || {}; const br = t => BR[t] || 0; // 동점이면 지인 링크로 데려온 지인이 많은 조가 앞(12/9)
  const rk = {}; rows.slice().sort((a, b) => b.total - a.total).forEach((x, i, arr) => { rk[x.team] = 1 + arr.filter(y => y.total > x.total || (y.total === x.total && br(y.team) > br(x.team))).length; });
  const QK = [['ctr', '조 광고 CTR', x => x.raw.imp ? pc(x.raw.click / x.raw.imp) : '—'], ['thumb', '썸네일 클릭률', x => R.lv ? pc(x.raw.lc / R.lv) : '—'], ['visit', '1인당 방문', x => x.raw.mem ? Math.round(x.raw.visit / x.raw.mem * 10) / 10 + `회 (${x.raw.visit}회 ÷ ${x.raw.mem}명)` : x.raw.visit + '회'], ['cartRate', '장바구니 전환율', x => x.raw.sv ? pc(x.raw.cart / x.raw.sv) : '—'], ['alarmRate', '알림 신청 전환율', x => x.raw.fv ? pc(x.raw.alarm / x.raw.fv) : '—'], ['qna', 'Q&A 24시간 답변율', x => x.raw.qn ? pc(x.raw.qa / x.raw.qn) + ` (${x.raw.qa}/${x.raw.qn})` : '—'], ['ask', 'Q&A 질문 수(1인 평균)', x => x.raw.mem ? (x.raw.ask || 0) + `개 (${(x.raw.askSum || 0) + (x.raw.askTeam || 0)}/${x.raw.mem}명${x.raw.askTeam ? ` · 조 입장 ${x.raw.askTeam}` : ''})` : '—']];
  view.innerHTML = `${adminBar('pres')}<div class="lhead"><div><h1 style="font-size:22px">발표 평가 관리</h1><div class="meta">최종 = H-마켓 정량 50 + 정성 50(교육생 평균 25 + 강사 25) · 정량 기간 ${R.from.slice(5).replace('-', '/')}~${R.to.slice(5).replace('-', '/')}</div></div><button class="btn btn-line sm" id="prf" style="width:auto">새로고침</button></div>
    <div class="card" style="padding:16px;margin-bottom:14px"><b>지금 평가 열기</b> <span class="meta">— 발표가 끝나면 그 조를 열고, 평가가 다 모이면 닫기 · 한 번에 한 조만 열림</span>
      <div class="popen">${C.TEAMS.map(t => `<button class="btn ${R.open === t.t ? 'btn-fund' : 'btn-line'}" data-open="${R.open === t.t ? '' : t.t}">${t.t}조 ${R.open === t.t ? '· 닫기' : '열기'}</button>`).join('')}</div>
      <p class="cap" style="margin:8px 0 0">${R.open ? `🎤 지금 <b>${esc(R.open)}조</b> 평가 중 · 교육생 ${(rows.find(x => x.team === R.open) || {}).n || 0}명 참여` : '지금 열린 조 없음'} · 교육생 화면 주소: <b>${esc(location.origin + location.pathname)}#/pres</b> · <a href="#/pres">강사 점수 매기기 →</a></p></div>
    <div class="sec"><h2>최종 점수</h2><div class="card tblw"><table><thead><tr><th>순위</th><th>조</th><th class="r">정량(50)</th><th class="r">정성(50)</th><th class="r">합계(100)</th><th class="r">지인 <small class="meta">(동점 시)</small></th></tr></thead><tbody>
      ${rows.sort((a, b) => rk[a.team] - rk[b.team] || order(a.team) - order(b.team)).map(x => `<tr><td>${rk[x.team]}위</td><td><b>${esc(x.team)}조</b> <small class="meta">${esc((teamInfo(x.team) || {}).n || '')}</small></td><td class="r num">${x.quant}</td><td class="r num">${x.n || x.instItems ? Math.round(((+x.stu || 0) + (+x.inst || 0)) * 10) / 10 : '—'}</td><td class="r num"><b>${x.total}</b></td><td class="r num">${br(x.team)}명</td></tr>`).join('')}
    </tbody></table></div><p class="cap">※ 정성(50) = 교육생 25(평가한 교육생 합계 5~25점의 평균) + 강사 25(강사 합계 그대로) · 아직 평가가 없으면 0으로 계산</p></div>
    ${(() => { const Hd = R.holds || []; return Hd.length ? `<div class="card" style="padding:14px 16px;margin:0 0 14px"><b>⏸ 자동 보류</b> <span class="meta">— 12/12부터 한 조에만 · 같은 순서 · 1분 안 5대 / 10분 안 8대 이상 새 브라우저(기기 종류는 안 따짐 · 12/14) → 집계에서 잠시 뺌(기록은 그대로) · 확인 뒤 풀거나 그대로 두기</span>${Hd.map(g => `<div class="bar" style="margin:8px 0 0;gap:10px;justify-content:flex-start;flex-wrap:wrap"><b>${esc(g.team)}조</b> <span class="meta">${esc(g.from)} ~ ${esc(g.to)} · 새 브라우저 ${g.n}대 ${g.released ? '· <b>풀림(집계에 셈)</b>' : '· 보류 중'}</span><button class="btn btn-line sm" style="width:auto" data-hold="${esc(g.id)}" data-on="${g.released ? 'N' : 'Y'}">${g.released ? '다시 보류' : '풀기'}</button></div>`).join('')}</div>` : ''; })()}
    ${(() => { const F = R.flags || { teams: {}, persons: {} }; const T = Object.keys(F.teams || {}), P = Object.keys(F.persons || {}); return (T.length || P.length) ? `<div class="seo" style="margin:0 0 14px"><b>⚠ 의심 활동 감지</b> <span class="meta">(교육생 '정량 순위' 화면에도 같은 안내가 보임)</span>${T.map(t => `<span>· <b>${esc(t)}조</b> — ${esc(F.teams[t].at)}부터 10분 동안 같은 기기 종류 새 창 ${F.teams[t].n}개</span>`).join('')}${P.map(k => `<span>· <b>${esc(k.replace('|', '조 '))}</b> — ${esc(F.persons[k].at)}부터 10분 동안 같은 기기 종류 새 창 ${F.persons[k].n}개</span>`).join('')}<span style="color:var(--sub)">기준: 브라우저 종류 · 화면 크기가 같은 새 창(기록 3번 이하)이 한 페이지에 10분 안에 20개 이상 — 단톡방 지인처럼 기기가 제각각이면 안 걸림 · 12/8 오후 이후 기록부터 판단 · 같은 기기의 반복 방문 · 장바구니 · 알림 신청 · 목록 클릭은 점수에서 1번만 셈</span></div>` : ''; })()}
    <div class="sec"><h2>H-마켓 정량 <small class="meta" style="font-weight:500">지표 7개 · 배점 = 광고 CTR 7.5 · 썸네일 7.5 · 방문 5 · 장바구니 10 · 알림 신청 10 · Q&A 답변율 5 · Q&A 질문 수 5 · 9개 조 순위대로(1위 배점 전부 → 9위 1/9) · 같으면 같은 순위 · 기록이 0이면 0점</small></h2><div class="card tblw"><table><thead><tr><th>조</th>${QK.map(q => `<th class="r">${q[1]} <small>${PW_T[q[0]]}</small></th>`).join('')}<th class="r">합계</th></tr></thead><tbody>
      ${rows.slice().sort((a, b) => order(a.team) - order(b.team)).map(x => `<tr><td>${esc(x.team)}조</td>${QK.map(q => `<td class="r num">${q[2](x)} <small class="meta">${x.pts[q[0]].rank}위 · ${x.pts[q[0]].pt}</small></td>`).join('')}<td class="r num"><b>${x.quant}</b></td></tr>`).join('')}
    </tbody></table></div><p class="cap">※ 방문 · 장바구니 · 알림 신청 = 조 상품 페이지(추가 상품 포함) · 썸네일 클릭률 = 목록에서 그 조 카드를 누른 사람 ÷ 목록 방문(H-스토어 + H-펀딩랩 · 기간 중 ${R.lv || 0}명) · CTR = 조 광고 클릭 ÷ 노출(광고 주인 본인 클릭은 원래 빠짐) · H-마켓 방문은 이름 없이 세는 숫자라 조원 방문을 따로 뺄 수 없음 · Q&A 질문 수 = 조원이 나로 입장해 질문한 서로 다른 상품 수의 1인당 평균(12/14까지 · 조원 수 = 조 편성 인원)</p></div>
    <div class="sec"><h2>상세 방문 경로 <small class="meta" style="font-weight:500">들어온 길별 방문 수 · 평가 기간</small></h2><div class="card tblw"><table><thead><tr><th>조</th>${[['list', 'H-마켓 목록'], ['feed', 'H-피드 광고'], ['insta', '인스타'], ['kakao', '카톡 · 지인'], ['ad', '메타 광고 링크'], ['rel', '연계 카드'], ['direct', '직접'], ['etc', '기타']].map(r => `<th class="r">${r[1]}</th>`).join('')}<th class="r">합계</th></tr></thead><tbody>
      ${rows.slice().sort((a, b) => order(a.team) - order(b.team)).map(x => { const rt = x.raw.route || {}; return `<tr><td>${esc(x.team)}조</td>${[['list', 'H-마켓 목록'], ['feed', 'H-피드 광고'], ['insta', '인스타'], ['kakao', '카톡 · 지인'], ['ad', '메타 광고 링크'], ['rel', '연계 카드'], ['direct', '직접'], ['etc', '기타']].map(r => `<td class="r num">${rt[r[0]] || 0}</td>`).join('')}<td class="r num"><b>${x.raw.visit}</b></td></tr>`; }).join('')}
    </tbody></table></div><p class="cap">※ H-마켓 목록 = 목록에서 카드를 눌러 들어옴(썸네일 클릭률과 겹침) · H-피드 광고 = 광고를 눌러 들어옴(광고 CTR과 겹침) · 인스타 · 카톡 · 지인 · 메타 광고 링크 = 상품관리의 채널별 공유 링크 · 직접 = 주소 입력 · 즐겨찾기 등 · 12/7 전 방문은 경로 없이 '직접'으로 남아 있음</p></div>
    <div class="sec"><h2>PSSD 항목별 평균 <small class="meta" style="font-weight:500">교육생 평균 / 강사</small></h2><div class="card tblw"><table><thead><tr><th>조</th>${PSSD.map(x => `<th class="r">${x[0]} ${x[1]}</th>`).join('')}<th>한 줄 의견</th></tr></thead><tbody>
      ${rows.slice().sort((a, b) => order(a.team) - order(b.team)).map(x => `<tr><td>${esc(x.team)}조</td>${x.items.map((v, k) => `<td class="r num">${x.n ? v : '—'} <small class="meta">/ ${x.instItems ? x.instItems[k] : '—'}</small></td>`).join('')}<td class="meta">${x.memos.length ? x.memos.map(esc).join('<br>') : '—'}</td></tr>`).join('')}
    </tbody></table></div><p class="cap">※ 누가 몇 점을 줬는지는 시트 '발표평가' 탭</p></div>`;
  $('#prf').onclick = vPresAdmin;
  $$('[data-hold]').forEach(b => b.onclick = async () => { b.disabled = true; try { await api('holdOk', { token: auth.a, id: b.dataset.hold, on: b.dataset.on }); toast(b.dataset.on === 'Y' ? '풀었어요 — 다시 집계에 셈' : '다시 보류했어요'); vPresAdmin(); } catch (e) { toast(e.message); b.disabled = false; } }); // 자동 보류(12/12)
  $$('[data-open]').forEach(b => b.onclick = async () => { try { await api('presOpen', { token: auth.a, team: b.dataset.open }); toast(b.dataset.open ? `🎤 ${b.dataset.open}조 평가를 열었어요` : '평가를 닫았어요'); vPresAdmin(); } catch (e) { toast(e.message); } });
}

/* ===== 길 찾기 ===== */
function route() {
  if (fixIO) { fixIO.disconnect(); fixIO = null; } document.body.classList.remove('hasfix');
  closeModal(); galCtx = null; if (presTimer) { clearInterval(presTimer); presTimer = null; }
  const h = (location.hash || '#/').slice(1).split('/').filter(Boolean);
  isDirty = false;
  scrollTo(0, 0);
  if (!h.length) return vHome();
  if (h[0] === 'h') return rnHomeView(true);
  if (h[0] === 'old') return vHomeOld();
  if (h[0] === 'demo') { ss.set('rndemo', 1); ss.set('rnpop', ''); for (let k = 1; k <= 8; k++) ss.set('rnpush' + k, ''); return go('#/'); } // 12/28 수업 화면용 예시(이 브라우저에서만) — #/demo
  if (h[0] === 'shop') return rnShop(h[1]);
  if (h[0] === 'best') return h[1] === 'rank' ? rnRankView() : rnBest();
  if (h[0] === 'new') return rnNew();
  if (h[0] === 'promos') return rnPromosView();
  if (h[0] === 'promo' && h[1]) return rnPromoPage(h[1], h[2]);
  if (h[0] === 'b' && h[1]) return rnBundleView(h[1], h[2] ? decodeURIComponent(h[2]) : '');
  if (h[0] === 'search') return rnSearchView(decodeURIComponent(h[1] || ''));
  if (h[0] === 'stage') return vStage();
  if (h[0] === 'rn') return h[1] === 'edit' ? rnEdit(h[2] === 'team' ? 'team' : 'me', h[3] || '') : h[1] === 'apply' ? rnApplyView(h[2] || '') : h[1] === 'vote' ? rnVoteView(h[2] && RN_SL[h[2]] ? h[2] : '') : h[1] === 'shop' ? rnShopMgr() : h[1] === 'bundle' ? rnBundleEdit(h[2] || 'new') : h[1] === 'xl' ? rnXlView(String(h[2] || '').replace('-', '/')) : h[1] === 'award' ? rnAwardView() : rnMy();
  if (h[0] === 'store' || h[0] === 'fund') return h[1] ? vItem(h[0], h[1]) : vList(h[0]);
  if (h[0] === 'manage') return h[1] ? vStudio(h[1] === 'store' ? 'store' : 'fund', h[1] === 'store' && /^[ab]$/.test(h[2] || '') ? h[2] : '') : vManage();
  if (h[0] === 'admin') return h[1] === 'rn' ? vAdminRn() : h[1] === 'pres' ? vPresAdmin() : vAdmin(h[1] === 'stats' || h[1] === 'ads' ? h[1] : 'review');
  if (h[0] === 'practice') return h[1] === 'store' && /^x(\d{1,2}|new)$/.test(h[2] || '') ? vStudio('store', h[2], true) : h[1] === 'store' || h[1] === 'fund' ? vStudio(h[1], '', true) : vPractice();
  if (h[0] === 'my') return vMy();
  if (h[0] === 'guide') return vGuide();
  if (h[0] === 'peek') return vPeek();
  if (h[0] === 'rank') return vRank();
  if (h[0] === 'hmoney') return vHMoney();
  if (h[0] === 'review') return rnReviewView();
  if (h[0] === 'pres') return h[1] === 'admin' ? vPresAdmin() : vPres();
  if (h[0] === 'feed') return vFeed();
  if (h[0] === 'lp' && h[1]) return vLanding(h[1]);
  if (h[0] === 'ads') return vAds(h[1] === 'team' ? 'team' : h[1] === 'me' ? 'me' : '', h[2] || '');
  if (h[0] === 'gallery') { const gs = h[1] === 'fund' ? 'fund' : 'store'; return h[2] && h[3] ? vGalItem(gs, h[2], decodeURIComponent(h[3])) : h[2] ? vGalItem(gs, decodeURIComponent(h[2])) : vGallery(gs); }
  vHome();
}
// 2027-01 새해 인사 팝업 — 입장한 교육생에게만 · 1인 1회(서버 기록) · 답장은 강사만 봄
let nyBusy = false;
async function nyCheck() {
  if (DEMO || nyBusy || !auth.p || ss.get('nyDone') === auth.p || $('#nyPop')) return; nyBusy = true;
  try {
    const tk = auth.p; const r = await api('nyGet', { token: tk }); ss.set('nyDone', tk);
    if (r && r.show && r.img) nyShow(r);
  } catch (e) { ss.set('nyDone', auth.p); } finally { nyBusy = false; } // 실패해도 이번 접속에서는 다시 묻지 않음
}
function nyShow(r) {
  const el = document.createElement('div'); el.id = 'nyPop'; el.className = 'nyd'; const nm = `<span class="nynm">${esc(r.first)}</span>`;
  el.innerHTML = `<div class="nyp" role="dialog" aria-modal="true" aria-label="새해 인사"><div class="nyph"><img alt="2026. 12. 31. 마지막 수업 사진"><span class="nyyr">2027 HAPPY NEW YEAR</span><span class="nycap">2026. 12. 31. 마지막 수업</span></div>
    <div class="nytx"><p class="nyk">H-ACADEMY MD 과정 2기</p><h2>새해 복 많이 받으세요</h2>
    <div class="nyfull"><p>${nm}님, 11월부터 12월 31일까지 함께해 주셔서 고맙습니다^^</p><p>수업 시간에 우리가 함께했던 것들이 기반이 되어, 2027년은 ${nm}님의 해가 될 수 있기를 응원합니다.</p><p>화이팅!!!</p><p class="nysg">위성신 드림</p></div>
    <p class="nyshort" hidden>${nm}님, 11월부터 12월 31일까지 함께해 주셔서 고맙습니다^^ …</p></div>
    <div class="nyrp" hidden><label for="nyTa">위성신 강사님께 답장</label><textarea id="nyTa" maxlength="500" rows="4" placeholder="하고 싶은 말을 자유롭게 써 주세요"></textarea><p class="nycnt"><span id="nyN">0</span> / 500자</p><p class="nyerr" role="status" aria-live="polite"></p></div>
    <div class="nyok" hidden>답장을 보냈어요. 고맙습니다!<small>강사님만 볼 수 있어요.</small></div>
    <div class="nybt"></div></div>`;
  $('img', el).src = r.img; document.body.appendChild(el); document.body.classList.add('nyopen');
  api('nySeen', { token: auth.p }).catch(() => {});
  const bt = $('.nybt', el), full = $('.nyfull', el), short = $('.nyshort', el), rp = $('.nyrp', el), ok = $('.nyok', el), ph = $('.nyph', el), ta = $('#nyTa', el), er = $('.nyerr', el);
  const close = () => { el.remove(); document.body.classList.remove('nyopen'); };
  const btns = (L) => { bt.innerHTML = L.map((b, i) => `<button type="button" class="${b[2] ? 'pri' : ''}" data-i="${i}">${b[0]}</button>`).join(''); $$('button', bt).forEach(b => b.onclick = () => L[+b.dataset.i][1](b)); };
  const compact = on => { full.hidden = on; short.hidden = !on; ph.classList.toggle('sm', on); };
  const first = () => { compact(false); rp.hidden = true; btns([['닫기', close], ['답장하기', write, 1]]); };
  const write = () => { compact(true); rp.hidden = false; er.textContent = ''; btns([['취소', first], ['보내기', send, 1]]); setTimeout(() => ta.focus(), 50); };
  const send = async b => {
    const t = ta.value.trim(); if (!t) { er.textContent = '답장을 써 주세요'; return; }
    b.disabled = true; b.textContent = '보내는 중…'; er.textContent = '';
    try { await api('nyReply', { token: auth.p, text: t }); rp.hidden = true; ok.hidden = false; btns([['닫기', close, 1]]); }
    catch (e) { er.textContent = '⚠️ ' + e.message; b.disabled = false; b.textContent = '보내기'; }
  };
  ta.oninput = () => { $('#nyN', el).textContent = ta.value.length; };
  first();
}
async function nyAdminMount() {
  const box = $('#nyA'); if (!box) return; box.innerHTML = '<div class="rnah"><b>💌 새해 답장</b> <small class="meta">불러오는 중…</small></div>';
  let d; try { d = await api('nyAdmin', { token: auth.a }); } catch (e) { if (box.isConnected) box.innerHTML = `<div class="rnah"><b>💌 새해 답장</b> <small class="meta">${esc(e.message)}</small></div>`; return; }
  if (!box.isConnected) return;
  box.innerHTML = `<div class="rnah"><b>💌 새해 답장</b> <small class="meta">팝업 본 사람 ${d.seen}명 · 답장 ${d.rows.length}건 · 최신순</small> <button class="btn btn-line sm" id="nyLoad">새로고침</button></div>
    ${d.rows.length ? `<div class="tblw"><table class="rntbl"><tr><th>보낸 때</th><th>이름</th><th>답장</th></tr>${d.rows.map(x => `<tr><td style="white-space:nowrap">${esc(x.at)}</td><td style="white-space:nowrap"><b>${x.team ? '운영' + x.team + '팀 ' : ''}${esc(x.name)}</b></td><td style="white-space:pre-wrap;text-align:left">${esc(x.text)}</td></tr>`).join('')}</table></div>` : '<p class="cap">아직 답장이 없어요</p>'}`;
  $('#nyLoad', box).onclick = nyAdminMount;
}
if (DEMO) $('#demo').hidden = false;
addEventListener('hashchange', route);
route();
addEventListener('hashchange', () => setTimeout(nyCheck, 300)); setTimeout(nyCheck, 800); // 2027-01 새해 인사
})();
