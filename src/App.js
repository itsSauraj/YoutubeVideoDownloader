import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Navbar, Home } from './components'

const App = () => {
    // Drive the spotlight via CSS custom properties — no re-renders
    useEffect(() => {
        const handleMove = (e) => {
            document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`)
            document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`)
        }
        window.addEventListener('mousemove', handleMove, { passive: true })
        return () => window.removeEventListener('mousemove', handleMove)
    }, [])

    return (
        <BrowserRouter>
            <div className="relative z-10 min-h-screen flex flex-col">
                <Navbar />
                <Routes>
                    <Route path="/" element={<Home />} />
                </Routes>
            </div>
        </BrowserRouter>
    )
}

export default App
