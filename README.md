# 홈요가 서울 · 오피스 요가 서울 — 공유용 웹페이지

맹나래 님의 두 브랜드(**홈요가 서울** · 개인 방문 요가 / **오피스 요가 서울** · 기업 출강)를
회원과 기업에 안내하는 정적 웹페이지입니다. 빌드 도구 없이 HTML · CSS · JavaScript만으로 동작하며
GitHub Pages로 배포됩니다.

- **라이브 주소**: https://homeyogaseoul.github.io/Homeyoga-seoul/
- **저장소**: https://github.com/homeyogaseoul/Homeyoga-seoul (public)
- **배포 방식**: GitHub Pages가 `gh-pages` 브랜치 루트를 서빙 (`main`과 같은 내용 유지)
- **수정 반영**: `main`에 커밋·push한 뒤 `git push origin main:gh-pages`로 라이브에 반영합니다. (Settings → Pages에서 Branch를 `main`으로 바꾸면 `gh-pages` 없이 `main`만으로 배포할 수 있습니다.)

---

## 화면 구성

| 상단 탭 | 하단 메뉴 | 내용 | 로그인 |
| --- | --- | --- | --- |
| 홈요가 서울 | 수강권 안내 | 1:1 / 2:1 선택 → 4회·8회·10회·20회 수강권 카드, 금액은 "방문 지역·회차에 따라 맞춤 안내" | 없음 |
| 홈요가 서울 | 마이페이지 (`#home/mine`) | **내 수강권**: 이름 + 연락처 뒷 4자리(또는 회원 코드) + 자동 로그인(현재는 체험용 데모 `체험회원 / 0000`만 표시). **수강 약관 · 환불 · 취소 규정**(로그인 없이 바로 펼쳐 보는 아코디언 5항목: 수강권 안내 / 환불 기준 / 예약 변경·취소·노쇼 / 체험 레슨 조건 / 건강 상태 사전 고지·안전 안내) | 선택(약관은 로그인 없음) |
| 홈요가 서울 | 신규 신청 | 레슨 종류·횟수·성함·연락처·방문 희망 지역·희망 요일·시간대·요청 메모 + `수강 약관·환불 규정을 확인했습니다` 체크(필수, `약관 보기` 링크 → 마이페이지 약관) + 입금 계좌 안내(계좌 복사) → 문자 / 이메일 / 복사로 보내기 | 없음 |
| 홈요가 서울 | 안내 | 대표 강사 나래 (15년 차 · 서울 개인 방문 요가, 2027년 온라인 클래스 확장 예정), 수강 약관은 마이페이지에서 보도록 안내(링크), 연락처 | 없음 |
| 오피스 요가 서울 | 프로그램 | THE RESET SERIES 5종(BODY · DESK · ACTIVE · MIND · SOUND RESET), 맞춤 견적 | 없음 |
| 오피스 요가 서울 | 함께한 곳 | `20여 개 기업·기관 · 약 200회 출강 (2024~2026년 기준)` + 업종 5개(기업 실명·로고 없음) | 없음 |
| 오피스 요가 서울 | 만족도 조사 | Google Forms 설문으로 바로 이동(새 탭, 익명 · 약 30초) | 없음 |
| 오피스 요가 서울 | 기업 문의 | 예상 인원·희망 시간대·장소(매트 유무)·담당자 성함·회사명·연락처 → 이메일 / 문자 / 복사로 보내기, **표준 출강 · 이용 조건**(견적·증빙 / 출장비·매트 대여·보조강사 / 일정 변경·취소 / 안전 관리·초상권 보호·비밀유지) | 없음 |

주소는 해시 라우팅으로 각 화면을 바로 열 수 있습니다. 예: `#home/passes`, `#home/apply`, `#office/programs`, `#office/survey`.
약관 섹션은 `#home/mine`(마이페이지)의 `#home-terms`, `#office/inquiry`의 `#office-terms`이며, `수강권 안내`·`안내`·`프로그램`·`신규 신청`의 링크(`data-goto-section`)로 해당 섹션까지 바로 이동합니다.

---

## 파일 구조

```
homeyoga-site/
├── index.html        화면의 모든 마크업 (두 탭 × 하위 4페이지)
├── styles.css        디자인 (아이보리/크림/샌드 + 다크 올리브, Gowun Batang + Pretendard)
├── app.js            라우팅 · 수강권 선택 · 내 수강권(데모/API) · 신청/문의 정리 · 복사/토스트
├── js/
│   └── config.js     ★ 설정 파일 — 연동 URL·연락처·설문 링크
├── assets/
│   ├── office-hero.webp    오피스 요가 서울 상단 사진
│   ├── office-group.webp   함께한 곳 사진
│   └── singing-bowl.webp   만족도 조사 사진
└── README.md
```

### 웹폰트

- 제목: **Gowun Batang** (Google Fonts CDN)
- 본문: **Pretendard Variable** (jsDelivr CDN)
- 두 CDN에 접속하지 못해도 시스템 글꼴로 자연스럽게 대체됩니다.

---

## 내 수강권 — Google Sheets 연동 자리 (`js/config.js`)

`js/config.js`의 `MEMBER_API_URL`이 **빈 문자열인 동안**에는:
- 실제 회원 조회를 하지 않습니다. ("안내: 구글 시트 연동 준비 중입니다." 안내 표시)
- 체험용 데모 계정 **`체험회원` / `0000`** 으로만 `내 수강권` 화면(잔여 횟수·유효기간·최근 수업 기록)을 미리 볼 수 있습니다.

### 연동 방법

1. Google Sheets에 회원 시트를 만들고, `확장 프로그램 → Apps Script`에서 `doGet(e)` 웹앱을 작성합니다.
2. Apps Script를 **배포 → 웹앱**으로 내보내고, 액세스 권한을 "모든 사용자"로 설정해 `/exec` URL을 받습니다.
3. `js/config.js`의 `MEMBER_API_URL`에 그 URL을 넣고 `main`에 커밋·push한 뒤 `git push origin main:gh-pages`로 라이브에 반영합니다.

```
GET <MEMBER_API_URL>?name=<이름>&code=<연락처 뒷 4자리 또는 회원 코드>
```

웹앱이 돌려줘야 하는 JSON:

```json
{
  "ok": true,
  "member": {
    "name": "홍길동",
    "typeName": "1:1 개인 방문 레슨",
    "total": 10,
    "used": 2,
    "remaining": 8,
    "validUntil": "2027년 2월 28일",
    "records": [
      { "date": "2026.12.15 (화)", "title": "정기 레슨", "note": "코어 · 하체 밸런스", "delta": "-1회" },
      { "date": "2026.12.22 (화)", "title": "정기 레슨", "note": "목 · 어깨 스트레칭 중심", "delta": "-1회" }
    ]
  }
}
```

- 회원을 찾지 못하면 `{ "ok": false, "message": "..." }` 또는 `{ "ok": false }`를 돌려주세요.
- 응답에 실패하면 화면에 "등록된 수강권 정보를 찾을 수 없습니다…" 안내가 뜹니다.
- Apps Script를 JSONP(`callback=`) 방식으로 쓸 계획이면 `app.js`의 `queryMember()` 한 함수만 바꾸면 됩니다.
- **주의**: 공개 저장소인 만큼 실제 회원 명단·연락처·회원 코드를 이 저장소 안(HTML·JS·README)에 절대 적지 마세요. 회원 데이터는 Google Sheets에만 두고, 웹앱 URL만 `config.js`에 넣으면 됩니다.
- 자동 로그인을 체크하면 이름과 코드가 그 기기의 `localStorage`(`hy_member_autologin_v1`)에만 저장됩니다.

### 같은 파일의 다른 설정

| 키 | 용도 | 현재 값 |
| --- | --- | --- |
| `SURVEY_URL` | 만족도 조사 Google Forms 응답 링크 | 게시 중인 `OFFICE YOGA SEOUL — WELLNESS REVIEW` 폼 |
| `CONTACT` | 전화·문자·이메일·인스타그램·계좌 | 010-2423-5758 / homeyogaseoul@gmail.com / @homeyogaseoul / 신한은행 110-338-883708 (맹나래) |
| `DEMO_MEMBER` | 체험용 데모 계정 | `체험회원` / `0000` |

---

## 신청·문의는 어떻게 전달되나요?

이 사이트에는 서버 DB가 없습니다. 그래서 "접수 완료"처럼 꾸미지 않고,
입력한 내용을 보기 좋게 정리한 뒤 사용자가 **문자(SMS) · 이메일 · 복사** 중 하나로 직접 보내도록 합니다.

- 문자: `sms:01024235758?body=...` (iOS Safari에서는 `&body=` 형식으로 자동 변환)
- 이메일: `mailto:homeyogaseoul@gmail.com?subject=...&body=...`
- 복사: `navigator.clipboard.writeText()` + `execCommand("copy")` 대체 방법
- 입금 계좌 카드의 **계좌 복사** 버튼도 같은 복사 기능을 씁니다.

---

## 운영 원칙 (지켜 주세요)

- 수강권은 **4회 · 8회 · 10회 · 20회**만 운영합니다.
- 금액(가격 숫자)은 사이트 어디에도 표시하지 않습니다. "방문 지역·회차에 따라 맞춤 안내", "맞춤 견적"으로 안내합니다. 약관·출강 조건에도 서비스 금액은 적지 않으며, 제도 기준인 비율(`10%`·`30%`·`100%`)과 세법 기준 `직전 연도 공급대가 합계액 4,800만원`만 표기합니다.
- 기업 실명·로고는 표기하지 않습니다. 업종 5개와 `20여 개 기업·기관 · 약 200회 출강`만 표기합니다.
- 실제 회원 개인정보를 이 저장소에 넣지 않습니다.
- 신청·문의를 "접수 완료"로 가장하지 않습니다. (문자·이메일·복사로 직접 보내는 구조)

---

## 사진 출처

`assets/`의 사진 3장은 **Pexels License** (무료, 상업적 이용 가능, 출처 표기 의무 없음)입니다.
원본과 사진가는 `office-yoga-images/CREDITS.md` 정리 자료를 참고하세요.

- `office-hero.webp` ← `cover_office_team.jpg`
- `office-group.webp` ← `group_mat_many_2.jpg`
- `singing-bowl.webp` ← `singing-bowl.jpg`

---

## 로컬에서 미리 보기

```
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

(또는 `index.html`을 브라우저로 바로 열어도 동작합니다.)
