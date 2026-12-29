/* =============================================================
   홈요가 서울 · 오피스 요가 서울 — 사이트 설정
   -------------------------------------------------------------
   · 이 파일은 GitHub Pages(공개 저장소)에 그대로 올라갑니다.
     실제 회원의 이름·연락처 등 개인정보를 절대 적지 마세요.
   · '내 수강권'은 MEMBER_API_URL이 비어 있으면 체험용 데모
     (체험회원 / 0000)만 보여 주고, 실제 회원 조회는 하지 않습니다.
   ============================================================= */
window.HOMEYOGA_CONFIG = {

  /* -------------------------------------------------------------
     1) 내 수강권 조회 API (Google Sheets / Apps Script 웹앱)
     -------------------------------------------------------------
     아직 연동 전이라 비워 두었습니다(빈 문자열 = 미연동).
     연동할 때는 Apps Script 웹앱을 '웹앱 > 모든 사용자'로 배포한 뒤
     아래처럼 URL을 넣으세요.

       MEMBER_API_URL: "https://script.google.com/macros/s/XXXX/exec",

     사이트는 GET 요청을 보냅니다.
       GET <MEMBER_API_URL>?name=<이름>&code=<연락처 뒷 4자리 또는 회원 코드>

     웹앱은 아래 JSON을 돌려주어야 합니다(형식은 README.md 참고).
       성공: { "ok": true,  "member": { ... } }
       실패: { "ok": false, "message": "..." }

     JSONP를 쓰는 웹앱(callback 파라미터)을 붙일 때는
     app.js의 queryMember() 한 곳만 바꾸면 됩니다.
  */
  MEMBER_API_URL: "",

  /* 2) 사후 만족도 조사 (Google Forms · 게시 중) */
  SURVEY_URL: "https://docs.google.com/forms/d/e/1FAIpQLSeC1ZyeVvvYkR9leqZEMtadp-qTxFOHYKjJQaZGQC1AgoESEA/viewform",

  /* 3) 연락처 · 계좌 (화면에 보이는 정적 링크와 같은 값) */
  CONTACT: {
    PHONE_DISPLAY: "010-2423-5758",
    PHONE_E164: "+821024235758",
    SMS_NUMBER: "01024235758",
    EMAIL: "homeyogaseoul@gmail.com",
    INSTAGRAM: "@homeyogaseoul",
    INSTAGRAM_URL: "https://instagram.com/homeyogaseoul",
    BANK: "신한은행",
    ACCOUNT_NUMBER: "110-338-883708",
    ACCOUNT_HOLDER: "맹나래"
  },

  /* 4) 체험용 데모 계정 (실제 회원 정보가 아닌 화면 미리보기용) */
  DEMO_MEMBER: {
    name: "체험회원",
    code: "0000"
  }
};
