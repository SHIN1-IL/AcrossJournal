# AcrossJournal UI

React + Vite 프런트엔드 (JavaScript).

## 실행

```bash
cd ui
npm install
npm run dev
```

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 (http://localhost:5173) |
| `npm run build` | 프로덕션 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | ESLint 검사 |

## 구조

```
ui/
├── public/wireframes/   # 와이어프레임 참고 이미지
├── src/
│   ├── App.jsx          # 루트 컴포넌트
│   ├── App.css
│   ├── main.jsx         # 엔트리
│   └── index.css        # 전역 스타일 (PRD 다크 테마 변수)
├── index.html
└── vite.config.js
```
