# dutch-pay

여러 명이 번갈아 결제한 내역과 지출별 참여 인원, 감면 조건을 반영해 누구에게 얼마를 보낼지 계산하는 정산 웹앱이다. 계산과 자동 저장은 브라우저에서 처리한다.

[더치페이 실행](https://spicyholy.github.io/dutch-pay/) · [Dutch Pay 1.1 릴리즈](https://github.com/spicyholy/dutch-pay/releases/tag/Dutch-Pay-Ver1.1)

## 사용하기

1. 시작 화면에서 모드를 고르고 `시작하기`를 누른다.
2. 참여자를 추가하고 각 지출의 금액, 결제자, 함께 쓴 사람을 입력한다.
3. 감면을 받는 사람별로 `%` 또는 `원`을 선택한다. 예를 들어 30,000원을 세 명이 나눌 때 한 사람을 2,000원, 한 사람을 10% 감면하면 각각 8,000원, 9,000원, 13,000원을 부담한다.
4. 송금 목록을 보고 `결과 텍스트 복사`로 카카오톡에 공유한다.

갱신하거나 다시 접속하면 같은 브라우저의 정산 기록을 불러온다. 비율 감면으로 저장한 기존 지출도 편집할 수 있다.

작업 중 오류가 나면 브라우저 개발자 도구의 콘솔에서 `DutchPay.readDiagnostics()`로 최근 최대 100건의 진단 기록을 확인할 수 있다. 시각, 단계, 오류 메시지, 금액, 인원 수를 기록한다.

## 실행과 배포

- 로컬에서는 저장소의 `index.html`을 열면 된다.
- GitHub Pages에는 `main`의 루트를 게시한다. 루트 `index.html`이 `src/index.html`로 연결하고 리소스를 상대 경로로 로드한다.
- 정산 로직 검증은 `node scripts/test/phase2_claude_logic.test.js`로 실행한다. 기존 브라우저 회귀 테스트까지 실행하려면 Playwright와 Chromium을 준비한 뒤 `node scripts/test/run_tests.js`를 실행한다.

## 문서

| 문서 | 내용 |
|---|---|
| [PRD](docs/PRD.md) | 제품 범위와 사용자 흐름 |
| [요구사항](docs/requirements.md) | 계산 규칙과 품질 기준 |
| [ADR 0001](docs/adr/0001-static-deployment.md) | GitHub Pages와 브라우저 저장 결정 |
| [ADR 0002](docs/adr/0002-won-discount.md) | 비율·원 단위 감면 저장과 계산 결정 |

이전 과제 버전은 `Dutch-Pay-Ver1.0` 태그에서 확인할 수 있다. [이전 데모 영상](https://drive.google.com/file/d/1iCLVs0ZjSHHdzd6SbosHw4fLXHQbqh8T/view?usp=sharing)
