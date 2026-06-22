import './App.css'

function App() {
  return (
    <div className="app">
      <header className="app-bar">
        <div className="app-bar__left">카타고리</div>
        <h1 className="app-bar__title">AcrossJournal</h1>
        <button type="button" className="app-bar__settings" aria-label="설정">
          ⚙
        </button>
      </header>

      <main className="app-main">
        <p className="app-main__message">
          Vite + React 개발 환경이 준비되었습니다.
        </p>
        <p className="app-main__hint">
          월간 달력 UI는 이어서 구현합니다.
        </p>
      </main>
    </div>
  )
}

export default App
