import { About } from './components/About'
import { Contact } from './components/Contact'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'
import './App.css'

function App() {
  return (
    <>
      <Hero />
      <main>
        <About />
        <Projects />
        <Contact />
      </main>
      <footer className="footer">© {new Date().getFullYear()} Nathan Bartek</footer>
    </>
  )
}

export default App
