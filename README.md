# 경조화환 주문 자동화 / Condolence & Congratulatory Flower Automation

사내 경조화환 신청·발주·정산 흐름을 **한 번의 표준 흐름**으로 묶은 HR 운영 자동화 데모입니다.
공개 화면은 개인정보·기업 비밀 노출을 피하기 위해 **bundled dummy data** 로 재현한 privacy-conscious HR automation demo 입니다.

- Live URL: https://lucasung-debug.github.io/gyeongjo-flow/
- Repo URL: https://github.com/lucasung-debug/gyeongjo-flow

## Demo / Data Boundary

이 저장소는 포트폴리오 검토와 공개 데모를 위한 프로젝트입니다. 화면의 모든 이름·사번·거래처·금액·신청 내역은 데모 맥락을 보여주기 위한 **가상의 더미 값**이며, 실제 직원 개인정보나 기업 내부 비밀을 포함하지 않습니다.

이 프로젝트는 특정 기업의 공식 운영 시스템이 아닙니다. 실제 사내에서 운영했던 자동화 사례(Google Apps Script + MAKE)의 흐름을 공개 가능한 형태로 재구성했습니다.

## Problem / Solution

경조사 화환 신청이 카카오톡·문자로 건별 접수되면, 담당자 업무 몰입이 끊기고 누락·오기입(Human Error)과 전표 재상신 등 회계 감사 리스크가 발생합니다.

이 데모는 다음 흐름을 한 화면에서 보여줍니다.

1. **보안 로그인** — 사번·생년월일을 사내 인사 DB와 대조해 정합성을 검증 (구글 폼의 익명·중복 신청 문제 해결)
2. **표준 신청 폼** — 경조 구분 선택 시 화환 종류·거래처·지원 금액 자동 배정, 증빙 첨부
3. **시트 자동 적재** — 제출 즉시 Google Sheets 형태의 대장에 행 추가 (별도 수기 관리 불필요)
4. **자동 알림 (MAKE)** — 화환 업체 발주 / 담당자 접수 확인 / 팀장 전자결재 요청 메일 동시 발송
5. **월말 회계 정산** — 복리후생비 계정과목 자동 분류, 공급가·세액 분리, 세금계산서 발행 리스트 CSV 원클릭 추출

## Result (원 사례 기준)

- 단순 행정 처리 시간 약 90% 절감
- 수기 입력 오기재·누락 0건
- 신청 이력 자동 데이터베이스화로 회계 감사 대응력 향상

## Tech

빌드가 필요 없는 단일 페이지 정적 웹앱입니다.

- HTML + CSS + Vanilla JavaScript (no build step)
- Pretendard 웹폰트
- GitHub Pages 정적 호스팅

## Local Run

```bash
python -m http.server 8772
# http://localhost:8772/
```

## Roadmap

데모영상 제작 이후, 공개 GitHub 오픈소스 사례를 조사하여 실제 사용 가능한 수준으로 고도화할 예정입니다 (인증·알림 연동·정산 양식 표준화 등).
