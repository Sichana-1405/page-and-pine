
import { useState } from 'react'
import './App.css'

function App() {
  const [bookTitle, setBookTitle] = useState('')
  const [passage, setPassage] = useState('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAsk() {
    if (!question.trim()) {
      setError('Please enter a question first.')
      return
    }

    setLoading(true)
    setError('')
    setAnswer('')

    try {
      const response = await fetch('http://localhost:5000/api/ask-book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookTitle,
          passage,
          question,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.')
      }

      setAnswer(data.answer)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to Page & Pine backend.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app">
      <nav className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">✿</span>
          Page & Pine
        </a>
        <span className="nav-tagline">A little more magic in every page.</span>
      </nav>

      <section className="hero-section">
        <p className="eyebrow">YOUR PERSONAL READING COMPANION</p>
        <h1>
          Read deeply.
          <br />
          <span>Remember beautifully.</span>
        </h1>
        <p className="hero-description">
          Every book has something to teach you. Let's discover it together.
        </p>
      </section>

      <section className="reader-card">
        <div className="card-heading">
          <div>
            <span className="small-label">YOUR READING SPACE</span>
            <h2>Let's explore a book</h2>
          </div>
          <span className="book-icon">📖</span>
        </div>

        <label htmlFor="bookTitle">Book title</label>
        <input
          id="bookTitle"
          type="text"
          placeholder="e.g. The Psychology of Money"
          value={bookTitle}
          onChange={(e) => setBookTitle(e.target.value)}
        />

        <label htmlFor="passage">Passage or text (optional)</label>
        <textarea
          id="passage"
          rows={5}
          placeholder="Paste a paragraph or passage you'd like to understand..."
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
        />

        <label htmlFor="question">What would you like to understand?</label>
        <textarea
          id="question"
          rows={3}
          placeholder="Ask anything about the book or passage..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <button
          className="ask-button"
          onClick={handleAsk}
          disabled={loading}
        >
          {loading ? 'Thinking...' : '✦ Ask Page & Pine'}
        </button>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {answer && (
          <div className="answer-card">
            <span className="small-label">YOUR READING COMPANION SAYS</span>
            <h3>Let's understand this together.</h3>
            <div className="answer-text">{answer}</div>
          </div>
        )}
      </section>

      <footer>
        <p>Made with curiosity and a love for books. ✿</p>
        <span>Page & Pine · Powered by Sarvam AI</span>
      </footer>
    </main>
  )
}

export default App
