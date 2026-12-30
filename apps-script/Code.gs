/**
 * H-Academy MD 과정 2기 — H-스토어 · H-펀딩랩 연결 통로 (Google Apps Script)
 *
 * 설치: 구글 시트 > 확장 프로그램 > Apps Script 에 이 파일 전체를 붙여 넣고
 *       1) 함수 목록에서 setup 을 골라 한 번 실행(권한 허용)
 *       2) 배포 > 새 배포 > 유형: 웹 앱 / 실행: 나 / 액세스: 모든 사용자 > 배포
 *       3) 나온 웹 앱 URL 을 Claude 에게 알려 주기(사이트 config.js 에 넣음)
 * 비밀번호는 시트 '설정' 탭에서 바꿀 수 있음(코드에는 비밀번호가 없음).
 *   CLASS_PW = 반 비밀번호(개인 연습 칸을 처음 만들 때만) · ADMIN_PW = 강사 · TEAM_PW_1 ~ TEAM_PW_9 = 조 비밀번호(조 등록)
 * 이 버전으로 바꾼 뒤 setup 을 한 번 더 실행하면 TEAM_PW 칸과 '개인' 탭이 생김(이미 있는 값은 그대로).
 */

const MAIN = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
// 추가 상품(시간 남는 조 · H-스토어만 · 조마다 2개): 1a · 1b … 9a · 9b — 등록한 조만 시트에 줄이 생김
const TEAMS = ['ex'].concat(MAIN, MAIN.reduce((a, t) => a.concat([t + 'a', t + 'b']), []));
const SHEETS = {
  set: ['설정', ['항목', '값', '설명']],
  item: ['상품', ['조', '사이트', '상태', '작성본', '공개본', '고칠 곳', '수정 시각', '공개 시각']],
  visit: ['방문', ['시각', '조', '사이트', '채널']],
  alarm: ['알림신청', ['시각', '조', '이름(별명)', '관심 리워드', '채널']],
  cart: ['장바구니', ['시각', '조', '옵션', '수량', '추가상품', '채널']],
  like: ['좋아요', ['시각', '조', '사이트', '누가', '채널']],
  lview: ['목록방문', ['시각', '사이트', '채널']],
  qna: ['Q&A', ['ID', '질문 시각', '페이지(조 · 개인)', '사이트', '질문한 사람', '비밀글', '질문', '답변', '답변 시각', '답변한 사람', '지움']],
  lclick: ['썸네일클릭', ['시각', '조', '사이트', '채널']],
  pres: ['발표평가', ['시각', '발표 조', '평가자', 'P 문제 인식', 'S 실현 가능성', 'S 성장 전략', 'D 향후 발전방안', '질의응답', '합계(25)', '한 줄 의견']],
  log: ['기록', ['시각', '종류', '조', '내용']],
  person: ['개인', ['조', '이름', '번호(암호화)', 'H-스토어 연습본', 'H-펀딩랩 연습본', '수정 시각', '만든 시각', 'H-스토어 갤러리본', 'H-펀딩랩 갤러리본']],
  pextra: ['개인추가', ['조', '이름', '번호(1~10)', '작성본', '갤러리본', '수정 시각']],
  preact: ['개인반응', ['시각', '조', '이름', '사이트', '종류', '누가']],
  ad: ['광고', ['광고 ID', '만든 시각', '주인', '사이트', '캠페인 목표', '형식', '이미지', '기본 문구', '제목', '행동 유도', '연령(최소-최대)', '성별', '상세 타겟팅', '일일 예산(가상)', '상태', '수정 시각', '기타(이름 · 설명 · 일정)']],
  adlog: ['광고기록', ['시각', '광고 ID', '종류', '누가(f: = 지인)', '데려온 사람']],
  ailog: ['AI튜터', ['시각', '누가', '질문', '답변(앞부분)']],
  pscore: ['개인평가', ['시각', '조', '이름', '사이트', '평가자', '상품 이해도 · USP(25)', '기획력 · 흐름(10)', '콘텐츠 · 메시지(5)', '가독성(5)', '구매전환 · 완성도(5)', '합계(50)', '한 줄 의견', '배점', '세부 응답(1~5)']],
  shop: ['쇼미', ['갱신 시각', '조', '이름', '사이트', '이미지 버전', '페이지 읽은 내용', '자주 묻는 답(JSON)']],
  shoplog: ['쇼미기록', ['시각', '조', '이름', '사이트', '묻는 사람', '질문', '답']],
  hmoney: ['H머니', ['시각', '산 사람', '조', '이름', '상품명', '가격', '종류', '이유', '취소 시각']],
  // 12/24 리뉴얼(운영MD팀 · 카테고리 매장 · 기획전 · 편성 회의 · 검색)
  rteam: ['운영팀배정', ['교육생(조|이름)', '운영팀(1~8)', '바꾼 시각']],
  rshop: ['매장배정', ['상품 키', '매장(1~9 · 0=미배정)', '바꾼 시각']],
  rpromo: ['기획전', ['ID', '만든 시각', '종류', '운영팀', '주인', '이름', '문구', '퀵메뉴 이름', '상품(JSON)', '이미지(JSON)', '수정 시각', '함께 볼 기획전(JSON)']],
  rapply: ['구좌신청', ['시각', '구좌', '신청자', '기획전 ID', '상품 키', '검색어', '이유', '취소 시각']],
  rvote: ['편성투표', ['시각', '구좌#회차', '투표자', '고른 것(JSON)']],
  rstate: ['편성상태', ['키', '값(JSON)', '바꾼 시각']],
  rbundle: ['묶음상품', ['ID', '만든 시각', '운영팀', '만든 사람', '이름', '대표 상품 키', '상품(JSON)', '수정 시각']], // 12/28 묶음전시
  rbv: ['묶음방문', ['시각', '묶음 ID', '고른 상품 키', '보는 사람']],
  rnew: ['신상품', ['상품 키', '처음 보인 시각']], // 12/28 신상품 탭 — 처음 이 표가 만들어질 때 있던 상품은 12/23로
  rsearch: ['검색기록', ['시각', '검색어', '결과 수', '누가', '기기']],
  rmemo: ['점검메모', ['ID', '시각', '상품 키', '남긴 사람', '내용', '고침 시각', '고친 사람']],
  rbuy: ['바로구매', ['시각', '상품 키', '누가', '기기', '채널']],
  rpv: ['기획전방문', ['시각', '기획전 ID', '들어온 구좌', '누가', '기기', '채널']],
  rimp: ['기획전노출', ['시각', '자리', '누가', '기획전 ID들']],
  raward: ['어워즈', ['교육생(조|이름)', '상 이름', '상장 문구', '제외(Y)', '바꾼 시각']], // 12/27 MD 어워즈(12/31) — 강사가 고친 것만
  rxl: ['엑셀미션', ['시각', '누가', '미션', '낸 답', '결과', '고정본 시각']], // 12/27 엑셀 미션(12/30 · 31) 답 기록
  alog: ['강사기록', ['시각', '종류', '브라우저 ID', '기기', '내용']], // 12/27 강사 입장 · 작업 기록(누가 강사 기능을 썼는지)
  rpc: ['기획전상품클릭', ['시각', '기획전 ID', '상품 키', '누가', '기기', '채널']], // 12/25 기획전 순위 — 기획전 페이지에서 상품을 누른 사람
};

/* ---------- 처음 한 번 실행 ---------- */
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.values(SHEETS).forEach(([name, head]) => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) { sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  });
  const set = ss.getSheetByName('설정');
  const want = [
    ['CLASS_PW', '', '우리 반 비밀번호 — 개인 연습 칸을 처음 만들 때만 (여기에 직접 입력)'],
    ['ADMIN_PW', '', '강사 비밀번호 — 관리자 메뉴 (여기에 직접 입력 · 반 비밀번호와 다르게)'],
    ['DRIVE_FOLDER_ID', '', 'setup 이 자동으로 채움 — 상세 이미지 저장 폴더'],
    ['STORE_OPEN', 'Y', 'H-스토어 등록 열기(Y/N)'],
    ['FUND_OPEN', 'Y', 'H-펀딩랩 등록 열기(Y/N)'],
    ['DISCORD_WEBHOOK', '', '(선택) 디스코드 웹훅 주소 — 넣으면 새 Q&A 질문을 그 채널에 알림 (여기에 직접 입력 · 공개 코드에 넣지 않음)'],
  ].concat(MAIN.map(t => ['TEAM_PW_' + t, '', t + '조 비밀번호 — 조 등록 입장 (조마다 다르게 · 여기에 직접 입력)']));
  const have = set.getDataRange().getValues().map(r => r[0]);
  want.forEach(r => { if (have.indexOf(r[0]) < 0) set.appendRow(r); });
  if (!cfg_('DRIVE_FOLDER_ID')) {
    const f = DriveApp.createFolder('H-Academy 실습 사이트 이미지');
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    setCfg_('DRIVE_FOLDER_ID', f.getId());
  }
  const item = ss.getSheetByName('상품');
  if (item.getLastRow() < 2) TEAMS.forEach(t => ['store', 'fund'].forEach(s => item.appendRow([t, s, '작성 전', '', '', '', '', ''])));
  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('시트1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  return '설정 완료';
}

/* ---------- 요청 받기 ---------- */
function doGet(e) { return handle_(e.parameter || {}); }
function doPost(e) {
  let p = {};
  try { p = JSON.parse(e.postData.contents || '{}'); } catch (err) { p = {}; }
  return handle_(p);
}
// 12/26 읽기만 하는 요청은 한 번 읽은 시트를 다시 읽지 않음(같은 요청 안에서만) — 관리 화면 · 손님 화면 속도
const RO_ACTIONS = { rnQStat: 1, adminList: 1, presAdmin: 1, salesDaily: 1, hmResult: 1, rnAdmin: 1, rnMe: 1, rnShopAdmin: 1, rnHome: 1, rnProds: 1, rnPromos: 1, rnPromo: 1, rnRank: 1, rnExport: 1, rnVoteInfo: 1, peers: 1, prof: 1 };
let RO_MEMO = null;
function vals_(k) { if (!RO_MEMO) return sh_(k).getDataRange().getValues(); if (!RO_MEMO[k]) RO_MEMO[k] = sh_(k).getDataRange().getValues(); return RO_MEMO[k].slice(); }
function handle_(p) {
  let out; RO_MEMO = RO_ACTIONS[String(p.action || '')] ? {} : null;
  try { out = route_(p); if (ADM_WRITES[String(p.action || '')] && out && out.ok !== false) admClear_(); } catch (err) { out = { ok: false, error: String(err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function route_(p) {
  const a = p.action;
  if ((ADM_WRITES[a] || ALOG_A[a]) && tok_(p.token) === 'a') alogAct_(p); // 12/27 강사 작업 기록
  // 누구나 (지인 포함)
  if (a === 'list') return { ok: true, items: cjson_('fast:list:' + site_(p.site), 60, () => listPublic_(p.site)) };
  if (a === 'item') { const t = ts_(p.team, p.site), si = site_(p.site); const C = cjson_('fast:item:' + t + '|' + si, 60, () => { const L = likeRows_(t, si); return { item: getPublic_(t, si), likes: L.length, likers: L.map(r => String(r[3])) }; }); return { ok: true, item: C.item, likes: C.likes, liked: !!p.anon && C.likers.indexOf(String(p.anon)) >= 0 }; } // 상품 페이지 60초 기억(12/11) · 좋아요 · 강사 공개 때 바로 지움
  // 좋아요(♡) — 브라우저 표시로 한 사람 한 번 · 다시 누르면 취소
  if (a === 'like') return like_(ts_(p.team, p.site), site_(p.site), p.anon, p.on !== false, p.ch);
  // 목록 방문 · 썸네일 클릭(목록에서 상품 카드를 누름) — 썸네일 클릭률 = 썸네일 클릭 ÷ 목록 방문
  if (a === 'listView') { add_('lview', [now_(), (p.gal ? 'g:' : '') + site_(p.site), ch_(p.ch), anon_(p.anon), dk_(p.dk)]); return { ok: true }; } // g: = 개인 상품 목록
  if (a === 'listClick') { add_('lclick', [now_(), ts_(p.team, p.site), site_(p.site), ch_(p.ch), anon_(p.anon), dk_(p.dk)]); return { ok: true }; }
  if (a === 'visit') { add_('visit', [now_(), ts_(p.team, p.site), site_(p.site), ch_(p.ch), anon_(p.anon), dk_(p.dk)]); return { ok: true }; }
  if (a === 'alarm') {
    add_('alarm', [now_(), ts_(p.team, 'fund'), clip_(p.nick, 20), clip_(p.want, 60), ch_(p.ch), anon_(p.anon), dk_(p.dk)]);
    return { ok: true, count: count_('alarm', team_(p.team)) };
  }
  if (a === 'cart') { add_('cart', [now_(), team_(p.team), clip_(p.option, 60), Math.max(1, Math.min(99, +p.qty || 1)), clip_(p.addon, 40), ch_(p.ch), anon_(p.anon), dk_(p.dk)]); return { ok: true }; }
  // 조 등록 (조 비밀번호) — 자기 조 칸(+ 추가 상품)만
  if (a === 'teamLogin') return teamLogin_(p.team, p.pw);
  if (a === 'load') { canTeam_(p.token, ts_(p.team, p.site)); return { ok: true, row: rowOf_(p.team, site_(p.site)) }; }
  if (a === 'mine') { canTeam_(p.token, team_(p.team)); return { ok: true, mine: mine_(p.team) }; }
  if (a === 'save') { canTeam_(p.token, ts_(p.team, p.site)); return save_(p.team, site_(p.site), p.data, false); }
  if (a === 'submit') { canTeam_(p.token, ts_(p.team, p.site)); return save_(p.team, site_(p.site), p.data, true); }
  // 강사 — 개인 페이지 내리기만(올리기 · 고치기는 교육생 본인만)
  if (a === 'adminPersonOff') { need_(p.token, 'a'); const team = team_(p.team), name = pname_(p.name), site = site_(p.site); const i = personRow_(team, name); if (!i) throw new Error('없는 교육생입니다'); sh_('person').getRange(i, site === 'store' ? 8 : 9).setValue(''); rnProdsStale_(); add_('log', [now_(), '강사가 개인 갤러리 내림', team, name + ' ' + site]); return { ok: true }; }
  // 상품 Q&A — 우리 반 안에서만(묻기 · 보기) · 답변은 그 조(개인 페이지는 본인) · 강사는 지우기
  if (a === 'qnaList') return (p.token && tok_(p.token)) ? qnaList_(p.token, qTarget_(p), site_(p.site)) : qnaPublic_(qTarget_(p), site_(p.site)); // 12/8 — 입장 안 한 손님은 읽기만(이름 가림 · 비밀글 숨김)
  if (a === 'qnaAsk') return qnaAsk_(p.token, qTarget_(p), site_(p.site), p.text, !!p.secret);
  if (a === 'qnaAnswer') return qnaAnswer_(p.token, String(p.id || ''), p.text);
  if (a === 'qnaEdit') return qnaEdit_(p.token, String(p.id || ''), p.text);
  if (a === 'qnaDel') { need_(p.token, 'a'); return qnaSet_(String(p.id || ''), 11, 'Y'); }
  if (a === 'qnaMine') { const k = tok_(p.token); const o = { ok: true, store: 0, fund: 0 }; if (k.indexOf('t:') === 0) { const t = k.slice(2); qRows_().forEach(r => { if (!r.del && !r.answer && baseTeamS_(r.target) === t) o[r.site]++; }); } else if (k.indexOf('p:') === 0) { qRows_().forEach(r => { if (!r.del && !r.answer && r.target.split('#')[0] === k) o[r.site]++; }); } return o; } // 답변 기다리는 질문 수
  // 반 친구 작업 보기 — 심사 요청한 조 작업본만 · 반 입장권(조 · 개인 · 강사)으로 보기만
  if (a === 'peek') { viewer_(p.token); return { ok: true, items: peekList_() }; }
  if (a === 'peekItem') { viewer_(p.token); return peekItem_(ts_(p.team, p.site), site_(p.site)); }
  if (a === 'adminExOff') { need_(p.token, 'a'); const r = exRow_(team_(p.team), pname_(p.name), +p.n); if (!r) throw new Error('없는 추가 상품입니다'); sh_('pextra').getRange(r.i, 5).setValue(''); rnProdsStale_(); add_('log', [now_(), '강사가 개인 추가 상품 내림', p.team, p.name + ' x' + p.n]); return { ok: true }; }
  if (a === 'peers') { need_(p.token, 'a'); return { ok: true, peers: peers_(team_(p.team), p.site ? site_(p.site) : '') }; } // 강사만 — 개인 연습본(저장본) 보기
  if (a === 'upload') { const k = tok_(p.token); if (k.indexOf('p:') === 0) return upload_(k.slice(2).replace('|', '_'), p.name, p.mime, p.b64); canTeam_(p.token, team_(p.team)); return upload_(p.team + '조', p.name, p.mime, p.b64); }
  // 개인 연습 (조 + 이름 + 본인 번호 4자리 · 처음 만들 때만 반 비밀번호) — 저장본은 본인 · 강사만, 갤러리에 올리면 공개
  if (a === 'meLogin') return meLogin_(p.team, p.name, p.pin, p.pw);
  if (a === 'meLoad') { const me = me_(p.token); return { ok: true, me: { team: me.team, name: me.name }, draft: personDraft_(me, site_(p.site)) }; }
  if (a === 'meSave') return personSave_(me_(p.token), site_(p.site), p.data);
  if (a === 'mePublish') return personPublish_(me_(p.token), site_(p.site), !!p.on);
  // 개인 추가 상품 — H-스토어만 · 1인 10개까지 · 약식(조 추가 상품과 같은 칸) · 평가는 대표 상품만
  if (a === 'meExList') return { ok: true, items: exList_(me_(p.token)), max: EX_MAX };
  if (a === 'meExLoad') { const me = me_(p.token); const r = exRow_(me.team, me.name, +p.n); if (!r) throw new Error('없는 추가 상품입니다'); return { ok: true, draft: parse_(r.v[3]) }; }
  if (a === 'meExSave') return exSave_(me_(p.token), p.n, p.data);
  if (a === 'meExPublish') return exPublish_(me_(p.token), +p.n, !!p.on);
  if (a === 'meExDel') return exDel_(me_(p.token), +p.n);
  if (a === 'meStats') { const me = me_(p.token); return { ok: true, stats: personStats_(me.team, me.name, true), pid: pid_(me.team, me.name) }; }
  // 개인 상품 갤러리 — 외부에도 공개(입장 없이 보고 장바구니 · 알림 신청) · 조별 상품 목록과는 따로
  // 밖에서 보면 이름 가운데 글자를 가리고 주소는 페이지 번호(pid)로 · 평가(현대 평가표)는 우리 반만
  if (a === 'gList') { const v = viewerAny_(p.token, p.anon), si = site_(p.site), ic = v.indexOf('f:') < 0; return { ok: true, rate: rateOpen_(), items: cjson_('fast:glist:' + si + (ic ? ':c' : ':f'), 30, () => galleryList_(si, ic)) }; } // 30초 기억(12/14 — 갤러리 목록이 느리다는 의견)
  if (a === 'gItem') { const v = viewerAny_(p.token, p.anon); const w = gWho_(p); return w.x ? exItem_(w.team, w.name, w.x, v) : galleryItem_(site_(p.site), w.team, w.name, v); }
  if (a === 'gReact') { const w = gWho_(p); return galleryReact_(viewerAny_(p.token, p.anon), w.x ? 'store:' + w.x : site_(p.site), w.team, w.name, p.kind, p.ch, p.dk); }
  if (a === 'gMine') { const v = viewer_(p.token); const ok = rateOkFn_(); return { ok: true, open: rateOpen_(), scored: vals_('pscore').slice(1).filter(r => String(r[4]) === v && ok(r)).map(r => ({ site: String(r[3]), pid: pid_(String(r[1]), String(r[2])) })) }; } // 내가 평가한 페이지(12/16 개별 심사 — 전체 평가 진행 현황)
  if (a === 'gScore') { const w = gWho_(p); if (w.x) throw new Error('평가는 대표 상품에만 남겨요'); return galleryScore_(viewer_(p.token), site_(p.site), w.team, w.name, p.scores, p.memo, p.answers); }
  // 광고 연습(메타 시뮬레이션) — 실제 집행 없음 · 우리 반 피드에서만
  if (a === 'aiTutor') return aiTutor_(p);
  if (a === 'aiCheck') return aiCheck_(p);
  if (a === 'rnXlTutor') return rnXlTutor_(p);
  if (a === 'shopAsk') return shopAsk_(p); // 쇼미(AI 쇼핑 도우미 · 12/11)
  if (a === 'shopBuild') return shopBuild_(p);
  if (a === 'holdOk') { need_(p.token, 'a'); const id = String(p.id || '').slice(0, 80); const L = String(cfg_('HOLD_OK') || '').split(',').map(x => x.trim()).filter(Boolean).filter(x => x !== id); if (p.on === 'Y') L.push(id); setCfg_('HOLD_OK', L.join(',')); try { CacheService.getScriptCache().removeAll(['hold1', 'rankFull2', 'fast:adst', 'fast:pst2']); } catch (e) {} add_('log', [now_(), p.on === 'Y' ? '자동 보류 풀기' : '자동 보류 다시', id, '']); return { ok: true }; } // 자동 보류(12/12)
  if (a === 'hmAct') return hmAct_(p); // H-머니 구매 체험(12/11)
  if (a === 'hmMine') { const w = hmPersonViewer_(p.token); return { ok: true, open: rateOpen_() && !hmClosed_(), closed: hmClosed_(), mine: hmMine_(w) }; }
  if (a === 'hmResult') return hmResult_(p);
  if (a === 'hmClose') { need_(p.token, 'a'); const on = p.on === 'Y'; setCfg_('HM_CLOSED', on ? 'Y' : ''); add_('log', [now_(), on ? 'H-머니 마감' : 'H-머니 다시 열기', '', '']); return { ok: true, closed: on }; }
  if (a === 'adMine') { const ow = adOwner_(p.token, p.owner); return { ok: true, ads: adMine_(ow), brought: adBrought_(ow), owner: ow, budget: adBudget_(ow), today: today_() }; }
  if (a === 'adSave') return adSave_(adOwner_(p.token, p.owner), p.ad);
  // 피드는 지인도 봄(입장 없이 · 브라우저 표시로 중복 막음) — 개인 광고는 그 사람 갤러리 페이지로(광고 성과 집계용 랜딩)
  if (a === 'adFeed') return { ok: true, ads: adFeed_(viewerAny_(p.token, p.anon), p.persona || {}) };
  if (a === 'adEvent') return adEvent_(viewerAny_(p.token, p.anon), p.id, p.kind, p.by);
  if (a === 'adLanding') return adLanding_(viewerAny_(p.token, p.anon), p.id);
  if (a === 'lpReact') return lpReact_(viewerAny_(p.token, p.anon), p.id, p.kind);
  // 12/15 조 발표 평가 — 개인 연습 입장권(교육생) · 강사 입장권 · 강사가 연 조만 · 우리 조는 평가 못 함
  if (a === 'presState') return presState_(presWho_(p.token));
  if (a === 'presScore') return presScore_(presWho_(p.token), team_(p.team), p.scores, p.memo);
  if (a === 'presOpen') { need_(p.token, 'a'); const t = String(p.team || ''); if (t && MAIN.indexOf(t) < 0) throw new Error('조를 골라 주세요'); setCfg_('PRES_OPEN', t); add_('log', [now_(), t ? '발표 평가 열기' : '발표 평가 닫기', t, '']); return { ok: true, open: t }; }
  if (a === 'presAdmin') { need_(p.token, 'a'); return cbig_('adm:pres', 600, presAdmin_); } // 12/15 발표 · 평가(지난 기간) — 10분 캐시
  if (a === 'prof') { need_(p.token, 'a'); return prof_(); } // 12/26 속도 재기
  if (a === 'rateOpen') { need_(p.token, 'a'); const on = p.on === 'Y'; setCfg_('RATE_OPEN', on ? 'Y' : ''); if (on && !rateFrom_()) setCfg_('RATE_FROM', 't' + Date.now()); add_('log', [now_(), on ? '반 친구 평가 열기' : '반 친구 평가 닫기', '', '']); return { ok: true, open: on }; }
  if (a === 'rankClass') { viewer_(p.token); return rankClass_(p.token); } // 12/8~ 정량 순위(교육생 화면 · 반 안에서만) — 정량 지표 순위만, 발표 평가 점수는 빼고
  // 강사 (강사 비밀번호)
  if (a === 'adminLogin') return login_(p.pw, 'ADMIN_PW', 'a', p);
  if (a === 'adminList') { need_(p.token, 'a'); return cbig_('adm:list', 180, () => ({ ok: true, rows: adminRows_(), stats: cbig_('adm:stats', 300, stats_), persons: personsAll_(), ads: adAll_(), brought: (adStatsAll_()._brought || {}), rateOpen: rateOpen_(), hmClosed: hmClosed_(), rateFrom: rateFrom_() ? Utilities.formatDate(new Date(rateFrom_()), 'Asia/Seoul', 'MM/dd HH:mm') : '' })); }
  if (a === 'adminSet') { need_(p.token, 'a'); return adminSet_(ts_(p.team, p.site), site_(p.site), p.status, p.note); }
  if (a === 'salesDaily') { need_(p.token, 'a'); return cbig_('adm:sales', 300, () => Object.assign({ ok: true }, salesDaily_())); } // 12/16 — H-마켓 일별 추정 매출 · 마켓 입장 기준 구매 전환율(강사만)
  if (a === 'ping') return { ok: true, time: now_() };
  if (/^rn[A-Z]/.test(String(a || ''))) return rnRoute_(p); // 12/24 리뉴얼 — 아래 '리뉴얼' 묶음
  throw new Error('알 수 없는 요청');
}

/* ---------- 비밀번호 · 입장권 ---------- */
function login_(pw, key, kind, p) {
  const cache = CacheService.getScriptCache();
  const fails = +(cache.get('fail_' + kind) || 0);
  if (fails >= 15) { if (kind === 'a') alog_('입장 막힘(여러 번 틀림)', p, ''); throw new Error('비밀번호를 여러 번 틀려 5분 동안 막혔습니다'); }
  const right = String(cfg_(key) || '');
  if (!right) throw new Error('설정 탭에 비밀번호가 아직 없습니다');
  if (kind === 'a') { const devs = admDevs_(); if (devs.length && !devs.some(d => d.id === anon_((p || {})._aid))) { alog_('입장 거부(등록 안 된 기기)', p, ''); Utilities.sleep(800); throw new Error('등록된 강사 기기에서만 들어갈 수 있습니다'); } }
  if (!pwOk_(pw, right) || (kind === 'a' && right === cfg_('CLASS_PW'))) {
    cache.put('fail_' + kind, String(fails + 1), 300);
    if (kind === 'a') alog_('입장 실패(비밀번호 틀림)', p, '');
    Utilities.sleep(800);
    throw new Error(kind === 'a' && right === cfg_('CLASS_PW') ? '강사 비밀번호를 반 비밀번호와 다르게 바꿔 주세요(설정 탭)' : '비밀번호가 맞지 않습니다');
  }
  const token = Utilities.getUuid();
  cache.put('tok_' + token, kind, 21600); // 6시간
  if (kind === 'a') { cache.put('tokp_' + token, admFp_(), 21600); alog_('입장', p, ''); }
  return { ok: true, token: token };
}
// 12/27 강사 입장권 — 강사 비밀번호를 바꾸거나 '모두 끊기'를 누르면 그 전 입장권은 모두 무효(입장권에 비밀번호 지문을 함께 저장)
function admFp_() { let pw = '', gen = '0'; vals_('set').forEach(r => { if (r[0] === 'ADMIN_PW') pw = String(r[1]); else if (r[0] === 'ADMIN_GEN') gen = String(r[1] || '0'); }); return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, pw + '|' + gen)).slice(0, 22); }
function admOk_(token) { return !!token && CacheService.getScriptCache().get('tokp_' + token) === admFp_(); }
function tok_(token) { const k = String((token && CacheService.getScriptCache().get('tok_' + token)) || ''); return k === 'a' && !admOk_(token) ? '' : k; }
// 12/27 강사 기기 — 설정 탭 ADMIN_DEV = '브라우저ID|등록 시각|기기' 를 쉼표로 · 비어 있으면 어느 기기든 입장(기록은 남음) · 잠겨서 못 들어가면 설정 탭에서 ADMIN_DEV 칸을 비우면 풀림
function admDevs_() { return String(cfg_('ADMIN_DEV') || '').split(',').map(x => x.trim()).filter(Boolean).map(x => { const z = x.split('|'); return { id: z[0], at: z[1] || '', dk: z[2] || '' }; }).filter(d => anon_(d.id)); }
function alog_(kind, p, detail) { try { p = p || {}; add_('alog', [now_(), kind, anon_(p._aid), dk_(p._dk), clip_(detail, 200)]); } catch (e) {} }
const ALOG_A = { rnExport: 1, rnAdmDev: 1, rnAdmKick: 1, rnXlFreeze: 1, rnAwardSet: 1, rnAwardOpen: 1 };
function alogAct_(p) { const a = String(p.action || ''); const d = ['team', 'key', 'k', 'store', 'on', 'q', 'slot', 'op', 'site', 'status', 'from', 'to'].filter(x => p[x] !== undefined && p[x] !== '').map(x => x + '=' + String(p[x]).slice(0, 40)).join(' '); alog_('작업', p, a + (d ? ' ' + d : '')); }
function teamLogin_(team, pw) {
  team = String(team || ''); if (MAIN.indexOf(team) < 0) throw new Error('조를 골라 주세요');
  const cache = CacheService.getScriptCache(); const fk = 'fail_t' + team;
  const fails = +(cache.get(fk) || 0);
  if (fails >= 10) throw new Error('비밀번호를 여러 번 틀려 5분 동안 막혔습니다');
  const right = String(cfg_('TEAM_PW_' + team) || '');
  if (!right) throw new Error(team + '조 비밀번호가 아직 설정 탭에 없습니다 — 강사에게 알려 주세요');
  if (!pwOk_(pw, right)) { cache.put(fk, String(fails + 1), 300); Utilities.sleep(800); throw new Error('조 비밀번호가 맞지 않습니다'); }
  const token = Utilities.getUuid(); cache.put('tok_' + token, 't:' + team, 21600);
  return { ok: true, token: token, team: team };
}
// 조 칸 권한: 강사는 모든 조 · 조 입장권은 자기 조(1)와 그 조 추가 상품(1a · 1b)만
function canTeam_(token, team) {
  const k = tok_(token);
  if (k === 'a') return;
  if (k.indexOf('t:') === 0 && (team === k.slice(2) || team === k.slice(2) + 'a' || team === k.slice(2) + 'b')) return;
  if (k.indexOf('t:') === 0 || k.indexOf('p:') === 0) throw new Error('우리 조 칸만 열 수 있습니다');
  throw new Error('다시 입장해 주세요');
}
/* ---------- 개인 연습 ---------- */
function pname_(n) { n = String(n || '').replace(/\s+/g, '').slice(0, 10); if (n.length < 2) throw new Error('이름을 2글자 이상 써 주세요'); return n; }
function hash_(team, name, pin) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'h-academy|' + team + '|' + name + '|' + pin, Utilities.Charset.UTF_8)); }
function personRow_(team, name) { const v = vals_('person'); for (let i = 1; i < v.length; i++) if (String(v[i][0]) === team && String(v[i][1]) === name) return i + 1; return 0; }
function meLogin_(team, name, pin, pw) {
  team = String(team || ''); if (MAIN.indexOf(team) < 0) throw new Error('조를 골라 주세요');
  name = pname_(name); pin = String(pin || '');
  if (!/^\d{4}$/.test(pin)) throw new Error('본인 번호는 숫자 4자리입니다');
  const cache = CacheService.getScriptCache(); const fk = 'fail_p' + team + name;
  const fails = +(cache.get(fk) || 0);
  if (fails >= 5) throw new Error('번호를 여러 번 틀려 5분 동안 막혔습니다');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  let isNew = false;
  try {
    let i = personRow_(team, name);
    const saved = i ? String(sh_('person').getRange(i, 3).getValue() || '') : '';
    if (saved) {
      if (saved !== hash_(team, name, pin)) { cache.put(fk, String(fails + 1), 300); Utilities.sleep(800); throw new Error('본인 번호가 맞지 않습니다 — 잊었으면 강사에게(시트 개인 탭에서 번호 칸을 지우면 새로 정함)'); }
    } else {
      if (!i) { const dup = vals_('person').slice(1).find(r => String(r[1]) === name && String(r[0]) !== team); if (dup) throw new Error('이미 ' + dup[0] + '조로 등록된 이름입니다 — 조를 다시 확인해 주세요(같은 이름의 다른 사람이면 강사에게)'); } // 12/8 — 조를 잘못 골라 두 번 등록되는 것 막기
      const cpw = String(cfg_('CLASS_PW') || '');
      if (!cpw) throw new Error('반 비밀번호가 아직 설정 탭에 없습니다 — 강사에게 알려 주세요');
      if (!String(pw || '').trim()) throw new Error(i ? '번호를 새로 정합니다 — 반 비밀번호도 함께 넣어 주세요' : '처음 입장이에요 — 아래 반 비밀번호도 함께 넣어 주세요');
      if (!pwOk_(pw, cpw)) { cache.put(fk, String(fails + 1), 300); Utilities.sleep(800); throw new Error('반 비밀번호가 맞지 않습니다 — 조 비밀번호와 다른 번호예요 · 강사에게 확인'); }
      if (!i) { sh_('person').appendRow([team, name, hash_(team, name, pin), '', '', '', now_()]); i = sh_('person').getLastRow(); }
      else sh_('person').getRange(i, 3).setValue(hash_(team, name, pin));
      isNew = true; add_('log', [now_(), '개인 칸 만듦', team, name]);
    }
  } finally { lock.releaseLock(); }
  const token = Utilities.getUuid(); cache.put('tok_' + token, 'p:' + team + '|' + name, 21600);
  return { ok: true, token: token, team: team, name: name, isNew: isNew };
}
function me_(token) {
  const k = tok_(token); if (k.indexOf('p:') !== 0) throw new Error('다시 입장해 주세요');
  const [team, name] = k.slice(2).split('|'); return { team: team, name: name };
}
function personDraft_(me, site) {
  const i = personRow_(me.team, me.name); if (!i) throw new Error('다시 입장해 주세요');
  return parse_(sh_('person').getRange(i, site === 'store' ? 4 : 5).getValue());
}
function personSave_(me, site, data) {
  const s = JSON.stringify(data || {});
  if (s.length > 45000) throw new Error('내용이 너무 깁니다(이미지는 업로드로 올려 주세요)');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const i = personRow_(me.team, me.name); if (!i) throw new Error('다시 입장해 주세요');
    sh_('person').getRange(i, site === 'store' ? 4 : 5).setValue(s);
    sh_('person').getRange(i, 6).setValue(now_());
    return { ok: true };
  } finally { lock.releaseLock(); }
}
// 개인 연습본 — 강사만. site 를 주면 작성본까지
function peers_(team, site) {
  const v = vals_('person'); const out = [];
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][0]) !== team) continue;
    const o = { team: team, name: String(v[i][1]), store: !!v[i][3], fund: !!v[i][4], updated: v[i][5] ? String(v[i][5]) : '' };
    if (site) o.draft = parse_(v[i][site === 'store' ? 3 : 4]);
    out.push(o);
  }
  return out;
}
function personsAll_() { const v = vals_('person'); const st = personStatsFast_(); const qa = qAsked_(); const pq = personQuant_(); const ex = {}; vals_('pextra').slice(1).forEach(r => { const k = String(r[0]) + '|' + String(r[1]); (ex[k] = ex[k] || []).push({ n: +r[2], title: (parse_(r[3]) || {}).name || '', on: !!r[4] }); }); const rated = {}, ratedS = {}; const rok = rateOkFn_(); vals_('pscore').slice(1).forEach(r => { if (!rok(r)) return; const k = String(r[4]); rated[k] = (rated[k] || 0) + 1; if (String(r[3]) !== 'fund') ratedS[k] = (ratedS[k] || 0) + 1; }); return v.slice(1).map(r => { const k = String(r[0]) + '|' + String(r[1]); return { pq: pq[k] || null, rated: rated[k] || 0, ratedS: ratedS[k] || 0, extras: (ex[k] || []).sort((a, b) => a.n - b.n), asked: qa[k] || { n: 0, pages: 0 }, team: String(r[0]), name: String(r[1]), store: !!r[3], fund: !!r[4], updated: r[5] ? fmtT_(r[5]) : '', gStore: !!r[7], gFund: !!r[8], stats: st[k] || { store: { lv: st._glv.store }, fund: { lv: st._glv.fund } } }; }); }
/* ---------- 개인 추가 상품 ---------- */
const EX_MAX = 10;
function exRow_(team, name, n) { const v = vals_('pextra'); for (let i = 1; i < v.length; i++) if (String(v[i][0]) === team && String(v[i][1]) === name && +v[i][2] === n) return { i: i + 1, v: v[i] }; return null; }
function exList_(me) { return vals_('pextra').slice(1).filter(r => String(r[0]) === me.team && String(r[1]) === me.name).map(r => { const d = parse_(r[3]) || {}; return { n: +r[2], title: d.name || '', thumb: d.thumb || '', saved: !!r[3], on: !!r[4], updated: fmtT_(r[5]) }; }).sort((a, b) => a.n - b.n); }
function exSave_(me, n, data) {
  const s = JSON.stringify(data || {}); if (s.length > 45000) throw new Error('내용이 너무 깁니다(이미지는 업로드로 올려 주세요)');
  if (!personRow_(me.team, me.name)) throw new Error('다시 입장해 주세요');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    let k = +n || 0; let r = k ? exRow_(me.team, me.name, k) : null;
    if (!r) { const used = exList_(me).map(x => x.n); if (used.length >= EX_MAX) throw new Error('추가 상품은 ' + EX_MAX + '개까지예요'); if (!k || used.indexOf(k) >= 0 || k > EX_MAX) { k = 1; while (used.indexOf(k) >= 0) k++; } add_('pextra', [me.team, me.name, k, s, '', now_()]); return { ok: true, n: k }; }
    sh_('pextra').getRange(r.i, 4).setValue(s); sh_('pextra').getRange(r.i, 6).setValue(now_());
    return { ok: true, n: k };
  } finally { lock.releaseLock(); }
}
function exPublish_(me, n, on) {
  const r = exRow_(me.team, me.name, n); if (!r) throw new Error('없는 추가 상품입니다');
  if (on && !r.v[3]) throw new Error('먼저 저장해 주세요');
  sh_('pextra').getRange(r.i, 5).setValue(on ? r.v[3] : '');
  rnProdsStale_(); add_('log', [now_(), on ? '추가 상품 갤러리 올림' : '추가 상품 갤러리 내림', me.team, me.name + ' x' + n]);
  return { ok: true, on: on, pid: pid_(me.team, me.name) + 'x' + n };
}
function exDel_(me, n) { const r = exRow_(me.team, me.name, n); if (!r) throw new Error('없는 추가 상품입니다'); sh_('pextra').deleteRow(r.i); rnProdsStale_(); add_('log', [now_(), '추가 상품 지움', me.team, me.name + ' x' + n]); return { ok: true }; }
// 추가 상품 반응 수 — 개인반응 탭 사이트 칸이 'store:x3'
function exStats_() { const m = {}; vals_('preact').slice(1).forEach(r => { if (String(r[3]).indexOf(':x') < 0 || blocked_(r[5])) return; const k = String(r[1]) + '|' + String(r[2]) + '|' + r[3]; const o = m[k] = m[k] || { visit: 0, click: 0, cart: 0, like: 0 }; const kd = String(r[4]); if (o[kd] !== undefined) o[kd]++; }); return m; }
function personPublish_(me, site, on) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const i = personRow_(me.team, me.name); if (!i) throw new Error('다시 입장해 주세요');
    const d = sh_('person').getRange(i, site === 'store' ? 4 : 5).getValue();
    if (on && !d) throw new Error('먼저 저장해 주세요');
    sh_('person').getRange(i, site === 'store' ? 8 : 9).setValue(on ? d : '');
    rnProdsStale_(); add_('log', [now_(), on ? '갤러리 올림' : '갤러리 내림', me.team, me.name + ' ' + site]);
    return { ok: true, on: on, pid: pid_(me.team, me.name) };
  } finally { lock.releaseLock(); }
}
// 갤러리 보는 사람 — 조 · 개인 · 강사 입장권 누구나. 누가 눌렀는지는 '3|홍길동' · '3조' · '강사'
function viewerAny_(token, anon) {
  if (token && tok_(token)) return viewer_(token);
  anon = String(anon || ''); if (!/^[a-z0-9]{8,24}$/.test(anon)) throw new Error('브라우저 표시를 만들지 못했습니다 — 새로고침해 주세요');
  return 'f:' + anon;
}
function viewer_(token) {
  const k = tok_(token);
  if (k === 'a') return '강사';
  if (k.indexOf('t:') === 0) return k.slice(2) + '조';
  if (k.indexOf('p:') === 0) return k.slice(2);
  throw new Error('평가는 우리 반만 남깁니다 — 상품관리에서 입장해 주세요');
}
// 개인 페이지 번호 — 조 · 이름으로 만든 짧은 번호(주소에 이름이 드러나지 않게)
function pid_(team, name) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'hg|' + team + '|' + name, Utilities.Charset.UTF_8)).replace(/[^A-Za-z0-9]/g, '').slice(0, 10); }
function gWho_(p) {
  if (p.pid) { const full = String(p.pid); const id = full.slice(0, 10); const x = /^x\d{1,2}$/.test(full.slice(10)) ? full.slice(10) : ''; const v = vals_('person'); for (let i = 1; i < v.length; i++) if (pid_(String(v[i][0]), String(v[i][1])) === id) return { team: String(v[i][0]), name: String(v[i][1]), x: x }; throw new Error('없는 페이지입니다'); }
  return { team: team_(p.team), name: pname_(p.name) };
}
function maskName_(n) { n = String(n); return n.length <= 2 ? n.charAt(0) + '○' : n.charAt(0) + '○'.repeat(n.length - 2) + n.charAt(n.length - 1); }
function personStatsAll_() {
  const m = {}; const get = (k, s) => { m[k] = m[k] || { store: { visit: 0, click: 0, lv: 0, cart: 0, like: 0, out: 0, score: 0, n: 0 }, fund: { visit: 0, click: 0, lv: 0, alarm: 0, like: 0, out: 0, score: 0, n: 0 } }; return m[k][s]; };
  vals_('preact').slice(1).forEach(r => { if ((r[3] !== 'store' && r[3] !== 'fund') || blocked_(r[5])) return; const o = get(String(r[1]) + '|' + String(r[2]), r[3]); const kd = String(r[4]); if (kd !== 'visit' && kd !== 'click' && String(r[5]).indexOf('f:') === 0) o.out++; if (kd === 'visit') o.visit++; else if (kd === 'click') o.click++; else if (kd === 'like') o.like++; else if (kd === 'cart' && o.cart !== undefined) o.cart++; else if (kd === 'alarm' && o.alarm !== undefined) o.alarm++; });
  const rok = rateOkFn_(); vals_('pscore').slice(1).forEach(r => { if (!rok(r)) return; const o = get(String(r[1]) + '|' + String(r[2]), r[3] === 'fund' ? 'fund' : 'store'); o.score += (+r[10] || 0) * scF_(r); o.n++; });
  const glv = { store: 0, fund: 0 }; vals_('lview').slice(1).forEach(r => { if (r[1] === 'g:store') glv.store++; else if (r[1] === 'g:fund') glv.fund++; });
  m._glv = glv; Object.values(m).forEach(x => { if (x.store) { x.store.lv = glv.store; x.fund.lv = glv.fund; } });
  Object.values(m).forEach(x => ['store', 'fund'].forEach(s => { if (!x[s]) return; x[s].avg = x[s].n ? Math.round(x[s].score / x[s].n * 10) / 10 : 0; delete x[s].score; }));
  return m;
}
function personStats_(team, name, withMemo) {
  const all = personStatsAll_(); const st = all[team + '|' + name] || { store: { visit: 0, cart: 0, n: 0, avg: 0, lv: all._glv.store }, fund: { visit: 0, alarm: 0, n: 0, avg: 0, lv: all._glv.fund } };
  const i = personRow_(team, name); const r = i ? sh_('person').getRange(i, 1, 1, 9).getValues()[0] : [];
  st.store.on = !!r[7]; st.fund.on = !!r[8]; st.store.saved = !!r[3]; st.fund.saved = !!r[4];
  if (withMemo) { st.store.memo = []; st.fund.memo = []; const rok = rateOkFn_(); vals_('pscore').slice(1).forEach(x => { if (rok(x) && String(x[1]) === team && String(x[2]) === name && x[11]) st[x[3] === 'fund' ? 'fund' : 'store'].memo.push({ total: Math.round((+x[10] || 0) * scF_(x) * 10) / 10, memo: String(x[11]) }); }); }
  return st;
}
function galleryList_(site, inClass) {
  const v = vals_('person'); const st = personStatsFast_(); const out = [];
  for (let i = 1; i < v.length; i++) {
    const d = parse_(v[i][site === 'store' ? 7 : 8]); if (!d) continue;
    const team = String(v[i][0]), name = String(v[i][1]); const x = (st[team + '|' + name] || {})[site] || {};
    out.push({ pid: pid_(team, name), team: team, name: inClass ? name : maskName_(name), title: site === 'store' ? d.name : d.title, brand: d.brand || d.maker || '', thumb: d.thumb || '', cat: d.catShort || '',
      price: site === 'store' ? Math.max(0, (+d.price || 0) - (d.discOn === '설정함' ? +d.disc || 0 : 0)) : 0,
      visit: x.visit || 0, cart: x.cart || 0, alarm: x.alarm || 0, like: x.like || 0, out: x.out || 0, avg: x.avg || 0, n: x.n || 0 });
  }
  if (site === 'store') { const es = exStats_(); vals_('pextra').slice(1).forEach(r => { const d = parse_(r[4]); if (!d) return; const team = String(r[0]), name = String(r[1]), x = 'x' + (+r[2]); const t = es[team + '|' + name + '|store:' + x] || {};
    out.push({ pid: pid_(team, name) + x, extra: +r[2], team: team, name: inClass ? name : maskName_(name), title: d.name, brand: d.brand || '', thumb: d.thumb || '', cat: '', price: Math.max(0, (+d.price || 0) - (d.discOn === '설정함' ? +d.disc || 0 : 0)), visit: t.visit || 0, cart: t.cart || 0, alarm: 0, like: t.like || 0, out: 0, avg: 0, n: 0 }); }); }
  return out;
}
function galleryItem_(site, team, name, viewer) {
  const i = personRow_(team, name); if (!i) throw new Error('없는 페이지입니다');
  const d = parse_(sh_('person').getRange(i, site === 'store' ? 8 : 9).getValue()); if (!d) throw new Error('갤러리에서 내린 페이지입니다');
  const x = (personStatsFast_()[team + '|' + name] || {})[site] || {};
  let mine = null; const sv = vals_('pscore'); const rok = rateOkFn_();
  for (let j = 1; j < sv.length; j++) if (rok(sv[j]) && String(sv[j][1]) === team && String(sv[j][2]) === name && sv[j][3] === site && String(sv[j][4]) === viewer) mine = { scores: sv[j].slice(5, 10).map((n, k) => Math.min(SCORE_MAX[k], Math.round((+n || 0) * scF_(sv[j]) * 10) / 10)), memo: String(sv[j][11] || ''), answers: /^[1-5](,[1-5]){9}$/.test(String(sv[j][13] || '')) ? String(sv[j][13]).split(',').map(Number) : null };
  const reacted = vals_('preact').slice(1).filter(r => String(r[1]) === team && String(r[2]) === name && r[3] === site && String(r[5]) === viewer).map(r => String(r[4]));
  const inClass = viewer.indexOf('f:') < 0;
  let hm = null; if (site === 'store' && inClass && viewer !== team + '|' + name) { try { hm = hmState_(viewer, team, name, d); } catch (e) {} }
  return { ok: true, pid: pid_(team, name), team: team, name: inClass ? name : maskName_(name), inClass: inClass, rateOpen: rateOpen_(), hm: hm, item: d, self: viewer === team + '|' + name, stats: { visit: x.visit || 0, cart: x.cart || 0, alarm: x.alarm || 0, like: x.like || 0, avg: x.avg || 0, n: x.n || 0 }, mine: mine, reacted: reacted };
}
function exItem_(team, name, x, viewer) {
  const r = exRow_(team, name, +x.slice(1)); const d = r ? parse_(r.v[4]) : null; if (!d) throw new Error('갤러리에서 내린 페이지입니다');
  const t = exStats_()[team + '|' + name + '|store:' + x] || {}; const inClass = viewer.indexOf('f:') < 0;
  const reacted = vals_('preact').slice(1).filter(q => String(q[1]) === team && String(q[2]) === name && q[3] === 'store:' + x && String(q[5]) === viewer).map(q => String(q[4]));
  return { ok: true, pid: pid_(team, name) + x, extra: +x.slice(1), team: team, name: inClass ? name : maskName_(name), inClass: inClass, rateOpen: rateOpen_(), item: d, self: viewer === team + '|' + name, stats: { visit: t.visit || 0, cart: t.cart || 0, alarm: 0, like: t.like || 0, avg: 0, n: 0 }, mine: null, reacted: reacted };
}
function galleryReact_(viewer, site, team, name, kind, ch, dk) {
  if (['visit', 'click', 'cart', 'alarm', 'like', 'unlike'].indexOf(kind) < 0) throw new Error('알 수 없는 반응');
  if (viewer === team + '|' + name) return { ok: true, self: true }; // 내 페이지는 세지 않음
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (kind === 'unlike') { const v = vals_('preact'); for (let j = v.length - 1; j >= 1; j--) if (String(v[j][1]) === team && String(v[j][2]) === name && v[j][3] === site && String(v[j][4]) === 'like' && String(v[j][5]) === viewer) sh_('preact').deleteRow(j + 1); return { ok: true }; }
    if (kind !== 'visit') { const v = vals_('preact'); for (let j = 1; j < v.length; j++) if (String(v[j][1]) === team && String(v[j][2]) === name && v[j][3] === site && String(v[j][4]) === kind && String(v[j][5]) === viewer) return { ok: true, dup: true }; }
    add_('preact', [now_(), team, name, site, kind, viewer, kind === 'visit' && ch === 'rel' ? 'rel' : '', dk_(dk)]); // 'rel' = 연계 카드('함께 보면 좋은 상품')로 들어온 방문(12/7~)
    return { ok: true };
  } finally { lock.releaseLock(); }
}
/* ---------- 광고 연습(메타 시뮬레이션) ----------
 * 현대 일경험 프로젝트2 규격: 1:1 또는 4:5 · 메인 문구 1~2문장 · 제목 25자 안팎 · 조(또는 개인)당 광고 5개
 * 가상 단가(가정): 노출 1회 = 10원(CPM 10,000원) — 비용 · CPM · CPA는 이 가정으로 계산, CTR · CVR은 실제 반응
 */
const AD_MAX = 5, AD_CPM = 10000;
// 총예산(12/6 사용자 확정) — 조 광고 조당 10만 원 · 개인 대표 상품 광고 인당 10만 원 · 개인 추가 상품 광고 따로 10만 원(가상)
// 광고마다 일일 예산 · 시작 · 종료를 정하고, 계획 합계(이미 쓴 돈 + 남은 날 × 일일 예산)가 총예산을 넘으면 저장 안 됨 · 쓴 돈이 총예산에 닿으면 그 묶음 광고 모두 멈춤
const AD_TOTAL = 100000, AD_DAY_MIN = 1000, AD_DAY_MAX = 100000;
// 총예산은 평가 기간 안에서만 셈(12/6 사용자) — 조 12/8~12/14 · 개인 12/8~12/15 · 그 전 · 뒤(~12/31)는 일일 예산만 있고 총예산 제한 없음
const AD_FROM = '2026-12-08', AD_LAST = '2026-12-31';
function adWin_(owner) { return [AD_FROM, String(owner).indexOf('|') > 0 ? '2026-12-15' : '2026-12-14']; }
function adWinSum_(o, w, beforeDay) { let n = 0; Object.keys(o.d || {}).forEach(k => { if (k >= w[0] && k <= w[1] && (!beforeDay || k < beforeDay)) n += o.d[k]; }); return Math.round(n * AD_CPM / 1000); }
function today_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'); }
function dayN_(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000) + 1; } // a~b 날 수(둘 다 포함)
// 광고 한 개가 총예산에서 차지하는 돈 — 중지 · 끝난 광고는 쓴 돈, 진행 중이면 오늘 전까지 쓴 돈 + (오늘 또는 시작일 ~ 종료일) × 일일 예산
function adPlan_(a, st, day) {
  const o = st[a.id] || AD_ZERO; const w = adWin_(a.owner); const cost = adWinSum_(o, w), before = adWinSum_(o, w, day);
  if (!a.on || !a.end || a.end < day) return cost;
  const from = [day, a.start || day, w[0]].sort().pop(), to = a.end < w[1] ? a.end : w[1];
  return before + Math.min(a.budget, AD_DAY_MAX) * (from <= to ? dayN_(from, to) : 0);
}
// 주인별 예산 현황 — main = 대표(조 · 개인 대표 상품), extra = 개인 추가 상품
function adBudget_(owner, st, exceptId) {
  st = st || adStatsAll_(); const day = today_(); const b = { main: { total: AD_TOTAL, spent: 0, plan: 0 }, extra: { total: AD_TOTAL, spent: 0, plan: 0 } };
  const w = adWin_(owner); b.from = w[0]; b.to = w[1];
  adRows_().forEach(r => { if (String(r[2]) !== owner) return; const a = adObj_(r); const k = a.x ? 'extra' : 'main'; const o = st[a.id] || AD_ZERO;
    b[k].spent += adWinSum_(o, w); if (a.id !== exceptId) b[k].plan += adPlan_(a, st, day); });
  return b;
}
// 광고 주인 — 개인 입장권이면 '3|홍길동'(갤러리 페이지로 연결), 조 입장권이면 '3'(조 상품 페이지로 연결)
function adOwner_(token, want) {
  const k = tok_(token);
  if (k.indexOf('p:') === 0 && want !== 'team') return k.slice(2);
  if (k.indexOf('t:') === 0 && want !== 'me') return k.slice(2);
  if (k.indexOf('p:') === 0 || k.indexOf('t:') === 0) throw new Error(want === 'team' ? '조 등록으로 입장해야 조 광고를 만듭니다' : '개인 연습으로 입장해야 내 광고를 만듭니다');
  throw new Error('다시 입장해 주세요');
}
function adRows_() { return vals_('ad').slice(1); }
function adObj_(r) {
  const x = parse_(r[16]) || {}; const ag = String(r[10] || '18-65').split('-');
  return { id: String(r[0]), created: String(r[1]), owner: String(r[2]), site: r[3], goal: r[4], fmt: r[5], img: r[6], text: r[7], title: r[8], cta: r[9], ageMin: +ag[0] || 18, ageMax: +ag[1] || 65, gender: r[11] || '전체', interests: String(r[12] || '').split(',').filter(String), budget: +r[13] || 0, on: r[14] === '진행', updated: String(r[15] || ''),
    campaign: x.campaign || '', adset: x.adset || '', adname: x.adname || '', desc: x.desc || '', start: x.start || '', end: x.end || '', placement: x.placement || 'Advantage+', x: +x.x || 0 }; // x = 개인 추가 상품 번호(0 = 대표 상품)
}
// 광고별 집계 — 반 친구(입장권) / 지인(f:) 나눠서 · 지인을 데려온 사람별 수
// ── 바깥 손님 화면 빠르게(12/10) — 피드 · 개인 상품 목록 · 상품 페이지가 쓰는 집계를 잠깐(60초) 기억 · 점수 · 관리자 · 내 광고 관리자는 늘 새로 계산
function cjson_(key, ttl, fn) {
  const c = CacheService.getScriptCache(); try { const v = c.get(key); if (v) return JSON.parse(v); } catch (e) {}
  const o = fn(); try { const s = JSON.stringify(o); if (s.length < 95000) c.put(key, s, ttl); } catch (e) {} return o;
}
// 12/26 큰 값 캐시(100KB 넘는 값은 나눠 저장) — 강사 화면 응답 · 지난 기간 집계
function cbig_(key, ttl, fn) {
  const c = CacheService.getScriptCache();
  try { const m = c.get(key); if (m) { const ks = []; for (let i = 0; i < +m; i++) ks.push(key + '#' + i); const got = c.getAll(ks); if (ks.every(k => got[k] != null)) return JSON.parse(ks.map(k => got[k]).join('')); } } catch (e) {}
  const o = fn();
  try { const s = JSON.stringify(o); const parts = {}; let n = 0; for (let i = 0; i < s.length; i += 30000) parts[key + '#' + (n++)] = s.slice(i, i + 30000); if (n <= 30) { c.putAll(parts, ttl); c.put(key, String(n), ttl); } } catch (e) {}
  return o;
}
// 강사가 바꾸는 요청을 하면 강사 화면 캐시를 버림(바뀐 게 바로 보이게) · 교육생 · 손님 기록은 캐시 시간(1~30분) 안에서 늦게 보일 수 있음
const ADM_KEYS = ['adm:list', 'adm:pres', 'adm:sales', 'adm:pq', 'adm:stats', 'fast:pst2'];
const ADM_WRITES = { adminPersonOff: 1, qnaDel: 1, adminExOff: 1, holdOk: 1, hmClose: 1, presOpen: 1, rateOpen: 1, adminSet: 1, rnSetTeam: 1, rnSetShop: 1, rnOn: 1, rnRound: 1, rnLadder: 1, rnAuto: 1, rnHideQ: 1 };
function admClear_() { try { CacheService.getScriptCache().removeAll(ADM_KEYS); } catch (e) {} }
function adStatsFast_() { return cjson_('fast:adst', 60, adStatsAll_); }
function personStatsFast_() { return cbig_('fast:pst2', 300, personStatsAll_); } // 12/26 1분 → 5분(100KB 넘어도 저장)
// 5분마다 깨워 두기 — 한동안 아무도 안 들어오면 첫 손님이 느림(서버가 잠듦) · 강사가 setupWarm ▶ 한 번 실행하면 됨
function warmUp() { try { const c = CacheService.getScriptCache(); try { HOLD_MEMO = null; const r = holdCalc_(); c.put('hold1', JSON.stringify(r), 900); HOLD_MEMO = r; } catch (e) {} c.remove('fast:adst'); c.remove('fast:pst2'); adStatsFast_(); personStatsFast_(); try { c.remove('rankFull2'); rankFull_(); } catch (e) {} } catch (e) {} } // 자동 보류도 5분마다 미리 계산(12/12) · 정량 순위도 미리 계산(12/14)
function setupWarm() { ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'warmUp') ScriptApp.deleteTrigger(t); }); ScriptApp.newTrigger('warmUp').timeBased().everyMinutes(5).create(); warmUp(); Logger.log('✅ 5분마다 깨워 두기 켬'); }
function adStatsAll_() {
  const m = {}; const day = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'); const brought = {};
  const own = {}; adRows_().forEach(x => { own[String(x[0])] = String(x[2]); }); // 지난 기록 중 내 광고(조원 · 본인 · 강사) 노출 · 클릭은 빼고 셈(12/9)
  vals_('adlog').slice(1).forEach(r => {
    if (adSelf_(own[String(r[1])], r[3]) || blocked_(r[3])) return; // 확인된 의심 기기도 뺌(12/10)
    const id = String(r[1]); const o = m[id] = m[id] || { imp: 0, click: 0, conv: 0, fimp: 0, fclick: 0, fconv: 0, today: 0 }; const k = String(r[2]); const f = String(r[3]).indexOf('f:') === 0;
    if (k === 'imp') { o.imp++; if (f) o.fimp++; const dd = day_(r[0]); o.d = o.d || {}; o.d[dd] = (o.d[dd] || 0) + 1; if (dd === day) o.today++; } else if (k === 'click') { o.click++; if (f) o.fclick++; } else if (k === 'conv') { o.conv++; if (f) o.fconv++; }
    if (f && r[4]) { const b = String(r[4]); (brought[b] = brought[b] || {})[String(r[3])] = 1; }
  });
  Object.values(m).forEach(o => { o.cost = Math.round(o.imp * AD_CPM / 1000); });
  m._brought = {}; Object.keys(brought).forEach(b => { m._brought[b] = Object.keys(brought[b]).length; });
  return m;
}
const AD_ZERO = { imp: 0, click: 0, conv: 0, fimp: 0, fclick: 0, fconv: 0, cost: 0, today: 0 };
function adMine_(owner) { const st = adStatsAll_(); const day = today_(); return adRows_().filter(r => String(r[2]) === owner).map(r => { const a = adObj_(r); a.stats = st[a.id] || AD_ZERO; a.plan = adPlan_(a, st, day); a.before = adWinSum_(a.stats, adWin_(a.owner), day); delete a.stats.d; return a; }); }
function adAll_() { const st = adStatsAll_(); return adRows_().map(r => { const a = adObj_(r); a.stats = st[a.id] || AD_ZERO; a.brought = (st._brought || {})[a.owner] || 0; return a; }); }
// 기간 안에 지인 링크(by)로 들어와 광고를 본 · 누른 서로 다른 지인 수 — { '1': 3, '3|홍길동': 1 }
function broughtIn_(from, to) { const m = {}; vals_('adlog').slice(1).forEach(r => { const d = day_(r[0]); if (d < from || d > to) return; if (String(r[3]).indexOf('f:') !== 0 || !r[4] || blocked_(r[3])) return; let b = String(r[4]); try { b = decodeURIComponent(b); } catch (e) {} const t = b.split('|')[0].replace(/[ab]$/, ''); (m[t] = m[t] || {})[String(r[3])] = 1; });
  vals_('visit').slice(1).forEach(r => { const d = day_(r[0]); if (d < from || d > to || String(r[3]) !== 'kakao' || !r[4]) return; const w = 'f:' + String(r[4]).replace(/^f:/, ''); if (blocked_(w)) return; const t = String(r[1]).replace(/[ab]$/, ''); (m[t] = m[t] || {})[w] = 1; }); // 12/15 강사 확인 — 카톡 채널 링크(ch=kakao)로 들어온 사람도 합침(같은 기기는 한 번)
  const o = {}; Object.keys(m).forEach(k => { o[k] = Object.keys(m[k]).length; }); return o; } // 12/15 강사 확인 — 조 링크 + 조원 개인 링크를 조로 합침(같은 기기는 한 번)
function adBrought_(owner) { return (adStatsAll_()._brought || {})[owner] || 0; }
const AD_GOALS = ['인지도', '트래픽', '판매'];
function adSave_(owner, ad) {
  ad = ad || {};
  const site = site_(ad.site); const fmt = ad.fmt === '4:5' ? '4:5' : '1:1';
  const img = String(ad.img || ''); if (!/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(img)) throw new Error('미디어(이미지)를 올려 주세요');
  const text = String(ad.text || '').replace(/\r\n?/g, '\n').replace(/\t/g, ' ').replace(/\n{3,}/g, '\n\n').slice(0, 300).trim(), title = clip_(ad.title, 40).trim(); // 기본 문구는 줄바꿈 살림(12/10) · 빈 줄은 1개까지
  if (!text) throw new Error('기본 문구를 써 주세요'); if (!title) throw new Error('제목을 써 주세요');
  let aMin = Math.max(18, Math.min(65, Math.round(+ad.ageMin || 18))), aMax = Math.max(18, Math.min(65, Math.round(+ad.ageMax || 65))); if (aMin > aMax) { const t = aMin; aMin = aMax; aMax = t; }
  const ints = (ad.interests || []).map(x => clip_(x, 12)).slice(0, 5);
  const xn = owner.indexOf('|') > 0 ? Math.max(0, Math.min(EX_MAX, Math.round(+ad.x || 0))) : 0; // 개인만 — 추가 상품으로 보내는 광고
  const ex = { x: xn, campaign: clip_(ad.campaign, 40), adset: clip_(ad.adset, 40), adname: clip_(ad.adname, 40), desc: clip_(ad.desc, 60), start: /^\d{4}-\d{2}-\d{2}$/.test(ad.start || '') ? ad.start : '', end: /^\d{4}-\d{2}-\d{2}$/.test(ad.end || '') ? ad.end : '', placement: ad.placement === '수동' ? '수동' : 'Advantage+' };
  const row = [ad.id || '', '', owner, xn ? 'store' : site, AD_GOALS.indexOf(ad.goal) >= 0 ? ad.goal : '판매', fmt, img, text, title, clip_(ad.cta, 12) || '더 알아보기', aMin + '-' + aMax, ['여성', '남성'].indexOf(ad.gender) >= 0 ? ad.gender : '전체', ints.join(','), Math.max(AD_DAY_MIN, Math.min(AD_DAY_MAX, Math.round(+ad.budget || 10000))), ad.on === false ? '중지' : '진행', now_(), JSON.stringify(ex)];
  // 웹사이트 URL(랜딩) 확인 — 개인은 그 사이트 갤러리에 올려 둔 페이지, 조는 강사가 공개한 조 상품
  if (owner.indexOf('|') > 0 && xn) { const [t, n] = owner.split('|'); const er = exRow_(t, n, xn); if (!er || !er.v[4]) throw new Error('먼저 추가 상품 ' + xn + '번을 개인 갤러리에 올려 주세요(광고를 누르면 그 페이지로 감)'); }
  else if (owner.indexOf('|') > 0) { const [t, n] = owner.split('|'); const i = personRow_(t, n); if (!i || !sh_('person').getRange(i, site === 'store' ? 8 : 9).getValue()) throw new Error('먼저 내 ' + (site === 'store' ? 'H-스토어' : 'H-펀딩랩') + ' 페이지를 개인 갤러리에 올려 주세요(광고를 누르면 그 페이지로 감)'); }
  else if (!rowOf_(owner, site).pub) throw new Error('우리 조 ' + (site === 'store' ? 'H-스토어' : 'H-펀딩랩') + ' 상품이 아직 공개 전입니다(광고를 누르면 그 페이지로 감)');
  // 일정 · 예산 계획 — 시작 · 종료 날짜 필수 · 계획 합계가 총예산 안
  if (!ex.start || !ex.end) throw new Error('시작 날짜와 종료 날짜를 모두 정해 주세요(총예산 안에서 나눠 쓰는 계획이 필요해요)');
  if (ex.end < ex.start) throw new Error('종료 날짜가 시작 날짜보다 앞입니다');
  if (ex.end > AD_LAST) throw new Error('종료 날짜는 12/31까지입니다');
  if (row[14] === '진행') {
    const st0 = adStatsAll_(); const bg = adBudget_(owner, st0, String(row[0] || ''))[xn ? 'extra' : 'main'];
    const me = adPlan_({ id: String(row[0] || ''), owner: owner, on: true, start: ex.start, end: ex.end, budget: row[13] }, st0, today_());
    if (bg.plan + me > AD_TOTAL) throw new Error('예산 계획이 총예산을 넘어요 — 이 광고 ' + me.toLocaleString() + '원 + 다른 광고 ' + bg.plan.toLocaleString() + '원 > ' + AD_TOTAL.toLocaleString() + '원 · 일일 예산이나 기간을 줄이거나, 다른 광고를 줄이거나 중지하세요(이 광고에 쓸 수 있는 돈 ' + Math.max(0, AD_TOTAL - bg.plan).toLocaleString() + '원)');
  }
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sh_('ad'); const v = sh.getDataRange().getValues();
    if (row[0]) { for (let j = 1; j < v.length; j++) if (String(v[j][0]) === String(row[0])) { if (String(v[j][2]) !== owner) throw new Error('내 광고만 고칠 수 있습니다'); row[1] = v[j][1]; sh.getRange(j + 1, 1, 1, row.length).setValues([row]); return { ok: true, id: row[0] }; } throw new Error('없는 광고입니다'); }
    // 한도 — 대표 상품 광고 5개(평가) · 개인 추가 상품 광고 따로 5개(참고)
    const isX = r => !!(+(parse_(r[16]) || {}).x || 0);
    if (v.slice(1).filter(r => String(r[2]) === owner && isX(r) === !!xn).length >= AD_MAX) throw new Error((xn ? '추가 상품 광고는 ' : '대표 상품 광고는 ') + AD_MAX + '개까지 만듭니다 — 안 쓰는 광고를 고쳐 쓰세요');
    row[0] = 'AD' + Date.now().toString(36).toUpperCase(); row[1] = now_(); sh.appendRow(row);
    add_('log', [now_(), '광고 만듦', owner, row[0]]);
    return { ok: true, id: row[0] };
  } finally { lock.releaseLock(); }
}
const AGE_BANDS = { '18~24': [18, 24], '25~34': [25, 34], '35~44': [35, 44], '45~54': [45, 54], '55~64': [55, 64], '65+': [65, 65] };
// 피드 — 진행 중 · 일정 안 · 오늘 예산이 남은 광고 중 '오늘의 나(고객 역할)'에 맞는 것만 · 예산이 클수록 앞에 올 확률이 높음
function adFeed_(viewer, persona) {
  const st = adStatsFast_(); const out = []; const day = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const band = AGE_BANDS[persona.age];
  const used = {}; adRows_().forEach(r => { const a = adObj_(r); const k = a.owner + (a.x ? '#x' : ''); used[k] = (used[k] || 0) + adWinSum_(st[a.id] || AD_ZERO, adWin_(a.owner)); });
  adRows_().forEach(r => {
    const a = adObj_(r); if (!a.on) return; a.budget = Math.min(a.budget, AD_DAY_MAX); // 12/6 전에 크게 넣은 일일 예산도 10만 원까지만
    if ((a.start && day < a.start) || (a.end && day > a.end)) return;
    const x = st[a.id] || { today: 0 };
    if (x.today * AD_CPM / 1000 >= a.budget) return; // 오늘 예산 다 씀
    { const w = adWin_(a.owner); if (day >= w[0] && day <= w[1] && (used[a.owner + (a.x ? '#x' : '')] || 0) >= AD_TOTAL) return; } // 평가 기간 총예산 다 씀
    if (band && (band[1] < a.ageMin || band[0] > a.ageMax)) return;
    if (a.gender !== '전체' && persona.gender && persona.gender !== a.gender) return;
    if (a.interests.length && persona.interest && a.interests.indexOf(persona.interest) < 0) return;
    const per = a.owner.indexOf('|') > 0; const [t, n] = a.owner.split('|');
    out.push({ rep: a.budget >= 30000 ? 3 : a.budget >= 10000 ? 2 : 1, id: a.id, site: a.site, fmt: a.fmt, img: a.img, text: a.text, title: a.title, desc: a.desc, cta: a.cta, land: per ? '#/lp/' + a.id : '#/' + a.site + '/' + a.owner, brand: per ? t + '조 ' + (viewer.indexOf('f:') === 0 ? maskName_(n) : n) : a.owner + '조', mine: adSelf_(a.owner, viewer) && viewer !== '강사', w: Math.random() * Math.sqrt(a.budget) });
  });
  out.sort((p, q) => q.w - p.w); out.forEach(o => delete o.w); // rep = 피드에 나오는 횟수(12/9 실제처럼 예산이 크면 빈도도 ↑ · 일일 예산 1만 원 이상 2번 · 3만 원 이상 3번 · 노출 · 비용은 그대로 한 사람 하루 한 번)
  return out;
}
// 내 광고로 보고 세지 않는 사람(12/9 사용자 "고쳐") — 강사 · 조 광고는 그 조 조원 전부(조 입장 · 개인 입장) · 개인 광고는 본인(개인 입장 · 그 조 입장) · 같은 조 다른 조원의 개인 광고는 반 친구로 셈
function adSelf_(owner, viewer) {
  owner = String(owner || ''); viewer = String(viewer || ''); if (!owner || !viewer || viewer.indexOf('f:') === 0) return false; if (viewer === '강사') return true;
  if (owner.indexOf('|') > 0) return viewer === owner || viewer.replace(/[ab]?조$/, '') === owner.split('|')[0];
  const vt = viewer.indexOf('|') > 0 ? viewer.split('|')[0] : viewer.replace(/조$/, '');
  return vt.replace(/[ab]$/, '') === owner.replace(/[ab]$/, '');
}
function adEvent_(viewer, id, kind, by) {
  if (['imp', 'click', 'conv'].indexOf(kind) < 0) throw new Error('알 수 없는 기록');
  const r = adRows_().find(x => String(x[0]) === String(id)); if (!r) throw new Error('없는 광고입니다');
  const owner = String(r[2]); if (adSelf_(owner, viewer) || blockedHard_(viewer)) return { ok: true, self: true }; // 내 광고(조원 · 본인 · 강사)는 세지 않음
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const day = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    const v = vals_('adlog');
    // 노출은 한 사람 · 하루 한 번, 클릭 · 전환은 한 사람 한 번
    for (let j = 1; j < v.length; j++) if (String(v[j][1]) === String(id) && String(v[j][2]) === kind && String(v[j][3]) === viewer && (kind !== 'imp' || day_(v[j][0]) === day)) return { ok: true, dup: true };
    add_('adlog', [now_(), String(id), kind, viewer, viewer.indexOf('f:') === 0 ? clip_(by, 30) : '']);
    return { ok: true };
  } finally { lock.releaseLock(); }
}
// 개인 광고 랜딩 — 광고 ID로만 열림(목록 · 검색 · 갤러리 목록에는 없음) · 조 광고는 공개 상품 페이지로
function adLanding_(viewer, id) {
  const r = adRows_().find(x => String(x[0]) === String(id)); if (!r) throw new Error('없는 광고입니다');
  const a = adObj_(r);
  if (a.owner.indexOf('|') < 0) return { ok: true, redirect: '#/' + a.site + '/' + a.owner };
  const [t, n] = a.owner.split('|'); const sk = a.x ? 'store:x' + a.x : a.site; let d, x;
  if (a.x) { const er = exRow_(t, n, a.x); d = er ? parse_(er.v[4]) : null; x = exStats_()[a.owner + '|' + sk] || {}; }
  else { const i = personRow_(t, n); d = i ? parse_(sh_('person').getRange(i, a.site === 'store' ? 8 : 9).getValue()) : null; x = (personStatsFast_()[a.owner] || {})[a.site] || {}; }
  if (!d) throw new Error('광고 주인이 페이지를 내렸습니다');
  const done = vals_('preact').slice(1).filter(q => String(q[1]) === t && String(q[2]) === n && q[3] === sk && String(q[5]) === viewer).map(q => String(q[4]));
  return { ok: true, site: a.site, extra: a.x || 0, team: t, name: viewer.indexOf('f:') === 0 ? maskName_(n) : n, pid: pid_(t, n) + (a.x ? 'x' + a.x : ''), item: d, alarms: x.alarm || 0, likes: x.like || 0, self: viewer === a.owner, reacted: done };
}
function lpReact_(viewer, id, kind) {
  if (['visit', 'cart', 'alarm', 'like', 'unlike'].indexOf(kind) < 0) throw new Error('알 수 없는 반응');
  const r = adRows_().find(x => String(x[0]) === String(id)); if (!r) throw new Error('없는 광고입니다');
  const a = adObj_(r); if (a.owner.indexOf('|') < 0) throw new Error('조 광고는 상품 페이지에서 집계됩니다');
  const [t, n] = a.owner.split('|');
  return galleryReact_(viewer, a.x ? 'store:x' + a.x : a.site, t, n, kind);
}
const SCORE_MAX = [25, 10, 5, 5, 5]; // 개별 심사 정성 50점 — 12/5 전에 100점 배점(50 · 20 · 10 · 10 · 10)으로 남긴 줄은 반으로 계산(13열 '배점'이 50이면 새 배점)
// 반 친구 평가(개별 심사 정성) 열기 · 닫기 — 강사 화면 버튼 · 처음 연 시각(RATE_FROM) 전에 남긴 평가는 점수 · 현황에서 뺌(12/9 사용자 결정: 미리 남긴 평가 지움)
function rateOpen_() { return cfg_('RATE_OPEN') === 'Y'; }
function rateFrom_() { const v = cfg_('RATE_FROM'); return /^t\d+$/.test(v) ? +v.slice(1) : 0; } // 't' + 밀리초로 저장(시트가 날짜로 바꾸지 않게)
// 12/16 강사 결정: '설정' 탭 RATE_EXCLUDE(예: 5|신승학,2|김명준)에 적은 평가자의 평가는 지우지 않고 계산에서만 뺌(AI로 매긴 평가)
function rateOkFn_() { const f = rateFrom_(); const X = {}; String(cfg_('RATE_EXCLUDE') || '').split(',').forEach(s => { s = s.trim(); if (s) X[s] = 1; }); return r => !!f && tms_(r[0]) >= f && !X[String(r[4])]; }
function scF_(r) { return String(r[12]) === '50' ? 1 : 0.5; }
// 세부 질문 10개(12/11) — 질문마다 1~5점 → 항목 점수 = 그 항목 질문 평균 ÷ 5 × 배점(소수 첫째 자리) · 질문 k가 속한 항목 번호(화면 SCORE_QS와 같은 순서)
const SCORE_QMAP = [0, 0, 0, 1, 1, 2, 2, 3, 4, 4];
function scoreFromAns_(ans) {
  if (!Array.isArray(ans) || ans.length !== SCORE_QMAP.length) return null;
  const a = ans.map(x => Math.round(+x)); if (a.some(x => !(x >= 1 && x <= 5))) throw new Error('질문마다 1~5점을 모두 골라 주세요');
  return { a: a, sc: SCORE_MAX.map((mx, k) => { const v = a.filter((x, q) => SCORE_QMAP[q] === k); return Math.round(v.reduce((s, x) => s + x, 0) / v.length / 5 * mx * 10) / 10; }) };
}
function galleryScore_(viewer, site, team, name, scores, memo, answers) {
  if (viewer === team + '|' + name) throw new Error('내 페이지는 평가하지 않습니다');
  if (!rateOpen_()) throw new Error('반 친구 평가는 12/16 개별 심사 때 강사가 열어요');
  const F = answers != null ? scoreFromAns_(answers) : null; if (answers != null && !F) throw new Error('질문마다 1~5점을 모두 골라 주세요');
  const sc = F ? F.sc : SCORE_MAX.map((mx, k) => Math.max(0, Math.min(mx, Math.round(+((scores || [])[k]) || 0))));
  const total = Math.round(sc.reduce((a, b) => a + b, 0) * 10) / 10;
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sh_('pscore'); const v = sh.getDataRange().getValues();
    const row = [now_(), team, name, site, viewer].concat(sc, [total, clip_(memo, 120), 50, F ? F.a.join(',') : '']);
    for (let j = 1; j < v.length; j++) if (String(v[j][1]) === team && String(v[j][2]) === name && v[j][3] === site && String(v[j][4]) === viewer) { sh.getRange(j + 1, 1, 1, row.length).setValues([row]); return { ok: true, total: total, updated: true }; }
    sh.appendRow(row);
    return { ok: true, total: total };
  } finally { lock.releaseLock(); }
}
function need_(token, kind) {
  const k = tok_(token);
  if (!k || (kind === 'a' && k !== 'a')) throw new Error('다시 입장해 주세요');
  if (kind === 'c' && k !== 'c' && k !== 'a') throw new Error('다시 입장해 주세요');
}

/* ---------- 상품 ---------- */
function sh_(k) {
  const ss = SpreadsheetApp.getActive(); let sh = ss.getSheetByName(SHEETS[k][0]);
  if (!sh) { sh = ss.insertSheet(SHEETS[k][0]); sh.appendRow(SHEETS[k][1]); sh.setFrozenRows(1); sh.getRange(1, 1, 1, SHEETS[k][1].length).setFontWeight('bold'); }
  return sh;
}
/* ---------- 상품 Q&A ---------- */
function baseTeamS_(t) { return String(t).indexOf('p:') === 0 ? '' : String(t).replace(/[ab]$/, ''); }
function qTarget_(p) { if (p.pid) { const w = gWho_({ pid: p.pid }); return 'p:' + w.team + '|' + w.name + (w.x ? '#' + w.x : ''); } return team_(p.team); }
function qRows_() { return vals_('qna').slice(1).map((r, i) => ({ row: i + 2, id: String(r[0]), at: r[1], target: String(r[2]), site: r[3], who: String(r[4]), secret: r[5] === 'Y', q: String(r[6]), answer: String(r[7] || ''), aat: r[8], aby: String(r[9] || ''), del: r[10] === 'Y' })); }
function qOwner_(token, target) { // 이 페이지에 답할 수 있나
  const k = tok_(token); if (k === 'a') return true;
  if (target.indexOf('p:') === 0) return k === target.split('#')[0];
  if (k.indexOf('p:') === 0) return baseTeamS_(target) !== '' && k.slice(2).split('|')[0].replace(/[ab]$/, '') === baseTeamS_(target); // 12/8 — 조원이 나로 입장해도 우리 조 페이지 질문(비밀글 포함)을 보고 답할 수 있게
  return k.indexOf('t:') === 0 && baseTeamS_(target) === k.slice(2);
}
function qSelf_(viewer, target) { // 우리 조 · 내 페이지에는 질문 안 함
  if (target.indexOf('p:') === 0) return viewer === target.slice(2).split('#')[0];
  const t = baseTeamS_(target); return viewer === t + '조' || viewer.split('|')[0] === t;
}
function fmtT_(v) { if (v instanceof Date) { const s = kst_(v); return s ? (+s.slice(5, 7)) + '/' + (+s.slice(8, 10)) + ' ' + s.slice(11, 16) : ''; } return String(v || '').slice(5, 16); }
function qnaList_(token, target, site) {
  const viewer = viewer_(token); const own = qOwner_(token, target);
  const L = qRows_().filter(r => r.target === target && r.site === site && !r.del).map(r => { const can = !r.secret || own || r.who === viewer; return { id: r.id, at: fmtT_(r.at), who: r.who, secret: r.secret, q: can ? r.q : '', answer: can ? r.answer : (r.answer ? '·' : ''), aat: fmtT_(r.aat), mine: r.who === viewer, hidden: !can }; }).reverse();
  return { ok: true, items: L, canAnswer: own, canAsk: !qSelf_(viewer, target) && viewer !== '강사', admin: tok_(token) === 'a' };
}
function qMask_(w) { w = String(w || ''); if (w.indexOf('|') > 0) { const i = w.indexOf('|'), n = w.slice(i + 1); return w.slice(0, i) + '|' + n.slice(0, 1) + '*'.repeat(Math.max(1, n.length - 1)); } return /조$/.test(w) ? w : '고객'; }
function qnaPublic_(target, site) {
  const L = qRows_().filter(r => r.target === target && r.site === site && !r.del).map(r => ({ id: r.id, at: fmtT_(r.at), who: qMask_(r.who), secret: r.secret, q: r.secret ? '' : r.q, answer: r.secret ? (r.answer ? '·' : '') : r.answer, aat: fmtT_(r.aat), mine: false, hidden: r.secret })).reverse();
  return { ok: true, items: L, canAnswer: false, canAsk: false, admin: false, pub: true };
}
function qnaAsk_(token, target, site, text, secret) {
  const viewer = viewer_(token); if (viewer === '강사') throw new Error('강사는 지우기만 할 수 있어요');
  if (qSelf_(viewer, target)) throw new Error('우리 조 · 내 페이지에는 질문하지 않아요 — 답변을 달아 주세요');
  text = clip_(String(text || '').trim(), 300); if (text.replace(/\s/g, '').length < 8) throw new Error('질문을 조금 더 구체적으로 써 주세요(8글자 이상)');
  const id = Utilities.getUuid().slice(0, 8);
  add_('qna', [id, now_(), target, site, viewer, secret ? 'Y' : '', text, '', '', '', '']);
  qnaNotify_(target, site, secret ? '' : text);
  return { ok: true, id: id };
}
// 질문 고치기(12/10) — 남긴 본인만 · 답변이 달리기 전까지만 · 질문 시각은 그대로(질문 수 · 24시간 답변율에 영향 없음)
function qnaEdit_(token, id, text) {
  const viewer = viewer_(token); const r = qRows_().find(x => x.id === id && !x.del); if (!r) throw new Error('없는 질문입니다');
  if (r.who !== viewer) throw new Error('내가 남긴 질문만 고칠 수 있어요');
  if (r.answer) throw new Error('답변이 달린 질문은 고칠 수 없어요 — 궁금한 게 더 있으면 새 질문으로 남겨 주세요');
  text = clip_(String(text || '').trim(), 300); if (text.replace(/\s/g, '').length < 8) throw new Error('질문을 조금 더 구체적으로 써 주세요(8글자 이상)');
  sh_('qna').getRange(r.row, 7).setValue(text); return { ok: true };
}
function qnaAnswer_(token, id, text) {
  const r = qRows_().find(x => x.id === id && !x.del); if (!r) throw new Error('없는 질문입니다');
  if (!qOwner_(token, r.target)) throw new Error('답변은 그 조(개인 페이지는 본인)만 달 수 있어요');
  text = clip_(String(text || '').trim(), 500); if (text.length < 2) throw new Error('답변을 써 주세요');
  sh_('qna').getRange(r.row, 8, 1, 3).setValues([[text, r.answer ? (r.aat || now_()) : now_(), viewer_(token)]]);
  return { ok: true };
}
function tms_(v) { if (v instanceof Date) return v.getTime(); const t = Date.parse(String(v || '').replace(' ', 'T') + '+09:00'); return isNaN(t) ? 0 : t; }
function in24_(q, a) { const x = tms_(q), y = tms_(a); return x > 0 && y > 0 && y - x <= 24 * 3600 * 1000; }
// 디스코드 알림 — 설정 탭 DISCORD_WEBHOOK이 있을 때만 · 실패해도 질문 저장은 그대로 · 질문한 사람 이름은 안 보냄 · 비밀글은 내용도 안 보냄
function qnaNotify_(target, site, text) {
  const url = String(cfg_('DISCORD_WEBHOOK') || '').trim(); if (!/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(url)) return;
  const where = target.indexOf('p:') === 0 ? target.slice(2).split('#')[0].replace('|', '조 ') + (target.indexOf('#') > 0 ? ' 개인 추가 상품' : ' 개인 페이지') : target.replace(/^(\d+)([ab]?)$/, (m, t, x) => t + '조' + (x ? ' 추가 상품' : '')) + ' ' + (site === 'store' ? 'H-스토어 상품' : 'H-펀딩랩 프로젝트');
  const msg = '💬 **' + where + '**에 새 질문이 왔어요' + (text ? '\n> ' + text.slice(0, 80).replace(/\n/g, ' ') + (text.length > 80 ? '…' : '') : ' (🔒 비밀글)') + '\n24시간 안에 답변해 주세요 — 교육생 메뉴 → 💬 새 질문';
  try { UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ content: msg, allowed_mentions: { parse: [] } }), muteHttpExceptions: true }); } catch (e) {}
}
// 디스코드 알림 시험 — Apps Script 편집기에서 이 함수를 골라 '실행'(처음 한 번 외부 연결 권한을 허용)
function testDiscord() {
  if (!String(cfg_('DISCORD_WEBHOOK') || '').trim()) throw new Error('설정 탭 DISCORD_WEBHOOK 칸에 웹훅 주소를 먼저 넣어 주세요');
  qnaNotify_('0', 'store', '시험 알림입니다 — 이 글이 보이면 연결 완료');
}
// 교육생별 질문 수 — 나로 입장해서 남긴 질문 · 지운 질문 빼고 · pages = 서로 다른 상품(페이지) 수(한 상품에 몰아 쓴 질문은 1로)
function qAsked_() { const m = {}; qRows_().forEach(r => { if (r.del || r.who.indexOf('|') < 0) return; const o = m[r.who] = m[r.who] || { n: 0, set: {} }; o.n++; o.set[r.target + '/' + r.site] = 1; }); Object.keys(m).forEach(k => { m[k] = { n: m[k].n, pages: Object.keys(m[k].set).length }; }); return m; }
function qnaSet_(id, col, v) { const r = qRows_().find(x => x.id === id); if (!r) throw new Error('없는 질문입니다'); sh_('qna').getRange(r.row, col).setValue(v); return { ok: true }; }
function peekList_() {
  return rows_().slice(1).filter(r => r[2] === '심사 요청' && r[3]).map(r => { const d = parse_(r[3]) || {}; return { team: String(r[0]), site: r[1], title: d.name || d.title || '', thumb: d.thumb || '', updated: r[6] instanceof Date ? fmtT_(r[6]) : String(r[6] || '').slice(5, 16) }; });
}
function peekItem_(team, site) {
  const r = rows_().slice(1).find(x => String(x[0]) === team && x[1] === site);
  if (!r || r[2] !== '심사 요청' || !r[3]) throw new Error('지금은 볼 수 없는 작업본입니다 — 심사 요청한 작업본만 보여요');
  return { ok: true, team: team, site: site, draft: parse_(r[3]) };
}
function rows_() { return vals_('item'); }
function rowIdx_(team, site) {
  const v = rows_();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === team && v[i][1] === site) return i + 1;
  sh_('item').appendRow([team, site, '작성 전', '', '', '', '', '']);
  return sh_('item').getLastRow();
}
function rowOf_(team, site) {
  const r = sh_('item').getRange(rowIdx_(team, site), 1, 1, 8).getValues()[0];
  return { team: String(r[0]), site: r[1], status: r[2], draft: parse_(r[3]), pub: parse_(r[4]), note: r[5], updated: r[6], published: r[7] };
}
function save_(team, site, data, submit) {
  if (cfg_(site === 'store' ? 'STORE_OPEN' : 'FUND_OPEN') === 'N') throw new Error('지금은 등록 기간이 아닙니다');
  const s = JSON.stringify(data || {});
  if (s.length > 45000) throw new Error('내용이 너무 깁니다(이미지는 업로드로 올려 주세요)');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const i = rowIdx_(team, site);
    const cur = sh_('item').getRange(i, 3).getValue();
    const status = submit ? '심사 요청' : (cur === '공개' ? '공개(수정 중)' : (cur === '심사 요청' ? '심사 요청' : '작성 중'));
    sh_('item').getRange(i, 3, 1, 2).setValues([[status, s]]);
    sh_('item').getRange(i, 7).setValue(now_());
    add_('log', [now_(), submit ? '심사 요청' : '저장', team, site]);
    return { ok: true, status: status };
  } finally { lock.releaseLock(); }
}
function likeRows_(team, site) { return vals_('like').slice(1).filter(r => String(r[1]) === team && r[2] === site); }
function like_(team, site, anon, on, ch) {
  anon = String(anon || ''); if (!/^[a-z0-9]{8,24}$/.test(anon)) throw new Error('브라우저 표시를 만들지 못했습니다 — 새로고침해 주세요');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sh_('like'); const v = sh.getDataRange().getValues(); let at = 0;
    for (let i = 1; i < v.length; i++) if (String(v[i][1]) === team && v[i][2] === site && String(v[i][3]) === anon) { at = i + 1; break; }
    try { CacheService.getScriptCache().remove('fast:item:' + team + '|' + site); } catch (e) {}
    if (on && !at) sh.appendRow([now_(), team, site, anon, ch_(ch)]);
    if (!on && at) sh.deleteRow(at);
    return { ok: true, liked: on, likes: likeRows_(team, site).length };
  } finally { lock.releaseLock(); }
}
function listPublic_(site) {
  site = site_(site);
  const v = rows_(); const out = [];
  const tally = (k, di) => { const m = {}; sh_(k).getDataRange().getValues().slice(1).forEach(r => { if (blocked_(r[di])) return; const t = String(r[1]); m[t] = (m[t] || 0) + 1; }); return m; }; // 집계 제외 브라우저는 목록 숫자에서도 뺌(12/14)
  const nAlarm = site === 'fund' ? tally('alarm', 5) : {}; const nCart = site === 'store' ? tally('cart', 6) : {};
  const nLike = {}; vals_('like').slice(1).forEach(r => { if (r[2] === site) nLike[String(r[1])] = (nLike[String(r[1])] || 0) + 1; });
  for (let i = 1; i < v.length; i++) {
    if (v[i][1] !== site || !v[i][4]) continue;
    const d = parse_(v[i][4]); const team = String(v[i][0]);
    out.push({
      team: team, title: site === 'store' ? d.name : d.title, brand: d.brand || d.maker || '',
      price: site === 'store' ? Math.max(0, (+d.price || 0) - (d.discOn === '설정함' ? +d.disc || 0 : 0)) : 0, thumb: d.thumb || '', cat: d.catShort || '',
      alarms: site === 'fund' ? nAlarm[team] || 0 : 0, carts: site === 'store' ? nCart[team] || 0 : 0, likes: nLike[team] || 0,
    });
  }
  out.forEach(o => { o.extra = isExtra_(o.team); });
  out.sort((a, b) => order_(a.team) - order_(b.team));
  return out;
}
function getPublic_(team, site) {
  const r = rowOf_(team_(team), site_(site));
  if (!r.pub) return null;
  const d = r.pub; d.team = r.team;
  if (r.site === 'fund') d.alarms = count_('alarm', r.team);
  return d;
}
function mine_(team) {
  const st = stats_();
  return {
    store: rowOf_(team, 'store').status, fund: rowOf_(team, 'fund').status,
    noteStore: rowOf_(team, 'store').note, noteFund: rowOf_(team, 'fund').note,
    stats: st[team] || {},
    extras: team === 'ex' || isExtra_(team) ? [] : ['a', 'b'].map(x => { const r = peek_(team + x); return { id: team + x, status: r ? r[2] : '작성 전', note: r ? r[5] : '', name: r && parse_(r[3]) ? parse_(r[3]).name || '' : '', stats: st[team + x] || {} }; }),
  };
}

/* ---------- 이미지 ---------- */
function upload_(team, name, mime, b64) {
  if (!b64) throw new Error('이미지가 없습니다');
  if (!/^image\/(jpeg|png|webp|gif)$/.test(mime || '')) throw new Error('이미지 파일만 올릴 수 있습니다');
  if (b64.length > 6 * 1024 * 1024) throw new Error('이미지가 너무 큽니다');
  const folder = DriveApp.getFolderById(cfg_('DRIVE_FOLDER_ID'));
  const blob = Utilities.newBlob(Utilities.base64Decode(b64), mime, team + '_' + Date.now() + '_' + clip_(name, 40));
  const f = folder.createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  add_('log', [now_(), '이미지', team, f.getName()]);
  return { ok: true, id: f.getId(), url: 'https://lh3.googleusercontent.com/d/' + f.getId() };
}

/* ---------- 강사 ---------- */
function adminRows_() {
  const v = rows_(); const out = [];
  for (let i = 1; i < v.length; i++) out.push({ team: String(v[i][0]), site: v[i][1], status: v[i][2], hasDraft: !!v[i][3], hasPub: !!v[i][4], note: v[i][5], updated: v[i][6], draft: parse_(v[i][3]) });
  return out;
}
function adminSet_(team, site, status, note) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    try { CacheService.getScriptCache().removeAll(['fast:item:' + team + '|' + site, 'fast:list:' + site]); } catch (e) {}
    const i = rowIdx_(team, site);
    if (status === '공개') {
      const draft = sh_('item').getRange(i, 4).getValue();
      if (!draft) throw new Error('작성본이 없습니다');
      sh_('item').getRange(i, 3).setValue('공개');
      sh_('item').getRange(i, 5).setValue(draft);
      sh_('item').getRange(i, 6).setValue('');
      sh_('item').getRange(i, 8).setValue(now_());
    } else if (status === '고칠 곳') {
      sh_('item').getRange(i, 3).setValue('고칠 곳 있음');
      sh_('item').getRange(i, 6).setValue(clip_(note, 300));
    } else if (status === '내리기') {
      sh_('item').getRange(i, 3).setValue('작성 중');
      sh_('item').getRange(i, 5).setValue('');
    }
    add_('log', [now_(), '강사 ' + status, team, site + ' ' + (note || '')]);
    return { ok: true };
  } finally { lock.releaseLock(); }
}
function stats_() {
  const s = {};
  const bump = (t, k, ch) => { s[t] = s[t] || { sv: 0, fv: 0, alarm: 0, cart: 0, ch: {} }; s[t][k]++; if (ch !== undefined) { s[t].ch[ch] = s[t].ch[ch] || { sv: 0, fv: 0, alarm: 0, cart: 0 }; s[t].ch[ch][k]++; } };
  // 12/11 장바구니 · 알림 신청의 채널 = 같은 브라우저가 그 조 그 사이트에 마지막으로 들어온 방문의 경로(목록 · 피드 광고 · 관련 상품 포함) — 기록은 그대로 두고 나누는 몫만 · 맞는 방문이 없으면 기록된 채널 그대로 · 조별 합계는 바뀌지 않음
  const vv = vals_('visit').slice(1); const ms = v => { if (v instanceof Date) return v.getTime(); const m = String(v || '').match(/(\d{4})\D(\d{1,2})\D(\d{1,2})\D+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) - 9 * 3600e3 : NaN; };
  const VM = {}; vv.forEach(r => { const dv = String(r[4] || ''); if (!dv) return; const k = dv + '|' + String(r[1]) + '|' + r[2]; (VM[k] = VM[k] || []).push([ms(r[0]), r[3] || '직접']); });
  const chOf = (dv, team, site, at, rec) => { const L = dv ? VM[String(dv) + '|' + team + '|' + site] : null; const t = ms(at); let best = null; if (L && !isNaN(t)) L.forEach(x => { if (!isNaN(x[0]) && x[0] <= t + 1000 && (!best || x[0] >= best[0])) best = x; }); return best ? best[1] : (rec || '직접'); };
  vv.forEach(r => blocked_(r[4]) || bump(String(r[1]), r[2] === 'store' ? 'sv' : 'fv', r[3] || '직접'));
  vals_('alarm').slice(1).forEach(r => blocked_(r[5]) || bump(String(r[1]), 'alarm', chOf(r[5], String(r[1]), 'fund', r[0], r[4])));
  vals_('cart').slice(1).forEach(r => blocked_(r[6]) || bump(String(r[1]), 'cart', chOf(r[6], String(r[1]), 'store', r[0], r[5])));
  vals_('like').slice(1).forEach(r => { const t = String(r[1]); s[t] = s[t] || { sv: 0, fv: 0, alarm: 0, cart: 0, ch: {} }; const k = r[2] === 'fund' ? 'flike' : 'slike'; s[t][k] = (s[t][k] || 0) + 1; });
  vals_('lclick').slice(1).forEach(r => { if (blocked_(r[4])) return; const t = String(r[1]); s[t] = s[t] || { sv: 0, fv: 0, alarm: 0, cart: 0, ch: {} }; const k = r[2] === 'fund' ? 'fclick' : 'sclick'; s[t][k] = (s[t][k] || 0) + 1; });
  s._lv = { store: 0, fund: 0 }; vals_('lview').slice(1).forEach(r => { if (!blocked_(r[3]) && (r[1] === 'store' || r[1] === 'fund')) s._lv[r[1]]++; });
  return s;
}

/* ---------- 12/15 조 발표 평가 (§40) ----------
 * 최종 = 사이트 정량 50(지표 5개 × 10 · 9개 조 순위 점수 — 방문 · 썸네일 클릭률 · 장바구니 전환율 · 알림 신청 전환율 · 광고 CTR) + 교육생 평균 25 + 강사 25
 * 발표 · 평가 항목 = PSSD(P 문제 인식 · S 실현 가능성 · S 성장 전략 · D 향후 발전방안) + 질의응답 · 각 1~5점(합계 25)
 */
const PRES_FROM = '2026-12-08', PRES_TO = '2026-12-14', PRES_PT = 50 / 6;
const TEAM_MEM = { '1': 4, '2': 6, '3': 6, '4': 6, '5': 5, '6': 6, '7': 5, '8': 3, '9': 5 }; // 12/15 강사 확인 — 옛 조 편성 인원(6일차 편성에서 5조 · 8조 1명씩 줄어 46명)
// 정량 50점 가중치(12/5 사용자 확정 · 조별 · 개별 같음) — 유입 15(광고 CTR 7.5 · 썸네일 7.5) · 방문 5(광고 · 썸네일과 겹쳐 낮춤) · 전환 20(장바구니 10 · 알림 10) · 소통 10(Q&A 답변율 5 · Q&A 질문 수 5)
const PW_T = { visit: 5, thumb: 7.5, cartRate: 10, alarmRate: 10, ctr: 7.5, qna: 5, ask: 5 }; // 조 Q&A 질문 수 = 조원 1인당 평균(12/5 사용자 "개별 지표와 같게")
const PW_P = { visit: 5, thumb: 7.5, cartRate: 10, alarmRate: 10, ctr: 7.5, qna: 5, ask: 5 }; // 정량 지표 6개(방문 · 썸네일 클릭률 · 장바구니 전환율 · 알림 신청 전환율 · 광고 CTR · Q&A 답변율) × 8.3점 = 50
function presWho_(token) {
  const k = tok_(token);
  if (k === 'a') return { id: '강사', team: '', inst: true };
  if (k.indexOf('p:') === 0) { const tn = k.slice(2); return { id: tn, team: tn.split('|')[0], inst: false }; }
  throw new Error('개인 연습 입장(조 · 이름 · 본인 번호)으로 들어와 주세요');
}
function presState_(w) {
  const open = cfg_('PRES_OPEN'); const v = vals_('pres').slice(1).filter(r => String(r[2]) === w.id);
  const done = v.map(r => String(r[1])); const m = v.find(r => String(r[1]) === open);
  return { ok: true, open: open, myTeam: w.team, inst: w.inst, done: done, mine: m ? { scores: m.slice(3, 8).map(Number), memo: String(m[9] || '') } : null };
}
function presScore_(w, team, scores, memo) {
  if (cfg_('PRES_OPEN') !== team) throw new Error('지금은 이 조 평가 시간이 아닙니다 — 강사가 닫았거나 다른 조로 바뀜');
  if (w.team === team) throw new Error('우리 조 발표는 평가하지 않습니다');
  const sc = [0, 1, 2, 3, 4].map(k => Math.round(+((scores || [])[k])));
  if (sc.some(x => !(x >= 1 && x <= 5))) throw new Error('다섯 항목 모두 1~5점을 골라 주세요');
  const total = sc.reduce((a, b) => a + b, 0);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sh_('pres'); const v = sh.getDataRange().getValues(); const row = [now_(), team, w.id].concat(sc, [total, clip_(memo, 120)]);
    for (let i = 1; i < v.length; i++) if (String(v[i][1]) === team && String(v[i][2]) === w.id) { sh.getRange(i + 1, 1, 1, row.length).setValues([row]); return { ok: true, total: total, updated: true }; }
    sh.appendRow(row); return { ok: true, total: total };
  } finally { lock.releaseLock(); }
}
// 개별 심사 정량 50점 — 대표 상품(H-스토어 1 · H-펀딩랩 1)만 · 12/8~12/15 · 조별 6개 지표 + Q&A 질문 수 = 7개를 사람끼리 순위 → 가중치 점수(PW_P · 값이 0이면 0점)
const PQ_TO = '2026-12-15';
function personQuant_() { return cbig_('adm:pq', 1800, personQuantCalc_); } // 12/26 평가 기간(12/15까지) 집계 — 30분 캐시 · 강사가 보류 · 평가 설정을 바꾸면 버림
function personQuantCalc_() {
  const inR = t => { const d = day_(t); return d >= PRES_FROM && d <= PQ_TO; };
  const ppl = vals_('person').slice(1).map(r => String(r[0]) + '|' + String(r[1]));
  const q = {}; ppl.forEach(k => { q[k] = { sv: 0, fv: 0, rv: 0, sc: 0, fc: 0, cart: 0, alarm: 0, imp: 0, click: 0, qn: 0, qa: 0 }; }); const lv = { store: 0, fund: 0 };
  // 연계 방문 보정(12/7 사용자 확정) — 조원이 많을수록 연계 카드가 많아 유리하므로 연계 방문 × (반 평균 조원 수 ÷ 우리 조원 수)
  const tsz = {}; ppl.forEach(k => { const t = k.split('|')[0].replace(/[ab]$/, ''); tsz[t] = (tsz[t] || 0) + 1; }); const nT = Object.keys(tsz).length; const avgSz = nT ? ppl.length / nT : 1; const relW = k => { const z = tsz[k.split('|')[0].replace(/[ab]$/, '')] || 1; return avgSz / z; };
  const seenP = once_();
  vals_('preact').slice(1).forEach(r => { if ((r[3] !== 'store' && r[3] !== 'fund') || !inR(r[0]) || blocked_(r[5])) return; const o = q[String(r[1]) + '|' + String(r[2])]; if (!o) return; const kd = String(r[4]), st = r[3] === 'store'; if (kd === 'visit' && !seenP(r[5], String(r[1]) + '|' + r[2] + r[3] + day_(r[0]))) return;
    if (kd === 'visit') { o[st ? 'sv' : 'fv']++; if (String(r[6] || '') === 'rel') o.rv++; } else if (kd === 'click') o[st ? 'sc' : 'fc']++; else if (kd === 'cart' && st) o.cart++; else if (kd === 'alarm' && !st) o.alarm++; });
  vals_('lview').slice(1).forEach(r => { if (!inR(r[0]) || !seenP(r[3], 'l' + r[1] + day_(r[0]))) return; if (r[1] === 'g:store') lv.store++; else if (r[1] === 'g:fund') lv.fund++; });
  const own = {}; adRows_().forEach(r => { const o = String(r[2]); if (o.indexOf('|') >= 0 && !(+(parse_(r[16]) || {}).x)) own[String(r[0])] = o; }); // 대표 상품 광고만
  vals_('adlog').slice(1).forEach(r => { if (!inR(r[0]) || adSelf_(own[String(r[1])], r[3]) || blocked_(r[3])) return; const o = q[own[String(r[1])]]; if (!o) return; if (r[2] === 'imp') o.imp++; else if (r[2] === 'click') o.click++; });
  qRows_().forEach(r => { if (r.del || r.target.indexOf('p:') !== 0 || r.target.indexOf('#') >= 0 || !inR(r.at)) return; const o = q[r.target.slice(2)]; if (!o) return; o.qn++; if (r.answer && in24_(r.at, r.aat)) o.qa++; });
  const ask = {}; qRows_().forEach(r => { if (r.del || !q[r.who] || day_(r.at) > PQ_TO) return; (ask[r.who] = ask[r.who] || {})[r.target + '/' + r.site] = 1; }); // 질문 수 = 내가 질문한 서로 다른 상품 수(12/15까지 · 지금부터 셈)
  const L = lv.store + lv.fund;
  const metric = { ask: k => Object.keys(ask[k] || {}).length, qna: k => q[k].qn ? q[k].qa / q[k].qn : 0, visit: k => Math.round((q[k].sv + q[k].fv - q[k].rv + q[k].rv * relW(k)) * 10) / 10, thumb: k => L ? (q[k].sc + q[k].fc) / L : 0, cartRate: k => q[k].sv ? q[k].cart / q[k].sv : 0, alarmRate: k => q[k].fv ? q[k].alarm / q[k].fv : 0, ctr: k => q[k].imp ? q[k].click / q[k].imp : 0 };
  const N = ppl.length, out = {};
  ppl.forEach(k => { out[k] = { raw: q[k], pts: {}, quant: 0 }; });
  Object.keys(metric).forEach(m => { ppl.forEach(k => { const v = metric[m](k); const rank = 1 + ppl.filter(u => metric[m](u) > v).length; const pt = v > 0 ? Math.round(PW_P[m] * (N - rank + 1) / N * 10) / 10 : 0; out[k].pts[m] = { v: v, rank: rank, pt: pt }; out[k].quant += pt; }); });
  ppl.forEach(k => { out[k].quant = Math.round(out[k].quant * 10) / 10; });
  return out;
}
function rankFull_() { // 5분 캐시 — 여럿이 한꺼번에 열어도 시트를 한 번만 읽음 · 계산할 때마다 오늘 순위를 저장(다음 날 '오늘의 상승왕' 비교용)
  const C = CacheService.getScriptCache(), hit = C.get('rankFull2'); if (hit) return JSON.parse(hit);
  const P = presAdmin_(), pq = personQuant_();
  const br = broughtIn_(PRES_FROM, PRES_TO); // 12/9 사용자 — 정량 점수엔 안 넣고, 조 종합 순위가 같으면 지인 링크(by)로 데려온 지인이 많은 조가 앞
  const rk = (L, tb) => { L.forEach(x => { x.r = 1 + L.filter(y => y.quant > x.quant || (tb && y.quant === x.quant && (br[y.id] || 0) > (br[x.id] || 0))).length; }); return L; };
  const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const F = { from: PRES_FROM, to: PRES_TO, pqTo: PQ_TO, at: now_(), day: today, flags: P.flags || { teams: {}, persons: {} },
    teams: rk(P.rows.map(r => ({ id: r.team, team: r.team, quant: r.quant, pts: r.pts, raw: (q => ({ imp: q.imp, click: q.click, lc: q.lc, visit: q.visit, mem: q.mem, sv: q.sv, fv: q.fv, cart: q.cart, alarm: q.alarm, qn: q.qn, qa: q.qa, askSum: q.askSum }))(r.raw || {}) })), true), lv: P.lv || 0, // raw · lv = 블라인드 때 우리 조 숫자만 보여 주기(12/14)
    persons: rk(Object.keys(pq).map(k => { const i = k.indexOf('|'); return { id: k, team: k.slice(0, i), name: k.slice(i + 1), quant: pq[k].quant, pts: pq[k].pts }; })) };
  try { const t = {}, pp = {}; const K7 = ['ctr', 'thumb', 'visit', 'cartRate', 'alarmRate', 'qna', 'ask'], sn = x => [x.r].concat(K7.map(k => x.pts[k] && x.pts[k].v > 0 ? x.pts[k].rank : 0)); F.teams.forEach(x => { t[x.id] = sn(x); }); F.persons.forEach(x => { pp[x.id] = sn(x); }); PropertiesService.getScriptProperties().setProperty('rankSnap_' + today, JSON.stringify({ t: t, p: pp })); } catch (e) {}
  try { F.sales = salesBoard_(); } catch (e) { F.sales = null; }
  try { C.put('rankFull2', JSON.stringify(F), 420); } catch (e) {} // 7분 — warmUp이 5분마다 새로 계산해 두므로 교육생이 계산을 기다리지 않음(12/14)
  return F;
}
// 매일 밤 23시대에 그날 순위를 저장(다음 날 '오늘의 상승왕' 비교 기준을 늘 그날 밤으로) — installRankTrigger를 편집기에서 한 번만 실행하면 매일 자동
function rankSnapNightly() { try { CacheService.getScriptCache().remove('rankFull2'); } catch (e) {} rankFull_(); }
function installRankTrigger() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'rankSnapNightly') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('rankSnapNightly').timeBased().everyDays(1).atHour(23).inTimezone('Asia/Seoul').create();
  rankSnapNightly(); // 설치하면서 오늘 순위도 한 번 저장
  return '설치 완료 — 매일 밤 23시대에 정량 순위를 저장합니다';
}
// H-마켓 추정 매출(12/10 사용자 — 온라인 매출 = 트래픽 × 객단가) — 실제 결제가 없어 장바구니 · 알림 신청(예약)을 금액으로 바꿔 셈 · 12/8부터 지금까지
// 트래픽 = 상세 방문(같은 브라우저 하루 1번) · 주문 = 장바구니 + 알림 신청(같은 브라우저 한 페이지 1번) · 금액: 장바구니 = (판매가 + 옵션 추가금) × 수량, 알림 신청 = 고른 리워드 가격(못 찾으면 가장 싼 리워드)
// 조 = 조 상품 페이지만 · 개인 = 1인 1페이지(대표 · 추가) 합계 · 상품 가격은 지금 공개된 페이지 기준 · 숫자 판단(전환율 · 객단가 읽기)은 12/14
// 조별 공헌이익률(12/10 확정) — 12일차 판매 구성표 수정본에서 줄마다 (공헌이익 × 수량) ÷ (가격 × 수량) 다시 계산 · 고정비 빼기 전 · 7조는 '다 팔면' 이익 합계(VAT 뺀 값) ÷ 구성표 매출 · 9조 기본(산정 보류)은 뺌
const TEAM_CM = { '1': 0.209, '2': 0.441, '3': 0.267, '4': 0.430, '5': 0.387, '6': 0.219, '7': 0.334, '8': 0.348, '9': 0.183 };
const MAX_Q = 2; // 1건 최대 구매 수량(12/10) — 기본 2개 · 조가 최대구매수량을 정하면 1~3개 안에서 · 넘는 수량은 추정 매출로 세지 않음
function salesBoard_() { // H-마켓 추정 매출(12/10) — 트래픽 × 전환율 × 객단가 · 스토어 장바구니 + 펀딩 알림 신청 · 지금 등록된 판매가 · 목표 = 지금 재고 × 판매가(+ 펀딩 목표 금액)
  const from = PRES_FROM, base = t => String(t).replace(/[ab]$/, ''), inR = t => day_(t) >= from;
  const pub = {}; rows_().slice(1).forEach(r => { pub[String(r[0]) + '|' + r[1]] = parse_(r[4]); });
  const sp = d => d ? Math.max(0, (+d.price || 0) - (d.discOn === '설정함' ? +d.disc || 0 : 0)) : 0;
  const capOf = d => { const m = Math.floor(+(d && d.maxQty) || 0); return m > 0 ? Math.max(MAX_Q - 1, Math.min(MAX_Q + 1, m)) : MAX_Q; };
  const cartVal = (d, opt, qty) => { if (!d) return 0; const b = sp(d), O = d.options || []; let left = capOf(d); const parts = String(opt || '').split(' / ').filter(Boolean);
    if (!parts.length) return b * Math.min(+qty || 1, left); let v = 0;
    parts.forEach(x => { if (left <= 0) return; const m = x.match(/^(.*?)(?: ×(\d+))?$/) || [x, x]; const o = O.find(z => z.name === m[1]); const q = Math.min(+m[2] || 1, left); left -= q; v += (b + (o ? +o.add || 0 : 0)) * q; }); return v; };
  const minRw = d => { const P = ((d && d.rewards) || []).map(r => +r.price || 0).filter(x => x > 0); return P.length ? Math.min.apply(null, P) : 0; };
  const rwVal = (d, want) => { const w = String(want || ''); const r = ((d && d.rewards) || []).find(x => x.name && (w === x.name || w.slice(-(x.name.length + 3)) === ' · ' + x.name)); return r ? +r.price || 0 : minRw(d); };
  const goalStore = d => { if (!d) return 0; const b = sp(d), O = (d.optUse === '설정함' && d.options) || []; const Os = O.filter(o => +o.stock > 0); return Os.length ? Os.reduce((a, o) => a + (b + (+o.add || 0)) * (+o.stock || 0), 0) : b * (+d.stock || 0); };
  const T = {}; MAIN.forEach(t => { T[t] = { team: t, traffic: 0, orders: 0, sales: 0, goal: 0 }; }); const tb = t => T[base(t)];
  Object.keys(pub).forEach(k => { const i = k.lastIndexOf('|'), t = base(k.slice(0, i)), si = k.slice(i + 1), o = T[t]; if (!o) return; o.goal += si === 'store' ? goalStore(pub[k]) : si === 'fund' ? +(pub[k] && pub[k].goal) || 0 : 0; });
  const seen = once_();
  vals_('visit').slice(1).forEach(r => { const o = tb(r[1]); if (o && inR(r[0]) && seen(r[4], 'v' + base(r[1]) + r[2] + day_(r[0]))) o.traffic++; });
  vals_('cart').slice(1).forEach(r => { const o = tb(r[1]); if (o && inR(r[0]) && seen(r[6], 'c' + base(r[1]))) { o.orders++; o.sales += cartVal(pub[String(r[1]) + '|store'], r[2], r[3]); } });
  vals_('alarm').slice(1).forEach(r => { const o = tb(r[1]); if (o && inR(r[0]) && seen(r[5], 'a' + base(r[1]))) { o.orders++; o.sales += rwVal(pub[String(r[1]) + '|fund'], r[3]); } });
  const G = {}; vals_('person').slice(1).forEach(v => { G[String(v[0]) + '|' + String(v[1])] = { store: parse_(v[7]), fund: parse_(v[8]) }; });
  vals_('pextra').slice(1).forEach(v => { const k = String(v[0]) + '|' + String(v[1]); (G[k] = G[k] || {})['store:x' + v[2]] = parse_(v[4]); });
  const P = { traffic: 0, orders: 0, sales: 0 }, PP = {}, pm = {};
  vals_('preact').slice(1).forEach(r => { if (!inR(r[0])) return; const kind = String(r[4]), site = String(r[3]), k = String(r[1]) + '|' + String(r[2]), who = String(r[5]); if (['visit', 'cart', 'alarm'].indexOf(kind) < 0 || !who || blocked_(who)) return;
    const key = who + '#' + kind + site + k + (kind === 'visit' ? day_(r[0]) : ''); if (pm[key]) return; pm[key] = 1; const g = G[k] || {}; if (site.indexOf('store:x') === 0 && !g[site]) return; const q = PP[k] = PP[k] || { team: String(r[1]), name: String(r[2]), traffic: 0, orders: 0, sales: 0 };
    if (kind === 'visit') { P.traffic++; q.traffic++; } else { const v = kind === 'alarm' ? minRw(g.fund) : sp(site === 'store' ? g.store : g[site]); P.orders++; P.sales += v; q.orders++; q.sales += v; } });
  const teams = MAIN.map(t => T[t]).sort((a, b) => b.sales - a.sales || b.orders - a.orders || +a.team - +b.team);
  teams.forEach(x => { x.rate = x.goal ? x.sales / x.goal : null; x.cmRate = TEAM_CM[x.team] || 0; x.cm = Math.round(x.sales * x.cmRate); });
  const persons = Object.keys(PP).map(k => PP[k]).filter(x => x.sales > 0).sort((a, b) => b.sales - a.sales || b.orders - a.orders);
  const sum = k => teams.reduce((a, x) => a + x[k], 0) + P[k];
  return { from: from, at: now_(), maxQ: MAX_Q, total: { traffic: sum('traffic'), orders: sum('orders'), sales: sum('sales') }, team: { traffic: teams.reduce((a, x) => a + x.traffic, 0), orders: teams.reduce((a, x) => a + x.orders, 0), sales: teams.reduce((a, x) => a + x.sales, 0), goal: teams.reduce((a, x) => a + x.goal, 0) }, person: P, teams: teams, persons: persons };
}
// H-마켓 일별 추정 매출(12/16 강사 요청 · 강사 화면만) — salesBoard_와 같은 규칙 · 같은 순서로 세고 날짜(한국 시간)만 나눔(날짜별 합 = 전체 합)
// 마켓 입장 = 그날 H-마켓에 들어온 서로 다른 사람(목록을 연 사람 + 상세로 바로 들어온 사람 · 브라우저 표시로 셈 · 반 친구가 개인 갤러리에 나로 입장하면 이름으로 셈)
// 산 사람 = 그날 장바구니 · 알림 신청이 매출로 잡힌 서로 다른 사람 · 구매 전환율 = 산 사람 ÷ 마켓 입장
function salesDaily_() {
  const from = PRES_FROM, base = t => String(t).replace(/[ab]$/, ''), inR = t => day_(t) >= from;
  const pub = {}; rows_().slice(1).forEach(r => { pub[String(r[0]) + '|' + r[1]] = parse_(r[4]); });
  const sp = d => d ? Math.max(0, (+d.price || 0) - (d.discOn === '설정함' ? +d.disc || 0 : 0)) : 0;
  const capOf = d => { const m = Math.floor(+(d && d.maxQty) || 0); return m > 0 ? Math.max(MAX_Q - 1, Math.min(MAX_Q + 1, m)) : MAX_Q; };
  const cartVal = (d, opt, qty) => { if (!d) return 0; const b = sp(d), O = d.options || []; let left = capOf(d); const parts = String(opt || '').split(' / ').filter(Boolean);
    if (!parts.length) return b * Math.min(+qty || 1, left); let v = 0;
    parts.forEach(x => { if (left <= 0) return; const m = x.match(/^(.*?)(?: ×(\d+))?$/) || [x, x]; const o = O.find(z => z.name === m[1]); const q = Math.min(+m[2] || 1, left); left -= q; v += (b + (o ? +o.add || 0 : 0)) * q; }); return v; };
  const minRw = d => { const P = ((d && d.rewards) || []).map(r => +r.price || 0).filter(x => x > 0); return P.length ? Math.min.apply(null, P) : 0; };
  const rwVal = (d, want) => { const w = String(want || ''); const r = ((d && d.rewards) || []).find(x => x.name && (w === x.name || w.slice(-(x.name.length + 3)) === ' · ' + x.name)); return r ? +r.price || 0 : minRw(d); };
  const D = {}; const at = v => { const k = day_(v); return D[k] = D[k] || { day: k, traffic: 0, orders: 0, sales: 0, ppl: {}, buy: {} }; };
  const who = w => { w = String(w || '').replace(/^f:/, ''); return w && !blocked_(w) ? w : ''; };
  const enter = (v, w) => { w = who(w); if (w) at(v).ppl[w] = 1; };
  const bought = (v, w) => { w = who(w); if (w) { const x = at(v); x.buy[w] = 1; x.ppl[w] = 1; } };
  const seen = once_(); const ok = t => MAIN.indexOf(base(t)) >= 0;
  vals_('visit').slice(1).forEach(r => { if (!ok(r[1]) || !inR(r[0])) return; if (seen(r[4], 'v' + base(r[1]) + r[2] + day_(r[0]))) at(r[0]).traffic++; enter(r[0], r[4]); });
  vals_('cart').slice(1).forEach(r => { if (ok(r[1]) && inR(r[0]) && seen(r[6], 'c' + base(r[1]))) { const x = at(r[0]); x.orders++; x.sales += cartVal(pub[String(r[1]) + '|store'], r[2], r[3]); bought(r[0], r[6]); } });
  vals_('alarm').slice(1).forEach(r => { if (ok(r[1]) && inR(r[0]) && seen(r[5], 'a' + base(r[1]))) { const x = at(r[0]); x.orders++; x.sales += rwVal(pub[String(r[1]) + '|fund'], r[3]); bought(r[0], r[5]); } });
  const G = {}; vals_('person').slice(1).forEach(v => { G[String(v[0]) + '|' + String(v[1])] = { store: parse_(v[7]), fund: parse_(v[8]) }; });
  vals_('pextra').slice(1).forEach(v => { const k = String(v[0]) + '|' + String(v[1]); (G[k] = G[k] || {})['store:x' + v[2]] = parse_(v[4]); });
  const pm = {};
  vals_('preact').slice(1).forEach(r => { if (!inR(r[0])) return; const kind = String(r[4]), site = String(r[3]), k = String(r[1]) + '|' + String(r[2]), w = String(r[5]); if (['visit', 'cart', 'alarm'].indexOf(kind) < 0 || !w || blocked_(w)) return;
    const key = w + '#' + kind + site + k + (kind === 'visit' ? day_(r[0]) : ''); if (pm[key]) return; pm[key] = 1; const g = G[k] || {}; if (site.indexOf('store:x') === 0 && !g[site]) return;
    const x = at(r[0]); if (kind === 'visit') { x.traffic++; enter(r[0], w); } else { x.orders++; x.sales += kind === 'alarm' ? minRw(g.fund) : sp(site === 'store' ? g.store : g[site]); bought(r[0], w); } });
  const LV = { store: 1, fund: 1, 'g:store': 1, 'g:fund': 1 };
  vals_('lview').slice(1).forEach(r => { if (inR(r[0]) && LV[String(r[1])]) enter(r[0], r[3]); });
  const today = today_(), days = []; for (let d = new Date(from + 'T00:00:00Z'); ; d.setUTCDate(d.getUTCDate() + 1)) { const k = d.toISOString().slice(0, 10); if (k > today) break; days.push(k); }
  Object.keys(D).forEach(k => { if (days.indexOf(k) < 0 && k >= from) days.push(k); }); days.sort();
  return { from: from, at: now_(), days: days.map(k => { const x = D[k] || { traffic: 0, orders: 0, sales: 0, ppl: {}, buy: {} }; return { day: k, traffic: x.traffic, orders: x.orders, sales: x.sales, entries: Object.keys(x.ppl).length, buyers: Object.keys(x.buy).length }; }) };
}
// 교육생에게 보낼 추정 매출 — 공헌이익 금액은 우리 조 · 강사만 · 개인은 TOP 10 + 내 순위(나만) · 블라인드(조 12/13~ · 개인 12/14~) 동안은 순서를 가림
function salesShape_(S, myTeam, myKey, admin, BT, BP) {
  if (!S) return null;
  const teams = BT ? null : S.teams.map(x => { const o = { team: x.team, traffic: x.traffic, orders: x.orders, sales: x.sales, goal: x.goal, rate: x.rate }; if (admin || x.team === myTeam) { o.cm = x.cm; o.cmRate = x.cmRate; } return o; });
  const L = S.persons || [], rk = x => 1 + L.filter(y => y.sales > x.sales).length;
  const top = BP ? null : L.slice(0, 10).map(x => ({ team: x.team, name: x.name, sales: x.sales, orders: x.orders, r: rk(x) }));
  const mi = myKey ? L.find(x => x.team + '|' + x.name === myKey) : null;
  const mine = myTeam && S.teams.find(x => x.team === myTeam);
  return { from: S.from, maxQ: S.maxQ, total: S.total, team: S.team, person: S.person, teams: teams, top: top, nP: L.length,
    me: myKey && !BP ? (mi ? { r: rk(mi), sales: mi.sales, orders: mi.orders } : { r: null, sales: 0, orders: 0 }) : null,
    my: BT && mine ? { team: mine.team, sales: mine.sales, goal: mine.goal, rate: mine.rate, cm: mine.cm, cmRate: mine.cmRate } : null };
}
function rankClass_(token) {
  const k = tok_(token), myTeam = k.indexOf('t:') === 0 ? k.slice(2) : k.indexOf('p:') === 0 ? k.slice(2).split('|')[0] : '', myKey = k.indexOf('p:') === 0 ? k.slice(2) : '';
  const F = rankFull_(); const y = new Date(); y.setDate(y.getDate() - 1); const yd = Utilities.formatDate(y, 'Asia/Seoul', 'yyyy-MM-dd');
  let prev = null; try { prev = JSON.parse(PropertiesService.getScriptProperties().getProperty('rankSnap_' + yd) || 'null'); } catch (e) {}
  const y2 = new Date(); y2.setDate(y2.getDate() - 2); let prev2 = null; try { prev2 = JSON.parse(PropertiesService.getScriptProperties().getProperty('rankSnap_' + Utilities.formatDate(y2, 'Asia/Seoul', 'yyyy-MM-dd')) || 'null'); } catch (e) {}
  const R = rankShape_(F, myTeam.replace(/[ab]$/, ''), myKey, prev, F.day, prev2, k === 'a');
  R.sales = salesShape_(F.sales, myTeam.replace(/[ab]$/, ''), myKey, k === 'a', R.blindT, R.blindP);
  if (myKey && R.me && !rateOpen_()) { try { R.me.detail = myDetail_(myKey); } catch (e) {} }
  return R;
}
// 12/17 강사 결정: 개별 심사가 끝났으니 '내 순위'에 내 것만 전부 공개 — 지표별 실제 수치 · 점수 · 순위 + 정량 50 · 정성 50(H-스토어 반 친구 평가) · 합계 100 · 합계 순위(강사 개별 심사 표와 같은 계산)
function myDetail_(key) {
  const pq = cjson_('pqAll', 300, personQuant_); const st = personStatsFast_(); const o = pq[key]; if (!o) return null;
  const qual = x => { const s = (st[x] || {}).store || {}; return s.n ? Math.round((+s.avg || 0) * 10) / 10 : 0; };
  const tot = x => Math.round((((pq[x] || {}).quant || 0) + qual(x)) * 10) / 10;
  const T = tot(key), keys = Object.keys(pq);
  return { pts: o.pts, quant: o.quant, qual: qual(key), total: T, trank: 1 + keys.filter(x => tot(x) > T).length, n: keys.length };
}
// 정량 순위 → 교육생에게 보낼 모양(12/7 확정) — 점수 · 수치는 빼고 순위만 · 지표별 1위 · 오늘의 상승왕 · 다음 순위까지 가장 차이 나는 지표 · 개인은 명예의 전당(지표별 TOP 3) + 내 순위(나만) · 막판 블라인드(조 12/13~ · 개인 12/14~)
function rankShape_(F, myTeam, myKey, prev, today, prev2, admin) { // prev = 어젯밤 순위 · prev2 = 그젯밤 순위(어제의 상승왕) · admin = 강사(블라인드 없이 봄 · 12/14)
  const K = ['ctr', 'thumb', 'visit', 'cartRate', 'alarmRate', 'qna', 'ask'];
  const BT = !admin && today >= '2026-12-13' && today < '2026-12-15', BP = !admin && today >= '2026-12-14' && today < '2026-12-17'; // 12/15 강사 — 조 정량 공개 뒤 조 블라인드 해제 · 12/17 강사 — 개별 심사가 끝나 개인 블라인드도 해제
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
    myVals: mt ? { v: (() => { const o = {}; K.forEach(k => { o[k] = (mt.pts[k] || {}).v || 0; }); return o; })(), raw: mt.raw || null, lv: F.lv || 0 } : null, // 12/14 사용자 — 우리 조 지표 숫자(다른 조는 안 보임) · 12/15 블라인드와 상관없이 계속 보이게
    me: BP || !mp ? null : { r: mp.r, ranks: ranks(mp), gap: gap(P, mp), rise: pv(prev && prev.p, mp.id, 0) ? pv(prev.p, mp.id, 0) - mp.r : null },
    personRise: BP ? [] : rise(P, prev && prev.p, 0).map(o => ({ team: o.x.team, name: o.x.name, d: o.d })), personRiseK: BP ? {} : riseK(P, prev && prev.p, o => ({ team: o.x.team, name: o.x.name, d: o.d })) };
}
function presAdmin_() {
  // 시트가 시각 글자를 날짜 값으로 바꿔 저장하므로 날짜면 한국 시간 yyyy-MM-dd로 맞춰 비교
  const inRange = t => { const d = day_(t); return d >= PRES_FROM && d <= PRES_TO; };
  const base = t => String(t).replace(/[ab]$/, '');
  const q = {}; MAIN.forEach(t => { q[t] = { visit: 0, sv: 0, fv: 0, cart: 0, alarm: 0, imp: 0, click: 0, lc: 0 }; }); let lv = 0;
  const bump = (t, k) => { t = base(t); if (q[t]) q[t][k]++; };
  // 상세 방문 경로(12/7~) — list = H-마켓 목록 카드 · feed = H-피드 광고 · insta · bio = 인스타 · kakao = 카톡 · 지인 · ad = 메타 광고(연습) 링크 · 직접 = 주소 · 즐겨찾기 등
  const RT = { list: 'list', feed: 'feed', insta: 'insta', bio: 'insta', kakao: 'kakao', ad: 'ad', rel: 'rel', '직접': 'direct' }; // rel = 연계 카드(함께 보면 좋은 상품)
  MAIN.forEach(t => { q[t].route = { list: 0, feed: 0, insta: 0, kakao: 0, ad: 0, rel: 0, direct: 0, etc: 0 }; });
  const seen = once_();
  vals_('visit').slice(1).forEach(r => { if (!inRange(r[0]) || !seen(r[4], 'v' + base(r[1]) + r[2] + day_(r[0]))) return; bump(r[1], 'visit'); bump(r[1], r[2] === 'fund' ? 'fv' : 'sv'); const t = base(r[1]); if (q[t]) q[t].route[RT[String(r[3] || '직접')] || 'etc']++; });
  vals_('cart').slice(1).forEach(r => { if (inRange(r[0]) && seen(r[6], 'c' + base(r[1]))) bump(r[1], 'cart'); });
  vals_('alarm').slice(1).forEach(r => { if (inRange(r[0]) && seen(r[5], 'a' + base(r[1]))) bump(r[1], 'alarm'); });
  vals_('lview').slice(1).forEach(r => { if (inRange(r[0]) && (r[1] === 'store' || r[1] === 'fund') && seen(r[3], 'l' + r[1] + day_(r[0]))) lv++; });
  vals_('lclick').slice(1).forEach(r => { if (inRange(r[0]) && seen(r[4], 'k' + base(r[1]) + r[2] + day_(r[0]))) bump(r[1], 'lc'); });
  const owner = {}; adRows_().forEach(r => { owner[String(r[0])] = String(r[2]); });
  vals_('adlog').slice(1).forEach(r => { if (!inRange(r[0])) return; const o = owner[String(r[1])]; if (!o || o.indexOf('|') >= 0 || adSelf_(o, r[3]) || blocked_(r[3])) return; if (r[2] === 'imp') bump(o, 'imp'); else if (r[2] === 'click') bump(o, 'click'); });
  const qa = {}; MAIN.forEach(t => { qa[t] = { n: 0, a: 0 }; }); qRows_().forEach(r => { const t = baseTeamS_(r.target); if (r.del || !qa[t] || !inRange(r.at)) return; qa[t].n++; if (r.answer && in24_(r.at, r.aat) && day_(r.aat) <= PRES_TO) qa[t].a++; });
  MAIN.forEach(t => { q[t].qn = qa[t].n; q[t].qa = qa[t].a; }); // 답변율 = 질문 후 24시간 안에 단 답변만 · 12/15 강사 확인 — 평가 마감(12/14 24시) 뒤에 단 답변은 뺌
  // 질문 수 = 조원이 나로 입장해 질문한 서로 다른 상품 수의 1인당 평균(12/14까지 · 지금부터 셈 · 조원 수 = '개인' 탭에 등록된 사람)
  const mem = {}; MAIN.forEach(t => { mem[t] = 0; q[t].ask = 0; }); const ppl = {}; vals_('person').slice(1).forEach(r => { const t = base(r[0]); if (mem[t] === undefined) return; mem[t]++; ppl[String(r[0]) + '|' + String(r[1])] = t; });
  const ask = {}; qRows_().forEach(r => { if (r.del || !ppl[r.who] || day_(r.at) > PRES_TO) return; (ask[r.who] = ask[r.who] || {})[r.target + '/' + r.site] = 1; });
  Object.keys(ask).forEach(k => { q[ppl[k]].ask += Object.keys(ask[k]).length; });
  const askT = {}; qRows_().forEach(r => { if (r.del || day_(r.at) > PRES_TO) return; const m = /^(\d+)조$/.exec(r.who); if (!m || q[m[1]] === undefined) return; (askT[m[1]] = askT[m[1]] || {})[r.target + '/' + r.site] = 1; }); Object.keys(askT).forEach(t => { q[t].ask += Object.keys(askT[t]).length; q[t].askTeam = Object.keys(askT[t]).length; }); // 12/8 — 조로 입장해 남긴 질문도 조 합계에 더함(서로 다른 상품 수 · 지난 질문 포함) · 개인 점수에는 안 들어감
  MAIN.forEach(t => { if (TEAM_MEM[t]) mem[t] = TEAM_MEM[t]; }); // 12/15 강사 확인 — 1인당 지표(상세 방문 · Q&A 질문 수)는 계정 수가 아니라 조 편성 인원으로 나눔(중복 · 장난 계정 때문에 불리해지지 않게)
  MAIN.forEach(t => { q[t].mem = mem[t]; q[t].askSum = q[t].ask; q[t].ask = mem[t] ? Math.round(q[t].ask / mem[t] * 10) / 10 : 0; });
  const metric = { ask: t => q[t].ask, qna: t => q[t].qn ? q[t].qa / q[t].qn : 0, visit: t => q[t].mem ? Math.round(q[t].visit / q[t].mem * 10) / 10 : 0, thumb: t => lv ? q[t].lc / lv : 0, cartRate: t => q[t].sv ? q[t].cart / q[t].sv : 0, alarmRate: t => q[t].fv ? q[t].alarm / q[t].fv : 0, ctr: t => q[t].imp ? q[t].click / q[t].imp : 0 };
  const pts = {}; MAIN.forEach(t => { pts[t] = {}; });
  Object.keys(metric).forEach(k => { MAIN.forEach(t => { const v = metric[k](t); const rank = 1 + MAIN.filter(u => metric[k](u) > v).length; pts[t][k] = { v: v, rank: rank, pt: v > 0 ? Math.round(PW_T[k] * (MAIN.length - rank + 1) / MAIN.length * 10) / 10 : 0 }; }); });
  const ev = vals_('pres').slice(1);
  const out = MAIN.map(t => {
    const S = ev.filter(r => String(r[1]) === t && String(r[2]) !== '강사'); const I = ev.find(r => String(r[1]) === t && String(r[2]) === '강사');
    const avg = k => S.length ? Math.round(S.reduce((a, r) => a + (+r[3 + k] || 0), 0) / S.length * 10) / 10 : 0;
    const stu = S.length ? Math.round(S.reduce((a, r) => a + (+r[8] || 0), 0) / S.length * 10) / 10 : 0;
    const inst = I ? +I[8] || 0 : 0; const qt = Math.round(Object.keys(metric).reduce((a, k) => a + pts[t][k].pt, 0) * 10) / 10;
    return { team: t, raw: q[t], pts: pts[t], quant: qt, n: S.length, items: [0, 1, 2, 3, 4].map(avg), stu: stu, inst: inst, instItems: I ? I.slice(3, 8).map(Number) : null,
      memos: S.concat(I ? [I] : []).filter(r => r[9]).map(r => String(r[9])), total: Math.round((qt + stu + inst) * 10) / 10 };
  });
  let flags = { teams: {}, persons: {} }; try { flags = floodFlags_(); } catch (e) {}
  let holds = []; try { holds = holdAll_().groups; } catch (e) {}
  return { ok: true, open: cfg_('PRES_OPEN'), from: PRES_FROM, to: PRES_TO, lv: lv, rows: out, flags: flags, holds: holds, brought: broughtIn_(PRES_FROM, PRES_TO) }; // brought = 동점일 때 앞세우는 지인 수(12/9)
}

/* ---------- 도구 ---------- */
// 비밀번호 비교 — 앞뒤 빈칸 무시 · 시트가 숫자로 바꿔 앞의 0이 빠진 경우(0123 → 123)도 맞게
function pwOk_(pw, right) {
  const a = String(pw == null ? '' : pw).trim(), b = String(right == null ? '' : right).trim();
  if (!a || !b) return false; if (a === b) return true;
  return /^\d+$/.test(a) && /^\d+$/.test(b) && a.replace(/^0+/, '') === b.replace(/^0+/, '');
}
/* ---------- AI 튜터(12/9) — H-광고 관리자에서 광고 만들며 궁금한 것 묻기 · 구글 Gemini API ----------
 * 키: 시트 '설정' 탭에 항목 GEMINI_KEY · 값 = Google AI Studio에서 만든 API 키(코드 · 깃허브에는 넣지 않음)
 * (선택) GEMINI_MODEL — 모델 이름을 바꿀 때만 · AI_DAILY — 한 사람 하루 질문 수(기본 20)
 * 처음 배포한 뒤 편집기에서 testAiTutor 를 한 번 실행 → '외부 서비스 연결' 권한 허용(안 하면 튜터가 답을 못 함)
 * 질문 · 답 앞부분은 'AI튜터' 탭에 남김(강사가 교육생이 무엇을 묻는지 보려고) */
const AI_SYS = [
  '너는 H-ACADEMY MD 과정 2기 교육생(취업 준비생)을 돕는 「AI 튜터」야. 교육생은 수업 연습 사이트 H-마켓의 「H-광고 관리자」에서 메타(인스타그램) 광고와 같은 순서로 연습 광고를 만들고 있어.',
  '답은 한국어 존댓말로, 쉽고 짧게: 3~6문장 또는 글머리 4개 이내. 어려운 말은 괄호로 쉬운 풀이. 마크다운 표 · 제목은 쓰지 마.',
  '광고 문구 · 제목을 통째로 대신 써 주지 마. 무엇을 고치면 좋을지 짚고, 예시는 한 줄짜리 1개까지만. 교육생이 직접 고치게 도와.',
  '광고 · 마케팅 · 상품 페이지 · 고객 타깃 · 숫자(CTR · 전환율) 질문에만 답해. 다른 주제면 "광고 만들기와 관련된 것만 도와드려요"라고 짧게 안내해.',
  '모르는 것 · H-마켓에서 확인할 수 없는 것은 지어내지 말고 "강사님께 확인해 보세요"라고 해. 실제 메타 광고 정책 · 수치는 단정하지 마.',
  '이름 · 전화번호 같은 개인 정보는 묻지도 적지도 마.',
  '[H-마켓 광고 규칙 — 이 기준으로만 답해]',
  '- 순서: 캠페인(목표) → 광고 세트(연결할 페이지 · 타깃 · 예산 · 일정 · 노출 위치) → 광고(미디어 · 기본 문구 · 제목 · 설명 · 행동 유도). 실제 결제 · 실제 메타 광고 없음(연습).',
  '- 광고 묶음: 조 광고(조로 입장) 조당 총예산 10만 원 · 5개까지 → 조별 심사 12/15 광고 CTR. 내 대표 상품 광고(나로 입장) 인당 10만 원 · 5개까지 → 개별 심사 12/16 광고 CTR. 내 추가 상품 광고는 따로 10만 원 · 따로 5개까지 · 점수에는 안 들어가고 참고만.',
  '- 총예산은 평가 기간(조 12/8~12/14 · 개인 12/8~12/15)에 쓰는 돈만 따짐. 그 뒤(~12/31)는 일일 예산만. 광고마다 일일 예산(1천~10만 원) · 시작일 · 종료일(12/31까지) 필수. 계획 합계가 총예산을 넘으면 저장 안 됨. 다 쓰면 그 묶음 광고가 평가 기간 동안 멈춤. 비용은 가정: 노출 1,000회당 1만 원.',
  '- H-피드: 인스타그램처럼 일반 게시물 사이에 광고가 섞여 나옴. 보는 사람이 고른 연령 · 성별 · 관심사에 맞는 광고만 나오고(타깃이 너무 좁으면 노출이 줄어듦), 예산이 클수록 앞에 올 확률이 높고, 일일 예산 1만 원 이상은 피드에 2번 · 3만 원 이상은 3번 나옴(노출 · 비용은 한 사람 하루 한 번만 셈). 총예산 10만 원 안에서 크게 짧게(집중) 할지 작게 오래(분산) 할지가 노출 전략.',
  '- 노출 = 광고가 화면에 1초 이상 절반 넘게 보였을 때(한 사람 하루 한 번). CTR(클릭률) = 클릭 ÷ 노출. 내 광고 · 우리 조 광고는 내가(조 입장 · 개인 입장 모두) 보거나 눌러도 세지지 않음(강사도).',
  '- 광고를 누르면 조 상품 페이지(강사 공개 뒤) 또는 내 개인 상품 페이지(갤러리에 올린 뒤)로 감 — 공개 안 된 페이지는 광고를 걸 수 없음. 광고로 들어온 장바구니 · 알림 신청도 광고 성과로 따로 셈.',
  '- 미디어: 단일 이미지(움직이는 GIF 2MB까지 가능 · 동영상 · 슬라이드는 연습 없음) · 1:1 또는 4:5, 한 변 1,080px 이상. 기본 문구는 짧게(1~2문장), 제목은 25자 안팎이 읽기 좋음. 이미지는 교육생이 AI로 만듦.',
  '[H-광고 관리자 선택지 — 이 목록에 있는 것만 권해. 목록 밖의 것(예: 관심사 카페 · 친환경 · 대학생)은 H-마켓에서 고를 수 없다고 말하고 가까운 항목을 골라 줘]',
  '- 캠페인 목표: 인지도(도달 극대화) · 트래픽(링크 클릭수 극대화) · 판매(전환수 극대화). 참여 · 잠재 고객 · 앱 홍보는 연습에서 못 고름.',
  '- 연결할 페이지: H-스토어 또는 H-펀딩랩(대표 상품). 추가 상품 광고는 H-스토어만.',
  '- 타깃 연령: 18~65+ 중 시작 나이 ~ 끝 나이(예: 25~44). H-피드에서 보는 사람은 18~24 · 25~34 · 35~44 · 45~54 · 55~64 · 65+ 중 하나를 고름.',
  '- 성별: 전체 · 남성 · 여성.',
  '- 관심사(5개까지 · 비우면 전체): 패션 · 뷰티 · 헤어케어 · 식품 · 홈 · 리빙 · 주방 · 육아 · 운동 · 아웃도어 · 반려동물 · 가전 · 디지털 · 여행 · 건강 — 이 12개뿐.',
  '- 예산 · 일정: 일일 예산 · 시작일 · 종료일. 노출 위치: Advantage+(권장) 또는 수동.',
  '- 광고: 형식은 단일 이미지(1:1 · 4:5) · 기본 문구 · 제목 · 설명(선택) · 행동 유도 버튼(더 알아보기 · 지금 구매하기 · 쇼핑하기 · 알림 받기 · 신청하기). H-스토어는 지금 구매하기 · 쇼핑하기, H-펀딩랩은 알림 받기가 잘 맞음.',
  '[우리 과정(H-ACADEMY MD 과정)에서 배운 기준 — 이 말과 순서로 답해. 일반 마케팅 이론보다 이것이 먼저]',
  '- 타깃은 「타깃 상황(고객 장면)」에서 출발: 누가 · 언제 · 왜 사는지 한 줄. 나이 · 성별 · 관심사는 그 장면을 H-피드 선택지로 옮긴 것. 페르소나 = 타깃을 대표하는 가상 고객 1명. 막연한 "20대 · 직장인"보다 장면부터 물어봐(예: "출근길에 커피를 들고 나가는 맞벌이 부부").',
  '- USP = 남이 말하지 않는, 고객이 원하는 한 가지 장점. 소구점 = 내세우는 핵심 메시지. FAB = 특징 → 장점 → 고객이 얻는 혜택 순서로 말하기.',
  '- 상세페이지 7구간: 후킹 · 공감 · 제품 소개 · 증명 · 판매 구성(펀딩은 리워드) · 안심 · 행동유도. 광고는 피드에서 「후킹」 역할 — 첫 화면에서 스크롤을 멈추게.',
  '- 카피 3층: 헤드카피(멈추게) · 서브카피(이해하게) · 불릿 카피(믿고 비교하게). 헤드카피 공식 = 누구의 무엇이 어떻게 달라지나를 한 줄(20자 안팎). 카피 기법 6가지 = 숫자 · 비교 · 장면 · 고객 말 · 질문 · 약점 인정. "저희는 · 당사는" 같은 우리 중심 말은 피하기.',
  '- AI로 카피를 만들 때 선별 3기준: 사실(근거 있나) · 우리 말(고객이 쓰는 말인가) · 한눈에(5초 안에 뜻이 오나).',
  '- 같은 USP, 다른 표현: 광고 · 상품 페이지 · SNS에서 바꾸지 않는 것 4가지 = 약속 · 숫자 · 조건 · 이름(메시지 정합성). 광고 문구의 가격 · 구성 · 혜택은 상품 페이지와 같아야 함. 줄이기 사다리 = 상세페이지 → 한 문장 → 헤드카피 → 키워드 → 버튼 문구.',
  '- CTA 문구 = 버튼에서 지금 무엇을 하면 무엇을 얻는지. 결제 앞 카피 3가지 = 혜택 요약 · 안심 문구 · CTA 문구.',
  '- 숫자: 썸네일 클릭률(목록에서 카드를 누른 비율) · 전환율(상세 방문 중 장바구니 · 알림 신청 비율) · 광고 CTR · ROAS(광고비 대비 매출). 숫자 해석은 다음 시간(12/14)에 더 깊게 다룸.',
  '- 광고 문구 점검 때 법도 짚어 줘: 표시광고법(최고 · 1위 · 최초 같은 최상급은 근거 필요 · "오늘만"은 실제 그 기간일 때만 · 가격 · 혜택을 쓰면 수량 · 기간 조건도 함께 · 근거 없는 비교 금지), 식품은 질병 예방 · 치료 표현 금지, 화장품은 의약품처럼 보이게 하면 안 됨, 협찬 · 체험단은 대가 표시, 문자 · 메시지 광고는 맨 앞 (광고).',
  '[교육생 상품 정보]가 함께 오면 그 상품의 이름 · 가격 · 구성 · 헤드 문구에 맞춰 구체적으로 답해. 상품 정보에 없는 사실(성분 · 수치 · 후기)은 지어내지 마.'
].join('\n');
function aiTutor_(p) {
  let who; try { who = viewer_(p.token); } catch (e) { throw new Error('AI 튜터는 교육생 입장 뒤에 쓸 수 있어요'); } // 우리 반만(조 · 나로 입장)
  const q = String(p.q || '').trim().slice(0, 500); if (!q) throw new Error('질문을 써 주세요');
  const key = cfg_('GEMINI_KEY').trim(); if (!key) return { ok: true, nokey: true };
  const lim = +cfg_('AI_DAILY') || 20; const day = today_(); const ck = 'ai:' + day + ':' + who; const cache = CacheService.getScriptCache();
  const used = +(cache.get(ck) || 0); if (used >= lim) return { ok: true, limit: true, lim: lim };
  const hist = (Array.isArray(p.hist) ? p.hist : []).slice(-6).map(h => ({ role: h.r === 'a' ? 'model' : 'user', parts: [{ text: String(h.t || '').slice(0, 800) }] }));
  let ctx = p.ctx ? '\n\n[지금 만들고 있는 광고]\n' + String(JSON.stringify(p.ctx)).slice(0, 1500) : '';
  if (p.ctx) { try { const pi = aiProduct_(who, p.ctx); if (pi) ctx += '\n\n[교육생 상품 정보]\n' + pi; } catch (e) {} }
  const body = { systemInstruction: { parts: [{ text: AI_SYS }] }, contents: hist.concat([{ role: 'user', parts: [{ text: q + ctx }] }]), generationConfig: { temperature: 0.4, maxOutputTokens: 2048, thinkingConfig: { thinkingLevel: 'low' } } }; // 생각(thinking)을 짧게 → 빨리 답함 · 답이 잘리지 않게 넉넉히
  const models = aiModels_();
  let last = '', over = false; const T0 = Date.now();
  outer: for (const m of models) for (let t = 0; t < 2; t++) {
    if (Date.now() - T0 > 25000) { over = true; break outer; } // 25초 넘게 못 받으면 그만 — 자주 묻는 질문으로
    const res = aiCall_(m, key, body);
    const code = res.getResponseCode(); const j = parse_(res.getContentText()) || {};
    if (code === 400 || code === 403 || code === 404) { last = m + ' ' + code + ' ' + String(((j.error || {}).message) || '').slice(0, 80); break; } // 모델 없음 · 이 키로 못 쓰는 모델 → 다음 모델
    if (code >= 500) { over = true; last = m + ' ' + code; if (t === 0) { Utilities.sleep(1200); continue; } break; } // 구글 쪽 일시 과부하(503 등) → 한 번 더 · 그래도 안 되면 다음 모델
    if (code === 429) { over = true; last = m + ' 429'; break; } // 무료 등급 한도는 모델마다 따로 → 다음 모델
    if (code !== 200) throw new Error('AI 튜터가 잠깐 답을 못 했어요(' + code + ') — 잠시 뒤 다시 물어봐 주세요');
    const a = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join('').trim() + ((((j.candidates || [])[0] || {}).finishReason === 'MAX_TOKENS') ? ' …(길어서 잘렸어요 — 더 짧게 물어봐 주세요)' : '');
    if (!a.replace(/ …\(길어서.*$/, '')) throw new Error('AI 튜터가 답을 만들지 못했어요 — 질문을 조금 바꿔 다시 물어봐 주세요');
    cache.put(ck, String(used + 1), 21600);
    try { add_('ailog', [now_(), who, q, a.slice(0, 300)]); } catch (e) {}
    return { ok: true, a: a, left: lim - used - 1 };
  }
  if (over) return { ok: true, busy: true }; // 모든 모델이 일시 과부하 — 자주 묻는 질문으로 답하고 잠시 뒤 다시
  throw new Error('AI 튜터 연결이 안 돼요 — 강사님께 알려 주세요(' + last + ')');
}
// AI 튜터에 넘길 상품 정보 — 광고를 거는 페이지의 공개본(없으면 작성본)에서 이름 · 가격 · 구성 · 상세 헤드 문구만(읽기만 · 시트를 바꾸지 않음)
function aiProduct_(who, c, full) { // full = AI 점검용(재고 · 옵션 재고 · 리워드 제한 수량까지)
  const site = String(c['연결'] || '').indexOf('펀딩') >= 0 ? 'fund' : 'store'; let d = null, label = '';
  if (/조$/.test(who)) { const t = who.slice(0, -1); const r = rows_().slice(1).find(x => String(x[0]) === t && x[1] === site); if (r) d = parse_(r[4]) || parse_(r[3]); label = t + '조 ' + (site === 'store' ? 'H-스토어' : 'H-펀딩랩') + ' 조 상품'; }
  else if (who.indexOf('|') > 0) { const k = who.split('|'); const x = +c['추가상품'] || 0;
    if (x) { const r = exRow_(k[0], k[1], x); if (r) d = parse_(r.v[4]) || parse_(r.v[3]); label = '내 추가 상품 ' + x + ' (H-스토어)'; }
    else { const i = personRow_(k[0], k[1]); if (i) { const v = sh_('person').getRange(i, 1, 1, 9).getValues()[0]; d = parse_(v[site === 'store' ? 7 : 8]) || parse_(v[site === 'store' ? 3 : 4]); } label = '내 대표 상품 (' + (site === 'store' ? 'H-스토어' : 'H-펀딩랩') + ')'; } }
  if (!d) return '';
  const L = ['페이지: ' + label, '상품명: ' + (d.name || d.title || ''), d.brand ? '브랜드: ' + d.brand : ''];
  if (site === 'store') { const pr = Math.max(0, (+d.price || 0) - (d.discOn === '설정함' ? +d.disc || 0 : 0)); L.push('판매가: ' + pr + '원' + (d.shipFee ? ' · 배송 ' + d.shipFee : '')); const o = (d.options || []).slice(0, 6).map(o => o.name + (+o.add ? '(+' + o.add + ')' : '')).filter(Boolean); if (o.length) L.push('판매 구성(옵션): ' + o.join(' / ')); if (d.gift) L.push('사은품: ' + d.gift); if (full) { L.push('재고수량: ' + (+d.stock || 0)); const os = (d.options || []).slice(0, 12).map(o => o.name + ' 옵션가 ' + (+o.add || 0) + '원 · 재고 ' + (+o.stock || 0)).filter(Boolean); if (os.length) L.push('옵션 재고: ' + os.join(' / ')); } }
  else { const rw = (d.rewards || []).slice(0, 5).map(r => (r.name || '') + ' ' + (+r.price || 0) + '원').filter(x => x.trim()); if (rw.length) L.push('리워드: ' + rw.join(' / ')); if (d.goal) L.push('목표금액: ' + d.goal + '원'); if (full) { const rl = (d.rewards || []).slice(0, 8).map(r => (r.name || '') + ' 제한 수량 ' + (+r.limit || 0)).filter(x => x.trim()); if (rl.length) L.push('리워드 제한 수량: ' + rl.join(' / ')); } }
  const heads = (site === 'store' ? d.detail : d.story) || []; const h = heads.map(x => String((x && x.alt) || '').split('\n')[0]).filter(Boolean).slice(0, 7);
  if (h.length) L.push('상세 헤드 문구: ' + h.join(' / '));
  return L.filter(Boolean).join('\n').slice(0, full ? 2500 : 1200);
}
// Gemini 호출 — 생각 설정(thinkingLevel)을 모르는 모델이면 그 설정만 빼고 한 번 더
// ── 상세페이지 AI 점검(12/10) — 등록 화면 [AI 점검] · 18일차 '등록 전 셀프 점검 10줄' 기준 · 1인 하루 10회(광고 AI 튜터와 따로) · 글과 칸 값만 읽음(이미지는 안 읽음) · 고칠 곳만 짚고 대신 고쳐 주지 않음
const AI_CHECK_SYS = [
  '너는 H-ACADEMY MD 과정의 상세페이지 점검 튜터다. 교육생이 H-마켓(연습 사이트: H-스토어 = 스마트스토어 연습 · H-펀딩랩 = 와디즈 연습)에 등록 중인 상품 정보를 받아, 아래 「등록 전 셀프 점검 10줄」로 점검한다.',
  '규칙: 받은 글과 칸 값만 보고 판단한다(이미지는 못 봄 — 이미지 안 글자는 판단하지 않음). 확인할 수 없는 줄은 ➖로 두고 이유를 짧게. 추측으로 ⚠️를 주지 않는다. 대신 고쳐 쓴 완성 문장을 길게 주지 말고, 어느 칸을 어떻게 고치면 되는지만 짧게. 쉬운 우리말 · 존댓말 · 마크다운 표 금지.',
  '점검 10줄과 기준(12/7~12/8 9개 조 심사에서 반복된 실수):',
  '판정 원칙: (가) 한 문제는 가장 맞는 줄 하나에만 쓴다(같은 문제를 여러 줄에 반복하지 않음). (나) 옵션은 받은 \'고객 결제 금액\'(판매가 + 옵션가)으로 판단한다 — 결제 금액이 상세 글 · 옵션 이름 · 판매 구성에 적힌 그 구성 가격과 같으면 옵션가가 맞게 들어간 것(✅). (다) 다른 구성(예: 2개 세트)의 가격이 판매가보다 높은 것은 할인이 아니다 — 4번은 즉시할인 · 할인 표시 · \'정가 ○원 → ○원\' 같은 할인 표현만 본다. (라) 확실한 근거(받은 글 속 문장 · 숫자)가 있을 때만 ⚠️, 애매하면 ✅ 또는 ➖. (마) 비교한 두 숫자가 같으면(예: 재고수량 168 · 옵션 재고 합계 168) 그 줄은 ✅ — 같은 숫자에 \'확인해 주세요\'로 ⚠️를 주지 않는다. ⚠️는 무엇이 어떻게 다른지(어느 칸 숫자 ↔ 어느 칸 숫자) 쓸 수 있을 때만.',
  '1 재고 · 한정 수량 — 두 곳 합계 · 단위: 재고 숫자만 본다(옵션가 · 가격은 2 · 3 · 4번). 재고는 H-스토어 + H-펀딩랩 두 곳 합계가 팔 수량 — 다른 페이지 저장본의 재고 · 제한 수량과 같은 큰 수를 각각 넣었으면(매체마다 전량) ⚠️. 세트 수와 낱개 수를 섞어 세면 ⚠️. 다른 페이지 정보가 없으면 단위만 보고 판단.',
  '2 옵션 추가금 — 옵션 가격 − 판매가: 스토어 옵션가 칸에는 그 구성 가격 − 판매가 차액만 넣는다. 고객 결제 금액이 그 구성의 가격보다 커지는 경우(예: 구성 가격 53,900원인데 옵션가 53,900원을 넣어 결제 83,800원)만 ⚠️. 결제 금액이 구성 가격과 같으면 ✅. 즉시할인을 켰으면 할인된 판매가 기준.',
  '3 가격 · 구성 — 스토어 · 펀딩랩 같게: 같은 구성은 두 곳 같은 가격(다른 페이지 정보가 주어질 때만 비교, 없으면 ➖).',
  '4 정가 · 할인 — 실제 판매가 근거: 정가 · 할인은 실제로 그 가격에 판 근거가 있을 때만. 53,934원 → 53,900원 같은 끝전 할인 · 근거 없이 부풀린 정가는 ⚠️(표시광고법).',
  '5 증정 수량 — 두 곳 합계: \'100대 한정\' · 사은품 수량은 두 곳 합쳐서. 상세 · 옵션 · 리워드의 한정 수량 숫자가 서로 다르면 ⚠️.',
  '6 성능 수치 — 근거 한 줄 · 안 한 건 빼기: \'흡수 1L · 30% 감소\' 같은 수치에 \'※ 자체 테스트(조건 · 날짜)\' 같은 근거 한 줄이 없으면 ⚠️. 피부 · 식품 표현(민감 피부 · 저자극 · 저당)도 근거와 함께. 최고 · 1위 · 100% · 완벽 같은 단정도 근거 없으면 ⚠️.',
  '7 인증 — 우리 제품 것만: 다른 회사 인증 · 해외 기관 이름을 우리 것처럼 쓰면 ⚠️. \'건강기능식품\' · \'재생\' · 치료 · 의약품처럼 읽히는 말은 식약처 인정일 때만(식품표시광고법 · 화장품법).',
  '8 반품 · 환불 문구 — 개봉 불가 · 변심 불가 없음: \'포장 개봉 시 반품 불가\' · \'단순 변심 교환 · 환불 불가\'는 ⚠️ → \'사용 · 봉인 씰 훼손으로 가치가 떨어진 경우 불가\' · 수령 후 7일 안 청약철회 가능(전자상거래법 17조). 배송비 안내와 실제 배송비 칸이 다르면 ⚠️. 반품은 편도 · 교환은 왕복 배송비.',
  '9 제공고시 — 빈칸 · 상세에 없는 참조 없음: 상품정보제공고시가 비었거나 \'상품상세 참조\'인데 상세 글에 그 내용(소재 · 치수 · 제조국 · 사용기한 · 성분 등)이 없으면 ⚠️. A/S 번호 \'000-0000\' 같은 빈 값도 ⚠️.',
  '10 \'와디즈\' 없음 · 브랜드 · 카테고리 끝까지: 글에 \'와디즈\' · \'마이와디즈\'가 남아 있으면 ⚠️(H-펀딩랩으로). 브랜드 칸에 조 이름만 · 카테고리를 중간(예: \'잡화\')에서 멈추면 ⚠️(가장 아래 칸까지).',
  '답 형식(꼭 이대로, 10줄 모두):',
  'N 줄 이름 — ✅ 또는 ⚠️ 또는 ➖',
  '   (⚠️일 때만) 지금: 문제가 된 칸 · 값을 짧게 → 이렇게: 고치는 방법 한 줄',
  '   (➖일 때만) 이유 한 줄',
  '맨 끝에 \'먼저 고칠 곳: …\' 한 줄(⚠️가 없으면 \'10줄 모두 통과 — 이미지 속 글자 · 숫자는 직접 한 번 더 확인해 주세요\').',
].join('\n');
function aiCheck_(p) {
  let who; try { who = viewer_(p.token); } catch (e) { throw new Error('AI 점검은 교육생 입장 뒤에 쓸 수 있어요'); }
  const txt = String(p.txt || '').slice(0, 14000); if (txt.replace(/\s/g, '').length < 20) throw new Error('점검할 내용이 아직 거의 없어요 — 칸을 조금 채운 뒤 눌러 주세요');
  const key = cfg_('GEMINI_KEY').trim(); if (!key) return { ok: true, nokey: true };
  const lim = +cfg_('AI_CHECK_DAILY') || 10; const ck = 'aic:' + today_() + ':' + who; const cache = CacheService.getScriptCache();
  const adm = who === '강사', used = +(cache.get(ck) || 0); if (!adm && used >= lim) return { ok: true, limit: true, lim: lim }; // 강사는 횟수 제한 없음(확인용)
  const site = p.site === 'fund' ? 'fund' : 'store'; let other = ''; const ow = adm && /^\d+$/.test(String(p.team || '')) ? p.team + '조' : who; // 강사가 조 화면에서 누르면 그 조의 다른 페이지와 비교
  if (!(+p.x)) { try { other = aiProduct_(ow, { '연결': site === 'store' ? 'H-펀딩랩' : 'H-스토어' }, true); } catch (e) {} }
  const q = '[지금 점검할 페이지 — ' + (site === 'store' ? 'H-스토어 상품 등록' : 'H-펀딩랩 프로젝트') + (+p.x ? ' · 추가 상품(약식, H-스토어만)' : '') + ']\n' + txt + (other ? '\n\n[같은 상품의 다른 페이지(저장본) — 3번 · 5번 비교용]\n' + other : '\n\n[다른 페이지 정보 없음 — 3번은 ➖]');
  const body = { systemInstruction: { parts: [{ text: AI_CHECK_SYS }] }, contents: [{ role: 'user', parts: [{ text: q }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 2048, thinkingConfig: { thinkingLevel: 'low' } } };
  let last = '', over = false; const T0 = Date.now();
  outer: for (const m of aiModels_()) for (let t = 0; t < 2; t++) {
    if (Date.now() - T0 > 25000) { over = true; break outer; }
    const res = aiCall_(m, key, body); const code = res.getResponseCode(); const j = parse_(res.getContentText()) || {};
    if (code === 400 || code === 403 || code === 404) { last = m + ' ' + code; break; }
    if (code >= 500) { over = true; last = m + ' ' + code; if (t === 0) { Utilities.sleep(1200); continue; } break; }
    if (code === 429) { over = true; last = m + ' 429'; break; }
    if (code !== 200) throw new Error('AI 점검이 잠깐 답을 못 했어요(' + code + ') — 잠시 뒤 다시 눌러 주세요');
    const c0 = (j.candidates || [])[0] || {}; const a = ((c0.content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join('').trim();
    if (!a) throw new Error('AI 점검 결과를 만들지 못했어요 — 잠시 뒤 다시 눌러 주세요');
    if (!adm) cache.put(ck, String(used + 1), 21600);
    try { add_('ailog', [now_(), who, '[점검] ' + (adm && p.team ? p.team + '조 ' : '') + site + (+p.x ? ' x' + p.x : ''), a.slice(0, 300)]); } catch (e) {}
    return { ok: true, a: a + (c0.finishReason === 'MAX_TOKENS' ? '\n…(길어서 잘렸어요)' : ''), left: adm ? null : lim - used - 1, lim: lim };
  }
  if (over) return { ok: true, busy: true };
  throw new Error('AI 점검 연결이 안 돼요 — 강사님께 알려 주세요(' + last + ')');
}
function aiCall_(m, key, body) {
  const go = b => UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', { method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': key }, payload: JSON.stringify(b), muteHttpExceptions: true });
  const res = go(body);
  if (res.getResponseCode() === 400 && /thinking/i.test(res.getContentText())) { const b = JSON.parse(JSON.stringify(body)); delete b.generationConfig.thinkingConfig; return go(b); }
  return res;
}
/* ---------- H-머니 구매 체험(12/11 사용자 확정 · 12/16 개별 심사와 함께) ----------
 * 1인 15만 H-머니(설정 탭 HM_BUDGET) · 개인 대표 상품(H-스토어)만 · 상품당 1개 · 내 상품은 못 삼 · 구매 이유 한 줄(10자 이상) 필수
 * 예산(15만)을 넘는 상품은 '갖고 싶어요'만 — 1인 1개(다른 상품에 누르면 앞의 것은 취소) · 안 눌러도 됨
 * 강사가 반 친구 평가를 열면 함께 열림 · 강사가 마감하면 더 못 바꾸고 결과(구매자 수 · 갖고 싶어요 · 이유 — 이름 없이) 공개
 * 실제 결제 · 추정 매출 · 정량 점수와 무관 · 기록은 'H머니' 탭(취소는 지우지 않고 취소 시각만 적음) */
const HM_BUDGET_DEF = 150000;
function hmBudget_() { return +cfg_('HM_BUDGET') || HM_BUDGET_DEF; }
function hmClosed_() { return cfg_('HM_CLOSED') === 'Y'; }
function hmPrice_(d) { return d ? Math.max(0, (+d.price || 0) - (d.discOn === '설정함' ? +d.disc || 0 : 0)) : 0; }
function hmRows_() { return vals_('hmoney').slice(1).map((r, i) => ({ i: i + 2, at: r[0], who: String(r[1]), team: String(r[2]), name: String(r[3]), title: String(r[4]), price: +r[5] || 0, kind: String(r[6]), why: String(r[7] || ''), off: String(r[8] || '') !== '' })); }
function hmMine_(who, rows) {
  const R = (rows || hmRows_()).filter(x => !x.off && x.who === who); const B = R.filter(x => x.kind === 'buy'); const used = B.reduce((a, x) => a + x.price, 0); const w = R.find(x => x.kind === 'wish');
  const it = x => ({ pid: pid_(x.team, x.name), team: x.team, name: x.name, title: x.title, price: x.price, why: x.why });
  return { budget: hmBudget_(), used: used, left: hmBudget_() - used, buys: B.map(it), wish: w ? it(w) : null };
}
// 상품 페이지에 보낼 H-머니 상태 — 교육생(개인 입장) · H-스토어 대표 상품만
function hmState_(viewer, team, name, d) {
  if (viewer.indexOf('|') < 0) return null;
  const m = hmMine_(viewer); const price = hmPrice_(d); const pid = pid_(team, name);
  const b = m.buys.find(x => x.pid === pid); const own = m.wish && m.wish.pid === pid;
  return { open: rateOpen_() && !hmClosed_(), closed: hmClosed_(), budget: m.budget, left: m.left, price: price, over: price > m.budget, buy: b ? { why: b.why } : null, wish: own ? { why: m.wish.why } : null, wishOther: m.wish && !own ? m.wish.title : '' };
}
function hmPersonViewer_(token) { let who; try { who = viewer_(token); } catch (e) { throw new Error('H-머니는 나로 입장(조 · 이름 · 본인 번호)한 뒤에 쓸 수 있어요'); } if (who.indexOf('|') < 0) throw new Error('H-머니는 나로 입장(조 · 이름 · 본인 번호)한 뒤에 쓸 수 있어요'); return who; }
function hmAct_(p) {
  const who = hmPersonViewer_(p.token); const kind = String(p.kind || '');
  if (['buy', 'wish', 'cancel'].indexOf(kind) < 0) throw new Error('알 수 없는 요청');
  if (hmClosed_()) throw new Error('H-머니 구매가 마감됐어요');
  if (!rateOpen_()) throw new Error('H-머니는 12/16 개별 심사 때 반 친구 평가와 함께 열려요');
  const w = gWho_(p); if (w.x) throw new Error('H-머니는 개인 대표 상품에서만 쓸 수 있어요');
  if (who === w.team + '|' + w.name) throw new Error('내 상품은 살 수 없어요');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const rows = hmRows_(); const mine = rows.filter(x => !x.off && x.who === who); const here = mine.filter(x => x.team === w.team && x.name === w.name);
    if (kind === 'cancel') { const k2 = p.what === 'wish' ? 'wish' : 'buy'; const t = here.filter(x => x.kind === k2); if (!t.length) return { ok: true, mine: hmMine_(who) }; t.forEach(x => sh_('hmoney').getRange(x.i, 9).setValue(now_())); return { ok: true, mine: hmMine_(who) }; }
    const d = shopPage_('store', w.team, w.name); const price = hmPrice_(d); const budget = hmBudget_(); if (!price) throw new Error('가격이 없는 상품이에요');
    const why = String(p.why || '').replace(/\s+/g, ' ').trim().slice(0, 100); if (why.length < 10) throw new Error('이유를 10자 이상 써 주세요');
    const title = String(d.name || '').slice(0, 80); let switched = '';
    if (kind === 'buy') {
      if (price > budget) throw new Error('예산(' + budget.toLocaleString('ko-KR') + ' H-머니)을 넘는 상품이에요 — 갖고 싶어요만 누를 수 있어요');
      if (here.some(x => x.kind === 'buy')) throw new Error('이미 산 상품이에요(상품당 1개)');
      const used = mine.filter(x => x.kind === 'buy').reduce((a, x) => a + x.price, 0);
      if (used + price > budget) throw new Error('남은 H-머니(' + (budget - used).toLocaleString('ko-KR') + ')가 모자라요 — 다른 상품 구매를 취소하면 살 수 있어요');
    } else {
      if (price <= budget) throw new Error('갖고 싶어요는 예산(' + budget.toLocaleString('ko-KR') + ' H-머니)을 넘는 상품에만 있어요');
      if (here.some(x => x.kind === 'wish')) throw new Error('이미 갖고 싶어요를 눌렀어요');
      mine.filter(x => x.kind === 'wish').forEach(x => { switched = x.title; sh_('hmoney').getRange(x.i, 9).setValue(now_()); }); // 1인 1개 — 앞의 것은 취소
    }
    sh_('hmoney').appendRow([now_(), who, w.team, w.name, title, price, kind, why, '']);
    return { ok: true, switched: switched, mine: hmMine_(who) };
  } finally { lock.releaseLock(); }
}
// 결과 — 마감 뒤 교육생 · 강사(마감 전에도) · 상품별 구매자 수 · 갖고 싶어요 수 · 이유(이름 없이)
function hmResult_(p) {
  let who; try { who = viewer_(p.token); } catch (e) { throw new Error('반 안에서만 볼 수 있어요 — 입장해 주세요'); }
  const adm = who === '강사'; if (!hmClosed_() && !adm) return { ok: true, closed: false };
  const rows = hmRows_().filter(x => !x.off); const P = {};
  vals_('person').slice(1).forEach(v => { const d = parse_(v[7]); if (d) P[String(v[0]) + '|' + String(v[1])] = { pid: pid_(String(v[0]), String(v[1])), team: String(v[0]), name: String(v[1]), title: String(d.name || ''), price: hmPrice_(d), buy: 0, wish: 0, why: [] }; });
  rows.forEach(x => { const o = P[x.team + '|' + x.name]; if (!o) return; o[x.kind === 'wish' ? 'wish' : 'buy']++; o.why.push({ k: x.kind, t: x.why }); });
  const L = Object.keys(P).map(k => P[k]).sort((a, b) => b.buy - a.buy || b.wish - a.wish || a.price - b.price);
  const people = {}; rows.forEach(x => { people[x.who] = 1; });
  return { ok: true, closed: hmClosed_(), budget: hmBudget_(), people: Object.keys(people).length, buys: rows.filter(x => x.kind === 'buy').length, wishes: rows.filter(x => x.kind === 'wish').length, items: L, log: adm ? hmRows_().map(x => [String(x.at instanceof Date ? Utilities.formatDate(x.at, 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss') : x.at), x.who, x.team, x.name, x.title, x.price, x.kind === 'wish' ? '갖고 싶어요' : '구매', x.why, x.off ? '취소' : '']) : null };
}
/* ---------- 쇼미 — AI 쇼핑 도우미(12/11) · 현대H몰 AI 쇼핑 어시스턴트처럼 개인 대표 상품 페이지에서 고객 질문에 답함 ----------
 * 우리 반(교육생 · 강사 입장)만 · 대표 상품(H-스토어 · H-펀딩랩)만 · 페이지에 있는 내용으로만 답함(지어내지 않음 · 평가 · 비교 · 추천 안 함)
 * 상세 이미지 속 글자는 한 번만 읽어 '쇼미' 탭에 저장(이미지가 바뀌면 다시 읽음) · 자주 묻는 질문 4개 답도 미리 만들어 저장 → 누구나 바로 · 횟수 안 셈
 * 12/16 개별 심사 때 강사가 반 친구 평가를 열면 교육생에게 보임(그 전에는 강사만) · 질문 횟수 제한 없음(설정 탭 SHOP_DAILY에 숫자를 넣으면 1인 하루 그만큼) · 질문 · 답은 '쇼미기록' 탭 */
const SHOP_Q = { store: ['핵심 장점이 뭐예요?', '이 가격이면 뭐가 들어 있어요?', '배송 · 교환 · 반품은 어떻게 돼요?', '다른 제품과 뭐가 달라요?'], fund: ['핵심 장점이 뭐예요?', '리워드는 어떻게 구성돼 있어요?', '언제 받고, 환불은 어떻게 돼요?', '다른 제품과 뭐가 달라요?'] };
const SHOP_SYS = [
  '너는 H-마켓(수업용 연습 쇼핑몰)의 AI 쇼핑 도우미 「쇼미」다. 고객이 지금 보고 있는 상품 페이지 하나에 대해, 고객 질문에 답한다.',
  '근거: 함께 받은 [상품 정보]와 [상세페이지 내용]에 있는 것만 쓴다. 거기에 없는 내용은 지어내지 말고 "이 페이지에서는 확인할 수 없어요"라고 말한 뒤 어떤 정보가 없는지 한 줄로 알려 준다. 일반 상식 · 다른 쇼핑몰 · 실제 브랜드에 대해 아는 것으로 빈칸을 채우지 않는다.',
  '어느 구간에서 찾은 정보인지 구간 이름을 붙인다(예: 판매 구성 구간에 따르면). 가격 · 수량 · 수치 · 기간은 페이지에 적힌 그대로 옮긴다.',
  '같은 정보인데 페이지 안에서 숫자나 내용이 서로 다르면 고르지 말고 둘 다 그대로 알려 준다(예: 상세 글은 14,900원, 옵션은 15,900원으로 달라요).',
  '페이지를 평가하지 않는다: 점수 · 칭찬 · 아쉬운 점 · 고칠 점을 말하지 않는다. 다른 상품과 비교하거나 다른 상품을 추천하지 않는다(이 페이지가 스스로 적은 비교 내용은 그대로 전해도 된다).',
  '한국어 존댓말로 짧게: 2~5문장 또는 글머리 4개 이내. 마크다운 표 · 제목 · 굵은 글씨 기호(**)는 쓰지 않는다.',
  '이 상품과 관계없는 질문이면 "이 상품에 대한 질문에만 답할 수 있어요"라고 짧게 답한다. 이름 · 전화번호 같은 개인 정보는 묻지도 적지도 않는다.'
].join('\n');
const SHOP_READ_SYS = [
  '너는 쇼핑몰 상세페이지 판독기다. 받은 상세페이지를 구간 순서대로, 고객 질문에 답할 자료로 옮겨 적는다.',
  '구간마다 아래 형식으로 쓴다:',
  '[구간 이름]',
  '이미지 글: 이미지 속에 적힌 글자를 빠짐없이 그대로(숫자 · 단위 · 조건 · 작은 글씨 포함, 오타도 고치지 말고). 읽을 수 없는 곳은 (판독 불가). 글자가 없으면 (없음).',
  '보이는 것: 글자 말고 이미지에 보이는 것 한 줄(제품 모양 · 구성품 · 표 · 인증 마크 · 사용 장면 등). 판단 · 칭찬 · 추측 없이 보이는 것만.',
  '[페이지 글]로 따로 준 글은 다시 옮기지 않는다. 표는 "항목: 값" 줄로 풀어 쓴다. 다른 말(인사 · 요약 · 평가)은 붙이지 않는다.'
].join('\n');
function shopPage_(site, team, name) {
  const i = personRow_(team, name); if (!i) throw new Error('없는 페이지입니다');
  const d = parse_(sh_('person').getRange(i, site === 'store' ? 8 : 9).getValue()); if (!d) throw new Error('갤러리에서 내린 페이지입니다');
  return d;
}
function shopSecs_(d, site) { return ((site === 'store' ? d.detail : d.story) || []).filter(x => x && typeof x === 'object'); }
function shopDigest_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, s, Utilities.Charset.UTF_8)).slice(0, 16); }
function shopImgVer_(d, site) { return shopDigest_(JSON.stringify(shopSecs_(d, site).map(x => [x.sec || '', x.url || '', x.more || []]))); }
// 칸 값(가격 · 옵션 · 배송 · 고시 등) — 질문 때마다 최신 페이지에서 읽음(저장 안 함)
function shopFacts_(d, site) {
  const n = v => (+v || 0).toLocaleString('ko-KR') + '원'; const L = [];
  if (site === 'store') {
    const base = +d.price || 0, disc = d.discOn === '설정함' ? +d.disc || 0 : 0, pr = Math.max(0, base - disc);
    L.push('상품명: ' + (d.name || ''), '판매가: ' + n(pr) + (disc ? ' (정가 ' + n(base) + '에서 ' + n(disc) + ' 즉시할인)' : ''));
    const op = Array.isArray(d.options) ? d.options : []; if (d.optUse === '설정함' && op.length) L.push('옵션(고객 결제 금액): ' + op.slice(0, 12).map(o => (o.name || '') + ' ' + n(pr + (+o.add || 0))).join(' / '));
    [['브랜드', d.brand], ['제조사', d.maker], ['원산지', d.origin], ['상품 상태', d.cond], ['사은품', d.gift], ['KC 인증', d.kc], ['배송비', d.shipFee === '무료' ? '무료' : d.shipFee ? n(d.shipFee) : ''], ['반품 배송비(편도)', d.retFee ? n(d.retFee) : ''], ['교환 배송비(왕복)', d.exFee ? n(d.exFee) : ''], ['상품정보제공고시', [d.noticeGroup, d.notice, d.attr].filter(Boolean).join(' · ')], ['A/S 안내', d.asInfo], ['판매자 특이사항', d.sellerNote]].forEach(([k, v]) => { if (String(v || '').trim()) L.push(k + ': ' + String(v).trim()); });
  } else {
    L.push('프로젝트명: ' + (d.title || ''));
    if (d.intro) L.push('소개: ' + d.intro); if (+d.goal) L.push('목표 금액: ' + n(d.goal));
    const rw = Array.isArray(d.rewards) ? d.rewards : []; if (rw.length) L.push('리워드: ' + rw.slice(0, 10).map(r => (r.name || '') + ' ' + n(r.price) + (r.desc ? ' — ' + r.desc : '') + (+r.limit ? ' (제한 수량 ' + r.limit + '개)' : '')).join(' / '));
    [['메이커', d.maker], ['배송 예정', d.shipPlan], ['배송비', d.shipFee], ['환불 정책', d.refund]].forEach(([k, v]) => { if (String(v || '').trim()) L.push(k + ': ' + String(v).trim()); });
  }
  const pg = shopSecs_(d, site).map(x => String(x.alt || '').trim() ? '[' + (x.sec || '') + '] ' + String(x.alt).trim() : '').filter(Boolean);
  if (pg.length) L.push('[페이지 글 — 이미지 아래 글]\n' + pg.join('\n'));
  return L.join('\n').slice(0, 6000);
}
// 상세 이미지 받기 — 구글 드라이브 이미지는 가로 720px로 줄여서(글자는 읽힘) · 한 장 3MB · 모두 14MB까지
function shopImgs_(d, site) {
  const out = []; let tot = 0;
  shopSecs_(d, site).forEach((x, si) => [x.url].concat(x.more || []).filter(u => /^https:\/\//.test(String(u || ''))).forEach(u => {
    if (tot > 14e6) return;
    let b = null;
    for (const v of (/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(u) ? [u + '=w720', u] : [u])) {
      try { const r = UrlFetchApp.fetch(v, { muteHttpExceptions: true, followRedirects: true }); const ct = String(r.getHeaders()['Content-Type'] || r.getBlob().getContentType() || ''); if (r.getResponseCode() === 200 && /^image\//.test(ct)) { const by = r.getContent(); if (by.length <= 3e6) { b = { mime: ct.split(';')[0], data: Utilities.base64Encode(by), n: by.length }; break; } } } catch (e) {}
    }
    if (b) { tot += b.n; out.push({ si: si, mime: b.mime, data: b.data }); }
  }));
  return out;
}
// Gemini 한 번 부르기 — 모델을 차례로(AI 튜터와 같은 방식) · 답 글 또는 { busy } · 연결 오류는 throw
function shopGem_(body, limitMs) {
  const key = cfg_('GEMINI_KEY').trim(); if (!key) return { nokey: true };
  let last = '', over = false; const T0 = Date.now();
  outer: for (const m of aiModels_()) for (let t = 0; t < 2; t++) {
    if (Date.now() - T0 > (limitMs || 25000)) { over = true; break outer; }
    const res = aiCall_(m, key, body); const code = res.getResponseCode(); const j = parse_(res.getContentText()) || {};
    if (code === 400 || code === 403 || code === 404) { last = m + ' ' + code + ' ' + String(((j.error || {}).message) || '').slice(0, 80); break; }
    if (code >= 500) { over = true; last = m + ' ' + code; if (t === 0) { Utilities.sleep(1200); continue; } break; }
    if (code === 429) { over = true; last = m + ' 429'; break; }
    if (code !== 200) throw new Error('쇼미가 잠깐 답을 못 했어요(' + code + ') — 잠시 뒤 다시 물어봐 주세요');
    const c0 = (j.candidates || [])[0] || {}; const a = ((c0.content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join('').trim();
    if (!a) { last = m + ' 빈 답'; break; }
    return { text: a, cut: c0.finishReason === 'MAX_TOKENS' };
  }
  if (over) return { busy: true };
  throw new Error('쇼미 연결이 안 돼요 — 강사님께 알려 주세요(' + last + ')');
}
function shopRow_(site, team, name) { const v = vals_('shop'); for (let i = 1; i < v.length; i++) if (String(v[i][1]) === team && String(v[i][2]) === name && v[i][3] === site) return { i: i + 1, v: v[i] }; return null; }
// 페이지 읽기(이미지 → 글) + 자주 묻는 답 4개 만들기 → '쇼미' 탭 저장 · 이미 최신이면 그대로
function shopBuild1_(site, team, name, force) {
  const d = shopPage_(site, team, name); const ver = shopImgVer_(d, site), facts = shopFacts_(d, site), fv = shopDigest_(facts);
  const R = shopRow_(site, team, name); let tr = R && String(R.v[4]) === ver ? String(R.v[5] || '') : ''; let pre = R ? parse_(R.v[6]) : null;
  if (tr && pre && pre.v === fv && Array.isArray(pre.a) && pre.a.length === 4 && !force) return { tr: tr, pre: pre.a, fresh: false };
  if (!tr || force) {
    const im = shopImgs_(d, site); const secs = shopSecs_(d, site); const parts = [];
    secs.forEach((x, si) => { parts.push({ text: '[구간 ' + (si + 1) + ' · ' + (x.sec || '') + ']' + (String(x.alt || '').trim() ? '\n[페이지 글] ' + String(x.alt).trim() : '') }); im.filter(g => g.si === si).forEach(g => parts.push({ inlineData: { mimeType: g.mime, data: g.data } })); });
    if (!im.length) tr = '(상세 이미지를 읽지 못했어요 — 페이지 글과 칸 값으로만 답합니다)';
    else {
      parts.push({ text: '위 상세페이지를 구간 순서대로 옮겨 적어 주세요.' });
      const g = shopGem_({ systemInstruction: { parts: [{ text: SHOP_READ_SYS }] }, contents: [{ role: 'user', parts: parts }], generationConfig: { temperature: 0.1, maxOutputTokens: 8192, thinkingConfig: { thinkingLevel: 'low' } } }, 90000);
      if (g.nokey) return { nokey: true }; if (g.busy) return { busy: true };
      tr = g.text.slice(0, 30000);
    }
  }
  const qs = SHOP_Q[site]; const ctx = '[상품 정보]\n' + facts + '\n\n[상세페이지 내용 — 이미지 속 글]\n' + tr;
  const g2 = shopGem_({ systemInstruction: { parts: [{ text: SHOP_SYS }] }, contents: [{ role: 'user', parts: [{ text: ctx + '\n\n아래 질문 4개에 각각 고객에게 답하듯 답해 주세요. 답은 JSON 문자열 배열 하나(답 4개, 질문 순서대로)로만 주세요.\n' + qs.map((q, k) => (k + 1) + '. ' + q).join('\n') }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 8192, responseMimeType: 'application/json', thinkingConfig: { thinkingLevel: 'low' } } }, 60000);
  if (g2.nokey) return { nokey: true }; if (g2.busy) return { busy: true };
  let a = shopArr_(g2.text);
  if (!a) { // 12/16 — 한 번에 4개(JSON)가 안 되면 질문마다 따로 물어 채움(모델이 JSON을 잘라 내거나 다른 모양으로 줄 때)
    a = [];
    for (const q of qs) {
      const g3 = shopGem_({ systemInstruction: { parts: [{ text: SHOP_SYS }] }, contents: [{ role: 'user', parts: [{ text: ctx + '\n\n고객 질문: ' + q }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 2048, thinkingConfig: { thinkingLevel: 'low' } } }, 20000);
      if (g3.nokey) return { nokey: true }; if (g3.busy || !g3.text) break;
      a.push(g3.text);
    }
  }
  if (!Array.isArray(a) || a.length !== 4) throw new Error('쇼미가 자주 묻는 답을 만들지 못했어요 — 다시 눌러 주세요');
  a = a.map(x => String(x || '').replace(/\*\*/g, '').trim().slice(0, 1500));
  const row = [now_(), team, name, site, ver, tr, JSON.stringify({ v: fv, a: a })];
  const R2 = shopRow_(site, team, name); if (R2) sh_('shop').getRange(R2.i, 1, 1, row.length).setValues([row]); else sh_('shop').appendRow(row);
  return { tr: tr, pre: a, fresh: true };
}
// 자주 묻는 답 JSON 읽기 — 배열 4개 · {answers:[…]} · [{answer:…}] · 앞뒤 글이 붙은 경우도 받음(12/16)
function shopArr_(t) {
  t = String(t || '').replace(/^```(json)?|```$/g, '').trim(); let a = null;
  try { a = JSON.parse(t); } catch (e) { const i = t.indexOf('['), j = t.lastIndexOf(']'); if (i >= 0 && j > i) { try { a = JSON.parse(t.slice(i, j + 1)); } catch (e2) {} } }
  if (a && !Array.isArray(a) && typeof a === 'object') a = Object.values(a).find(Array.isArray) || null;
  if (!Array.isArray(a)) return null;
  a = a.map(x => typeof x === 'string' ? x : x && typeof x === 'object' ? String(x.answer || x.a || x.text || Object.values(x).filter(v => typeof v === 'string').pop() || '') : String(x || ''));
  return a.length === 4 && a.every(x => x.trim()) ? a : null;
}
function shopWho_(p) { const w = gWho_(p); if (w.x) throw new Error('쇼미는 대표 상품 페이지에서만 도와드려요'); return w; }
// 쇼미 묻기 — k(0~3) = 자주 묻는 질문(저장된 답 · 횟수 안 셈) · q = 직접 질문(하루 횟수)
function shopAsk_(p) {
  let who; try { who = viewer_(p.token); } catch (e) { throw new Error('쇼미는 우리 반 입장 뒤에 쓸 수 있어요'); }
  const site = site_(p.site), w = shopWho_(p);
  if (who !== '강사' && !rateOpen_() && who !== w.team + '|' + w.name) throw new Error('쇼미는 12/16 개별 심사 때 반 친구 평가와 함께 열려요(내 대표 상품 페이지에서는 미리 써 볼 수 있어요)'); // 12/16 강사 결정: 평가 열기 전에도 내 페이지에서는 쇼미로 미리 점검
  const cache = CacheService.getScriptCache(); const bk = 'shopb:' + site + ':' + w.team + '|' + w.name;
  const ensure = needTr => { // 읽은 내용 · 자주 묻는 답 — 없거나 바뀌었으면 지금 읽음(다른 사람이 읽는 중이면 기다리라고) · 자주 묻는 답은 10분 기억(시트의 긴 글을 매번 안 읽게)
    const d = shopPage_(site, w.team, w.name); const ver = shopImgVer_(d, site), fv = shopDigest_(shopFacts_(d, site)); const pk = 'shopp:' + site + ':' + shopDigest_(w.team + '|' + w.name + '|' + ver + '|' + fv);
    if (!needTr) { const c = parse_(cache.get(pk)); if (Array.isArray(c) && c.length === 4) return { pre: c, d: d }; }
    const R = shopRow_(site, w.team, w.name); const pre = R ? parse_(R.v[6]) : null;
    if (R && String(R.v[4]) === ver && pre && pre.v === fv && Array.isArray(pre.a)) { try { cache.put(pk, JSON.stringify(pre.a), 600); } catch (e) {} return { tr: String(R.v[5] || ''), pre: pre.a, d: d }; }
    if (cache.get(bk)) return { reading: true };
    cache.put(bk, '1', 240); try { const b = shopBuild1_(site, w.team, w.name); if (b.nokey || b.busy) return b; return { tr: b.tr, pre: b.pre, d: d }; } finally { cache.remove(bk); }
  };
  const qs = SHOP_Q[site];
  if (p.k !== undefined && p.k !== null && p.k !== '') {
    const k = +p.k; if (!(k >= 0 && k < 4)) throw new Error('없는 질문입니다');
    const E = ensure(false); if (E.reading || E.nokey || E.busy) return { ok: true, reading: !!E.reading, nokey: !!E.nokey, busy: !!E.busy };
    try { add_('shoplog', [now_(), w.team, w.name, site, who, '[자주] ' + qs[k], '']); } catch (e) {}
    return { ok: true, a: E.pre[k], q: qs[k], cached: true };
  }
  const q = String(p.q || '').trim().slice(0, 300); if (!q) throw new Error('질문을 써 주세요');
  const lim = +cfg_('SHOP_DAILY') || 0; const ck = 'shop:' + today_() + ':' + who; const adm = who === '강사'; const used = +(cache.get(ck) || 0); // 12/11 사용자 결정: 교육생도 횟수 제한 없음(설정 탭 SHOP_DAILY에 숫자를 넣으면 그만큼만)
  if (!adm && lim && used >= lim) return { ok: true, limit: true, lim: lim };
  const E = ensure(true); if (E.reading || E.nokey || E.busy) return { ok: true, reading: !!E.reading, nokey: !!E.nokey, busy: !!E.busy };
  const hist = (Array.isArray(p.hist) ? p.hist : []).slice(-6).map(h => ({ role: h.r === 'a' ? 'model' : 'user', parts: [{ text: String(h.t || '').slice(0, 600) }] }));
  const ctx = '[상품 정보]\n' + shopFacts_(E.d, site) + '\n\n[상세페이지 내용 — 이미지 속 글]\n' + E.tr;
  const contents = [{ role: 'user', parts: [{ text: ctx + '\n\n(위 자료로만 답해 주세요. 준비됐으면 "네"라고만 답하세요.)' }] }, { role: 'model', parts: [{ text: '네' }] }].concat(hist, [{ role: 'user', parts: [{ text: q }] }]);
  const g = shopGem_({ systemInstruction: { parts: [{ text: SHOP_SYS }] }, contents: contents, generationConfig: { temperature: 0.2, maxOutputTokens: 1536, thinkingConfig: { thinkingLevel: 'low' } } }, 25000);
  if (g.nokey) return { ok: true, nokey: true }; if (g.busy) return { ok: true, busy: true };
  const a = g.text.replace(/\*\*/g, '') + (g.cut ? ' …(길어서 잘렸어요)' : '');
  if (!adm && lim) cache.put(ck, String(used + 1), 21600);
  try { add_('shoplog', [now_(), w.team, w.name, site, who, q, a.slice(0, 300)]); } catch (e) {}
  return { ok: true, a: a, left: adm || !lim ? null : lim - used - 1, lim: lim };
}
// 강사 — 갤러리에 올린 대표 상품을 미리 읽어 두기(4분 안에 할 수 있는 만큼 · 화면이 남은 게 없을 때까지 다시 부름) · dry = 현황만
function shopBuild_(p) {
  need_(p.token, 'a');
  const v = vals_('person'); const L = [];
  for (let i = 1; i < v.length; i++) ['store', 'fund'].forEach((s, k) => { if (parse_(v[i][7 + k])) L.push([s, String(v[i][0]), String(v[i][1])]); });
  let S = vals_('shop').slice(1); const ok = x => { try { const d = parse_(v.find(r => String(r[0]) === x[1] && String(r[1]) === x[2])[x[0] === 'store' ? 7 : 8]); const R = S.find(r => String(r[1]) === x[1] && String(r[2]) === x[2] && r[3] === x[0]); const pre = R ? parse_(R[6]) : null; return !!(R && String(R[4]) === shopImgVer_(d, x[0]) && pre && pre.v === shopDigest_(shopFacts_(d, x[0]))); } catch (e) { return false; } };
  let todo = L.filter(x => !ok(x));
  if (p.dry) return { ok: true, total: L.length, left: todo.length };
  const T0 = Date.now(); let done = 0; const errs = [];
  for (const x of todo) {
    if (Date.now() - T0 > 120000) break; // 한 번 부를 때 6분 한도 — 새 페이지는 2분 안에서만 시작(12/16 자주 묻는 답을 질문마다 다시 묻는 경우까지 6분 안)
    try { const b = shopBuild1_(x[0], x[1], x[2]); if (b.nokey) return { ok: true, nokey: true }; if (b.busy) { errs.push(x[1] + '조 ' + x[2] + ' — AI가 바빠 다음에'); break; } done++; } catch (e) { errs.push(x[1] + '조 ' + x[2] + ' ' + (x[0] === 'store' ? 'H-스토어' : 'H-펀딩랩') + ' — ' + String(e.message || e).slice(0, 60)); }
  }
  S = vals_('shop').slice(1);
  return { ok: true, total: L.length, done: done, left: L.filter(x => !ok(x)).length, errs: errs };
}
// 모델 이름 — 설정 탭 GEMINI_MODEL이 있으면 먼저 · 없거나 안 되면 차례로 시도(12/9 AI Studio 화면에 gemini-4-hydrogen 확인)
const AI_MODELS = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-4-hydrogen', 'gemini-flash-latest', 'gemini-3.8-flash', 'gemini-3.6-flash']; // 가벼운(lite) 모델 먼저 — 짧은 질문엔 충분하고 빠름(12/9 flash-latest 72초)
function aiModels_() { const c = cfg_('GEMINI_MODEL').trim(); return [c].concat(AI_MODELS.filter(m => m !== c)).filter(Boolean); }
// 편집기에서 한 번 실행 — 외부 서비스 연결 권한 허용 + 키 확인 + 모델마다 걸린 시간을 재서 가장 빠른 모델을 설정 탭 GEMINI_MODEL에 저장
function testAiTutor() {
  const key = cfg_('GEMINI_KEY').trim(); if (!key) { Logger.log('설정 탭에 GEMINI_KEY 가 없습니다'); return; }
  const T0 = Date.now(); let best = null;
  for (const m of AI_MODELS) {
    if (Date.now() - T0 > 240000) { Logger.log('시간이 오래 걸려 여기서 멈춤(남은 모델은 건너뜀)'); break; }
    const t0 = Date.now(); const res = aiCall_(m, key, { contents: [{ role: 'user', parts: [{ text: 'CTR이 뭐예요? 한 문장으로.' }] }], generationConfig: { maxOutputTokens: 2048, thinkingConfig: { thinkingLevel: 'low' } } });
    const sec = (Date.now() - t0) / 1000; const code = res.getResponseCode(); const j = parse_(res.getContentText()) || {};
    const a = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join('').trim();
    Logger.log(m + ' → ' + code + ' · ' + sec.toFixed(1) + '초' + (code === 200 ? ' · ' + a.slice(0, 80) : ' · ' + String((j.error || {}).message || '').slice(0, 100)));
    if (code === 200 && a && (!best || sec < best.sec)) best = { m: m, sec: sec };
  }
  if (!best) { Logger.log('모두 실패 — 위 오류 내용을 Claude에게 보여 주세요(키는 보이지 않음)'); return; }
  setCfg_('GEMINI_MODEL', best.m);
  Logger.log('가장 빠른 모델: ' + best.m + '(' + best.sec.toFixed(1) + '초) → 설정 탭 GEMINI_MODEL에 저장했어요. AI 튜터가 이 모델을 먼저 씁니다.');
}
function cfg_(k) { const v = vals_('set'); for (const r of v) if (r[0] === k) return String(r[1]); return ''; }
function setCfg_(k, val) { const sh = sh_('set'); const v = sh.getDataRange().getValues(); for (let i = 0; i < v.length; i++) if (v[i][0] === k) { sh.getRange(i + 1, 2).setValue(val); return; } sh.appendRow([k, val, '']); }
function add_(k, row) { sh_(k).appendRow(row); if (RO_MEMO) delete RO_MEMO[k]; }
function count_(k, team) { return sh_(k).getDataRange().getValues().slice(1).filter(r => String(r[1]) === team).length; }
function parse_(s) { if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }
// 시트 시각 → 'yyyy-MM-dd'(시트가 글자를 날짜 값으로 바꿔도 맞게)
// 12/26 시트 시각(날짜 값) → 한국 시각 글자 — Utilities.formatDate는 한 번에 느려서(줄마다 부르면 수 초) 계산으로 바꿈 · 한국은 서머타임 없음(+9시간)
function kst_(v) { const t = v.getTime(); return isNaN(t) ? '' : new Date(t + 32400000).toISOString().slice(0, 19).replace('T', ' '); }
function day_(v) { return v instanceof Date ? kst_(v).slice(0, 10) : String(v || '').slice(0, 10); }
function now_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss'); }
function clip_(s, n) { return String(s || '').replace(/[\r\n\t]/g, ' ').slice(0, n); }
function team_(t) { t = String(t || ''); if (TEAMS.indexOf(t) < 0) throw new Error('조 번호가 맞지 않습니다'); return t; }
function isExtra_(t) { return /^[1-9][ab]$/.test(String(t)); }
function ts_(t, s) { t = team_(t); if (isExtra_(t) && s !== 'store') throw new Error('추가 상품은 H-스토어만 올립니다'); return t; }
function order_(t) { t = String(t); return t === 'ex' ? 9999 : parseInt(t, 10) * 10 + (t.slice(-1) === 'a' ? 1 : t.slice(-1) === 'b' ? 2 : 0); }
function peek_(team) { const v = rows_(); for (let i = 1; i < v.length; i++) if (String(v[i][0]) === team && v[i][1] === 'store') return v[i]; return null; }
function site_(s) { if (s !== 'store' && s !== 'fund') throw new Error('사이트 이름이 맞지 않습니다'); return s; }
// 12/8 매크로 대책 — 기기 표시(브라우저마다 다른 값)를 기록 끝 칸에 남기고, 점수 계산에서만 같은 기기 반복을 1번으로 셈(시트 기록은 지우지 않음)
function dk_(a) { a = String(a || ''); return /^[a-z0-9]{1,13}$/.test(a) ? a : ''; } // 기기 종류(브라우저 · 화면 크기로 만든 짧은 값)
function anon_(a) { a = String(a || ''); return /^[a-z0-9]{8,24}$/.test(a) ? a : ''; }
// 12/9 강사 확인 — 6조 H-스토어에 09:33~09:53 같은 PC에서 새 창 반복으로 들어온 브라우저 28개 · 점수 집계와 의심 활동 표시에서 뺌(방문 · 장바구니 · 알림 · 썸네일 클릭 · 목록 노출 모두)
const BLOCK_DEV = ('0y4giadhmxfedakg,3qwk0tkamxfenj0d,4bf9yy45mxfelvev,4ow51ec2mxfenqvm,5un3haojmxfeqghf,7wc2vbjtmxfeie2z,82plbar7mxfelm65,9j1o20tjmxfeq2tq,d861y1z7mxfen0e8,egsi9wnjmxfevwkq,hjgf2mb5mxfesucl,huwj4dkmmxfewf45,ig2rau4pmxfen9w3,j7fz6ff2mxfelceo,k30y33abmxfezg3k,ljckmh6amxfel03e,ls18zbpqmxfeoxah,nhx2t1zlmxfe9pgf,nl1iwuormxfeoi6j,o0gdh8ogmxfepmc3,oc99gre9mxfeve49,oi7mtuuzmxfekrz8,ot7h565fmxfenzx5,pn6sr30omxfeqt1k,ru830skomxfer71f,rvyt4b9fmxferj9a,sol801otmxfepa0o,suszzagmmxfes0ao' + ',' + /* 4조 12/10 12:57~13:28 새 창 반복 64개(강사 확인 12/10) */ '01f810jxmxh1rxug,0murd9qbmxh1hhld,29x771b2mxh1okgg,2rl1fznrmxh229l8,386ic66vmxh22mi1,3lqit8bvmxh15gyg,3q2c74jbmxh1tswr,41r5zjn2mxh1ass0,4kve3gvxmxh1li3d,4l7d9pgkmxh1j9e4,4wrr0nvzmxh1i1sa,569xapkzmxh1xlxp,6zb6wsh1mxh23b5t,7c2gia16mxh1tgki,870hoyfymxh1vtkr,8z75ee1kmxh1qahw,9d44tax8mxh12612,9djc10uimxh16cfx,9jsejrx8mxh19877,bz693zi9mxh1q7dv,c0spcfiqmxh1gogh,c2pdd6l0mxh184d1,dev0jrpgmxh21l6d,fj5toh9gmxh1gmyx,gftz3svxmxfdq9h0,ggz2op06mxh1swe2,gni0t1fwmxh1gg81,gwid6dc7mxh1jmn5,gyxxmsutmxh1bdwo,hzvfc817mxh1q9hh,ij4mhobzmxh18o4z,itbbi0jbmxh16x9o,jisbnk87mxh1a2ek,jw7khxagmxh1shvy,k6bszxqbmxh149nu,kflilldrmxh12xo0,kotgapowmxh1kpbq,md5po0uemxh1nul7,mwtsp844mxh1y7i1,ns72czo1mxh20cnw,ot72q8c0mxh1r6r9,pd8rw9onmxh1h1g4,pg9penpumxh1m537,q93m8mgzmxh1xn6s,rhw8w2t4mxh10o5v,rw1ywu56mxh11ol1,s4ybtvv9mxh21d8g,swlxdm45mxh1kd5x,tqcidkaqmxh1hisz,trnmivsvmxh12jsq,tzz5xlxrmxh1iob3,v4b1inhlmxh1o3xj,v9daua5gmxh1m2dq,wn9tbxo0mxh1zl3u,wqsk7gdjmxh1x6vf,wsy56623mxh14sx1,x07iwb72mxh1p6jh,x4wtjm7ymxh114cs,xz9rsirlmxh13ggt,xzoc550amxh10788,ylmm5ymkmxh1g67e,ys1e4t2mmxh1y0qf,yxgtvhp1mxh17mgl,yzo45ssgmxh20lk2' + ',' + /* 12/9~11 반복 접속 296개(A조 36 · B조 174 · C조 38 · D조 48 = 1조 · 6조 · 2조 · 4조 · 강사 확인 12/14) */ '02xhalmlmxikwto7,03cdpfhqmxhb16oa,03e6qhqmmxidixtm,0afb9f6amxgskqgf,0fapqp0jmxhb0axk,0hwqap6cmxiacjs7,0hygby5qmxi0vm35,0vboqh67mxfxycjc,10qd5xsqmxil59k4,16jsbio9mxi0wfmk,1h4ee3wfmxil1426,1m92j4shmxhyvzof,1nvsh0o2mxiktsv4,1qli93u2mxhybcxw,1v1hdl3qmxh9a0jo,1yp1y4f7mxil3grh,2b1q2zuemxhatg9a,2e3lbvoamxikvy7v,2fcp3f3emxhaby8y,2okrpicnmxfwk5h3,2pruxrzomxhg9hxg,2ws76zfsmxhaovbh,2xymyafcmxh7e03x,32p9nu65mxfxxwb9,3icao7eamxgsbj2f,4099b9vdmxgvixvv,422p4d9pmxhas3f1,42wh3b3jmxgvhz3e,4e3y86chmxgsb7v5,4gn3utr2mxfwhrye,4khqid3zmxgsc3qx,4t5wh6cbmxikzpq6,54o9k27pmxi9m6ly,55pal5btmxi88zaw,5b653vh4mxgsi15e,5erv3z0mmxhyqmag,5g79tjtumxgs6jwb,5hxr1kj6mxil3uo0,5q83ylz6mxi9r9gy,5rb8sbxdmxha87ul,60nwe3iomxil32yg,64paylr9mxh85a48,6d97g0fkmxh2clm1,6m7ctm2ymxgshpuo,6qviev19mxfxy4rm,6zftjisfmxia8ttk,709hjsp6mxhavfen,72bam87hmxgry1p0,7kg6ff14mxil5mo4,7mh7sbszmxh7q5q2,7r3b6vm1mxi9l0h1,7ugkvcz6mxil0ppl,7vmeyztimxgsd1gr,7wk4y2fmmxgyidj8,84fjnwtlmxil4uo9,881sog0dmxhztdy4,8dhgtvxemxfxyeza,8gq4rb4fmxil1usb,8hca520rmxh8xpba,8mf579xnmxil3e6h,8q4g136mmxikr4ii,8rwp2zz7mxha96s9,8szs3icbmxh9ebgx,99vth2smmxh2d87v,9ahamn8emxgsuep3,9apsskmimxgs9mmj,9bvihtzemxgshfnf,9nh50djzmxi0veyp,9pd74emnmxiahyq0,9q189mpimxi0w7lh,9yyutx7imxiab165,af5hc80imxgs8ykw,afta3shfmxgymqnr,ag9jod3umxharo9e,ah240zlsmxfwlk9g,b5kz08zlmxi0wg6w,bgycvljmmxfxp6oj,bjm7fls8mxhyxl4e,bmere42nmxil2l2c,bqg4h1glmxiaiig8,bwbnfpkzmxidkfq0,c0huho2omxi9k1jx,c49m3rhimxi9o40z,c9kx10ljmxikuf85,ccyizqe7mxhysbgu,cd1wqi1tmxil2216,cdfwqf5fmxi9nlub,cdu1yq1umxiaa2yn,cdzn1otamxil4bdv,ce81zx4umxikzkt4,cep9pkzemxgs87mo,cev1dncdmxikwyhl,ch41q97lmxil69zt,d2m9cnhimxgvv64f,d2xb2pxdmxi88h4d,d5za3am1mxhzjxa9,dj0dnt69mxiah2ux,dmcyttr8mxil0lkj,douwy455mxi9oim4,dpx2ut2umxgs64tw,dupcl99dmxgs7k2e,dw97lp9fmxikof79,e1hpq9x9mxi0xwb5,enjf1jwimxh2g7ae,eq52ffb1mxgyhq0t,eru17w7vmxgyh8kc,f5kfv0s6mxh7gg43,flugzb21mxikrv0m,frefbiqvmxhfz2x0,ft1sikebmxh82rda,fw2njok8mxh9dbk5,fxyo9yc3mxh7jd5e,fz9fsvr9mxikxdu4,g1t81g81mxgyji6n,ga60kgxkmxh25sfa,gcm1ndb5mxfwmxeh,giw4aq7qmxikxd0j,gn1qabezmxh884x3,guuybwkbmxgvmrad,gypgmmeamxil06vf,h6g41vjlmxgs8nsw,h85nokmemxgvlc94,h9ov35m4mxi9i20b,hamck4rbmxil08t6,hawhevxpmxikzq4o,hor1y3grmxfwjeh2,ht4d3u5cmxfwcq6k,hv9h3f98mxikyfcw,i8q3e338mxiksqp7,iedeyuz5mxh7hdgp,ig9ispn6mxi0whcj,ihyw09psmxhau9up,ii7yqm4jmxhat065,iisct64kmxgschck,irbe3myjmxikxafs,isam7k5gmxfwnm5k,isol0o8fmxhayr31,itwce9enmxil2z59,iv4e8rurmxhyqg62,iveai2bqmxil0x42,iybl49mimxiaedrx,izk6rluhmxhaapn0,j350bz20mxfwdbg7,j5br14onmxfxvlji,j6ti9vwsmxikxu3p,j8y7ueb1mxhb0rib,jc1uimi8mxhb1lhl,je6lz6romxhatw9v,jfdyir05mxhasg9a,jjtamt86mxhaw4bo,jkcxocqmmxikqjor,jm8h617gmxhzth9l,jmsb1113mxil1bfz,jq1zdm2ymxgvihsj,jte8zaqlmxh822t1,jusb2vzjmxhaly2s,jy4n22edmxil02no,k251w124mxi9tjed,k2txciuqmxikrdrv,k4uv7gywmxi5q27e,k9akw2b0mxfxy0l4,kcwfab1imxh2829o,khnky5hrmxhzt8h4,kjjpriwimxgsld73,l1ac6qvxmxil6xd7,l8xmjf9bmxhzt7j9,l8y80n50mxhar1di,lezjaqkrmxia7sp9,lf40erodmxikw7w0,lgrd1lpnmxikvbyl,lhhzmu8hmxgvm0xt,lv3vx95mmxil2znm,lv88fhyxmxi9kf8g,lvu82wlvmxi0vpwm,m1f8q2aimxh8wrd0,mhstfli2mxh7rytl,mi5zs22tmxh277qp,mih927ytmxh9nkph,mjfopf8omxh8wz84,mkh9h4tnmxha8nh6,mm9el0x5mxfweqw7,mojzye7qmxhztbya,msoskxpzmxh86fwc,mu475xccmxikuzj8,n1kiktv3mxgvblui,n3jgz6k6mxikwlor,nbucs1c7mxhfmjl1,nftxmtdemxiks9va,njqfxtnomxiknp4m,np64xridmxiac3ya,nre1cd1jmxi9qpis,ns4xel9wmxh7n21c,o45n83ifmxikz0fi,o49fvve2mxh28g2w,o5um1yprmxiktarp,oofavc4ymxhauurr,oxyhtjbtmxh26qfq,oylkdehfmxhama1y,p2m1b33hmxhzt6rx,petcqdvemxh26cfx,phi8fv5jmxikz4a0,plnghrwcmxikyfch,pq8pavofmxi0wfy3,ptu3ipbcmxiaamq2,puf47nl6mxgyi43u,pv7mcda8mxidjban,pwgy0w7dmxi9lga2,pwjhgo1omxfwgpxf,q6k0q469mxi9ltcw,q7wyiuqfmxhz4p5s,qa3dld6gmxhamtad,qah6byyimxi0wgab,qazo7gkkmxil0kke,qbep2rakmxfwma8p,qguw2mrumxhapoze,qmlpcu28mxil64g4,qn4z70l8mxgvjdy7,qn5mguhxmxia8asa,qtvgrydwmxh2agw2,qxwya9qfmxh8y3cw,qz58f3hemxgsib34,r6fydilsmxil42nq,rm2updtkmxgvh6ev,rx41q5r2mxgyim0c,rxrcr4bqmxgsl2bb,s7n9555vmxha9p64,sbraxi80mxil2ijt,ser7pjdgmxh25amc,siupv95wmxiadmus,spe421a7mxiabnkq,sqt6rq6umxhb20le,sr4ykpskmxhayx77,st94w5z9mxgsikvx,t4j2y908mxgykqpx,t4sq5gbfmxhajjph,t87ysvhsmxidjrl4,tauk2lnnmxi0usjo,tb567dn7mxhztad7,tfcag5lymxgvktdp,thx44nnlmxikug12,tvd1piywmxhazvae,u6k47qpomxil281g,u7hmslw7mxiagqp3,uaon13y6mxfxy9qs,ub1zgyfnmxfxwwmk,uebrt1vzmxhysaj6,uhge9a0nmxhakgr2,ul7o0fkomxh9eiti,uvwrxv5rmxh9n7ti,v50j6lmvmxil0ez7,v8nmetulmxh2hrff,vdm0n3jemxgyiy1j,vlifnnxxmxh7faro,vo54v6semxikvfhp,vq1jzek4mxi9q1ba,vqv122ltmxh7orwc,vs2884gpmxhztfqf,vu0pfl7mmxil1c7b,vwzfka0hmxhybs73,w0heyu9cmxh291zi,w1upzucmmxikz2w7,w4oiu9ckmxia61c0,w5y7jz5rmxfwill5,wcas8ynbmxh8yfvu,wmyl67n9mxfwpbby,x00xxb49mxgsur2u,x01ay3dkmxhyij62,x25bs91pmxh7pbau,xfkefv50mxia6qlv,xiekhozkmxgscraf,xk89hhc5mxi9pd3o,xzik5z6emxil6kdp,y44u6zlemxhakwnc,y4ub2w8rmxiafdyl,y7qp2ztlmxhao3c2,y8vaz2nxmxh83oqa,ybkeyyeumxhyxmdg,ydbcfk8pmxh8xdmu,yegzf9nemxi9n6ek,yf7q53tcmxhazgka,yhw1h92qmxfwayq3,ykkmkt9qmxh7csrs,ylapvvnimxgyl1pj,ylmo73y5mxfwdvi8,ym3ztqpimxikzdmy,yt3rax5qmxh84sg0,yz40wttlmxh27oy7,z5j4ghfnmxfwkutv,zd3gyogzmxhalj0i,zegre9pzmxfxyhdb,zgs4gyqbmxh9af1p,zh7f8r9tmxh9dv9s,zhpwpxmdmxi0wgb2,zkzd6kvbmxiag9fn,zlh02yc7mxfw8jcx,ztneql14mxh7noux' + ',' + /* 12/14 강사 확인 — 공개 기준(한 조에만 · 같은 순서 · 1분 안 5대 또는 10분 안 8대, 기기 종류는 안 따짐)으로 12/9~12/14 전체 다시 적용 · 새로 걸린 51개(4조 12/10 7 · 6조 12/10 10 · 1조 12/14 새벽 34) */ '03s5q2c3mxgxmoys,1m2yj9u8mxm3kw6t,4ttmhdpmmxmdmatp,6rr776armxm52pnm,7blgduw0mxmdmb6e,81uwlv48mxm3ndea,8znm49oymxm3nu6n,9117zrezmxm3n5lk,9j0k0jbymxilais9,9v5f5gmomxh26x63,awas8cw6mxgxkadz,b0xs1rwmmxm3klcp,bcrkykf7mxmdmnb5,bm2g1s34mxh25vib,bryvntykmxmdmafl,c27ojbugmxh2cno2,ceb5s4jsmxm3kjwv,djpjxbyemxh7khmh,dp3983d1mxm3n9pv,eidadkmymxm528tz,fjtxv9c5mxm52g0o,g212hohjmxmdmcgm,gwn72bgimxh24op3,hb1bmgynmxm52too,hzmzpe8emxm3kg4g,i89u908vmxh2g1b9,l62q9zlkmxh2b80c,lnvkl2q2mxm51gwx,lo69abf1mxgxm3yz,m0dwy6demxm51quc,mcirvli0mxgxnrsu,n82lo15ymxm3n7u8,nwek9g4jmxgxrutj,nzk51y9emxm52b92,owxu5g8tmxmdm1qv,qiyiyflimxmdml6y,qltz6i5imxm51n98,qmg0ikdcmxm3ku6r,qzfk1b3wmxgxisr8,rz1xj35pmxm3kx8m,sxz7b19xmxh28vf9,tujpivt2mxmdmdy2,u02l4sf6mxmdmd5g,uvmize44mxm3nsnr,vqa3v22kmxmdmp7j,w0lr3m2tmxmdmdbk,xd2sihdimxgxllac,yl9t7hftmxgxhcpp,ywhk1e9dmxm51uwz,z1yp1qcnmxmdme76,zlia9il5mxm52m1l').split(',');
const BLOCK_SET = BLOCK_DEV.reduce((m, d) => { if (d) m[d] = 1; return m; }, {}); // 12/14 빠르게 찾기(목록이 400개를 넘어 줄마다 indexOf 하면 느림 · 내용은 BLOCK_DEV와 같음)
function blockedHard_(dev) { return !!BLOCK_SET[String(dev || '').replace(/^f:/, '')]; }
function blocked_(dev) { const d = String(dev || '').replace(/^f:/, ''); if (!d) return false; return !!BLOCK_SET[d] || !!holdSet_()[d]; }
/* ---------- 자동 보류(12/12 사용자 "배포하자") — 반복 접속 의심 브라우저는 들어오는 즉시 집계에서 빼 둠 · 기록은 그대로 · 강사가 풀거나(설정 HOLD_OK) 확인 뒤 BLOCK_DEV로 확정
 * 대상: HOLD_FROM 뒤에 처음 본 이름 없는 브라우저(f:) · 한 조(조 페이지 + 그 조원 개인 페이지)에만 접속 · 기록 40개 이하
 * 묶음(12/14 강사 확인 — 공개 기준과 같게): 같은 조 · 같은 순서(방문 · 장바구니 · 알림 · 개인 반응을 처음 6단계까지)로 움직인 브라우저를 처음 본 시각이 1분 안에 5대 이상 또는 10분 안에 8대 이상 → 그 창에 든 브라우저 모두 보류 · 기기 종류는 안 따짐 */
const HOLD_FROM = Date.UTC(2026, 11, 11, 15, 0, 0); // 2026-12-12 00:00 KST — 그 전 기록은 12/14 강사 확인으로 따로 처리
let HOLD_MEMO = null;
function holdCalc_() {
  const D = {}; const base = t => String(t || '').replace(/[ab]$/, '');
  const add = (dev, at, team, lab) => { dev = String(dev || ''); if (!dev || dev.indexOf('|') >= 0 || /조$/.test(dev) || dev === '강사') return; dev = dev.replace(/^f:/, ''); if (!dev || BLOCK_SET[dev]) return; const t = tms_(at); const o = D[dev] = D[dev] || { first: t, ev: [], teams: {}, n: 0 }; if (t && (!o.first || t < o.first)) o.first = t; o.ev.push([t || 0, lab]); if (team) o.teams[team] = 1; o.n++; };
  vals_('visit').slice(1).forEach(r => add(r[4], r[0], base(r[1]), 'V' + String(r[2]).slice(0, 1)));
  vals_('cart').slice(1).forEach(r => add(r[6], r[0], base(r[1]), 'C'));
  vals_('alarm').slice(1).forEach(r => add(r[5], r[0], base(r[1]), 'L'));
  vals_('preact').slice(1).forEach(r => { if (String(r[5]).indexOf('f:') === 0) add(r[5], r[0], base(r[1]), 'P' + String(r[4]).slice(0, 2)); });
  const G = {};
  Object.keys(D).forEach(d => { const o = D[d]; const tk = Object.keys(o.teams); if (tk.length !== 1 || o.n > 40 || !o.first || o.first < HOLD_FROM) return; const sig = []; o.ev.sort((a, b) => a[0] - b[0]).forEach(e => { if (sig[sig.length - 1] !== e[1]) sig.push(e[1]); }); const k = tk[0] + '@' + sig.slice(0, 6).join('>'); (G[k] = G[k] || []).push([o.first, d]); });
  const held = {}, groups = []; const ok = String(cfg_('HOLD_OK') || '').split(',').map(x => x.trim()).filter(Boolean);
  Object.keys(G).forEach(k => { const L = G[k].sort((a, b) => a[0] - b[0]); const mark = {};
    for (let j = 0, i1 = 0, i10 = 0; j < L.length; j++) { while (L[j][0] - L[i1][0] > 60000) i1++; while (L[j][0] - L[i10][0] > 600000) i10++; if (j - i1 + 1 >= 5) for (let x = i1; x <= j; x++) mark[x] = 1; if (j - i10 + 1 >= 8) for (let x = i10; x <= j; x++) mark[x] = 1; }
    const idx = Object.keys(mark).map(Number).sort((a, b) => a - b); if (!idx.length) return;
    let cur = null; idx.forEach(x => { if (!cur || L[x][0] - L[cur[cur.length - 1]][0] > 600000) { cur = []; groups.push({ key: k, at: L[x][0], idx: cur, L: L }); } cur.push(x); }); });
  const out = groups.map(g => { const id = g.key + '@' + Utilities.formatDate(new Date(g.at), 'Asia/Seoul', 'MMddHHmm'); const off = ok.indexOf(id) >= 0; const devs = g.idx.map(x => g.L[x][1]); if (!off) devs.forEach(d => { held[d] = 1; });
    return { id: id, team: g.key.split('@')[0], n: devs.length, from: Utilities.formatDate(new Date(g.L[g.idx[0]][0]), 'Asia/Seoul', 'MM/dd HH:mm:ss'), to: Utilities.formatDate(new Date(g.L[g.idx[g.idx.length - 1]][0]), 'Asia/Seoul', 'MM/dd HH:mm:ss'), released: off }; });
  return { held: held, groups: out };
}
function holdAll_() { if (HOLD_MEMO) return HOLD_MEMO; let c = null; try { c = CacheService.getScriptCache(); } catch (e) { return (HOLD_MEMO = { held: {}, groups: [] }); } try { const v = c.get('hold1'); if (v) return (HOLD_MEMO = JSON.parse(v)); } catch (e) {} let r = { held: {}, groups: [] }; try { r = holdCalc_(); } catch (e) {} try { const s = JSON.stringify(r); if (s.length < 95000) c.put('hold1', s, 900); } catch (e) {} return (HOLD_MEMO = r); }
function holdSet_() { return holdAll_().held; }
function once_() { const m = {}; return (dev, key) => { dev = String(dev || ''); if (blocked_(dev)) return false; if (!dev) return true; const k = dev + '#' + key; if (m[k]) return false; m[k] = 1; return true; }; } // 기기 표시 없는 옛 기록은 그대로 셈
function floodFlags_() { // 의심 활동(12/8 보강) — 같은 기기 종류(브라우저 · 화면 크기 같음)의 처음 보는 브라우저(기록 3번 이하)가 한 페이지에 10분 안에 20개 이상 → 한 사람이 새 창을 반복한 흔적 · 단톡방 지인은 기기가 제각각이라 안 걸림 · 기기 종류가 없는 옛 기록은 판단하지 않음
  const inR = t => { const d = day_(t); return d >= PRES_FROM && d <= PQ_TO; };
  const dev = x => String(x || '').replace(/^f:/, ''), cnt = {}, ev = [];
  const take = (name, di, ki, tf) => sh_(name).getDataRange().getValues().slice(1).forEach(r => { const d = dev(r[di]); if (!d || d.indexOf('|') >= 0 || !inR(r[0]) || blocked_(d)) return; cnt[d] = (cnt[d] || 0) + 1; const t = tf ? tf(r) : '', k = String(r[ki] || ''); if (t && k) ev.push([t + '#' + k, d, tms_(r[0])]); });
  take('visit', 4, 5, r => 'T:' + String(r[1]).replace(/[ab]$/, '')); take('cart', 6, 7); take('alarm', 5, 6); take('lclick', 4, 5); take('lview', 3, 4);
  take('preact', 5, 7, r => String(r[4]) === 'visit' && (r[3] === 'store' || r[3] === 'fund') ? 'P:' + r[1] + '|' + r[2] : '');
  const by = {}; ev.forEach(e => { if (cnt[e[1]] <= 3) (by[e[0]] = by[e[0]] || []).push(e); });
  const out = { teams: {}, persons: {} };
  Object.keys(by).forEach(key => { const L = by[key].sort((a, b) => a[2] - b[2]); let best = null; for (let i = 0, j = 0; j < L.length; j++) { while (L[j][2] - L[i][2] > 600000) i++; const n = {}; for (let x = i; x <= j; x++) n[L[x][1]] = 1; const c = Object.keys(n).length; if (c >= 20 && (!best || c > best.n)) best = { n: c, at: Utilities.formatDate(new Date(L[i][2]), 'Asia/Seoul', 'MM/dd HH:mm') }; }
    if (!best) return; const k = key.split('#')[0]; const box = k.indexOf('T:') === 0 ? out.teams : out.persons, id = k.slice(2); if (!box[id] || box[id].n < best.n) box[id] = best; });
  return out;
}
function ch_(c) { c = String(c || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20); return c || '직접'; }

/* ==========================================================================
 * 12/24 리뉴얼 — 카테고리 매장 8개 · 기획전(팀 · 개인) · 구좌 신청 · 편성 투표 · 검색 · 바로 구매
 * 기록은 지우지 않음(취소 · 고침은 칸에 시각만 남김) · 반복 접속 제외 기준(blocked_)은 그대로
 * ========================================================================== */
const RN_STORES = ['', '스킨케어', '메이크업·향', '식품', '침구·욕실·주방', '리빙·문화', '패션 잡화·액세서리', '패션 의류', '디지털·가전']; // 12/19 강사 결정: 리빙·수납 → 리빙·문화(여행 · 공연 상품 포함) · 가전·디지털 → 디지털·가전 · 여행·티켓 탭 없음
// 운영팀 명단(12/16 배치도 · 강사가 준 이미지) — 이름이 다르게 저장된 사람은 강사 화면 '운영팀 배정'에서 고름
const RN_ROSTER = {
  1: ['서고은', '김라은', '장예연', '박채린', '김명준', '안보림'],
  2: ['강해인', '이광훈', '박지은', '서강민', '김효진', '성은진', '최수현'],
  3: ['오희원', '황동준', '이아현', '이상현', '이수민', '김민서'],
  4: ['임다혜', '허예찬', '강문기', '신승학'],
  5: ['구민주', '김영범', '김효주', '신재민', '김소현', '이승빈'],
  6: ['신동윤', '유다솜', '장수빈', '박지영', '길현수', '김재훈'],
  7: ['남윤진', '전준범', '최정아', '어순규', '엄민경', '강준호', '김한성'],
  8: ['김민수', '이명현', '송재혁', '김영서'],
};
// 상품 → 매장 처음 배정(상품명 낱말) — 강사 화면 '매장 배정'에서 상품마다 바꿀 수 있음(시트 '매장배정'이 먼저)
const RN_RULES = [
  [4, /라클렛|전기그릴|도시락/], // 12/22 강사 결정: 그릴 · 도시락통은 먹는 것이 아니라 주방 → 침구·욕실·주방
  [5, /떡지순례/], // 12/22 강사 결정: 떡지순례는 여행 상품 → 리빙·문화(식품은 먹는 것만)
  [1, /라로슈포제|시카플라스트|판테놀|폼클렌징|클렌징|트리트먼트|선세럼|세럼|토너|핸드 ?앤 ?립|퍼퓸 핸드|핸드크림|로션|크림|앰플|에센스|마스크팩|클렌저/],
  [2, /팔레트|립 ?글로이|립밤|립스틱|틴트|마스카라|아이섀도|섀도우|블러셔|쿠션|파운데이션|향수|퍼퓸|디퓨저|탈취제|캔들|네일/],
  [3, /구미|갈비|파스타|순대|국밥|밀키트|땅콩버터|떡국|고구마|선물세트|과자|커피|김치|호두|견과|바나나|만두|유자차|닭가슴살|닭안심|제육|굴소스|시즈닝|스낵/],
  [4, /수건|타월|욕조|머그|컵|베개|이불|침구|접시|냄비|프라이팬|무드등|핫팩|보온대|푸드워머/],
  [5, /셔틀|후쿠오카|여행|숙박|항공|투어|공연|티켓|보풀|빗자루|빈백|소파|달력|액자|정리함|오거나이저|FLOAT EDGE|행거|수납|선반|화분|식충식물|틸란드시아/i],
  [6, /장갑|브레이슬릿|팔찌|염주|목걸이|반지|폰 ?케이스|Phone Case|파우치|가방|지갑|디스커버리|브릭|모자|양말|머플러|스카프|펜던트|워치|시계/i],
  [7, /재킷|자켓|JACKET|후디|데님|501|드로즈|팬티|슬랙스|바지|셔츠|니트|코트|패딩/i],
  [8, /음식물처리기|더플렌더|게이밍|PC|본체|노트북|장스탠드|LED|조명|에어프라이어|멀티쿠커|SNOWMAN8|충전|이어폰|가습기/i],
  // 12/28 강사 결정: 미배정 줄이기 — 맨 뒤에 붙여서 이미 위 단어로 정해진 상품은 그대로(위에서 못 찾은 상품만 여기서 정함)
  [3, /소스|칩|견과|넛츠|닭가슴살|닭안심|제육|돈까스|만두|소시지|라면|국수|콩담백면|두유|우유|요거트|젤리|초콜릿|쿠키|시리얼|그래놀라|단백질|프로틴|쌀|잡곡|한우|한돈|삼겹|과일|사과|귤|딸기|샐러드|떡|빵|간식|음료|주스|생수|차 세트|티백|꿀|잼|참기름|양념|시즈닝|스낵|햄|베이컨|육포|식품/],
  [4, /워머|보온|텀블러|보틀|도마|수저|칼 세트|식기|밀폐용기|주방|욕실|샤워|칫솔|매트/],
];
const RN_SLOTS = { tab: { n: 8, votes: 3, label: '상단 탭' }, main: { n: 8, votes: 1, label: '메인 배너' }, quick: { n: 10, votes: 5, label: '퀵메뉴' }, band: { n: 12, votes: 3, label: '띠배너' }, rec: { n: 4, votes: 3, label: '추천 검색어' }, theme1: { n: 10, votes: 3, label: '하단 테마 1' }, theme2: { n: 10, votes: 3, label: '하단 테마 2' }, theme3: { n: 10, votes: 3, label: '하단 테마 3' }, popup: { n: 4, votes: 3, label: '홈 팝업' }, push: { n: 8, votes: 3, label: '푸시 알림' } }; // 12/28 홈 팝업(4장 — 공동 순위) · 푸시 알림(상단 탭마다 1개)
const RN_APPLY = ['quick', 'band', 'rec', 'theme1', 'theme2', 'theme3', 'popup', 'push'];
const RN_THEMES = { theme1: ['🎅 산타가 몰래 베껴 간 연말 선물 리스트', '고르기 어려운 선물, 여기서 끝내요'], theme2: ['🔥 작심삼일은 그만, 이번엔 작심 365일', '새해 결심, 도구부터 바꾸면 오래가요'], theme3: ['🧣 패딩 지퍼 끝까지 올린 날, 필요한 건 이거', '손끝 발끝까지 데워 줄 겨울템'] };
const RN_DISP = ['2026-12-17', '2026-12-23']; // 첫 진열 순서 = 이 기간 실적(22일차 예고 그대로)

function rnRoute_(p) {
  const a = p.action;
  if (a === 'rnHome') return Object.assign({ ok: true }, cjson_('rn:home', 20, rnHomeData_));
  if (a === 'rnProds') return { ok: true, items: rnProdsPub_(), stores: RN_STORES, bundles: rnBundlesPub_() };
  if (a === 'rnPromo') return rnPromoView_(p);
  if (a === 'rnPromoRel') return rnPromoRel_(p);
  if (a === 'rnRank') return Object.assign({ ok: true }, rnRankData_());
  if (a === 'rnPc') { const who = viewerAny_(p.token, p.anon); const id = String(p.id || '').slice(0, 20), k = String(p.k || '').slice(0, 60); if (id && k) add_('rpc', [now_(), id, k, who, dk_(p.dk), ch_(p.ch)]); return { ok: true }; }
  if (a === 'rnPromos') { const S = rnState_(); const sord = {}; [1, 2, 3, 4, 5, 6, 7, 8].forEach(n => { sord[n] = (S['sord' + n] || {}).order || []; }); return { ok: true, items: rnPromosPub_(), order: rnTabOrder_(), sord: sord, vis: rnPromoVisitors_() }; }
  if (a === 'rnPv') { const who = viewerAny_(p.token, p.anon); const id = String(p.id || '').slice(0, 20); const src = String(p.src || '').replace(/[^a-z0-9]/g, '').slice(0, 10) || 'direct'; add_('rpv', [now_(), id, src, who, dk_(p.dk), ch_(p.ch)]); return { ok: true }; }
  if (a === 'rnImp') { const who = viewerAny_(p.token, p.anon); const ids = (Array.isArray(p.ids) ? p.ids : []).map(x => String(x).slice(0, 20)).filter(Boolean).slice(0, 80); if (ids.length) add_('rimp', [now_(), String(p.at || 'tab').slice(0, 10), who, ids.join(',')]); return { ok: true }; }
  if (a === 'rnSearch') { const who = viewerAny_(p.token, p.anon); const q = clip_(String(p.q || '').trim(), 30); if (q) add_('rsearch', [now_(), q, Math.max(0, Math.min(999, +p.n || 0)), who, dk_(p.dk)]); return { ok: true }; }
  if (a === 'rnBuy') return rnBuy_(p);
  if (a === 'rnBv') { const who = viewerAny_(p.token, p.anon); add_('rbv', [now_(), String(p.id || '').slice(0, 20), String(p.k || '').slice(0, 80), who]); return { ok: true }; }
  // 교육생(나로 입장)
  if (a === 'rnMe') return rnMe_(p.token);
  if (a === 'rnPromoSave') return rnPromoSave_(p);
  if (a === 'rnApply') return rnApply_(p);
  if (a === 'rnVoteInfo') return rnVoteInfo_(p);
  if (a === 'rnVote') return rnVote_(p);
  if (a === 'rnMemo') return rnMemo_(p);
  if (a === 'rnMemoDone') return rnMemoDone_(p);
  if (a === 'rnShopAdmin') return rnShopAdmin_(p);
  if (a === 'rnQStat') { try { viewer_(p.token); } catch (e) { throw new Error('교육생 · 강사만 볼 수 있어요 — 입장해 주세요'); } const rg = ['today', '7d', 'all'].indexOf(p.range) >= 0 ? p.range : '7d'; return Object.assign({ ok: true }, cbig_('rn:qs:' + rg, 120, () => rnQStat_(rg))); }
  if (a === 'rnShopOrder') return rnShopOrder_(p);
  if (a === 'rnMainPick') { const w = rnWho_(p.token); const id = String(p.id || ''); if (id !== 'T' + w.team && id !== 'T' + w.team + '-2') throw new Error('우리 팀 기획전만 고를 수 있어요'); rnPut_('mainpick' + w.team, { id: id, by: w.key, at: now_() }); rnClear_(); return { ok: true, id: id }; }
  if (a === 'rnBundleSave') return rnBundleSave_(p);
  if (a === 'rnBundleDel') return rnBundleDel_(p);
  if (a === 'rnReview') return rnReview_(p);
  if (a === 'rnXlInfo') return rnXlInfo_(p);
  if (a === 'rnAwardMe') return rnAwardMe_(p);
  if (a === 'rnXlData') return rnXlData_(p);
  if (a === 'rnXlAns') return rnXlAns_(p);
  // 강사
  if (a === 'rnAdmin') { need_(p.token, 'a'); return rnAdminData_(); }
  if (a === 'rnAdmSec') { need_(p.token, 'a'); return rnAdmSec_(p); }
  if (a === 'rnXlFreeze') { need_(p.token, 'a'); return rnXlFreeze_(); }
  if (a === 'rnAwardAdmin') { need_(p.token, 'a'); return rnAwardAdmin_(); }
  if (a === 'rnAwardSet') { need_(p.token, 'a'); return rnAwardSet_(p); }
  if (a === 'rnAwardOpen') { need_(p.token, 'a'); setCfg_('AWARD_OPEN', p.on === 'Y' ? 'Y' : ''); return { ok: true }; }
  if (a === 'rnXlAdmin') { need_(p.token, 'a'); return rnXlAdmin_(); }
  if (a === 'rnAdmDev') { need_(p.token, 'a'); return rnAdmDev_(p); }
  if (a === 'rnAdmKick') { need_(p.token, 'a'); setCfg_('ADMIN_GEN', String((+cfg_('ADMIN_GEN') || 0) + 1)); return { ok: true }; }
  if (a === 'rnExport') { need_(p.token, 'a'); return rnExport_(p); }
  if (a === 'rnSetTeam') { need_(p.token, 'a'); return rnSetKV_('rteam', String(p.key || ''), String(p.team || ''), /^[1-8]?$/); }
  if (a === 'rnSetShop') { need_(p.token, 'a'); const rr = rnSetKV_('rshop', String(p.k || ''), String(p.store || ''), /^[0-8]?$/); rnProdsStale_(); return rr; }
  if (a === 'rnOn') { need_(p.token, 'a'); setCfg_('RN_ON', p.on === 'Y' ? 'Y' : ''); rnClear_(); add_('log', [now_(), p.on === 'Y' ? '리뉴얼 홈 켜기' : '리뉴얼 홈 끄기', '', '']); return { ok: true, on: p.on === 'Y' }; }
  if (a === 'rnRound') { need_(p.token, 'a'); return rnRound_(p); }
  if (a === 'rnLadder') { need_(p.token, 'a'); return rnLadder_(); }
  if (a === 'rnAuto') { need_(p.token, 'a'); rnPut_('auto', { on: p.on === 'Y', at: now_() }); rnClear_(); return { ok: true }; }
  if (a === 'rnHideQ') { need_(p.token, 'a'); const q = rnNorm_(p.q); const L = String(cfg_('RN_HIDE_Q') || '').split(',').filter(x => x && x !== q); if (p.on === 'Y' && q) L.push(q); setCfg_('RN_HIDE_Q', L.join(',')); rnClear_(); return { ok: true }; }
  throw new Error('알 수 없는 요청');
}
/* ---------- 12/27 엑셀 미션(12/30 · 31) ----------
   강사가 '미션 데이터 고정'을 누르면 그 순간의 실적(12/24~)을 드라이브에 저장 → 반 전체가 같은 파일을 받고, 정답은 고정본으로 자동 계산
   수준별 3단계(★ 10점 · ★★ 20점 · ★★★ 30점) · 한 미션 3번까지 · 첫 번째에 맞히면 만점, 두 · 세 번째에 맞히면 절반 */
function xlT_(S, n) { const s = S.find(x => x.name === n); if (!s) return []; return s.rows.map(r => { const o = {}; s.head.forEach((h, i) => { o[h] = r[i]; }); return o; }); }
function xlTop_(m) { const ks = Object.keys(m); if (!ks.length) return []; const mx = Math.max.apply(null, ks.map(k => m[k])); return ks.filter(k => m[k] === mx); }
function xlSum_(L, key, val) { const m = {}; L.forEach(o => { const k = String(o[key]); if (!k) return; m[k] = (m[k] || 0) + (val ? (+o[val] || 0) : 1); }); return m; }
function xlR1_(v) { return Math.round(v * 10) / 10; }
function xlMyTeam_(S, w, col) { const r = xlT_(S, '팀별 성과').find(o => String(o['운영팀']) === '운영' + w.team + '팀'); return r && r[col] !== undefined ? [+r[col] || 0] : []; } // 12/31 내 운영팀 줄
function xlMyVisit_(S, w) { return xlT_(S, '기획전 유입 기록').filter(o => String(o['운영팀']) === '운영' + w.team + '팀'); }
const XL_M = [
  // 12/30 15:00 하루온 손풀기를 사이트에서 답 맞춰 보기(사용자 '배점 없이' · 파일과 사이트를 오가며 헷갈려서) — lv 0 · 점수 없음 · 횟수 제한 없음 · 하루온 실습 파일 기준(고정본과 무관한 고정 답)
  { id: 'h1', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[4교시 첫걸음] 현대H몰 주문은 몇 건인가요?', hint: '채널 필터 → 현대H몰 → 매출액 드래그 → 오른쪽 아래 개수', unit: '건', f: S => [101] },
  { id: 'h2', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[4교시 첫걸음] 현대H몰 매출 합계는 얼마인가요?', hint: '같은 필터 그대로 → 오른쪽 아래 합계', unit: '원', f: S => [3472100] },
  { id: 'h3', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[4교시 첫걸음] 11월 주문은 몇 건인가요?', hint: '채널 필터 해제 → 월 필터 → 11 → 개수', unit: '건', f: S => [207] },
  { id: 'h4', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[5교시 ★★] 도시락 카테고리 매출 합계는?', hint: '마우스: 카테고리 필터 → 합계 / 함수: SUMIF(카테고리 열, "도시락", 매출액 열)', unit: '원', f: S => [2547700] },
  { id: 'h5', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[5교시 ★★] 쿠팡 주문의 평균 금액은? (소수 첫째 자리)', hint: '마우스: 채널 필터 → 평균 / 함수: AVERAGEIF → ROUND(…, 1)', unit: '원', dec: 1, f: S => [35427.3] },
  { id: 'h6', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[5교시 ★★] 2개 이상 산 주문의 평균 금액은? (소수 첫째 자리)', hint: '마우스: 수량 필터(1 빼기) → 평균 / 함수: AVERAGEIF(수량 열, ">=2", 매출액 열)', unit: '원', dec: 1, f: S => [55708.8] },
  { id: 'h7', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[6교시 ★★★] 카테고리별 매출 2위는?', hint: '이름 목록(카테고리 5개) + SUMIF → 내림차순', unit: '', txt: 1, f: S => ['도시락'] },
  { id: 'h8', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[6교시 ★★★] 현대H몰 주문 비율은? (%, 소수 첫째 자리)', hint: 'COUNTIF ÷ COUNTA × 100 → ROUND(…, 1)', unit: '%', dec: 1, f: S => [18.7] },
  { id: 'h9', day: '12/30', lv: 0, sh: '하루온 정제본', q: '[6교시 ★★★ · 도전] 11월 쿠팡 매출 합계는?', hint: 'SUMIFS(매출액, 월, 11, 채널, "쿠팡") — 덱 부록 참고', unit: '원', f: S => [2206000] },
  { id: 'h10', day: '12/30', lv: 0, sh: '하루온 VLOOKUP', q: '[7교시 VLOOKUP] HK-06은 무슨 상품인가요?', hint: 'VLOOKUP 시트 H6 = HK-06 → I6 =VLOOKUP(H6, $B$6:$F$13, 2, 0)', unit: '', txt: 1, f: S => ['하루온 선물 세트(텀블러+머그)', '하루온 선물 세트', '선물 세트(텀블러+머그)', '선물 세트'] },
  { id: 'h11', day: '12/30', lv: 0, sh: '하루온 VLOOKUP', q: '[7교시 VLOOKUP] HK-06의 판매가는?', hint: 'J6 — 같은 식에서 열 번호만 4', unit: '원', f: S => [42900] },
  { id: 'h12', day: '12/30', lv: 0, sh: '하루온 VLOOKUP', q: '[7교시 VLOOKUP] 발주서 4줄의 발주 금액 합계는?', hint: 'J11 원가 VLOOKUP(5번째 열) → K11 = 수량 × 원가 → 채우기 → K15 합계', unit: '원', f: S => [302500] },
  { id: 'a1', day: '12/30', lv: 1, sh: '상품', q: '상품 시트에 상품은 모두 몇 개인가요?', hint: 'COUNTA — 상품 이름 칸 개수(제목 줄 빼고)', unit: '개', f: S => [xlT_(S, '상품').length] },
  { id: 'a2', day: '12/30', lv: 1, sh: '상품', q: '판매가가 가장 비싼 상품의 판매가는 얼마인가요?', hint: 'MAX(판매가 열) 또는 판매가 내림차순 정렬', unit: '원', f: S => [Math.max.apply(null, xlT_(S, '상품').map(o => +o['판매가'] || 0))] },
  { id: 'a3', day: '12/30', lv: 1, sh: '검색어', q: '검색어 시트에서 결과가 0개였던 실패 검색어는 몇 개인가요?', hint: "필터로 '실패' 열만 보기 또는 COUNTIF(실패 열, \"실패*\")", unit: '개', f: S => [xlT_(S, '검색어').filter(o => String(o['실패'])).length] },
  { id: 'a4', day: '12/30', lv: 2, sh: '기획전 성과', q: '개인 기획전의 유입을 모두 더하면 몇인가요?', hint: 'SUMIF(종류 열, "개인", 유입 열)', unit: '명', f: S => [xlT_(S, '기획전 성과').filter(o => o['종류'] === '개인').reduce((a, o) => a + (+o['유입(일 단위 순방문)'] || 0), 0)] },
  { id: 'a5', day: '12/30', lv: 2, sh: '상품', q: '할인 중인 상품(할인율이 0보다 큰 상품)의 평균 할인율은? (소수 첫째 자리까지)', hint: 'AVERAGEIF(할인율 열, ">0") → 소수 첫째 자리 반올림', unit: '%', dec: 1, f: S => { const L = xlT_(S, '상품').filter(o => +o['할인율(%)'] > 0); return L.length ? [xlR1_(L.reduce((a, o) => a + (+o['할인율(%)']), 0) / L.length)] : [0]; } },
  { id: 'a6', day: '12/30', lv: 2, sh: '기획전 성과', q: '유입이 가장 많은 기획전의 이름은 무엇인가요?', hint: '유입 내림차순 정렬 → 맨 위 · 또는 MAX → 그 값으로 필터', unit: '', txt: 1, f: S => { const m = {}; xlT_(S, '기획전 성과').forEach(o => { m[o['기획전']] = Math.max(m[o['기획전']] || 0, +o['유입(일 단위 순방문)'] || 0); }); return xlTop_(m); } },
  { id: 'a7', day: '12/30', lv: 3, sh: '기획전 성과', q: '운영팀별로 기획전 유입을 더했을 때 가장 큰 운영팀은? (예: 운영3팀)', hint: '운영팀 이름 8개를 따로 쓰고 SUMIF(운영팀 열, 운영팀, 유입 열)', unit: '', txt: 1, f: S => xlTop_(xlSum_(xlT_(S, '기획전 성과'), '운영팀', '유입(일 단위 순방문)')) },
  { id: 'a8', day: '12/30', lv: 3, sh: '상품', q: '매장별로 장바구니와 찜을 모두 더했을 때 가장 큰 매장은? (예: 식품)', hint: '도움 열 = 장바구니 + 찜 → SUMIF(매장 열, 매장, 도움 열)', unit: '', txt: 1, f: S => { const m = {}; xlT_(S, '상품').forEach(o => { const k = String(o['매장']); m[k] = (m[k] || 0) + (+o['장바구니(누적)'] || 0) + (+o['찜(누적)'] || 0); }); return xlTop_(m); } },
  { id: 'a9', day: '12/30', lv: 3, sh: '기획전 유입 기록', q: "기획전 유입 기록에서 '메인 배너'로 들어온 유입은 전체의 몇 %인가요? (소수 첫째 자리까지)", hint: 'COUNTIF(유입 구좌 열, "메인 배너") ÷ COUNTA(유입 구좌 열) × 100', unit: '%', dec: 1, f: S => { const L = xlT_(S, '기획전 유입 기록'); return [L.length ? xlR1_(L.filter(o => o['유입 구좌'] === '메인 배너').length / L.length * 100) : 0]; } },
  // 12/30 15:50 7교시 VLOOKUP — H-마켓 데이터로(사용자 '우리 데이터로 VLOOKUP 문제') · lv 5 · 문제당 10점 · 잠금 없음
  { id: 'v1', day: '12/30', lv: 5, sh: '기획전 유입 기록', q: "기획전 유입 기록 시트 2행(받은 그대로 맨 위 줄) 기획전은 상품이 몇 개인가요?", hint: "VLOOKUP(C2, '기획전 성과'!A:G, 6, 0) — 기획전 성과 6번째 열 = 상품 수", unit: '개', f: S => { const V = xlT_(S, '기획전 유입 기록'); if (!V.length) return []; const P = xlT_(S, '기획전 성과').find(o => String(o['기획전']) === String(V[0]['기획전'])); return P ? [+P['상품 수'] || 0] : []; } },
  { id: 'v2', day: '12/30', lv: 5, sh: '기획전 유입 기록', q: '기획전 유입 기록 시트 맨 아래 줄(마지막 행) 기획전의 유입(일 단위 순방문)은 몇 명인가요?', hint: "맨 아래 줄 C열 기획전 → VLOOKUP(그 칸, '기획전 성과'!A:G, 7, 0) · Ctrl+↓로 맨 아래", unit: '명', f: S => { const V = xlT_(S, '기획전 유입 기록'); if (!V.length) return []; const P = xlT_(S, '기획전 성과').find(o => String(o['기획전']) === String(V[V.length - 1]['기획전'])); return P ? [+P['유입(일 단위 순방문)'] || 0] : []; } },
  { id: 'v3', day: '12/30', lv: 5, sh: '검색어(일별)', q: "검색어(일별) 시트 2행 검색어는 '검색어' 시트(전체 기간)에서 찾은 사람이 몇 명인가요?", hint: "VLOOKUP(B2, '검색어'!A:F, 3, 0) — 검색어 시트 3번째 열 = 찾은 사람", unit: '명', f: S => { const D = xlT_(S, '검색어(일별)'); if (!D.length) return []; const Q = xlT_(S, '검색어').find(o => String(o['검색어']) === String(D[0]['검색어'])); return Q ? [+Q['찾은 사람'] || 0] : []; } },
  // 12/29 도전(빠른 교육생용 · ★★★ 3문제를 다 낸 뒤 열림 · 문제당 10점 보너스) — 사용자 12/29 '보너스 10점 · ★★★ 다 낸 뒤 · 12/30 · 31 둘 다'
  { id: 'c1', day: '12/30', lv: 4, sh: '상품', q: '할인 중이면서(할인율이 0보다 큼) 찜이 1개 이상인 상품은 몇 개인가요?', hint: 'COUNTIFS(할인율 열, ">0", 찜 열, ">=1") — 조건 두 개를 함께 세기', unit: '개', f: S => [xlT_(S, '상품').filter(o => +o['할인율(%)'] > 0 && +o['찜(누적)'] >= 1).length] },
  { id: 'c2', day: '12/30', lv: 4, sh: '상품', q: '할인 중인 상품(할인율이 0보다 큼) 가운데 판매가가 3만 원 이상인 상품의 장바구니를 모두 더하면 몇인가요?', hint: 'SUMIFS(장바구니 열, 할인율 열, ">0", 판매가 열, ">=30000") — 더할 범위가 맨 앞', unit: '', f: S => [xlT_(S, '상품').filter(o => +o['할인율(%)'] > 0 && +o['판매가'] >= 30000).reduce((a, o) => a + (+o['장바구니(누적)'] || 0), 0)] },
  { id: 'c3', day: '12/30', lv: 4, sh: '기획전 유입 기록', q: '기획전 유입 기록 시트에는 \'만든 사람\'이 없습니다. 받은 그대로 맨 위 줄(2행) 기획전을 만든 사람은? (팀 기획전이면 예: 운영3팀)', hint: 'VLOOKUP(2행 기획전 칸, \'기획전 성과\' 시트 A:E, 5, 0) — 기획전 성과 시트 5번째 열 = 만든 사람', unit: '', txt: 1, f: S => { const V = xlT_(S, '기획전 유입 기록'); if (!V.length) return []; const n = String(V[0]['기획전']); const P = xlT_(S, '기획전 성과').find(o => String(o['기획전']) === n); return P && P['만든 사람'] ? [String(P['만든 사람'])] : []; } }, // 12/30 c3 = VLOOKUP(7교시) — 다른 표에서 찾아 붙이기
  // 12/30 14:50 도전 추가(사용자 '빠른 교육생 · 8교시 내용 중심') — 8교시 검색어 · 구좌 클릭률 · 근거표(홈 구좌 · 우리 매장 탭)를 미리 숫자로
  { id: 'c4', day: '12/30', lv: 4, sh: '검색어', q: "결과가 0개였던 검색어(실패 열 = '실패(결과 0)') 가운데 찾은 사람이 가장 많은 검색어는? (여럿이면 그중 하나)", hint: '실패 열 필터 → 찾은 사람 내림차순 정렬 → 맨 위 · 8교시 검색어', unit: '', txt: 1, f: S => { const L = xlT_(S, '검색어').filter(o => String(o['실패'] || '') !== ''); const m = {}; L.forEach(o => { m[String(o['검색어'])] = +o['찾은 사람'] || 0; }); return xlTop_(m); } },
  { id: 'c5', day: '12/30', lv: 4, sh: '구좌 클릭률', q: '홈 구좌 7개(메인 배너~홈 팝업) 가운데 클릭률이 가장 낮은 구좌는? (같으면 모두 정답) — 2차 편성 근거표의 바꿈 1순위', hint: '클릭률(%) 열 오름차순 정렬 → 맨 위 · 푸시 알림 줄은 빼기', unit: '', txt: 1, f: S => { const L = xlT_(S, '구좌 클릭률').filter(o => !/^푸시/.test(String(o['구좌']))); if (!L.length) return []; const mn = Math.min.apply(null, L.map(o => +o['클릭률(%)'] || 0)); return L.filter(o => (+o['클릭률(%)'] || 0) === mn).map(o => String(o['구좌'])); } },
  { id: 'c6', day: '12/30', lv: 4, sh: '구좌 클릭률', q: '홈 구좌 7개 클릭률(%)의 평균은? (소수 첫째 자리까지 · 예: 12.3)', hint: '=ROUND(AVERAGE(클릭률 7칸), 1) · 푸시 알림 줄은 빼기', unit: '%', dec: 1, f: S => { const L = xlT_(S, '구좌 클릭률').filter(o => !/^푸시/.test(String(o['구좌']))); if (!L.length) return []; const a = L.reduce((s, o) => s + (+o['클릭률(%)'] || 0), 0) / L.length; return [Math.round(a * 10) / 10]; } },
  { id: 'c7', day: '12/30', lv: 4, sh: '기획전 성과', q: "'매장 탭' 열(우리 매장 화면 맨 위 배너로 들어온 사람)을 매장별로 더하면 가장 큰 매장은? (같으면 모두 정답)", hint: '피벗 행 = 매장 · 값 = 매장 탭 합계 → 1위(또는 SUMIF) · 8교시 우리 매장 탭 근거표', unit: '', txt: 1, f: S => xlTop_(xlSum_(xlT_(S, '기획전 성과'), '매장', '매장 탭')) },
  // 12/30 22:40 사용자 — 12/31 1교시 하루온 피벗을 자유롭게 해 본 뒤 사이트에서 답 맞춰 보기(교안에 별도 실습 시트 없음) · lv 0 · 점수 없음 · 몇 번이든 · 교안 13~16쪽에 나온 숫자와 겹치지 않게
  { id: 'p1', day: '12/31', lv: 0, sh: '하루온 정제본', q: '[1교시 피벗] 수량을 더했을 때 가장 많이 팔린 상품은?', hint: '행 = 상품명 · 값 = 수량(합계) → 내림차순 정렬 맨 위 · 값이 개수로 나오면 값 필드 설정 → 합계', unit: '', txt: 1, f: S => ['하루온 텀블러 500ml 화이트', '텀블러 500ml 화이트', '하루온 텀블러 화이트', '텀블러 화이트'] },
  { id: 'p2', day: '12/31', lv: 0, sh: '하루온 정제본', q: '[1교시 피벗] 현대H몰에서 팔린 수량 합계는? (주문 건수 아님)', hint: '행 = 채널 · 값 = 수량 → 값 필드 설정이 합계인지 확인(개수 101과 다름)', unit: '개', f: S => [129] },
  { id: 'p3', day: '12/31', lv: 0, sh: '하루온 정제본', q: '[1교시 피벗] 10월 머그 카테고리 매출 합계는?', hint: '행 = 카테고리 · 열 = 월 · 값 = 매출액 합계 → 머그 줄 · 10월 칸', unit: '원', f: S => [381600] },
  { id: 'p4', day: '12/31', lv: 0, sh: '하루온 정제본', q: '[1교시 피벗] 11월만 보면 매출 2위 카테고리는?', hint: '필터 = 월(11만 체크) · 행 = 카테고리 · 값 = 매출액 → 내림차순 2위', unit: '', txt: 1, f: S => ['세트'] },
  { id: 'p5', day: '12/31', lv: 0, sh: '하루온 정제본', q: '[1교시 피벗] 주문 1건당 평균 매출이 가장 높은 달의 평균 금액은? (소수 첫째 자리)', hint: '행 = 월 · 값 = 매출액 → 값 필드 설정 → 평균 → 가장 큰 달', unit: '원', dec: 1, f: S => [35418.8] },
  // 12/30 21시 사용자 확정(25일차 세션 요청) — 12/31 미션 = '우리 매장 성과 보고서' 숫자 확인 · 정답은 교육생마다 자기 운영팀 · 자기 이름 기준(me: 1 → 고정본 데이터로 그때그때 계산)
  { id: 'b1', day: '12/31', lv: 1, me: 1, sh: '팀별 성과', q: '[숫자 요약] 우리 운영팀의 기획전 수는?', hint: "성과 찾기 시트 노란 칸에서 우리 팀 → =VLOOKUP($A$6, '팀별 성과'!$A$2:$I$9, 3, 0)", unit: '개', f: (S, w) => xlMyTeam_(S, w, '기획전 수') },
  { id: 'b2', day: '12/31', lv: 1, me: 1, sh: '팀별 성과', q: '[숫자 요약] 우리 운영팀의 기획전 유입은?', hint: '같은 식에서 열 번호만 4(기획전 유입)', unit: '명', f: (S, w) => xlMyTeam_(S, w, '기획전 유입') },
  { id: 'b3', day: '12/31', lv: 1, me: 1, sh: '팀별 성과', q: '[숫자 요약] 우리 운영팀(매장)의 상품 수는?', hint: '같은 식에서 열 번호만 5(상품 수)', unit: '개', f: (S, w) => xlMyTeam_(S, w, '상품 수') },
  { id: 'b4', day: '12/31', lv: 2, me: 1, sh: '개인별 성과', q: '[팀원별 기여] 내 개인 기획전 유입은?', hint: "성과 찾기 시트 노란 칸에서 내 이름 → =VLOOKUP($A$12, '개인별 성과'!$A$2:$G$47, 3, 0) · 범위 끝 줄 번호는 받은 파일 기준", unit: '명', f: (S, w) => { const r = xlT_(S, '개인별 성과').find(o => String(o['이름']) === awName_(w.key || ('|' + w.name)) && String(o['운영팀']) === '운영' + w.team + '팀'); return r ? [+r['개인 기획전 유입'] || 0] : []; } },
  { id: 'b5', day: '12/31', lv: 2, me: 1, sh: '기획전 유입 기록', q: '[손님은 어디서] 우리 운영팀 유입 1위 구좌는? (같으면 모두 정답)', hint: '피벗 필터 = 운영팀(우리 팀) · 행 = 유입 구좌 · 값 = 개수 → 내림차순 맨 위', unit: '', txt: 1, f: (S, w) => xlTop_(xlSum_(xlMyVisit_(S, w), '유입 구좌')) },
  { id: 'b6', day: '12/31', lv: 2, me: 1, sh: '기획전 유입 기록', q: "[손님은 어디서] 우리 운영팀 유입이 가장 많은 날짜는? (답은 '월/일', 예: 12/30)", hint: '피벗 필터 = 운영팀(우리 팀) · 행 = 날짜 · 값 = 개수 → 내림차순 맨 위', unit: '', date: 1, f: (S, w) => xlTop_(xlSum_(xlMyVisit_(S, w), '날짜')) },
  { id: 'b7', day: '12/31', lv: 3, me: 1, sh: '팀별 성과', q: '[숫자 요약] 우리 운영팀의 장바구니 + 찜은?', hint: '성과 찾기에서 장바구니(6번째 열) · 찜(7번째 열)을 각각 VLOOKUP → 두 칸 더하기', unit: '', f: (S, w) => { const a = xlMyTeam_(S, w, '장바구니'), b = xlMyTeam_(S, w, '찜'); return a.length && b.length ? [a[0] + b[0]] : []; } },
  { id: 'b8', day: '12/31', lv: 3, me: 1, sh: '개인별 성과', q: '[팀원별 기여] 우리 팀원 중 개인 기획전 유입 1위는? (이름 · 같으면 모두 정답)', hint: '개인별 성과 시트 → 운영팀 필터(우리 팀) → 개인 기획전 유입 내림차순 → 맨 위', unit: '', txt: 1, f: (S, w) => { const m = {}; xlT_(S, '개인별 성과').filter(o => String(o['운영팀']) === '운영' + w.team + '팀').forEach(o => { m[String(o['이름'])] = +o['개인 기획전 유입'] || 0; }); return xlTop_(m); } },
  { id: 'b9', day: '12/31', lv: 3, me: 1, sh: '기획전 유입 기록', q: '[손님은 어디서] 우리 운영팀 유입 가운데 1위 구좌의 비율은? (%, 소수 첫째 자리까지)', hint: '피벗(우리 팀) 1위 구좌 개수 ÷ 총합계 × 100 → ROUND(…, 1)', unit: '%', dec: 1, f: (S, w) => { const L = xlMyVisit_(S, w); if (!L.length) return []; const m = xlSum_(L, '유입 구좌'); const mx = Math.max.apply(null, Object.keys(m).map(k => m[k])); return [xlR1_(mx / L.length * 100)]; } },
  // 12/29 도전 — 피벗 두 칸(행 + 열 · 필터)
  { id: 'd1', day: '12/31', lv: 4, sh: '기획전 성과', q: '피벗 행 = 매장, 열 = 종류(팀 · 개인), 값 = 유입 합계로 놓으면, 개인 기획전 유입이 가장 큰 매장은?', hint: '행 = 매장, 열 = 종류, 값 = 유입(일 단위 순방문) 합계 → 개인 열에서 1위', unit: '', txt: 1, f: S => xlTop_(xlSum_(xlT_(S, '기획전 성과').filter(o => o['종류'] === '개인'), '매장', '유입(일 단위 순방문)')) },
  { id: 'd2', day: '12/31', lv: 4, sh: '기획전 유입 기록', q: '피벗 필터 = 날짜(12/30만), 행 = 유입 구좌, 값 = 개수로 놓으면, 12/30에 유입이 가장 많은 구좌는?', hint: '필터 칸에 날짜 → 12/30만 체크 · 행 = 유입 구좌 · 값 = 개수 → 내림차순 1위', unit: '', txt: 1, f: S => xlTop_(xlSum_(xlT_(S, '기획전 유입 기록').filter(o => String(o['날짜']).slice(0, 10) === '2026-12-30'), '유입 구좌')) },
  { id: 'd3', day: '12/31', lv: 4, sh: '기획전 유입 기록', q: "피벗 행 = 운영팀, 열 = 유입 구좌, 값 = 개수로 놓으면, '띠배너'로 들어온 유입이 가장 많은 운영팀은? (예: 운영3팀)", hint: '행 = 운영팀 · 열 = 유입 구좌 · 값 = 개수 → 띠배너 열에서 1위', unit: '', txt: 1, f: S => xlTop_(xlSum_(xlT_(S, '기획전 유입 기록').filter(o => o['유입 구좌'] === '띠배너'), '운영팀')) }
];
const XL_PT = { 0: 0, 1: 10, 2: 20, 3: 30, 4: 10, 5: 10 }; // 5 = 7교시 VLOOKUP(H-마켓 데이터) // 4 = 도전(보너스) · 0 = 하루온 연습(12/30 · 점수 없음 · 횟수 제한 없음)
// 12/29 도전은 그날 ★★★ 미션을 모두 낸 뒤(맞힘 또는 3번 다 씀) 열림
function xlUnlock_(mine, day) { return XL_M.filter(x => x.day === day && x.lv === 3).every(x => { const o = (mine || {})[x.id]; return !!o && (o.ok || o.tries >= 3); }); }
// 고정본에 정답이 없는 미션(고정 뒤에 더한 미션)은 고정본 데이터로 바로 계산
function xlAns_(s, m, w) { if (!s) return []; if (m.me) { if (!w || !w.team) return []; try { return m.f(s.sheets, w).map(v => String(v)); } catch (e) { return []; } } if (s.ans && s.ans[m.id]) return s.ans[m.id]; try { return m.f(s.sheets).map(v => String(v)); } catch (e) { return []; } } // 12/31 me 미션 = 사람마다 정답
function xlSnap_() { const id = cfg_('XL_SNAP'); if (!id) return null; return cbig_('xl:snap:' + id, 21600, () => JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString())); }
function rnXlFreeze_() {
  const x = rnExport_({ from: '2026-12-24' });
  const ans = {}; XL_M.forEach(m => { if (m.me) return; let a = []; try { a = m.f(x.sheets); } catch (e) { a = []; } ans[m.id] = a.map(v => String(v)); });
  const snap = { at: now_(), sheets: x.sheets, ans: ans };
  const f = DriveApp.getFolderById(cfg_('DRIVE_FOLDER_ID')).createFile(Utilities.newBlob(JSON.stringify(snap), 'application/json', 'H-market_excel_' + snap.at.replace(/[^0-9]/g, '').slice(0, 12) + '.json'));
  setCfg_('XL_SNAP', f.getId()); setCfg_('XL_AT', snap.at);
  return { ok: true, at: snap.at, rows: x.sheets.map(t => t.name + ' ' + t.rows.length).join(' · '), ans: ans };
}
function xlNorm_(v) { return String(v == null ? '' : v).toLowerCase().replace(/[\s·・.,"'“”‘’]/g, ''); }
function xlDate_(v) { const m = String(v || '').match(/(\d{1,2})\s*[\/\-.월]\s*(\d{1,2})\s*일?\s*$/); return m ? (+m[1]) + '/' + (+m[2]) : ''; }
function xlCheck_(m, got, ans) {
  if (!ans || !ans.length) return false;
  if (m.date) { const g = xlDate_(got); return !!g && ans.some(a => xlDate_(a) === g); }
  if (m.txt) { const g = xlNorm_(got); return !!g && ans.some(a => xlNorm_(a) === g || ('운영' + g + '팀') === xlNorm_(a)); }
  const n = parseFloat(String(got || '').replace(/[,\s원개명%시]/g, '')); if (isNaN(n)) return false;
  return ans.some(a => Math.abs(+a - n) <= (m.dec ? 0.051 : 0.0001));
}
function xlRows_() { return vals_('rxl').slice(1).map(r => ({ at: r[0], who: String(r[1]), id: String(r[2]), got: String(r[3]), ok: String(r[4]) === 'O', snap: String(r[5]) })); }
function xlScore_(rows) { // 사람 → { 미션: { ok, tries, pt, at } } · 맞힌 뒤의 답은 셈하지 않음
  const P = {}; rows.forEach(r => { const o = (P[r.who] = P[r.who] || {}); const m = (o[r.id] = o[r.id] || { ok: false, tries: 0, pt: 0, at: '' }); if (m.ok) return; m.tries++; if (r.ok) { m.ok = true; const mm = XL_M.find(x => x.id === r.id); const lv = mm ? mm.lv : 1; m.pt = m.tries === 1 ? XL_PT[lv] : XL_PT[lv] / 2; m.at = fmtT_(r.at); } });
  return P;
}
function xlTotal_(o) { let pt = 0, n = 0; Object.keys(o || {}).forEach(k => { const mm = XL_M.find(x => x.id === k); if (o[k].ok && !(mm && mm.lv === 0)) { pt += o[k].pt; n++; } }); return { pt: pt, n: n }; } // 하루온 연습은 셈하지 않음
function xlEnd_(m) { const d = m.day.replace('/', ''), v = cfg_('XL_END_' + d).trim(); return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(v) ? v : '2026-' + m.day.replace('/', '-') + (m.day === '12/31' ? ' 16:50' : ' 12:00'); } // 12/30 밤 — 12/31 기본 마감 16:50(8교시 시상식 전) // 12/28 미션 마감 = 그날 점심(12:00) — 설정 탭 XL_END_1230 / XL_END_1231에 'yyyy-MM-dd HH:mm'으로 바꿀 수 있음
function xlNow_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'); }
function xlOpen_(m) { return (cfg_('XL_EARLY') === 'Y' || today_() >= '2026-' + m.day.replace('/', '-')) && xlNow_() < xlEnd_(m); } // 12/28 그 수업일(KST)부터 점심 마감 전까지 답 입력 — XL_EARLY=Y면 시작일만 앞당김
function xlClosed_(m) { return xlNow_() >= xlEnd_(m); }
function rnXlInfo_(p) { // 12/29 강사는 교육생 화면을 미리 보기(답 제출은 안 됨)
  const w = tok_(p.token) === 'a' ? { key: '강사', name: '강사(미리 보기)' } : rnWho_(p.token); const P = xlScore_(xlRows_()); const mine = P[w.key] || {};
  const board = Object.keys(P).map(k => Object.assign({ name: k.split('|')[1] || k }, xlTotal_(P[k]))).filter(x => x.pt > 0).sort((a, b) => b.pt - a.pt || b.n - a.n).slice(0, 10);
  const s0 = xlSnap_(); return { ok: true, at: s0 ? String(s0.at) : '', missions: XL_M.map(m => { const lk = m.lv === 4 && w.key !== '강사' && !xlUnlock_(mine, m.day); return { id: m.id, day: m.day, lv: m.lv, sh: lk ? '' : m.sh, q: lk ? '' : m.q, hint: lk ? '' : m.hint, unit: m.unit, pt: XL_PT[m.lv], locked: lk, open: xlOpen_(m), closed: xlClosed_(m), end: xlEnd_(m).slice(11) }; }), mine: mine, total: xlTotal_(mine), board: board, me: w.name };
}
function rnXlData_(p) {
  let name = ''; const k = tok_(p.token); if (k !== 'a') name = rnWho_(p.token).name;
  const s = xlSnap_(); if (!s) throw new Error('아직 미션 데이터가 고정되지 않았어요 — 강사가 고정하면 받을 수 있어요');
  return { ok: true, at: s.at, me: name, sheets: s.sheets };
}
function rnXlAns_(p) {
  const w = rnWho_(p.token); const m = XL_M.find(x => x.id === String(p.id || '')); if (!m) throw new Error('없는 미션입니다');
  if (xlClosed_(m)) throw new Error(m.day + ' 미션은 ' + xlEnd_(m).slice(11) + '에 마감했어요');
  if (!xlOpen_(m)) throw new Error(m.day + ' 수업일에 열리는 미션이에요');
  const s = xlSnap_(); if (!s) throw new Error('아직 미션 데이터가 고정되지 않았어요');
  const got = clip_(String(p.ans || '').trim(), 60); if (!got) throw new Error('답을 넣어 주세요');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const myAll = xlScore_(xlRows_())[w.key] || {}; const cur = myAll[m.id] || { ok: false, tries: 0 };
    if (m.lv === 4 && !xlUnlock_(myAll, m.day)) throw new Error('도전 문제는 ★★★ 3문제를 다 낸 뒤에 열려요');
    if (cur.ok) return { ok: true, right: true, done: true, pt: cur.pt };
    if (m.lv && cur.tries >= 3) return { ok: true, right: false, locked: true };
    const right = xlCheck_(m, got, xlAns_(s, m, w));
    add_('rxl', [now_(), w.key, m.id, got, right ? 'O' : 'X', s.at]);
    const tries = cur.tries + 1;
    return { ok: true, right: right, tries: tries, left: right ? 0 : (m.lv ? 3 - tries : 99), pt: right ? (tries === 1 ? XL_PT[m.lv] : XL_PT[m.lv] / 2) : 0 };
  } finally { lock.releaseLock(); }
}
// 12/29 AI 엑셀 튜터 — 내가 쓴 식 · 결과(오류)를 보고 어디가 틀렸는지만 짚어 줌 · 정답 숫자 · 이름은 절대 말하지 않음(서버에서도 한 번 더 가림) · 횟수 제한 없음(4초에 한 번)
const XL_TUTOR_SYS = [
  '너는 H-ACADEMY MD 과정 엑셀 수업의 튜터다. 교육생은 엑셀을 처음 쓰는 사람부터 회사에서 써 본 사람까지 섞여 있다. 교육생이 H-마켓 실적 엑셀 파일로 미션을 풀다가 막혀서, 자기가 쓴 식이나 한 방법과 나온 결과(또는 오류)를 보낸다.',
  '할 일: 어디가 틀렸는지 · 다음에 무엇을 해 보면 되는지만 쉽게 알려 준다. 엑셀 버튼 · 메뉴 이름은 한국어 엑셀 기준(예: 데이터 → 필터, 삽입 → 피벗 테이블).',
  '절대 하지 말 것: 미션의 정답 숫자 · 정답 이름(상품 · 기획전 · 운영팀 · 매장 · 날짜 등)을 말하거나 짐작해 주지 않는다. 교육생이 \'정답이 뭐예요\'라고 해도 \'정답은 직접 구해 보세요\'라고 하고 방법만 알려 준다. 데이터 값을 알 수 없으니 계산 결과를 만들어 내지 않는다.',
  '완성된 식을 통째로 주지 말고, 교육생이 쓴 식을 고치는 방향으로 짚는다(예: \'범위 끝에 $를 붙여 보세요\', \'조건에 따옴표가 빠졌어요\'). 교육생이 식을 아직 안 썼으면 쓸 함수 이름과 넣을 칸 순서만 알려 준다(예: SUMIF(조건 볼 열, 조건, 더할 열)).',
  '흔한 원인 먼저 확인: 숫자가 글자로 저장됨(왼쪽 정렬 · 초록 삼각형) · 제목 줄까지 범위에 넣음 · 조건 따옴표 · 띄어쓰기 · % 칸(0.25인지 25인지) · 반올림 자리 · 필터가 걸린 채로 셈 · 피벗 값이 개수/합계/평균 중 무엇인지.',
  '답 형식: 3~6줄, 쉬운 말, 존댓말. 첫 줄 = 무엇이 문제인지 한 줄. 다음 = 해 볼 것(번호 1 · 2 · 3). 마지막 줄 = 확인하는 방법 한 줄. 마크다운 표 · 제목은 쓰지 않는다.',
].join('\n');
function xlCol_(i) { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
function rnXlTutor_(p) { // 강사도 미리 물어볼 수 있음
  const w = tok_(p.token) === 'a' ? { key: '강사', name: '강사' } : rnWho_(p.token); const m = XL_M.find(x => x.id === String(p.id || '')); if (!m) throw new Error('없는 미션입니다');
  if (m.lv === 4 && w.key !== '강사' && !xlUnlock_(xlScore_(xlRows_())[w.key] || {}, m.day)) throw new Error('도전 문제는 ★★★ 3문제를 다 낸 뒤에 열려요');
  const txt = String(p.txt || '').replace(/\r/g, '').trim().slice(0, 800); if (txt.replace(/\s/g, '').length < 4) throw new Error('쓴 식이나 해 본 방법을 조금 적어 주세요(예: =COUNTIF(F:F,"실패*") → 0이 나와요)');
  const key = cfg_('GEMINI_KEY').trim(); if (!key) return { ok: true, nokey: true };
  const cache = CacheService.getScriptCache(); const rk = 'xlt:' + w.key; if (cache.get(rk)) throw new Error('잠깐만요 — 4초 뒤에 다시 물어봐 주세요'); cache.put(rk, '1', 4);
  const snap = xlSnap_(); const sh = snap ? snap.sheets.find(t => t.name === m.sh) : null;
  const cols = sh ? sh.head.map((h, i) => xlCol_(i) + '열 = ' + h).join(' · ') + ' (1줄 = 제목, 데이터 ' + sh.rows.length + '줄)' : '(아직 데이터가 고정되지 않아 열 정보 없음)';
  const q = '[미션] ' + m.q + (m.unit ? ' (단위: ' + m.unit + ')' : '') + '\n[쓰는 시트] ' + m.sh + ' — ' + cols + '\n[수업에서 준 힌트] ' + m.hint + '\n[교육생이 보낸 것]\n' + txt;
  const body = { systemInstruction: { parts: [{ text: XL_TUTOR_SYS }] }, contents: [{ role: 'user', parts: [{ text: q }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 1024, thinkingConfig: { thinkingLevel: 'low' } } };
  let last = ''; const T0 = Date.now();
  outer: for (const md of aiModels_()) for (let t = 0; t < 2; t++) {
    if (Date.now() - T0 > 25000) break outer;
    const res = aiCall_(md, key, body); const code = res.getResponseCode(); const j = parse_(res.getContentText()) || {};
    if (code === 400 || code === 403 || code === 404) { last = md + ' ' + code; break; }
    if (code >= 500) { last = md + ' ' + code; if (t === 0) { Utilities.sleep(1000); continue; } break; }
    if (code === 429) { last = md + ' 429'; break; }
    if (code !== 200) break outer;
    const c0 = (j.candidates || [])[0] || {}; let a = ((c0.content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join('').trim();
    if (!a) break outer;
    // 정답 가리기 — 정답 값(숫자 · 이름)이 답에 나오면 ○○로
    xlAns_(snap, m, w).forEach(v => { const sv = String(v).trim(); if (sv.length < 1 || (/^[0-9.]+$/.test(sv) && sv.replace('.', '').length < 2)) return; const esc = sv.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const re = /^[0-9.]+$/.test(sv) ? new RegExp('(^|[^0-9.])' + esc + '(?![0-9])', 'g') : new RegExp(esc, 'g'); a = a.replace(re, (x, pre) => (typeof pre === 'string' ? pre : '') + '○○'); });
    try { add_('ailog', [now_(), w.key, '[엑셀] ' + m.id + ' ' + txt.slice(0, 120), a.slice(0, 300)]); } catch (e) {}
    try { const uk = 'xltn:' + today_() + ':' + w.key; cache.put(uk, String((+cache.get(uk) || 0) + 1), 21600); } catch (e) {}
    return { ok: true, a: a };
  }
  throw new Error('AI 튜터가 지금 바빠요' + (last ? '(' + last + ')' : '') + ' — 잠시 뒤 다시 눌러 주세요');
}
function rnXlAdmin_() {
  const s = xlSnap_(); const P = xlScore_(xlRows_());
  const people = Object.keys(P).map(k => Object.assign({ who: k, name: k.split('|')[1] || k, team: rnTeamOf_(k) || 0, m: P[k] }, xlTotal_(P[k]))).sort((a, b) => b.pt - a.pt || b.n - a.n);
  try { const C = CacheService.getScriptCache(); const ks = people.map(x => 'xltn:' + today_() + ':' + x.who); const g = ks.length ? C.getAll(ks) : {}; people.forEach((x, i) => { x.ai = +(g[ks[i]] || 0); }); } catch (e) {} // 12/29 오늘 AI 튜터에 물어본 횟수
  return { ok: true, at: s ? s.at : '', rows: s ? s.sheets.map(t => t.name + ' ' + t.rows.length).join(' · ') : '', ans: s ? (() => { const A = {}; XL_M.forEach(m => { A[m.id] = m.me ? ['교육생마다 다름(자기 운영팀 · 이름 기준)'] : xlAns_(s, m); }); return A; })() : {}, missions: XL_M.map(m => ({ id: m.id, day: m.day, lv: m.lv, q: m.q, unit: m.unit })), people: people };
}
/* ---------- 12/27 MD 어워즈(12/31) — 모두 한 상씩 ----------
   사이트 기록으로 자동 선정(위 상부터 차례로 · 이미 받은 사람은 건너뜀) → 남은 사람은 노력상(그 사람이 가장 잘한 숫자를 문구에)
   강사가 상 이름 · 문구를 고치거나 제외할 수 있음(어워즈 시트) · AWARD_OPEN = Y 면 교육생이 '내 상장'을 볼 수 있음 */
const AW_BASE = '2026-12-28'; // 급상승 비교 기준(12/28 수업일 마감)
function rnAwardData_() {
  return cjson_('rn:award', 120, () => {
    const roster = vals_('person').slice(1).map(r => String(r[0]) + '|' + String(r[1])).filter((k, i, A) => k.indexOf('|') > 0 && String(k.split('|')[1]).trim() && A.indexOf(k) === i);
    const tm = rnTeamMap_(); const nm = k => k.split('|')[1] || k; const M = {}; roster.forEach(k => { M[k] = {}; });
    const inc = (k, f, v) => { if (M[k]) M[k][f] = (M[k][f] || 0) + (v == null ? 1 : v); };
    const mx = (k, f, v) => { if (M[k]) M[k][f] = Math.max(M[k][f] || 0, v); };
    // 개인 기획전 유입(본인 방문 빼고 · 하루 기준 서로 다른 사람) · 급상승
    const promos = rnPromoRows_().filter(rnReady_); const own = {}; promos.forEach(x => { if (x.kind !== 'team') own[x.id] = x.own; });
    const seen = {}, base = {}, now = {}, split = { self: 0, cls: 0, ext: 0 };
    vals_('rpv').slice(1).forEach(r => { const id = String(r[1]), w = String(r[3]); if (blocked_(w)) return; const dy = day_(r[0]), k = id + '#' + dy + '#' + w; if (seen[k]) return; seen[k] = 1; now[id] = (now[id] || 0) + 1; if (dy <= AW_BASE) base[id] = (base[id] || 0) + 1; const o = own[id]; if (!o) return; if (w === o) { split.self++; return; } if (w.indexOf('f:') === 0) split.ext++; else split.cls++; inc(o, 'inflow'); });
    const rk = (m, id) => (m[id] || 0) > 0 ? 1 + promos.filter(x => (m[x.id] || 0) > (m[id] || 0)).length : 0;
    promos.forEach(x => { if (x.kind === 'team') return; const a = rk(base, x.id), b = rk(now, x.id); if (a && b && a > b) mx(x.own, 'rise', a - b); inc(x.own, 'promos'); });
    // 상품 — 내 상품 장바구니 + 찜 · 12/24부터 새로 올린 상품
    rnProdsAll_().forEach(o => { const k = String(o.own || ''); if (!M[k]) return; inc(k, 'react', (+o.cart || 0) + (+o.like || 0)); if (String(o.nt || '') >= '2026-12-24') inc(k, 'newp'); });
    // 12/30 밤 사용자 — 지인에게 내 링크를 보내 데려온 사람(서로 다른 외부 브라우저 · 확인된 의심 기기 빼고 · 개인 링크만)
    { const fr = {}; vals_('adlog').slice(1).forEach(r => { const w = String(r[3]); if (w.indexOf('f:') !== 0 || !r[4] || blocked_(w)) return; let b = String(r[4]); try { b = decodeURIComponent(b); } catch (e) {} const i = b.indexOf('|'); if (i < 0) return; const k = b.slice(0, i).replace(/[ab]$/, '') + '|' + b.slice(i + 1); if (!M[k]) return; (fr[k] = fr[k] || {})[w] = 1; }); Object.keys(fr).forEach(k => inc(k, 'friend', Object.keys(fr[k]).length)); }
    rnBundleRows_().forEach(b => inc(b.by, 'bund'));
    rnMemoRows_().forEach(m => { inc(m.who, 'memo'); if (m.done && m.doneBy) inc(m.doneBy, 'memo'); });
    const vs = {}; vals_('rvote').slice(1).forEach(r => { const k = String(r[2]); (vs[k] = vs[k] || {})[String(r[1])] = 1; }); Object.keys(vs).forEach(k => inc(k, 'vote', Object.keys(vs[k]).length));
    const qs = {}; vals_('rsearch').slice(1).forEach(r => { const k = String(r[3]); if (!M[k]) return; (qs[k] = qs[k] || {})[rnNorm_(r[1])] = 1; }); Object.keys(qs).forEach(k => inc(k, 'search', Object.keys(qs[k]).length));
    vals_('rpc').slice(1).forEach(r => inc(String(r[3]), 'shop')); vals_('rbuy').slice(1).forEach(r => inc(String(r[2]), 'shop'));
    hmRows_().forEach(x => { if (!x.off && x.kind === 'buy') inc(x.who, 'hm', x.price); });
    const P = xlScore_(xlRows_()); Object.keys(P).forEach(k => { const t = xlTotal_(P[k]); if (t.pt) inc(k, 'xl', t.pt); });
    // 올빼미 — 기획전 · 묶음 · 엑셀 미션 · 점검 메모를 고친 가장 늦은 시각(밤 10시~새벽 5시만 · 자정 넘으면 더 늦게 봄)
    const late = (k, v) => { if (!M[k] || !v) return; const t = v instanceof Date ? kst_(v) : String(v); const h = +t.slice(11, 13), mi = +t.slice(14, 16); if (isNaN(h)) return; const sc = h >= 22 ? (h - 22) * 60 + mi + 1 : h < 5 ? (h + 2) * 60 + mi + 1 : 0; if (sc > (M[k].owl || 0)) { M[k].owl = sc; M[k].owlT = t.slice(5, 16); } };
    vals_('rpromo').slice(1).forEach(r => late(String(r[4]), r[10] || r[1])); vals_('rbundle').slice(1).forEach(r => late(String(r[3]), r[7] || r[1])); vals_('rxl').slice(1).forEach(r => late(String(r[1]), r[0])); vals_('rmemo').slice(1).forEach(r => late(String(r[3]), r[1]));
    return { roster: roster, team: roster.reduce((o, k) => { o[k] = rnTeamOf_(k, tm); return o; }, {}), M: M, split: split, at: now_() };
  });
}
const AW_LIST = [ // [키, 상 이름, 기준, 문구] — 우수상은 전원, 아래 상은 선정된 사람만(한 사람 한 상) · 12/30 밤 사용자 '심플하게 · 실제 숫자는 빼고'(숫자는 강사 화면 기준 칸에만)
  ['inflow', '유입왕', '개인 기획전 유입(본인 방문 빼고)', '위 사람은 개인 기획전으로 H-마켓에 가장 많은 고객을 모았기에'],
  ['react', '반응왕', '내 상품 장바구니 + 찜', '위 사람은 등록한 상품으로 고객의 장바구니 · 찜을 가장 많이 받았기에'],
  ['xl', '엑셀왕', '엑셀 미션 점수', '위 사람은 엑셀 미션에서 가장 높은 점수를 얻었기에'],
  ['friend', '초대왕', '내 링크로 데려온 지인(서로 다른 사람)', '위 사람은 지인에게 H-마켓을 가장 많이 알리고 직접 데려왔기에'],
  ['rise', '급상승상', '12/28 마감 대비 기획전 순위 상승', '위 사람은 기획전 순위를 가장 크게 끌어올렸기에'],
  ['promos', '부지런상', '완성한 개인 기획전 수', '위 사람은 개인 기획전을 가장 많이 완성해 매장을 부지런히 채웠기에'],
  ['newp', '입점왕', '12/24부터 새로 올린 내 상품 수', '위 사람은 고객과 부문장의 요청에 맞는 상품을 가장 많이 새로 들였기에'],
  ['bund', '묶음 장인상', '만든 묶음 수', '위 사람은 묶음 상품을 만들어 고객이 고르기 쉬운 매장을 만들었기에'],
  ['memo', '꼼꼼상', '점검 메모 남김 · 고침', '위 사람은 상품 점검 메모로 매장의 작은 실수까지 꼼꼼히 챙겼기에'],
  ['shop', '단골손님상', '기획전 상품 눌러 보기 · 바로구매', '위 사람은 손님의 눈으로 다른 매장을 가장 많이 둘러보았기에'],
  ['vote', '한 표의 힘상', '편성 투표 참여 수', '위 사람은 편성 투표에 가장 많이 참여해 H-마켓 홈을 함께 만들었기에'],
  ['search', '검색 탐험가상', '서로 다른 검색어 수', '위 사람은 가장 많은 검색어를 직접 찾아보며 고객의 말에 귀 기울였기에'],
  ['hm', '큰손상', '12/16 H-머니 구매 금액', '위 사람은 H-머니로 반 친구들의 상품을 가장 통 크게 응원했기에'],
  ['owl', '올빼미 MD상', '가장 늦은 밤 작업', '위 사람은 늦은 밤까지 매장을 손보며 MD의 열정을 보여 주었기에']
];
const AW_RUN = ['inflow', 'react', 'xl']; // 아차상 — 이 부문 2위
const AW_GOOD = { title: '우수상', text: '위 사람은 2026년 11월 1일부터 12월 31일까지\nH-마켓 매장을 함께 만들어 가며 성실하게 참여했기에' }; // 12/27 사용자 문구 · 전원
function awName_(k) { return String(k.split('|')[1] || k).replace(/^\s*\d+\s*조[\s·.]*/, '').trim(); } // '2조 김명준' 같은 이름 앞 조 표시 빼기
function rnAwardList_() {
  const D = rnAwardData_(); const ov = {}; vals_('raward').slice(1).forEach(r => { ov[String(r[0])] = { title: String(r[1] || ''), text: String(r[2] || ''), ex: String(r[3] || '') === 'Y' }; });
  const left = D.roster.filter(k => !(ov[k] && ov[k].ex)); const sp = {};
  const fmt = (t, n, o) => t.replace('{n}', Number(n).toLocaleString('ko-KR')).replace('{t}', (o && o.owlT) || '');
  const rankOf = f => left.filter(k => (D.M[k][f] || 0) > 0).sort((a, b) => (D.M[b][f] || 0) - (D.M[a][f] || 0));
  AW_LIST.forEach(([f, title, crit, txt]) => { const L = rankOf(f); if (!L.length) return; const top = D.M[L[0]][f]; L.filter(k => D.M[k][f] === top).forEach(k => { if (sp[k]) return; sp[k] = { key: f, title: title, crit: crit + ' 1위 · ' + Number(top).toLocaleString('ko-KR'), text: fmt(txt, top, D.M[k]) }; }); });
  AW_RUN.forEach(f => { const L = rankOf(f); const top = L.length ? D.M[L[0]][f] : 0; const sec = L.filter(k => D.M[k][f] < top); if (!sec.length) return; const v = D.M[sec[0]][f]; const AL = AW_LIST.find(x => x[0] === f); sec.filter(k => D.M[k][f] === v).forEach(k => { if (sp[k]) return; sp[k] = { key: 'runner', title: '아차상', crit: AL[1] + ' 2위 · ' + Number(v).toLocaleString('ko-KR'), text: '위 사람은 아깝게 ' + AL[1] + '을 놓쳤지만 끝까지 최선을 다했기에' }; }); });
  const out = left.map(k => { const s0 = sp[k] || null; const v = ov[k]; let s = s0 ? Object.assign({ auto: { title: s0.title, text: s0.text } }, s0) : null;
    if (v && v.title === '없음') s = null; else if (v && v.title) s = Object.assign(s || { key: 'manual', crit: '강사 지정', auto: { title: '', text: '' } }, { title: v.title, text: v.text || (s ? s.text : '') });
    else if (v && v.text && s) s = Object.assign(s, { text: v.text });
    return { who: k, name: awName_(k), team: D.team[k] || 0, good: AW_GOOD, special: s, edited: !!(v && (v.title || v.text)) }; });
  const sorted = out.sort((a, b) => (a.team || 9) - (b.team || 9) || a.name.localeCompare(b.name)); const no = n => '제 2026-' + String(n).padStart(2, '0') + ' 호'; let k = sorted.length; // 상장 번호 — 우수상 1~N, 특별상은 그 뒤
  sorted.forEach((x, i) => { x.good = Object.assign({ no: no(i + 1) }, AW_GOOD); }); sorted.forEach(x => { if (x.special) x.special.no = no(++k); });
  const exl = D.roster.filter(k => ov[k] && ov[k].ex).map(k => ({ who: k, name: awName_(k), team: D.team[k] || 0, ex: true }));
  return { list: sorted, ex: exl, split: D.split, at: D.at };
}
function rnAwardAdmin_() { const L = rnAwardList_(); return Object.assign({ ok: true, open: cfg_('AWARD_OPEN') === 'Y', date: '2026. 12. 31.' }, L); }
function rnAwardSet_(p) {
  const who = String(p.who || ''); if (vals_('person').slice(1).every(r => String(r[0]) + '|' + String(r[1]) !== who)) throw new Error('없는 교육생입니다');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sh_('raward'); const v = sh.getDataRange().getValues(); let at = 0; for (let i = 1; i < v.length; i++) if (String(v[i][0]) === who) { at = i + 1; break; }
    const row = [who, clip_(p.title, 20), String(p.text || '').replace(/\r/g, '').replace(/\t/g, ' ').replace(/\n{2,}/g, '\n').trim().slice(0, 120), p.ex === 'Y' ? 'Y' : '', now_()];
    if (at) sh.getRange(at, 1, 1, 5).setValues([row]); else sh.appendRow(row);
  } finally { lock.releaseLock(); }
  try { CacheService.getScriptCache().remove('rn:award'); } catch (e) {}
  return { ok: true };
}
// 12/30 사용자 — 지난 심사 상장도 '내 상장'에서 받게(선발 심사 12/15 1위 1조 · 개별 심사 12/16 1~3위) · 문구는 사용자가 고친 PPT 그대로 · 번호는 MD 어워즈와 겹치지 않게 101~
const AW_HEAD2 = 'H-ACADEMY MD 과정 2기';
const AW_EXTRA = [
  ['1', '엄민경', '제 2026-101호', '최우수 팀·1조', "위 사람은 팀원들과 '경량 다운 후디드 재킷'을 기획 · 등록하여 9개 조 가운데 1위를 하였기에"],
  ['1', '김한성', '제 2026-102호', '최우수 팀·1조', "위 사람은 팀원들과 '경량 다운 후디드 재킷'을 기획 · 등록하여 9개 조 가운데 1위를 하였기에"],
  ['1', '남윤진', '제 2026-103호', '최우수 팀·1조', "위 사람은 팀원들과 '경량 다운 후디드 재킷'을 기획 · 등록하여 9개 조 가운데 1위를 하였기에"],
  ['1', '강준호', '제 2026-104호', '최우수 팀·1조', "위 사람은 팀원들과 '경량 다운 후디드 재킷'을 기획 · 등록하여 9개 조 가운데 1위를 하였기에"],
  ['2', '안보림', '제 2026-105호', '금상 · 개별 1위', "위 사람은 'OREN Glossy Leather Phone Case'를 기획 · 등록하여 1위를 하였기에"],
  ['6', '김효주', '제 2026-106호', '은상 · 개별 2위', "위 사람은 '화목순대국 순대국밥 밀키트'를 기획 · 등록하여 2위를 하였기에"],
  ['1', '엄민경', '제 2026-107호', '동상 · 개별 3위', "위 사람은 '밀로아카이브 오프너 링크 체인 브레이슬릿'을 기획 · 등록하여 3위를 하였기에"]];
function awExtra_(key) { const t = String(key).split('|')[0], n = awName_(key); return AW_EXTRA.filter(e => e[0] === t && e[1] === n).map(e => ({ no: e[2], title: e[3], text: e[4], head: AW_HEAD2 })); }
function rnAwardMe_(p) {
  const w = rnWho_(p.token); if (cfg_('AWARD_OPEN') !== 'Y') return { ok: true, open: false };
  const me = rnAwardList_().list.find(x => x.who === w.key);
  return { ok: true, open: true, date: '2026. 12. 31.', me: me ? { name: me.name, team: me.team, good: me.good, special: me.special ? { no: me.special.no, title: me.special.title, text: me.special.text } : null, extra: awExtra_(w.key) } : null };
}
// 12/27 강사 보안 — 등록 기기 · 최근 강사 기록(입장 · 실패 · 거부 · 작업)
function rnAdmSec_(p) {
  const L = vals_('alog').slice(1).slice(-60).reverse().map(r => ({ at: fmtT_(r[0]), kind: String(r[1]), id: String(r[2]), dk: String(r[3]), d: String(r[4]) }));
  return { ok: true, mine: anon_(p._aid), devs: admDevs_(), log: L };
}
function rnAdmDev_(p) {
  const me = anon_(p._aid); let L = admDevs_();
  if (p.op === 'add') { if (!me) throw new Error('이 브라우저 ID를 읽지 못했어요 — 새로고침 뒤 다시'); if (!L.some(d => d.id === me)) L.push({ id: me, at: now_(), dk: dk_(p._dk) }); alog_('기기 등록', p, me); }
  else if (p.op === 'del') { const id = anon_(p.id); L = L.filter(d => d.id !== id); alog_('기기 해제', p, id); }
  else throw new Error('값이 맞지 않습니다');
  setCfg_('ADMIN_DEV', L.map(d => [d.id, String(d.at).replace(/[|,]/g, ' '), d.dk].join('|')).join(','));
  return { ok: true, devs: L };
}
function rnOn_() { return cfg_('RN_ON') === 'Y'; }
function rnClear_() { try { CacheService.getScriptCache().removeAll(['rn:home', 'rn:prods', 'rn:promos', 'rn:tabord', 'rn:bund']); } catch (e) {} } // rn:flow · rn:pvis는 2분 캐시(기록이 쌓이는 숫자)
function rnNorm_(q) { return String(q || '').toLowerCase().replace(/\s+/g, '').slice(0, 30); }
function rnSetKV_(k, key, val, re) {
  if (!key || !re.test(val)) throw new Error('값이 맞지 않습니다');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sh_(k); const v = sh.getDataRange().getValues(); let at = 0;
    for (let i = 1; i < v.length; i++) if (String(v[i][0]) === key) { at = i + 1; break; }
    if (at) sh.getRange(at, 2, 1, 2).setValues([[val, now_()]]); else sh.appendRow([key, val, now_()]);
  } finally { lock.releaseLock(); }
  rnClear_(); return { ok: true };
}
function rnKV_(k) { const m = {}; sh_(k).getDataRange().getValues().slice(1).forEach(r => { if (String(r[1]) !== '') m[String(r[0])] = String(r[1]); }); return m; }
/* ---------- 운영팀 ---------- */
function rnRosterTeam_(name) {
  const n = String(name || '').trim(); const hang = n.replace(/^\d+\s*조\s*/, '').replace(/[^가-힣]/g, '');
  const all = []; Object.keys(RN_ROSTER).forEach(t => RN_ROSTER[t].forEach(x => all.push([x, +t])));
  let f = all.filter(x => x[0] === n); if (f.length === 1) return { team: f[0][1], how: '이름' };
  f = all.filter(x => x[0] === hang); if (f.length === 1) return { team: f[0][1], how: '이름(기호 빼고)' };
  if (hang.length >= 2) { f = all.filter(x => x[0].slice(-hang.length) === hang); if (f.length === 1) return { team: f[0][1], how: '이름 끝 맞춤 — 확인 필요', guess: f[0][0] }; }
  return { team: 0, how: '못 맞춤' };
}
function rnTeamMap_() {
  const ov = rnKV_('rteam'); const m = {};
  vals_('person').slice(1).forEach(r => { const key = String(r[0]) + '|' + String(r[1]); const g = rnRosterTeam_(r[1]); m[key] = ov[key] ? { team: +ov[key], how: '강사 지정' } : g; });
  return m;
}
function rnTeamOf_(key, map) { const o = (map || rnTeamMap_())[key]; return o ? +o.team || 0 : 0; }
function rnOpen_() { return rnOn_() || Date.now() >= Date.UTC(2026, 11, 23, 15, 0, 0); } // 12/24 00:00(한국) 전에는 교육생 리뉴얼 기능을 열지 않음(강사가 켜면 바로 열림)
function rnWho_(token) {
  if (!rnOpen_()) throw new Error('12/24 리뉴얼 수업 때 열려요');
  let who; try { who = viewer_(token); } catch (e) { throw new Error('나로 입장(조 · 이름 · 본인 번호)한 뒤에 할 수 있어요'); }
  if (who.indexOf('|') < 0) throw new Error('나로 입장(조 · 이름 · 본인 번호)한 뒤에 할 수 있어요');
  const team = rnTeamOf_(who); if (!team) throw new Error('운영팀이 아직 정해지지 않았어요 — 강사에게 알려 주세요');
  return { key: who, team: team, oldTeam: who.split('|')[0], name: who.split('|')[1] };
}
/* ---------- 상품(H-스토어 전체) ---------- */
function rnRuleStore_(title) { const t = String(title || ''); for (const r of RN_RULES) if (r[1].test(t)) return r[0]; return 0; }
function rnProdsAll_() { if (RO_MEMO && RO_MEMO.__pa) return RO_MEMO.__pa; const r = rnProdsAll0_(); if (RO_MEMO) RO_MEMO.__pa = r; return r; } // 12/26 한 요청 안에서는 한 번만
function rnProdsAll0_() { const c = CacheService.getScriptCache(); try { const v = c.get('rn:prods'); if (v) return JSON.parse(v); } catch (e) {} const o = rnProdsBuild_(); try { const s = JSON.stringify(o); if (s.length < 95000) { c.put('rn:prods', s, 60); c.put('rn:prods:s', s, 21600); c.put('rn:prods:t', String(Date.now()), 21600); } } catch (e) {} return o; }
// 12/25 손님 화면(홈 · 상품 목록 · 묶음)은 기다리지 않게 — 1분 캐시가 지났으면 직전 값을 바로 씀(판매 · 찜 숫자는 몇 분 늦을 수 있음)
function rnProdsFast_() { if (RO_MEMO && (RO_MEMO.__pf || RO_MEMO.__pa)) return RO_MEMO.__pf || RO_MEMO.__pa; const r = rnProdsFast0_(); if (RO_MEMO) RO_MEMO.__pf = r; return r; }
function rnProdsFast0_() { const c = CacheService.getScriptCache(); try { const v = c.get('rn:prods'); if (v) return JSON.parse(v); const t = +c.get('rn:prods:t') || 0; const sv = Date.now() - t < 21600000 ? c.get('rn:prods:s') : null; if (sv) return JSON.parse(sv); } catch (e) {} return rnProdsAll_(); } // 12/26 직전 값은 6시간까지(밤새 비어 아침 첫 손님이 15초 기다리던 것 없앰) · 상품을 올리고 내리거나 매장을 옮기면 바로 버림 · 교육생 화면 · 구매는 1분마다 새로 만들어 채워 둠
// 12/26 속도 재기(강사만) — 시트마다 읽는 시간 · 줄 수 · 무거운 계산 시간
function prof_() {
  const out = { sheets: {}, fn: {} }; const t = f => { const a = Date.now(); try { f(); } catch (e) { return 'err ' + e.message; } return Date.now() - a; };
  Object.keys(SHEETS).forEach(k => { let n = 0, c = 0; out.sheets[k] = { ms: t(() => { const v = sh_(k).getDataRange().getValues(); n = v.length; c = (v[0] || []).length; }), rows: n, cols: c }; });
  RO_MEMO = null; const C = CacheService.getScriptCache();
  out.fn.catalog = t(() => { C.remove('rn:cat'); rnCatalog_(); }); out.fn.prodsBuild = t(() => rnProdsBuild_()); out.fn.stats = t(() => stats_()); out.fn.personsAll = t(() => personsAll_()); out.fn.adAll = t(() => adAll_()); out.fn.salesDaily = t(() => salesDaily_()); out.fn.presAdmin = t(() => presAdmin_()); out.fn.personQuant = t(() => personQuantCalc_()); out.fn.personStats = t(() => personStatsAll_()); out.fn.qAsked = t(() => qAsked_()); out.fn.adStats = t(() => adStatsAll_()); out.fn.teamMap = t(() => rnTeamMap_()); out.fn.rnPop = t(() => rnPop_(Date.now() - 864e5, Date.now())); out.fn.rnAdmin = t(() => rnAdminData_()); out.fn.rnState = t(() => rnState_()); out.fn.cands = t(() => Object.keys(RN_SLOTS).forEach(k => rnCands_(k))); out.fn.rankFull = t(() => rankFull_()); out.fn.hm = t(() => hmResult_({ token: '' }));
  return Object.assign({ ok: true }, out);
}
function rnProdsStale_() { try { CacheService.getScriptCache().removeAll(['rn:prods:s', 'rn:prods:t', 'rn:cat']); } catch (e) {} }
// 12/26 상품 정보(이름 · 가격 · 사진 · 매장)는 10분 캐시 — 상품 올림 · 내림 · 매장 이동 때 바로 버림(rnProdsStale_) · 숫자(장바구니 · 찜 · 구매 · 방문)는 그때그때 셈
function rnCatalog_() {
  return cjson_('rn:cat', 600, () => {
    const ov = rnKV_('rshop'); const out = [];
    const sp = d => Math.max(0, (+d.price || 0) - (d.discOn === '설정함' ? +d.disc || 0 : 0));
    const evOf = d => d.discOn === '설정함' && String(d.evName || '').trim() ? { n: clip_(String(d.evName).trim(), 12), f: /^\d{4}-\d\d-\d\d$/.test(String(d.evFrom || '')) ? String(d.evFrom) : '', t: /^\d{4}-\d\d-\d\d$/.test(String(d.evTo || '')) ? String(d.evTo) : '' } : null; // 행사명(숏컷필터) · 기간 — 즉시할인을 건 상품만
    const push = (k, d, url, own, old) => { if (!d || !d.name) return; const st = ov[k] !== undefined ? +ov[k] : rnRuleStore_(d.name); out.push({ k: k, title: String(d.name).trim(), brand: d.brand || '', price: sp(d), list: +d.price || 0, thumb: d.thumb || '', tags: String(d.tags || ''), url: url, own: own, old: old, store: st, auto: ov[k] === undefined, ev: evOf(d) }); };
    rows_().slice(1).forEach(r => { if (r[1] !== 'store' || !r[4]) return; const t = String(r[0]); if (t === 'ex') return; push('t:' + t, parse_(r[4]), '#/store/' + t, '', t.replace(/[ab]$/, '')); });
    vals_('person').slice(1).forEach(r => { const d = parse_(r[7]); if (!d) return; const team = String(r[0]), name = String(r[1]); push('p:' + team + '|' + name, d, '#/gallery/store/' + pid_(team, name), team + '|' + name, team); });
    vals_('pextra').slice(1).forEach(r => { const d = parse_(r[4]); if (!d) return; const team = String(r[0]), name = String(r[1]), x = 'x' + (+r[2]); push('p:' + team + '|' + name + '|' + x, d, '#/gallery/store/' + pid_(team, name) + x, team + '|' + name, team); });
    return out;
  });
}
function rnProdsBuild_() {
  const out = rnCatalog_();
  // 반응 숫자 — 장바구니 · 찜(좋아요) · 구매(H-머니 + 바로 구매) · 진열 점수(12/17~23 방문 + 장바구니 + 찜)
  const S = {}; const g = k => (S[k] = S[k] || { cart: 0, like: 0, buy: 0, disp: 0, pv: 0 }); const RN_FROM = '2026-12-24'; // pv = 리뉴얼(12/24) 뒤 상품 페이지 방문 수
  const inD = t => { const d = day_(t); return d >= RN_DISP[0] && d <= RN_DISP[1]; };
  vals_('cart').slice(1).forEach(r => { if (blocked_(r[6])) return; const o = g('t:' + String(r[1])); o.cart++; if (inD(r[0])) o.disp++; });
  vals_('like').slice(1).forEach(r => { if (r[2] !== 'store' || blocked_(r[3])) return; const o = g('t:' + String(r[1])); o.like++; if (inD(r[0])) o.disp++; });
  vals_('visit').slice(1).forEach(r => { if (r[2] !== 'store' || blocked_(r[4])) return; if (inD(r[0])) g('t:' + String(r[1])).disp++; if (day_(r[0]) >= RN_FROM) g('t:' + String(r[1])).pv++; });
  vals_('preact').slice(1).forEach(r => { const site = String(r[3]); if (site.indexOf('store') !== 0 || blocked_(r[5])) return; const k = 'p:' + String(r[1]) + '|' + String(r[2]) + (site.indexOf(':') > 0 ? '|' + site.split(':')[1] : ''); const kd = String(r[4]); const o = g(k); if (kd === 'cart') o.cart++; else if (kd === 'like') o.like++; if ((kd === 'cart' || kd === 'like' || kd === 'visit') && inD(r[0])) o.disp++; if (kd === 'visit' && day_(r[0]) >= RN_FROM) o.pv++; });
  hmRows_().forEach(x => { if (!x.off && x.kind === 'buy') g('p:' + x.team + '|' + x.name).buy++; });
  const seen = {}; vals_('rbuy').slice(1).forEach(r => { const k = String(r[1]), w = String(r[2]); if (blocked_(w) || seen[k + '#' + w]) return; seen[k + '#' + w] = 1; g(k).buy++; });
  out.forEach(o => { Object.assign(o, S[o.k] || { cart: 0, like: 0, buy: 0, disp: 0, pv: 0 }); });
  try { const NW = {}; vals_('rnew').slice(1).forEach(r => { const v = r[1] instanceof Date ? kst_(r[1]) : String(r[1]); if (v !== '') NW[String(r[0])] = v; }); const first = !Object.keys(NW).length; const add = []; out.forEach(o => { if (!NW[o.k]) { NW[o.k] = first ? '2026-12-23 00:00:00' : now_(); add.push([o.k, NW[o.k]]); } o.nt = NW[o.k]; }); if (add.length) { const sh = sh_('rnew'); sh.getRange(sh.getLastRow() + 1, 1, add.length, 2).setNumberFormat('@').setValues(add); /* 12/25 시각을 글자 그대로 저장 */ } } catch (e) { out.forEach(o => { o.nt = o.nt || ''; }); } // 12/28 신상품 — 처음 보인 시각
  return out;
}
function rnProdsPub_() { return rnProdsFast_().map(o => ({ k: o.k, title: o.title, brand: o.brand, price: o.price, list: o.list, thumb: o.thumb, tags: o.tags, url: o.url, store: o.store, cart: o.cart, like: o.like, buy: o.buy, disp: o.disp, old: o.old, ev: o.ev, nt: o.nt || '', mine: '' })); }
function rnBuy_(p) {
  const who = viewerAny_(p.token, p.anon); const k = String(p.k || ''); const P = rnProdsAll_().find(x => x.k === k); if (!P) throw new Error('없는 상품입니다');
  if (P.own && who === P.own) return { ok: true, self: true };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const dup = vals_('rbuy').slice(1).some(r => String(r[1]) === k && String(r[2]) === who);
    if (!dup) add_('rbuy', [now_(), k, who, dk_(p.dk), ch_(p.ch)]);
    return { ok: true, dup: dup };
  } finally { lock.releaseLock(); }
}
/* ---------- 기획전 ---------- */
// 개인 기획전 — 한 사람 5개까지(12/24) · id = P+pid(첫 번째) · P+pid-2 ~ -5(추가)
function rnMyIds_(w) { const b = 'P' + pid_(w.oldTeam, w.name); return [b, b + '-2', b + '-3', b + '-4', b + '-5']; }
function rnMyPid_(w, id) { const L = rnMyIds_(w); id = String(id || ''); if (!id) return L[0]; if (L.indexOf(id) < 0) throw new Error('내 기획전이 아니에요'); return id; }
function rnPromoRows_() { if (RO_MEMO && RO_MEMO.__pr) return RO_MEMO.__pr; const r = rnPromoRows0_(); if (RO_MEMO) RO_MEMO.__pr = r; return r; }
function rnPromoRows0_() { return vals_('rpromo').slice(1).map((r, i) => ({ i: i + 2, id: String(r[0]), at: r[1], kind: String(r[2]), team: +r[3] || 0, own: String(r[4]), name: String(r[5] || ''), sub: String(r[6] || ''), qname: String(r[7] || ''), items: parse_(r[8]) || [], img: parse_(r[9]) || {}, upd: r[10], rel: parse_(r[11]) || null })); }
function rnReady_(x) { const I = x.img || {}; const need = x.kind === 'team' ? ['main', 'cat', 'top'] : ['cat', 'top', 'icon']; return !!x.name && x.items.length >= (x.kind === 'team' ? 3 : 6) && need.every(k => !!I[k]); }
function rnPromoCard_(x) { return { id: x.id, kind: x.kind, team: x.team, store: x.team, name: x.name, sub: x.sub, qname: x.qname || x.name.slice(0, 6), img: x.img, n: x.items.length, first: x.items[0] || '', items: x.items, ready: rnReady_(x), rel: x.rel || null, made: x.at instanceof Date ? Utilities.formatDate(x.at, 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss') : String(x.at || '') }; } // 12/25 made = 처음 만든 시각(NEW 탭)
function rnPromosPub_() { return cjson_('rn:promos', 30, () => rnPromoRows_().filter(rnReady_).map(rnPromoCard_)); }
function rnPromoSave_(p) {
  const w = rnWho_(p.token); const kind = p.kind === 'team' ? 'team' : 'me'; const d = p.data || {};
  const name = clip_(String(d.name || '').trim(), 20), sub = clip_(String(d.sub || '').trim(), 40), qname = clip_(String(d.qname || '').trim(), 6);
  if (name.length < 2) throw new Error('기획전 이름을 2글자 이상 써 주세요');
  const P = rnProdsAll_(); const byK = {}; P.forEach(o => { byK[o.k] = o; });
  let items = (Array.isArray(d.items) ? d.items : []).map(String).filter((k, i, A) => byK[k] && A.indexOf(k) === i);
  if (items.length > 10) throw new Error('상품은 10개까지 담아요');
  const t2 = kind === 'team' && String(p.tid || '') === '2'; // 12/24 팀 기획전 2 — 상품은 H-마켓 전체에서
  if (kind === 'team' && !(w.team >= 1)) throw new Error('운영팀이 정해진 뒤에 만들 수 있어요');
  if (kind === 'team') { if (!t2 && items.some(k => byK[k].store !== w.team)) throw new Error('팀 기획전에는 우리 매장(' + RN_STORES[w.team] + ') 상품만 담아요'); }
  // 12/24 개인 기획전 — 내 상품 · 우리 매장 상품이 없어도 됨(H-마켓 전체 상품 · 6~10개)
  const img = {}; const I = d.img || {}; ['main', 'cat', 'top', 'icon'].forEach(k => { const u = String(I[k] || ''); if (/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+$/.test(u)) img[k] = u; });
  let id = kind === 'team' ? 'T' + w.team + (t2 ? '-2' : '') : rnMyPid_(w, p.id);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (kind === 'me' && p.add) { const have = rnPromoRows_().map(x => x.id); const L = rnMyIds_(w); const free = L.find(x => have.indexOf(x) < 0); if (!free) throw new Error('개인 기획전은 5개까지 만들 수 있어요'); id = free; }
    const R = rnPromoRows_().find(x => x.id === id); const row = [id, R ? R.at : now_(), kind, w.team, kind === 'team' ? 'T' + w.team : w.key, name, sub, kind === 'team' ? '' : qname, JSON.stringify(items), JSON.stringify(img), now_()];
    if (R) sh_('rpromo').getRange(R.i, 1, 1, row.length).setValues([row]); else add_('rpromo', row);
    if (kind === 'team') add_('log', [now_(), t2 ? '팀 기획전 2 저장' : '팀 기획전 저장', String(w.team), w.key]);
  } finally { lock.releaseLock(); }
  rnClear_();
  const x = rnPromoRows_().find(o => o.id === id);
  return { ok: true, id: id, ready: rnReady_(x), need: rnNeed_(x) };
}
function rnNeed_(x) { const L = []; if (!x.name) L.push('이름'); const min = x.kind === 'team' ? 3 : 6; if (x.items.length < min) L.push('상품 ' + min + '개 이상(지금 ' + x.items.length + '개)'); const lab = { main: '메인 배너 3:1', cat: '기획전 배너 4:1', top: '상단 2:1', icon: '퀵메뉴 아이콘 1:1' }; (x.kind === 'team' ? ['main', 'cat', 'top'] : ['cat', 'top', 'icon']).forEach(k => { if (!(x.img || {})[k]) L.push(lab[k]); }); return L; }
function rnPromoView_(p) {
  const id = String(p.id || ''); const x = rnPromoRows_().find(o => o.id === id); if (!x) throw new Error('없는 기획전입니다');
  const P = rnProdsFast_(); const byK = {}; P.forEach(o => { byK[o.k] = o; }); // 12/25 손님 화면 — 직전 상품 목록으로 바로
  let viewer = ''; try { viewer = p.token ? viewer_(p.token) : ''; } catch (e) {}
  const canSee = rnReady_(x) || viewer === x.own || (x.kind === 'team' && viewer.indexOf('|') > 0 && rnTeamOf_(viewer) === x.team) || viewer === '강사';
  if (!canSee) throw new Error('아직 준비 중인 기획전이에요');
  const items = x.items.map(k => byK[k]).filter(Boolean).map(o => ({ k: o.k, title: o.title, brand: o.brand, price: o.price, list: o.list, thumb: o.thumb, url: o.url, store: o.store, cart: o.cart, like: o.like, buy: o.buy, ev: o.ev }));
  return { ok: true, promo: Object.assign(rnPromoCard_(x), { owner: x.kind === 'team' ? '운영' + x.team + '팀' : '운영' + x.team + '팀 MD' }), items: items, visitors: rnPromoVisitors_()[id] || 0, rel: rnRelFor_(x) };
}
// 12/25 함께 보면 좋은 기획전 — 주인이 고른 것(4개까지 · 권하는 문구) · 안 골랐으면 담은 상품이 겹치는 · 같은 매장 기획전을 자동으로
function rnRelFor_(x) {
  const pool = rnPromoRows_().filter(o => o.id !== x.id && rnReady_(o)); const R = x.rel || {};
  let ids = (Array.isArray(R.ids) ? R.ids : []).filter(i => pool.some(o => o.id === i)); const auto = !ids.length;
  if (auto) { const V = rnPromoVisitors_(); ids = pool.map(o => [o, o.items.filter(k => x.items.indexOf(k) >= 0).length * 2 + (o.team === x.team ? 1 : 0)]).filter(z => z[1] > 0).sort((a, b) => b[1] - a[1] || (V[b[0].id] || 0) - (V[a[0].id] || 0)).slice(0, 4).map(z => z[0].id); }
  return { auto: auto, msg: auto ? '' : String(R.msg || ''), items: ids.map(i => { const o = pool.find(z => z.id === i); return { id: o.id, kind: o.kind, team: o.team, name: o.name, sub: o.sub, img: { cat: (o.img || {}).cat || '' } }; }) };
}
function rnPromoRel_(p) {
  const w = rnWho_(p.token); const id = String(p.id || '');
  const mine = id === 'T' + w.team || id === 'T' + w.team + '-2' || rnMyIds_(w).indexOf(id) >= 0; if (!mine || !(w.team >= 1)) throw new Error('우리 팀 · 내 기획전만 고칠 수 있어요');
  const msg = clip_(String(p.msg || '').trim(), 40);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const rows = rnPromoRows_(); const R = rows.find(x => x.id === id); if (!R) throw new Error('먼저 기획전을 저장해 주세요');
    const ids = (Array.isArray(p.ids) ? p.ids : []).map(String).filter((i, k, A) => i !== id && A.indexOf(i) === k && rows.some(x => x.id === i)).slice(0, 4);
    const sh = sh_('rpromo'); if (!String(sh.getRange(1, 12).getValue())) sh.getRange(1, 12).setValue('함께 볼 기획전(JSON)');
    sh.getRange(R.i, 12).setValue(ids.length ? JSON.stringify({ ids: ids, msg: msg }) : '');
  } finally { lock.releaseLock(); }
  rnClear_(); return { ok: true };
}
// 12/25 기획전 순위(쉽고 공정하게) — 들어온 사람 수 하나로만 · 같은 사람은 하루에 한 번(DAU 합) · 모든 기록 · 본인 · 팀원 포함(기획전 페이지의 '방문 N명'과 같은 기준)
// ▲▼ = 지난 수업일(그날 끝) 순위와 비교 — 휴일에 들어온 사람도 바로 반영
const RN_CLASS_DAYS = ['2026-12-24', '2026-12-28', '2026-12-30', '2026-12-31'];
function rnRankData_() {
  return cjson_('rn:rank', 120, () => {
    const promos = rnPromoRows_().filter(rnReady_); const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    const base = RN_CLASS_DAYS.filter(d => d < today).pop() || '';
    const V = {}, B = {};
    vals_('rpv').slice(1).forEach(r => { const id = String(r[1]), w = String(r[3]); if (blocked_(w)) return; const dy = day_(r[0]), dw = dy + '#' + w; (V[id] = V[id] || {})[dw] = 1; if (base && dy <= base) (B[id] = B[id] || {})[dw] = 1; });
    const L = promos.map(x => ({ x: x, vis: Object.keys(V[x.id] || {}).length, bv: Object.keys(B[x.id] || {}).length }));
    const rk = (o, key) => o[key] > 0 ? 1 + L.filter(u => u[key] > o[key]).length : 0; // 같은 사람 수면 같은 순위
    const items = L.map(o => ({ id: o.x.id, kind: o.x.kind, team: o.x.team, name: o.x.name, sub: o.x.sub, img: { cat: (o.x.img || {}).cat || '' }, n: { vis: o.vis }, r: rk(o, 'vis'), pr: base ? rk(o, 'bv') : 0 }))
      .sort((a, b) => (a.r || 1e9) - (b.r || 1e9) || a.name.localeCompare(b.name));
    return { at: now_(), base: base, items: items };
  });
}
// 기획전별 · 들어온 구좌별 서로 다른 방문자 + 홈 방문자(홈을 본 서로 다른 사람) → 구좌 클릭률 = 그 구좌로 기획전에 들어온 사람 ÷ 홈을 본 사람
function rnFlow_() {
  return cjson_('rn:flow', 120, () => {
    const by = {}, src = {}, s1 = {}, s2 = {}, home = {};
    vals_('rpv').slice(1).forEach(r => { const id = String(r[1]), w = String(r[3]), sc = String(r[2] || 'direct'); if (blocked_(w)) return; const dw = day_(r[0]) + '#' + w, k = id + '#' + sc + '#' + dw; if (s1[k]) return; s1[k] = 1; const o = by[id] = by[id] || {}; o[sc] = (o[sc] || 0) + 1; if (!s2[sc + '#' + dw]) { s2[sc + '#' + dw] = 1; src[sc] = (src[sc] || 0) + 1; } });
    vals_('rimp').slice(1).forEach(r => { if (String(r[1]) !== 'home') return; const w = String(r[2]); if (!blocked_(w)) home[day_(r[0]) + '#' + w] = 1; }); // 12/25 모두 하루 기준(같은 사람은 하루에 한 번)
    return { by: by, src: src, home: Object.keys(home).length };
  });
}
// 12/25 방문 = 하루 기준 서로 다른 사람(DAU) — 같은 사람은 하루에 한 번, 다른 날 또 오면 또 셈 · 순위 · 기획전 페이지 · 기획전 탭 모두 같은 숫자
function rnPromoVisitors_() { return cjson_('rn:pvis', 120, () => { const m = {}, seen = {}; vals_('rpv').slice(1).forEach(r => { const id = String(r[1]), w = String(r[3]), dk = id + '#' + day_(r[0]) + '#' + w; if (blocked_(w) || seen[dk]) return; seen[dk] = 1; m[id] = (m[id] || 0) + 1; }); return m; }); }
/* ---------- 상태(편성 · 사다리) ---------- */
function rnState_() { const m = {}; vals_('rstate').slice(1).forEach(r => { m[String(r[0])] = parse_(r[1]) || {}; }); return m; }
function rnPut_(key, val) {
  const sh = sh_('rstate'); const v = sh.getDataRange().getValues(); let at = 0;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === key) { at = i + 1; break; }
  const row = [key, JSON.stringify(val), now_()]; if (at) sh.getRange(at, 1, 1, 3).setValues([row]); else sh.appendRow(row);
}
function rnSlot_(S, slot) { return Object.assign({ r: 1, phase: 'idle', live: [], cands: [] }, S[slot] || {}); }
/* ---------- 구좌 신청 ---------- */
function rnApplyRows_() { return vals_('rapply').slice(1).map((r, i) => ({ i: i + 2, at: r[0], slot: String(r[1]), who: String(r[2]), pid: String(r[3]), k: String(r[4] || ''), q: String(r[5] || ''), why: String(r[6] || ''), off: String(r[7] || '') !== '' })).filter(x => !x.off); }
function rnApply_(p) {
  const w = rnWho_(p.token); const slot = String(p.slot || ''); if (RN_APPLY.indexOf(slot) < 0) throw new Error('신청할 수 없는 구좌입니다');
  const S = rnState_(); const st = rnSlot_(S, slot); const voting = st.phase === 'open' || st.phase === 'closed'; if (voting && p.cancel) throw new Error(RN_SLOTS[slot].label + ' 투표가 진행 중이라 지금은 취소할 수 없어요(신청은 돼요)'); // 12/24 투표 중에도 신청 → 지금 회차 후보에 바로 추가
  const myId = rnMyPid_(w, p.pid);
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const mine = rnApplyRows_().filter(x => x.who === w.key && x.pid === myId); // 신청 · 취소는 기획전마다 따로(12/24)
    const cancel = x => sh_('rapply').getRange(x.i, 8).setValue(now_());
    if (p.cancel) { mine.filter(x => x.slot === slot).forEach(cancel); rnClear_(); return { ok: true, cancelled: true }; }
    const X = rnPromoRows_().find(o => o.id === myId); if (!X || !rnReady_(X)) throw new Error('먼저 이 개인 기획전을 다 만들어 주세요(이름 · 상품 6개 이상 · 이미지 3장)');
    const why = clip_(String(p.why || '').trim(), 60); // 12/24 신청 이유는 선택(비워도 됨)
    let k = '', q = '';
    if (slot.indexOf('theme') === 0) {
      k = String(p.k || ''); const P = rnProdsAll_().find(o => o.k === k); if (!P) throw new Error('하단 테마에 걸 상품을 골라 주세요'); // 12/24 내 상품이 아니어도 됨
      if (X.items[0] !== k) {
        if (!p.move) return { ok: false, needMove: true, error: '이 상품이 이 기획전 1번이 아니에요 — 1번으로 옮길까요?' };
        const items = [k].concat(X.items.filter(z => z !== k)).slice(0, 10); sh_('rpromo').getRange(X.i, 9).setValue(JSON.stringify(items)); sh_('rpromo').getRange(X.i, 11).setValue(now_());
      }
      mine.filter(x => x.slot.indexOf('theme') === 0).forEach(cancel); // 하단 테마는 기획전마다 주제 하나에만
    } else {
      if (slot === 'rec') { q = String(p.q || '').replace(/\s+/g, ' ').trim(); if (!/^[가-힣A-Za-z0-9 ]{2,12}$/.test(q)) throw new Error('추천 검색어는 2~12자(한글 · 영문 · 숫자)로 써 주세요'); }
      if (slot === 'push') { // 12/28 푸시 알림 — 어느 탭(매장)에서 · 제목 · 내용
        const tab = +p.tab; if (!(tab >= 1 && tab <= 8)) throw new Error('푸시를 띄울 탭(매장)을 골라 주세요');
        const t = String(p.title || '').replace(/\s+/g, ' ').trim(), b = String(p.body || '').replace(/\s+/g, ' ').trim();
        if (t.length < 2 || t.length > 20) throw new Error('푸시 제목은 2~20자로 써 주세요'); if (b.length < 2 || b.length > 40) throw new Error('푸시 내용은 2~40자로 써 주세요');
        k = String(tab); q = t + '\n' + b;
      }
      mine.filter(x => x.slot === slot).forEach(cancel);
    }
    add_('rapply', [now_(), slot, w.key, myId, k, q, why, '']);
    if (voting) { const st2 = rnSlot_(rnState_(), slot); if (st2.phase === 'open' || st2.phase === 'closed') { const have = (st2.cands || []).map(c => c.id); const add = rnCands_(slot).filter(c => have.indexOf(c.id) < 0); if (add.length) { st2.cands = (st2.cands || []).concat(add); rnPut_(slot, st2); } } }
  } finally { lock.releaseLock(); }
  rnClear_(); return { ok: true };
}
/* ---------- 후보 · 투표 ---------- */
function rnCands_(slot) {
  if (slot === 'tab') return [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ id: String(n), team: n, name: RN_STORES[n] }));
  const promos = rnPromoRows_(); const byId = {}; promos.forEach(x => { byId[x.id] = x; });
  if (slot === 'main') { const S = rnState_(); return [1, 2, 3, 4, 5, 6, 7, 8].map(n => { const pk = ((S['mainpick' + n] || {}).id) || ('T' + n); const L = [pk, 'T' + n, 'T' + n + '-2'].map(id => byId[id]).filter(x => x && x.kind === 'team' && x.team === n && rnReady_(x)); return L[0]; }).filter(Boolean).map(x => ({ id: x.id, team: x.team, pid: x.id, name: x.name, sub: x.sub })); } // 팀당 1개 — 팀이 고른 후보(없거나 미완성이면 완성된 다른 하나)
  const P = rnProdsFast_(); const byK = {}; P.forEach(o => { byK[o.k] = o; });
  return rnApplyRows_().filter(x => x.slot === slot && byId[x.pid] && rnReady_(byId[x.pid])).sort((a, b) => tms_(a.at) - tms_(b.at)).map(x => ({ id: x.pid, who: x.who, pid: x.pid, name: byId[x.pid].name, sub: byId[x.pid].sub, team: byId[x.pid].team, k: x.k, ptitle: x.k && byK[x.k] ? byK[x.k].title : '', q: x.q, why: x.why }));
}
function rnExcluded_(slot, c, w) { if (slot === 'tab' || slot === 'main') return +c.team === w.team; return c.who === w.key; }
function rnVotes_(slot, r) { const last = {}; vals_('rvote').slice(1).forEach(row => { if (String(row[1]) === slot + '#' + r) last[String(row[2])] = parse_(row[3]) || []; }); return last; }
function rnTally_(slot, st) {
  const V = rnVotes_(slot, st.r); const cnt = {}; (st.cands || []).forEach(c => { cnt[c.id] = 0; });
  Object.keys(V).forEach(v => (V[v] || []).forEach(id => { if (cnt[id] !== undefined) cnt[id]++; }));
  const ord = (st.cands || []).map((c, i) => [c.id, cnt[c.id], i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]);
  return { voters: Object.keys(V).length, rank: ord.map(x => ({ id: x[0], n: x[1] })) };
}
function rnVoteInfo_(p) {
  const w = rnWho_(p.token); const S = rnState_(); const slot = String(p.slot || ''); if (!RN_SLOTS[slot]) throw new Error('없는 구좌입니다');
  const st = rnSlot_(S, slot); const V = rnVotes_(slot, st.r);
  const cands = st.phase === 'idle' ? rnCands_(slot) : (st.cands || []);
  const out = { ok: true, slot: slot, label: RN_SLOTS[slot].label, votes: RN_SLOTS[slot].votes, n: RN_SLOTS[slot].n, phase: st.phase, r: st.r, me: { team: w.team, key: w.key }, mine: V[w.key] || [], voters: Object.keys(V).length, cands: cands.map(c => Object.assign({}, c, { off: rnExcluded_(slot, c, w) })) };
  if (st.phase === 'closed' || st.phase === 'done') out.tally = rnTally_(slot, st);
  if (st.phase === 'done') out.live = st.live;
  return out;
}
function rnVote_(p) {
  const w = rnWho_(p.token); const slot = String(p.slot || ''); if (!RN_SLOTS[slot]) throw new Error('없는 구좌입니다');
  const S = rnState_(); const st = rnSlot_(S, slot); if (st.phase !== 'open') throw new Error('지금은 ' + RN_SLOTS[slot].label + ' 투표 시간이 아니에요');
  const C = {}; (st.cands || []).forEach(c => { C[c.id] = c; });
  const pick = (Array.isArray(p.pick) ? p.pick : []).map(String).filter((x, i, A) => C[x] && A.indexOf(x) === i);
  if (!pick.length) throw new Error('하나 이상 골라 주세요');
  if (pick.length > RN_SLOTS[slot].votes) throw new Error(RN_SLOTS[slot].votes + '개까지 고를 수 있어요');
  if (pick.some(id => rnExcluded_(slot, C[id], w))) throw new Error(slot === 'tab' || slot === 'main' ? '우리 팀(매장)은 고를 수 없어요' : '내가 신청한 것은 고를 수 없어요');
  add_('rvote', [now_(), slot + '#' + st.r, w.key, JSON.stringify(pick)]);
  return { ok: true, mine: pick };
}
function rnRound_(p) {
  const slot = String(p.slot || ''); if (!RN_SLOTS[slot]) throw new Error('없는 구좌입니다'); const op = String(p.op || '');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const S = rnState_(); const st = rnSlot_(S, slot);
    if (op === 'open') { if (st.phase === 'open') return { ok: true }; if (st.phase === 'done' || st.phase === 'closed') throw new Error('이미 투표한 회차예요 — 다시 하려면 \'새 회차\'를 눌러 주세요'); const c = rnCands_(slot); if (!c.length) throw new Error('후보가 없어요(신청 · 팀 기획전 완성 확인)'); st.cands = c; st.phase = 'open'; st.openAt = now_(); }
    else if (op === 'close') { if (st.phase !== 'open') throw new Error('열린 투표가 아니에요'); st.phase = 'closed'; st.closeAt = now_(); }
    else if (op === 'reopen') { if (st.phase !== 'closed') throw new Error('마감한 투표만 다시 열 수 있어요'); st.phase = 'open'; }
    else if (op === 'confirm') {
      if (st.phase !== 'closed' && st.phase !== 'done') throw new Error('먼저 투표를 마감해 주세요');
      const ids = (st.cands || []).map(c => c.id); const order = (Array.isArray(p.order) ? p.order : []).map(String).filter((x, i, A) => ids.indexOf(x) >= 0 && A.indexOf(x) === i);
      if (!order.length) throw new Error('순서가 비어 있어요');
      if (slot === 'push') { const CT = {}; (st.cands || []).forEach(c => { CT[c.id] = String(c.k || ''); }); const seenT = {}; st.live = order.filter(id => { const t = CT[id]; if (!t || seenT[t]) return false; seenT[t] = 1; return true; }).slice(0, 8); } // 12/28 탭마다 순위가 가장 높은 1개
      else st.live = order.slice(0, RN_SLOTS[slot].n); st.reason = clip_(String(p.reason || ''), 80); st.phase = 'done'; st.doneAt = now_();
      st.hist = st.hist || {}; st.hist[st.r] = { live: st.live, reason: st.reason, at: st.doneAt, tally: rnTally_(slot, st) };
    }
    else if (op === 'new') { if (st.phase === 'open' || st.phase === 'closed') throw new Error('진행 중인 투표를 먼저 마감 · 확정해 주세요'); st.r = (+st.r || 1) + (st.phase === 'done' ? 1 : 0); st.phase = 'idle'; st.cands = []; }
    else throw new Error('알 수 없는 동작');
    rnPut_(slot, st); add_('log', [now_(), '편성 ' + op, slot + '#' + st.r, st.reason || '']);
  } finally { lock.releaseLock(); }
  rnClear_(); return { ok: true };
}
function rnLadder_() {
  const ids = rnPromoRows_().filter(rnReady_).map(x => x.id); if (!ids.length) throw new Error('완성된 기획전이 없어요');
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
  rnPut_('ladder', { order: ids, at: now_() }); add_('log', [now_(), '기획전 탭 사다리타기', String(ids.length), '']); rnClear_();
  return { ok: true, order: ids };
}
// 기획전 탭 순서 — 사다리 순서에서 시작 · 본 사람 10명이 넘은 기획전끼리만(12/25 30명 → 10명) 배너 클릭률(누른 사람 ÷ 본 사람) 순으로 자리를 바꿈 · 30분마다
function rnTabOrder_() {
  return cjson_('rn:tabord', 1800, () => {
    const S = rnState_(); const ready = rnPromoRows_().filter(rnReady_).map(x => x.id);
    let base = ((S.ladder || {}).order || []).filter(id => ready.indexOf(id) >= 0); ready.forEach(id => { if (base.indexOf(id) < 0) base.push(id); });
    const imp = {}, clk = {}, s1 = {}, s2 = {};
    vals_('rimp').slice(1).forEach(r => { if (String(r[1]) !== 'tab') return; const w = String(r[2]); if (blocked_(w)) return; String(r[3]).split(',').forEach(id => { if (!s1[id + '#' + w]) { s1[id + '#' + w] = 1; imp[id] = (imp[id] || 0) + 1; } }); });
    vals_('rpv').slice(1).forEach(r => { if (String(r[2]) !== 'tab') return; const id = String(r[1]), w = String(r[3]); if (blocked_(w) || s2[id + '#' + w]) return; s2[id + '#' + w] = 1; clk[id] = (clk[id] || 0) + 1; });
    const ok = base.filter(id => (imp[id] || 0) >= 10); const pos = base.map((id, i) => ok.indexOf(id) >= 0 ? i : -1).filter(i => i >= 0);
    const sorted = ok.slice().sort((a, b) => (clk[b] || 0) / imp[b] - (clk[a] || 0) / imp[a]); const out = base.slice(); pos.forEach((i, j) => { out[i] = sorted[j]; });
    return { order: out, imp: imp, clk: clk, ladderAt: (S.ladder || {}).at || '' };
  });
}
/* ---------- 홈 ---------- */
// 12/26 검색어 분석 — 8개 카테고리(매장)로 분류 · 기간(오늘 · 최근 7일 · 전체) · 일별
// 분류: ① 그 검색어로 찾히는 상품(상품명 · 태그 · 브랜드)이 가장 많은 매장 → ② 없으면(실패 검색어 등) 상품 규칙 · 검색어 사전 → ③ 미분류
const RN_QRULES = [
  [1, /스킨|선크림|썬크림|선케어|자외선|보습|수분|마스크팩|시트팩|클렌저|클렌징|여드름|피부|각질|미스트|에센스|아이크림|바디로션|바디워시|샴푸|린스|헤어/],
  [2, /메이크업|화장품|립|네일|블러셔|컨실러|프라이머|섀도|아이라이너|브로우|하이라이터|향수|향|코롱|바디미스트/],
  [3, /식품|냉장|냉동|구황작물|감자|바나나|해삼|음식|먹|간식|라면|빵|케이크|과일|고기|떡|음료|차$|커피|초콜릿|초코|견과|반찬|밥|국|찌개|소스|과자|쿠키|치즈|와인|맥주|술|딸기|귤|사과|김|햄|만두|피자|치킨/],
  [4, /스퀴지|주방|욕실|침구|이불|베개|담요|컵|텀블러|그릇|식기|수저|칫솔|치약|수건|도마|칼|주전자|밀폐|조리|매트리스|슬리퍼|욕실화|목욕|입욕/],
  [5, /핫팩|인천|교통|엔화|인테리어|수납|정리|캠핑|여행|책|도서|문구|다이어리|캘린더|달력|꽃|식물|화분|반려|강아지|고양이|장난감|퍼즐|향초|캔들|공연|전시|굿즈|포스터|러그|커튼|쿠션커버/],
  [6, /가방|백팩|에코백|지갑|모자|비니|양말|목도리|장갑|액세서리|귀걸이|이어링|시계|안경|선글라스|신발|운동화|슬리퍼|부츠|키링|벨트|헤어핀|머리띠|우산/],
  [7, /옷|티셔츠|맨투맨|후드|후디|패딩|코트|자켓|재킷|바지|청바지|원피스|치마|스커트|잠옷|파자마|속옷|운동복|레깅스|니트|가디건|셔츠|조끼/],
  [8, /전구|전자|가전|이어폰|헤드폰|헤드셋|충전|노트북|키보드|마우스|스피커|태블릿|아이패드|폰|휴대폰|청소기|드라이기|고데기|선풍기|히터|가습기|전기|카메라|게임|닌텐도|모니터|보조배터리/]
];
function rnQCat_(q, P) {
  const toks = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); if (!toks.length) return 0;
  const C = {}; P.forEach(o => { if (!(o.store >= 1 && o.store <= 8)) return; const t = String(o.title || '').toLowerCase(), g = String(o.tags || '').toLowerCase(), b = String(o.brand || '').toLowerCase(); let sc = 0; toks.forEach(k => { if (t.includes(k)) sc += 3; if (g.includes(k)) sc += 2; if (b.includes(k)) sc += 2; }); if (sc > 0) C[o.store] = (C[o.store] || 0) + sc; });
  const best = Object.keys(C).sort((a, b) => C[b] - C[a])[0]; if (best) return +best;
  const r = rnRuleStore_(q); if (r) return r;
  for (const x of RN_QRULES) if (x[1].test(String(q))) return x[0];
  return 0;
}
function rnQStat_(rg) {
  const now = Date.now(), today = day_(new Date()), from = rg === 'today' ? today : rg === '7d' ? day_(new Date(now - 6 * 864e5)) : '';
  const hide = String(cfg_('RN_HIDE_Q') || '').split(','); const P = rnProdsFast_(); const cat = {}; const catOf = q => (cat[q] != null ? cat[q] : (cat[q] = rnQCat_(q, P)));
  const T = {}, D = {}, K = {}; for (let c = 0; c <= 8; c++) K[c] = { c: c, times: 0, who: {}, fail: 0, fwho: {}, top: {} };
  vals_('rsearch').slice(1).forEach(r => {
    const dy = day_(r[0]); if (from && dy < from) return; const w = String(r[3] || ''); if (!w || blocked_(w)) return; const q = String(r[1] || '').trim(); if (!q) return; const nq = rnNorm_(q); if (hide.indexOf(nq) >= 0) return;
    const n = +r[2] || 0, c = catOf(q), x = T[nq] = T[nq] || { q: q, c: c, times: 0, who: {}, n: 0, fail: 0 };
    x.times++; x.who[w] = 1; if (n > 0) x.n = Math.max(x.n, n); else x.fail++;
    const d = D[dy] = D[dy] || { d: dy, times: 0, who: {}, fail: 0, q: {}, fq: {} }; d.times++; d.who[w] = 1; (d.q[nq] = d.q[nq] || {})[w] = 1; if (n <= 0) { d.fail++; (d.fq[nq] = d.fq[nq] || {})[w] = 1; }
    const k = K[c]; k.times++; k.who[w] = 1; (k.top[nq] = k.top[nq] || {})[w] = 1; if (n <= 0) { k.fail++; k.fwho[w] = 1; }
  });
  const nm = nq => (T[nq] || {}).q || nq, cnt = o => Object.keys(o).length, topOf = M => Object.keys(M).sort((a, b) => cnt(M[b]) - cnt(M[a]))[0];
  const terms = Object.keys(T).map(k => { const x = T[k]; return { q: x.q, c: x.c, n: cnt(x.who), times: x.times, res: x.n, fail: x.n === 0 }; }).sort((a, b) => b.n - a.n || b.times - a.times).slice(0, 600); // 12/26 카테고리별 목록용으로 넉넉히
  const cats = Object.keys(K).map(c => { const k = K[c]; return { c: +c, name: +c ? RN_STORES[c] : '미분류', times: k.times, n: cnt(k.who), fail: k.fail, fn: cnt(k.fwho), top: Object.keys(k.top).sort((a, b) => cnt(k.top[b]) - cnt(k.top[a])).slice(0, 3).map(nm) }; });
  const days = Object.keys(D).sort().reverse().map(dy => { const d = D[dy]; const tq = topOf(d.q), fq = topOf(d.fq); return { d: dy, times: d.times, n: cnt(d.who), fail: d.fail, top: tq ? nm(tq) : '', topN: tq ? cnt(d.q[tq]) : 0, ftop: fq ? nm(fq) : '', ftopN: fq ? cnt(d.fq[fq]) : 0 }; });
  return { range: rg, from: from, at: now_(), cats: cats, terms: terms, days: days, stores: RN_STORES };
}
function rnPop_(from, to) {
  const hide = String(cfg_('RN_HIDE_Q') || '').split(','); const W = {}, has = {};
  vals_('rsearch').slice(1).forEach(r => { const t = tms_(r[0]); if (t < from || t > to) return; const q = rnNorm_(r[1]); if (!q || hide.indexOf(q) >= 0) return; const w = String(r[3]); if (blocked_(w)) return; (W[q] = W[q] || {})[w] = 1; if (+r[2] > 0) has[q] = String(r[1]).trim(); });
  return Object.keys(W).filter(q => has[q] && Object.keys(W[q]).length >= 2).map(q => ({ q: has[q], n: Object.keys(W[q]).length, key: q })).sort((a, b) => b.n - a.n).slice(0, 10);
}
function rnHomeData_() {
  const S = rnState_(); const promos = rnPromoRows_(); const byId = {}; promos.forEach(x => { byId[x.id] = x; }); const P = rnProdsFast_(); const byK = {}; P.forEach(o => { byK[o.k] = o; });
  const card = id => byId[id] && rnReady_(byId[id]) ? rnPromoCard_(byId[id]) : null;
  const prod = o => o ? { k: o.k, title: o.title, brand: o.brand, price: o.price, list: o.list, thumb: o.thumb, url: o.url, store: o.store, cart: o.cart, like: o.like, buy: o.buy, ev: o.ev } : null;
  const slots = {};
  Object.keys(RN_SLOTS).forEach(slot => {
    const st = rnSlot_(S, slot); const o = { phase: st.phase, r: st.r, label: RN_SLOTS[slot].label, items: [] };
    const C = {}; (st.cands || []).forEach(c => { C[c.id] = c; }); const H = st.hist || {}; let live = st.live || [];
    if (st.phase !== 'done') { const ks = Object.keys(H).map(Number).sort((a, b) => b - a); live = ks.length ? H[ks[0]].live : []; }
    if (slot === 'tab') o.items = live.map(Number);
    else if (slot === 'main') o.items = live.map(card).filter(Boolean);
    else o.items = live.map(id => { const c = C[id] || {}; const pc = card(c.pid); if (!pc) return null; return slot === 'push' ? { promo: pc, q: c.q || '', tab: +c.k || 0 } : { promo: pc, q: c.q || '', prod: c.k ? prod(byK[c.k]) : null }; }).filter(Boolean);
    slots[slot] = o;
  });
  const PF = rnFoldB_(P); // 12/28 묶음 — 묶인 상품은 대표 상품 하나로(숫자는 묶음 합계)
  const used = {}; // 12/28 자동 영역 세 줄(많이 산 → 많이 담은 → 많이 찜한)에 같은 상품이 겹치지 않게 — 앞 줄에 나온 상품은 다음 줄에서 뺌
  const top = (f, n) => PF.filter(o => o.store >= 1 && o.store <= 8 && f(o) > 0 && !used[o.bid || o.k]).sort((a, b) => f(b) - f(a) || b.cart - a.cart).slice(0, n || 10).map(o => { used[o.bid || o.k] = 1; return Object.assign(prod(o), o.bid ? { bid: o.bid, bn: o.bn } : {}); });
  const auto = S.auto || {};
  const now = Date.now();
  const pop = rnPop_(now - 864e5, now), prev = rnPop_(now - 864e5 - 36e5, now - 36e5);
  pop.forEach((x, i) => { const j = prev.findIndex(y => y.key === x.key); x.mv = j < 0 ? 'new' : j > i ? 'up' : j < i ? 'down' : ''; });
  return { on: rnOn_(), stores: RN_STORES, themes: RN_THEMES, slots: slots, auto: { on: !!auto.on, buy: top(o => o.buy), cart: top(o => o.cart), like: top(o => o.like) }, pop: pop, at: now_() };
}
/* ---------- 내 화면 · 매장 관리 ---------- */
function rnMe_(token) {
  const w = rnWho_(token); const promos = rnPromoRows_(); const myIds = rnMyIds_(w); const myId = myIds[0];
  const mineP = promos.find(x => x.id === myId), teamP = promos.find(x => x.id === 'T' + w.team), teamP2 = promos.find(x => x.id === 'T' + w.team + '-2');
  const P = rnProdsAll_().filter(o => o.own === w.key || o.store === w.team).map(o => ({ k: o.k, title: o.title, price: o.price, thumb: o.thumb, store: o.store, mine: o.own === w.key, url: o.url }));
  const S = rnState_(); const ph = {}; Object.keys(RN_SLOTS).forEach(s => { ph[s] = rnSlot_(S, s).phase; });
  const ap = rnApplyRows_().filter(x => x.who === w.key).map(x => ({ slot: x.slot, pid: x.pid, k: x.k, q: x.q, why: x.why }));
  const pack = x => x ? Object.assign(rnPromoCard_(x), { items: x.items, need: rnNeed_(x), upd: fmtT_(x.upd) }) : null;
  return { ok: true, me: { key: w.key, team: w.team, store: RN_STORES[w.team], name: w.name }, promo: pack(mineP), promos: myIds.map(id => pack(promos.find(x => x.id === id))).filter(Boolean), team: pack(teamP), team2: pack(teamP2), mainPick: ((rnState_()['mainpick' + w.team] || {}).id) || ('T' + w.team), prods: P, apply: ap, phase: ph, themes: RN_THEMES, stores: RN_STORES };
}
function rnShopAdmin_(p) {
  const w = rnWho_(p.token); const P = rnProdsAll_(); const mine = P.filter(o => o.store === w.team);
  const memos = rnMemoRows_().filter(m => { const o = P.find(x => x.k === m.k); return o && (o.store === w.team || o.own === w.key); });
  const since = Date.now() - 7 * 864e5; const F = {};
  vals_('rsearch').slice(1).forEach(r => { if (+r[2] > 0 || tms_(r[0]) < since) return; const q = rnNorm_(r[1]); if (!q || blocked_(r[3])) return; const o = F[q] = F[q] || { q: String(r[1]).trim(), who: {}, last: '' }; o.who[String(r[3])] = 1; o.last = fmtT_(r[0]); });
  const fails = Object.keys(F).map(q => ({ q: F[q].q, n: Object.keys(F[q].who).length, last: F[q].last })).sort((a, b) => b.n - a.n).slice(0, 50);
  const S = rnState_(); const promos = rnPromoRows_().filter(x => x.team === w.team && rnReady_(x)).map(rnPromoCard_);
  const B = rnBundleRows_(); const myB = B.filter(b => b.team === w.team); const bst = rnBundleStats_(myB.map(b => b.id));
  return { ok: true, bundles: myB.map(b => ({ id: b.id, name: b.name, rep: b.rep, items: b.items, by: b.by, up: b.up, stat: bst[b.id] })), allB: B.map(b => ({ id: b.id, team: b.team, name: b.name, items: b.items })), team: w.team, store: RN_STORES[w.team], prods: mine.map(o => ({ k: o.k, title: o.title, price: o.price, thumb: o.thumb, url: o.url, cart: o.cart, like: o.like, buy: o.buy, disp: o.disp, pv: o.pv, tags: o.tags })), memos: memos, fails: fails, promos: promos, order: ((S['sord' + w.team] || {}).order || []), visitors: rnPromoVisitors_(), flow: rnFlow_() };
}
// ---------- 12/28 묶음전시 — 여러 상품을 묶음 하나로 · 목록엔 대표 상품만(외 N개) · 누르면 묶음 페이지에서 옵션처럼 고름 ----------
// 운영팀이 만들고 고침(팀원 누구나 · 마지막 저장) · 다른 매장 상품도 넣을 수 있음 · 개수 제한 없음 · 한 상품을 여러 묶음에 넣을 수 있음(12/30)
function rnBundleRows_() { return vals_('rbundle').slice(1).map((r, i) => ({ i: i + 2, id: String(r[0]), at: fmtT_(r[1]), team: +r[2] || 0, by: String(r[3]), name: String(r[4] || ''), rep: String(r[5] || ''), items: (() => { try { const a = JSON.parse(r[6] || '[]'); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } })(), up: fmtT_(r[7]) })).filter(x => x.id && x.items.length >= 2); }
function rnBundlesPub_() { return cjson_('rn:bund', 60, () => { const K = {}; rnProdsFast_().forEach(o => { K[o.k] = 1; }); return rnBundleRows_().map(b => { const items = b.items.filter(k => K[k]); return { id: b.id, team: b.team, name: b.name, rep: K[b.rep] ? b.rep : items[0], items: items }; }).filter(b => b.items.length >= 2); }); }
function rnBundleSave_(p) {
  const w = rnWho_(p.token); if (!(w.team >= 1)) throw new Error('운영팀이 정해진 뒤에 만들 수 있어요');
  const name = clip_(String(p.name || '').trim(), 20); if (!name) throw new Error('묶음 이름을 적어 주세요');
  const K = {}; rnProdsAll_().forEach(o => { K[o.k] = o; });
  const items = (Array.isArray(p.items) ? p.items : []).map(String).filter((k, i, A) => K[k] && A.indexOf(k) === i).slice(0, 30);
  if (items.length < 2) throw new Error('상품을 2개 이상 골라 주세요');
  const rep = String(p.rep || ''); if (items.indexOf(rep) < 0) throw new Error('대표 상품을 골라 주세요(묶은 상품 중 하나)');
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const rows = rnBundleRows_(); let id = String(p.id || ''); const R = id ? rows.find(x => x.id === id) : null;
    if (id && !R) throw new Error('없는 묶음이에요(지워졌을 수 있음) — 새로고침해 주세요');
    if (R && R.team !== w.team) throw new Error('우리 팀 묶음만 고칠 수 있어요');
    // 12/30 한 상품을 여러 묶음에 넣을 수 있음(사용자 결정) — 다른 묶음과 겹쳐도 저장
    const row = [id, now_(), w.team, w.key, name, rep, JSON.stringify(items), now_()];
    if (R) { row[1] = sh_('rbundle').getRange(R.i, 2).getValue(); sh_('rbundle').getRange(R.i, 1, 1, 8).setValues([row]); }
    else { id = 'B' + Utilities.getUuid().replace(/-/g, '').slice(0, 8); row[0] = id; add_('rbundle', row); }
    rnClear_(); return { ok: true, id: id };
  } finally { lock.releaseLock(); }
}
function rnBundleDel_(p) {
  const w = rnWho_(p.token); const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { const R = rnBundleRows_().find(x => x.id === String(p.id || '')); if (!R) return { ok: true }; if (R.team !== w.team) throw new Error('우리 팀 묶음만 지울 수 있어요'); sh_('rbundle').deleteRow(R.i); rnClear_(); return { ok: true }; } finally { lock.releaseLock(); }
}
function rnBundleStats_(ids) { const S = {}; ids.forEach(id => { S[id] = { v: {}, k: {} }; }); vals_('rbv').slice(1).forEach(r => { const o = S[String(r[1])]; if (!o || blocked_(r[3])) return; const who = String(r[3]); o.v[who] = 1; const k = String(r[2] || ''); if (k) { o.k[k] = o.k[k] || {}; o.k[k][who] = 1; } }); const out = {}; ids.forEach(id => { const o = S[id]; const pk = {}; Object.keys(o.k).forEach(k => { pk[k] = Object.keys(o.k[k]).length; }); out[id] = { visit: Object.keys(o.v).length, pick: pk }; }); return out; }
function rnBundMap_(B) { const M = {}; B.forEach(b => b.items.forEach(k => { if (!M[k]) M[k] = b; })); B.forEach(b => { if (b.rep) M[b.rep] = b; }); return M; } // 12/30 한 상품이 여러 묶음에 — 대표 상품은 자기 묶음으로, 나머지는 먼저 만든 묶음으로
function rnFoldB_(P) { const B = rnBundlesPub_(); if (!B.length) return P; const byK = {}; P.forEach(o => { byK[o.k] = o; }); const BM = rnBundMap_(B); const out = []; const done = {}; P.forEach(o => { const b = BM[o.k]; if (!b) { out.push(o); return; } if (done[b.id]) return; done[b.id] = 1; const r = byK[b.rep] || o; const x = Object.assign({}, r, { bid: b.id, bn: b.items.length, cart: 0, like: 0, buy: 0 }); b.items.forEach(k => { const m = byK[k]; if (m) { x.cart += m.cart || 0; x.like += m.like || 0; x.buy += m.buy || 0; } }); out.push(x); }); return out; }
// ---------- 12/30 · 12/31 엑셀 수업용 — H-마켓 실적 내려받기(강사) · 기간(from~to) 기록만 · 반복 접속 제외 · 방문자는 번호로 ----------
function rnExport_(p) {
  const ok = d => /^\d{4}-\d\d-\d\d$/.test(String(d || ''));
  const from = ok(p.from) ? String(p.from) : '2026-12-28', to = ok(p.to) ? String(p.to) : '9999-12-31';
  const inR = v => { const d = day_(v); return d >= from && d <= to; };
  const SRC = { main: '메인 배너', quick: '퀵메뉴', band: '띠배너', t1: '하단 테마1', t2: '하단 테마2', t3: '하단 테마3', rec: '추천 검색어', search: '검색', shop: '매장', tab: '기획전 탭', best: '베스트', new: 'NEW 탭', rel: '함께 볼 기획전', rank: '기획전 순위', popup: '홈 팝업', push: '푸시 알림', share: '공유 링크', direct: '직접(링크)' };
  const DEV = {}; let dn = 0; const vid = w => { if (!DEV[w]) DEV[w] = '방문자' + ('000' + (++dn)).slice(-3); return DEV[w]; };
  const promos = rnPromoRows_(); const byId = {}; promos.forEach(x => { byId[x.id] = x; });
  const owner = x => x.kind === 'team' ? '운영' + x.team + '팀' : String(x.own).split('|')[1] || '';
  // 기획전 방문 기록(원자료) — 같은 날 · 같은 사람 · 같은 기획전 · 같은 구좌는 한 번만(12/25 하루 기준)
  const visits = [], seen = {};
  vals_('rpv').slice(1).forEach(r => { if (!inR(r[0])) return; const id = String(r[1]), w = String(r[3]), sc = String(r[2] || 'direct'); if (!w || blocked_(w)) return; if (sc === 'me' || sc === 'admin') return; /* 12/30 사용자 — 교육생 편집 화면 '내 기획전 페이지 보기'(me) · 강사 화면(admin)은 유입 기록에서 뺌 */ const k = id + '#' + sc + '#' + day_(r[0]) + '#' + w; if (seen[k]) return; seen[k] = 1; const x = byId[id]; if (!x) return; const t = String(r[0] instanceof Date ? kst_(r[0]).slice(0, 16) : r[0]).slice(0, 16); visits.push([t.slice(0, 10), +t.slice(11, 13) || 0, x.name, x.kind === 'team' ? '팀' : '개인', '운영' + x.team + '팀', RN_STORES[x.team] || '', SRC[sc] || sc, vid(w)]); });
  // 기획전 요약
  const pv = {}, ps = {}; visits.forEach(v => { const k = v[2] + '#' + v[4], dw = v[0] + '#' + v[7]; (pv[k] = pv[k] || {})[dw] = 1; (ps[k + '#' + v[6]] = ps[k + '#' + v[6]] || {})[dw] = 1; }); // 하루 기준 사람 수의 합
  const srcL = ['메인 배너', '퀵메뉴', '띠배너', '하단 테마1', '하단 테마2', '하단 테마3', '추천 검색어', '검색', '매장', '기획전 탭', '베스트', 'NEW 탭', '함께 볼 기획전', '기획전 순위', '직접(링크)'];
  const plist = promos.filter(rnReady_).map(x => { const k = x.name + '#운영' + x.team + '팀'; return [x.name, x.kind === 'team' ? '팀' : '개인', '운영' + x.team + '팀', RN_STORES[x.team] || '', owner(x), x.items.length, Object.keys(pv[k] || {}).length].concat(srcL.map(s => Object.keys(ps[k + '#' + s] || {}).length)); }).sort((a, b) => b[6] - a[6]);
  // 구좌 클릭률 — 홈을 본 사람 중 그 구좌로 기획전에 들어온 사람
  const home = {}; vals_('rimp').slice(1).forEach(r => { if (!inR(r[0]) || String(r[1]) !== 'home') return; const w = String(r[2]); if (w && !blocked_(w)) home[day_(r[0]) + '#' + w] = 1; });
  const H = Object.keys(home).length; const bySrc = {}; visits.forEach(v => { (bySrc[v[6]] = bySrc[v[6]] || {})[v[0] + '#' + v[7]] = 1; }); // 하루 기준
  const slots = ['메인 배너', '퀵메뉴', '띠배너', '하단 테마1', '하단 테마2', '하단 테마3', '홈 팝업'].map(s => { const c = Object.keys(bySrc[s] || {}).length; return [s, H, c, H ? Math.round(c / H * 1000) / 10 : 0]; });
  { const ps = {}; vals_('rimp').slice(1).forEach(r => { if (!inR(r[0]) || String(r[1]) !== 'push') return; const w = String(r[2]); if (w && !blocked_(w)) ps[day_(r[0]) + '#' + w] = 1; }); const PH = Object.keys(ps).length, c = Object.keys(bySrc['푸시 알림'] || {}).length; if (PH || c) slots.push(['푸시 알림(푸시를 본 사람 기준)', PH, c, PH ? Math.round(c / PH * 1000) / 10 : 0]); } // 12/28
  // 검색어
  const PQ = rnProdsFast_(), QC = {}, qcat = q => (QC[q] != null ? QC[q] : (QC[q] = rnQCat_(q, PQ))); const QD = {};
  const Q = {}; vals_('rsearch').slice(1).forEach(r => { if (!inR(r[0])) return; const w = String(r[3]); if (!w || blocked_(w)) return; const q = String(r[1] || '').trim(); if (!q) return; const nq = rnNorm_(q); const o = Q[nq] = Q[nq] || { q: q, who: {}, n: 0, zero: 0, times: 0 }; o.who[w] = 1; o.times++; if (+r[2] > 0) o.n = Math.max(o.n, +r[2]); else o.zero++; const dk = day_(r[0]) + '#' + nq; const od = QD[dk] = QD[dk] || { d: day_(r[0]), q: q, who: {}, times: 0, n: 0 }; od.who[w] = 1; od.times++; if (+r[2] > 0) od.n = Math.max(od.n, +r[2]); });
  const qs = Object.keys(Q).map(k => { const o = Q[k]; const c = qcat(o.q); return [o.q, c ? RN_STORES[c] : '미분류', Object.keys(o.who).length, o.times, o.n, o.n ? '' : '실패(결과 0)']; }).sort((a, b) => b[2] - a[2] || b[3] - a[3]);
  const qd = Object.keys(QD).map(k => { const o = QD[k]; const c = qcat(o.q); return [o.d, o.q, c ? RN_STORES[c] : '미분류', Object.keys(o.who).length, o.times, o.n, o.n ? '' : '실패(결과 0)']; }).sort((a, b) => a[0].localeCompare(b[0]) || b[3] - a[3]); // 12/26 일별
  // 상품(누적 숫자 · 상품 페이지 방문은 12/24 리뉴얼부터)
  const B = rnBundleRows_(); const bm = {}; B.forEach(b => b.items.forEach(k => { bm[k] = b.name; }));
  const prods = rnProdsAll_().filter(o => o.store >= 1).map(o => [o.title, RN_STORES[o.store] || '', '운영' + o.store + '팀', o.brand || '', o.list || o.price, o.price, o.list > o.price ? Math.round((1 - o.price / o.list) * 100) : 0, o.ev ? o.ev.n : '', o.pv || 0, o.cart || 0, o.like || 0, o.buy || 0, bm[o.k] || '', String(o.own || '').indexOf('|') > 0 ? String(o.own).split('|')[1] : '']).sort((a, b) => a[2].localeCompare(b[2]) || b[9] - a[9]);
  // 묶음
  const bv = {}; vals_('rbv').slice(1).forEach(r => { if (!inR(r[0])) return; const w = String(r[3]); if (!w || blocked_(w)) return; (bv[String(r[1])] = bv[String(r[1])] || {})[w] = 1; });
  const K = {}; rnProdsAll_().forEach(o => { K[o.k] = o; });
  const bund = B.map(b => [b.name, '운영' + b.team + '팀', RN_STORES[b.team] || '', K[b.rep] ? K[b.rep].title : '', b.items.length, Object.keys(bv[b.id] || {}).length]);
  // 12/30 사용자 — 12/31 '우리 매장 성과 보고서'용: 팀별 성과 · 개인별 성과 · 성과 찾기(팀 · 이름 드롭다운)
  const TL = [1, 2, 3, 4, 5, 6, 7, 8].map(t => '운영' + t + '팀');
  const tsum = (L, i) => L.reduce((a, r) => a + (+r[i] || 0), 0);
  const teamRows = TL.map((T, i) => { const pl = plist.filter(r => r[2] === T), pr = prods.filter(r => r[2] === T); return [T, RN_STORES[i + 1] || '', pl.length, tsum(pl, 6), pr.length, tsum(pr, 9), tsum(pr, 10), tsum(pr, 11), bund.filter(r => r[1] === T).length]; });
  const TM = rnTeamMap_(); const pvOf = {}; plist.forEach(r => { pvOf[r[0] + '#' + r[2]] = r[6]; });
  const allP = rnProdsAll_();
  const perRows = vals_('person').slice(1).map(r => String(r[0]) + '|' + String(r[1])).filter((k, i, A) => k.indexOf('|') > 0 && String(k.split('|')[1]).trim() && A.indexOf(k) === i).map(k => {
    const t = rnTeamOf_(k, TM); if (!t) return null; const T = '운영' + t + '팀';
    const myPv = promos.filter(x => x.kind !== 'team' && x.own === k && rnReady_(x)).reduce((a, x) => a + (pvOf[x.name + '#운영' + x.team + '팀'] || 0), 0);
    const mine = allP.filter(o => String(o.own || '') === k);
    return [awName_(k), T, myPv, mine.length, mine.reduce((a, o) => a + (o.cart || 0), 0), mine.reduce((a, o) => a + (o.like || 0), 0), mine.reduce((a, o) => a + (o.buy || 0), 0)];
  }).filter(Boolean).sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
  const teamHead = ['운영팀', '매장', '기획전 수', '기획전 유입', '상품 수', '장바구니', '찜', '구매', '묶음 수'];
  const perHead = ['이름', '운영팀', '개인 기획전 유입', '등록 상품', '장바구니', '찜', '구매'];
  const findForm = { cells: [
      [1, 1, "성과 찾기 — 노란 칸(▼)에서 고르고, 흰 칸에 VLOOKUP을 써 보세요 · 열 번호는 머리글 위 숫자", 'b'],
      [3, 1, '① 우리 팀 — 팀별 성과 시트에서 찾기', 'b']].concat(
      teamHead.map((h, j) => [4, j + 1, j + 1, 'n']), teamHead.map((h, j) => [5, j + 1, h, 'h']), [[6, 1, '▼ 운영팀 고르기', 'y']], teamHead.slice(1).map((h, j) => [6, j + 2, '', 'w']),
      [[7, 1, "예) 기획전 유입:  =VLOOKUP($A$6, '팀별 성과'!$A$2:$I$" + (teamRows.length + 1) + ", 4, 0)", 'g'],
       [9, 1, '② 내 이름 — 개인별 성과 시트에서 찾기', 'b']],
      perHead.map((h, j) => [10, j + 1, j + 1, 'n']), perHead.map((h, j) => [11, j + 1, h, 'h']), [[12, 1, '▼ 이름 고르기', 'y']], perHead.slice(1).map((h, j) => [12, j + 2, '', 'w']),
      [[13, 1, "예) 개인 기획전 유입:  =VLOOKUP($A$12, '개인별 성과'!$A$2:$G$" + (perRows.length + 1) + ", 3, 0)", 'g'],
       [15, 1, '※ 못 하면 팀별 성과 · 개인별 성과 시트에서 우리 줄을 눈으로 찾아 옮겨 적어도 돼요 · AI에 붙일 때는 이름 대신 팀원 A · B', 'g']]),
    dv: [['A6', "'팀별 성과'!$A$2:$A$" + (teamRows.length + 1)], ['A12', "'개인별 성과'!$A$2:$A$" + (perRows.length + 1)]], widths: [18, 14, 14, 14, 12, 12, 10, 10, 10] };
  return { ok: true, from: from, to: to === '9999-12-31' ? '' : to, at: now_(), sheets: [
    { name: '기획전 성과', head: ['기획전', '종류', '운영팀', '매장', '만든 사람', '상품 수', '유입(일 단위 순방문)'].concat(srcL.map(s => s === '매장' ? '매장 탭' : s)), rows: plist }, // 12/30 유입 구좌 '매장' 열 → '매장 탭'(가게 이름 '매장' 열과 이름이 겹쳐 d1 답이 틀어지던 것)
    { name: '구좌 클릭률', head: ['구좌', '홈을 본 사람', '이 구좌로 들어온 사람', '클릭률(%)'], rows: slots },
    { name: '기획전 유입 기록', head: ['날짜', '시', '기획전', '종류', '운영팀', '매장', '유입 구좌', '방문자 번호'], rows: visits },
    { name: '검색어', head: ['검색어', '카테고리', '찾은 사람', '검색 횟수', '결과 수', '실패'], rows: qs },
    { name: '검색어(일별)', head: ['날짜', '검색어', '카테고리', '찾은 사람', '검색 횟수', '결과 수', '실패'], rows: qd },
    { name: '상품', head: ['상품', '매장', '운영팀', '브랜드', '정가', '판매가', '할인율(%)', '행사명', '상품 페이지 방문(12/24~)', '장바구니(누적)', '찜(누적)', 'H-머니 구매(누적)', '묶음', '등록한 사람'], rows: prods },
    { name: '묶음', head: ['묶음', '운영팀', '매장', '대표 상품', '상품 수', '방문(사람)'], rows: bund },
    { name: '팀별 성과', head: teamHead, rows: teamRows },
    { name: '개인별 성과', head: perHead, rows: perRows },
    { name: '성과 찾기', head: [], rows: [], form: findForm }
  ] };
}
function rnShopOrder_(p) { const w = rnWho_(p.token); const ids = rnPromoRows_().filter(x => x.team === w.team).map(x => x.id); const order = (Array.isArray(p.order) ? p.order : []).map(String).filter((x, i, A) => ids.indexOf(x) >= 0 && A.indexOf(x) === i); rnPut_('sord' + w.team, { order: order, by: w.key, at: now_() }); rnClear_(); return { ok: true }; }
function rnMemoRows_() { return vals_('rmemo').slice(1).map((r, i) => ({ i: i + 2, id: String(r[0]), at: fmtT_(r[1]), k: String(r[2]), who: String(r[3]), text: String(r[4]), done: String(r[5] || '') !== '', doneBy: String(r[6] || '') })); }
function rnMemo_(p) {
  const w = rnWho_(p.token); const k = String(p.k || ''); const P = rnProdsAll_().find(o => o.k === k); if (!P) throw new Error('없는 상품입니다');
  if (P.own === w.key) throw new Error('내 상품에는 점검 메모를 남기지 않아요 — 바로 고쳐 주세요');
  const text = clip_(String(p.text || '').trim(), 120); if (text.length < 5) throw new Error('무엇이 이상한지 5자 이상 써 주세요');
  add_('rmemo', [Utilities.getUuid().slice(0, 8), now_(), k, w.key, text, '', '']); return { ok: true };
}
function rnMemoDone_(p) {
  const w = rnWho_(p.token); const m = rnMemoRows_().find(x => x.id === String(p.id || '')); if (!m) throw new Error('없는 메모입니다');
  const P = rnProdsAll_().find(o => o.k === m.k); if (!P || (P.own !== w.key && P.store !== w.team)) throw new Error('상품 주인 · 매장 운영팀만 표시할 수 있어요');
  sh_('rmemo').getRange(m.i, 6, 1, 2).setValues([[p.on === false ? '' : now_(), p.on === false ? '' : w.key]]); return { ok: true };
}
/* ---------- 강사 화면 ---------- */
function rnAdminData_() {
  const S = rnState_(); const tm = rnTeamMap_(); const promos = rnPromoRows_(); const ap = rnApplyRows_();
  const people = Object.keys(tm).map(k => ({ key: k, team: tm[k].team, how: tm[k].how, guess: tm[k].guess || '' }));
  const prods = rnProdsFast_().map(o => ({ k: o.k, title: o.title, store: o.store, auto: o.auto, own: o.own, old: o.old, url: o.url, cart: o.cart, like: o.like, buy: o.buy, disp: o.disp })); // 12/26 직전 목록(매장 옮기면 바로 새로)
  const slots = {}; Object.keys(RN_SLOTS).forEach(s => { const st = rnSlot_(S, s); slots[s] = { phase: st.phase, r: st.r, label: RN_SLOTS[s].label, n: RN_SLOTS[s].n, votes: RN_SLOTS[s].votes, live: st.live || [], reason: st.reason || '', cands: st.phase === 'idle' ? rnCands_(s) : (st.cands || []), apps: ap.filter(x => x.slot === s).length, hist: st.hist || {} }; if (st.phase !== 'idle') slots[s].tally = rnTally_(s, st); });
  const now = Date.now();
  return { ok: true, on: rnOn_(), stores: RN_STORES, people: people, prods: prods, promos: promos.map(x => Object.assign(rnPromoCard_(x), { own: x.own, need: rnNeed_(x), upd: fmtT_(x.upd) })), slots: slots, ladder: S.ladder || null, auto: S.auto || {}, pop: rnPop_(now - 864e5, now), hide: String(cfg_('RN_HIDE_Q') || ''), tabOrder: rnTabOrder_(), visitors: rnPromoVisitors_(), flow: rnFlow_() };
}

/* ---------- 12/16 H-머니 리뷰 — 반 친구(H-머니) vs 손님(12/17~오늘 장바구니 · 찜) · 지금 매장 배정 기준 · 우리 반(교육생 · 강사)만 ----------
 * 손님 = 개인 상품은 반 친구 입장 기록을 뺀 것(f:) · 조 상품 장바구니는 누가 담았는지 안 남아 전부 · 반복 접속은 공개 기준(blocked_)으로 뺌
 * 추정 매출 = 손님 장바구니 × 판매가(조 상품은 담은 수량까지) */
function rnReview_(p) {
  let who; try { who = viewer_(p.token); } catch (e) { throw new Error('우리 반만 볼 수 있어요 — 입장해 주세요'); }
  if (who !== '강사' && who.indexOf('|') < 0) throw new Error('우리 반만 볼 수 있어요 — 나로 입장해 주세요');
  return cjson_('rn:review', 120, () => {
    const P = rnProdsAll_(); const byK = {}; P.forEach(o => { byK[o.k] = { k: o.k, title: o.title, price: o.price, store: o.store, url: o.url, own: o.own, hb: 0, hw: 0, why: [], cart: 0, like: 0, sales: 0 }; });
    const H = {}; const buyers = {};
    hmRows_().filter(x => !x.off).forEach(x => { const o = byK['p:' + x.team + '|' + x.name]; if (!o) return; if (x.kind === 'wish') o.hw++; else { o.hb++; (buyers[o.store] = buyers[o.store] || {})[x.who] = 1; } if (x.why) o.why.push(x.why); });
    const from = RN_DISP[0]; const okD = t => day_(t) >= from;
    vals_('cart').slice(1).forEach(r => { if (!okD(r[0]) || blocked_(r[6])) return; const o = byK['t:' + String(r[1])]; if (!o) return; const q = Math.max(1, +r[3] || 1); o.cart += q; o.sales += q * o.price; });
    vals_('like').slice(1).forEach(r => { if (r[2] !== 'store' || !okD(r[0]) || blocked_(r[3])) return; const o = byK['t:' + String(r[1])]; if (o) o.like++; });
    vals_('preact').slice(1).forEach(r => { const site = String(r[3]); if (site.indexOf('store') !== 0 || !okD(r[0])) return; const w = String(r[5]); if (w.indexOf('f:') !== 0 || blocked_(w)) return; const k = 'p:' + String(r[1]) + '|' + String(r[2]) + (site.indexOf(':') > 0 ? '|' + site.split(':')[1] : ''); const o = byK[k]; if (!o) return; const kd = String(r[4]); if (kd === 'cart') { o.cart++; o.sales += o.price; } else if (kd === 'like') o.like++; });
    const stores = []; for (let n = 1; n <= 8; n++) {
      const L = Object.keys(byK).map(k => byK[k]).filter(o => o.store === n);
      const top = (f) => L.slice().sort((a, b) => f(b) - f(a) || b.cart - a.cart)[0];
      const th = top(o => o.hb), tc = top(o => o.cart);
      stores.push({ n: n, name: RN_STORES[n], team: n, hmPeople: Object.keys(buyers[n] || {}).length, hmBuys: L.reduce((a, o) => a + o.hb, 0), hmWish: L.reduce((a, o) => a + o.hw, 0), hmTop: th && th.hb ? { title: th.title, n: th.hb, why: th.why.slice(0, 12) } : null, cart: L.reduce((a, o) => a + o.cart, 0), like: L.reduce((a, o) => a + o.like, 0), sales: L.reduce((a, o) => a + o.sales, 0), cTop: tc && tc.cart ? { title: tc.title, n: tc.cart } : null, same: !!(th && tc && th.hb && tc.cart && th.k === tc.k), items: L.sort((a, b) => b.hb - a.hb || b.cart - a.cart).map(o => ({ title: o.title, url: o.url, price: o.price, hb: o.hb, hw: o.hw, cart: o.cart, like: o.like, sales: o.sales, why: o.why.slice(0, 20) })) });
    }
    return { ok: true, from: from, at: now_(), stores: stores };
  });
}
