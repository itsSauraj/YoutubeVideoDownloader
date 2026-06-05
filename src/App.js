import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Navbar, Home } from './components'
import DotGrid from './components/DotGrid'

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
            <DotGrid />
            <div className="relative min-h-screen flex flex-col" style={{ zIndex: 2 }}>
                <Navbar />
                <Routes>
                    <Route path="/" element={<Home />} />
                </Routes>
            </div>
        </BrowserRouter>
    )
}

export default App
