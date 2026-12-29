
import { useEffect, useState } from 'react'

import './App.css'



const languages = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'हिंदी (Hindi)' },
  { value: 'Bengali', label: 'বাংলা (Bengali)' },
  { value: 'Tamil', label: 'தமிழ் (Tamil)' },
  { value: 'Telugu', label: 'తెలుగు (Telugu)' },
  { value: 'Kannada', label: 'ಕನ್ನಡ (Kannada)' },
  { value: 'Malayalam', label: 'മലയാളം (Malayalam)' },
  { value: 'Marathi', label: 'मराठी (Marathi)' },
  { value: 'Gujarati', label: 'ગુજરાતી (Gujarati)' },
  { value: 'Punjabi', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { value: 'Odia', label: 'ଓଡ଼ିଆ (Odia)' },
] as const

type Language = (typeof languages)[number]['value']

type Memory = {
  id: number
  bookTitle: string
  question: string
  answer: string
  language?: Language
  note: string
  date: string
}

function App() {
  const [bookTitle, setBookTitle] = useState('')
  const [passage, setPassage] = useState('')
  const [question, setQuestion] = useState('')
  const [language, setLanguage] = useState<Language>('English')
  const [answerLanguage, setAnswerLanguage] = useState<Language>('English')
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [memories, setMemories] = useState<Memory[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('page-pine-memories') || '[]')
    } catch {
      return []
    }
  })
  const [saved, setSaved] = useState(false)

const [flashcardIndex, setFlashcardIndex] = useState(0)
const [showFlashcardAnswer, setShowFlashcardAnswer] = useState(false)

const currentFlashcard =
  memories.length > 0
    ? memories[flashcardIndex % memories.length]
    : null

function nextFlashcard() {
  setFlashcardIndex((previous) => (previous + 1) % memories.length)
  setShowFlashcardAnswer(false)
}

function previousFlashcard() {
  setFlashcardIndex(
    (previous) => (previous - 1 + memories.length) % memories.length
  )
  setShowFlashcardAnswer(false)
}

  useEffect(() => {
    localStorage.setItem('page-pine-memories', JSON.stringify(memories))
  }, [memories])

  async function handleAsk() {
    if (!question.trim()) {
      setError('Please enter a question first.')
      return
    }

    setLoading(true)
    setError('')
    setAnswer('')
    setSaved(false)
    setNote('')

    try {
      const response = await fetch('http://localhost:5000/api/ask-book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookTitle, passage, question, language }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.')
      }

      setAnswer(data.answer)
      setAnswerLanguage(language)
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

  function saveMemory() {
    if (!answer) return

    const memory: Memory = {
      id: Date.now(),
      bookTitle: bookTitle.trim() || 'Untitled book',
      question,
      answer,
      language: answerLanguage,
      note,
      date: new Date().toLocaleDateString(),
    }

    setMemories((previous) => [memory, ...previous])
    setSaved(true)
  }

  function deleteMemory(id: number) {
    setMemories((previous) => previous.filter((memory) => memory.id !== id))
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
          value={bookTitle}
          onChange={(e) => setBookTitle(e.target.value)}
          placeholder="e.g. The Psychology of Money"
        />

        <label htmlFor="passage">Passage or text (optional)</label>
        <textarea
          id="passage"
          rows={5}
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
          placeholder="Paste a paragraph or passage you'd like to understand..."
        />

        <label htmlFor="question">What would you like to understand?</label>
        <textarea
          id="question"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about the book or passage..."
        />

        <label htmlFor="language">Explanation language</label>
        <select
          id="language"
          className="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
        >
          {languages.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button className="ask-button" onClick={handleAsk} disabled={loading}>
          {loading ? 'Thinking...' : '✦ Ask Page & Pine'}
        </button>

        {error && <div className="error-message" role="alert">{error}</div>}

        {answer && (
          <div className="answer-card">
            <span className="small-label">YOUR READING COMPANION SAYS</span>
            <h3>Let's understand this together.</h3>
            <span className="answer-language">Generated in {answerLanguage}</span>
            <div className="answer-text">{answer}</div>

            <label htmlFor="personalNote">Your personal reading note (optional)</label>
            <textarea
              id="personalNote"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What did you learn? Add your own thoughts..."
            />

            <button
              className="save-button"
              onClick={saveMemory}
              disabled={saved}
            >
              {saved ? '✓ Saved to My Library' : '♡ Save to My Library'}
            </button>
          </div>
        )}
      </section>

      <section className="library-section">

<section className="flashcard-section">
  <div className="library-heading">
    <div>
      <span className="small-label">LEARN AND REVISE</span>
      <h2>Smart Flashcards</h2>
    </div>
    <span className="memory-count">
      {memories.length} cards
    </span>
  </div>

  {currentFlashcard ? (
    <div className="flashcard-container">
      <div className="flashcard-progress">
        Card {flashcardIndex + 1} of {memories.length}
      </div>

      <button
        type="button"
        className="flashcard"
        onClick={() => setShowFlashcardAnswer(!showFlashcardAnswer)}
      >
        <span className="small-label">
          {showFlashcardAnswer ? 'ANSWER' : 'QUESTION'}
        </span>

        <h3>
          {showFlashcardAnswer
            ? currentFlashcard.answer
            : currentFlashcard.question}
        </h3>

        <span className="flip-hint">
          {showFlashcardAnswer
            ? '↻ Click to see question'
            : '✦ Click to reveal answer'}
        </span>
      </button>


<div className="answer-practice">
  <label htmlFor="my-flashcard-answer">
    Write your answer:
  </label>

  <textarea
    id="my-flashcard-answer"
    placeholder="Try to answer in your own words..."
    rows={4}
  />
</div>


      <div className="flashcard-actions">
        <button
          type="button"
          className="flashcard-nav"
          onClick={previousFlashcard}
        >
          ← Previous
        </button>

        <button
          type="button"
          className="flashcard-nav"
          onClick={() => setShowFlashcardAnswer(!showFlashcardAnswer)}
        >
          {showFlashcardAnswer ? 'Show question' : 'Reveal answer'}
        </button>

        <button
          type="button"
          className="flashcard-nav"
          onClick={nextFlashcard}
        >
          Next →
        </button>
      </div>
    </div>
  ) : (
    <div className="empty-library">
      <span>🗂️</span>
      <h3>No flashcards yet</h3>
      <p>
        Save your first reading memory to automatically create a
        flashcard for revision.
      </p>
    </div>
  )}
</section>

        <div className="library-heading">
          <div>
            <span className="small-label">YOUR PERSONAL COLLECTION</span>
            <h2>My Reading Memories</h2>
          </div>
          <span className="memory-count">{memories.length} saved</span>
        </div>

        {memories.length === 0 ? (
          <div className="empty-library">
            <span>📚</span>
            <h3>Your library is waiting for its first memory.</h3>
            <p>Save an explanation to keep something meaningful from your reading.</p>
          </div>
        ) : (
          <div className="memory-list">
            {memories.map((memory) => (
              <article className="memory-card" key={memory.id}>
                <div className="memory-top">
                  <span className="small-label">{memory.bookTitle}</span>
                  <div className="memory-meta">
                    <span className="memory-language">
                      {memory.language || 'English'}
                    </span>
                    <span className="memory-date">{memory.date}</span>
                  </div>
                </div>

                <h3>{memory.question}</h3>
                <p className="memory-answer">{memory.answer}</p>

                {memory.note && (
                  <div className="personal-note">
                    <strong>My note</strong>
                    <p>{memory.note}</p>
                  </div>
                )}

                <button
                  className="delete-button"
                  onClick={() => deleteMemory(memory.id)}
                >
                  Delete memory
                </button>
              </article>
            ))}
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
