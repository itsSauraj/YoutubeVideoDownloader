import React, { useEffect, useState } from 'react'

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false)
    const [menuOpen, setMenuOpen] = useState(false)

    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', fn, { passive: true })
        return () => window.removeEventListener('scroll', fn)
    }, [])

    return (
        <nav className={`fixed top-0 w-full z-50 transition-all duration-300 border-b border-white/5
            ${scrolled
                ? 'bg-background/95 backdrop-blur-xl h-14 shadow-[0_4px_30px_rgba(0,0,0,0.4)]'
                : 'bg-background/70 backdrop-blur-lg h-16'
            }`}
        >
            <div className="max-w-7xl mx-auto px-6 md:px-16 h-full flex items-center justify-between">

                {/* Brand */}
                <a href="https://saurabh-yadav.me" target="_blank" rel="noopener noreferrer"
                   className="flex items-center gap-2 group">
                    <span className="font-display text-xl md:text-2xl text-primary tracking-tighter
                                     group-hover:text-glow-primary transition-all duration-300">
                        NOVA_FETCH
                    </span>
                </a>

                {/* Desktop nav */}
                <div className="hidden md:flex items-center gap-8">
                    <NavLink href="#" active>/ DOWNLOADER</NavLink>
                    <NavLink href="https://saurabh-yadav.me" external>/ PORTFOLIO</NavLink>
                    <NavLink href="https://github.com/itsSauraj/YoutubeVideoDownloader" external>/ GITHUB</NavLink>
                </div>

                {/* CTA */}
                <div className="flex items-center gap-3">
                    <a
                        href="https://youtube.saurabh-yadav.me"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden sm:flex items-center gap-2 bg-primary text-on-primary-container
                                   font-mono text-xs font-bold px-4 py-2 rounded tracking-widest uppercase
                                   transition-all duration-200 active:scale-95 hover:brightness-110"
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>play_circle</span>
                        YOUTUBE
                    </a>

                    {/* Mobile hamburger */}
                    <button
                        className="md:hidden text-on-surface-variant hover:text-primary transition-colors"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle menu"
                    >
                        <span className="material-symbols-outlined">
                            {menuOpen ? 'close' : 'menu'}
                        </span>
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div className="md:hidden bg-surface-container-low border-t border-white/5 px-6 py-4 flex flex-col gap-4">
                    <MobileLink href="#" onClick={() => setMenuOpen(false)}>/ DOWNLOADER</MobileLink>
                    <MobileLink href="https://saurabh-yadav.me" onClick={() => setMenuOpen(false)} external>/ PORTFOLIO</MobileLink>
                    <MobileLink href="https://github.com/itsSauraj/YoutubeVideoDownloader" onClick={() => setMenuOpen(false)} external>/ GITHUB</MobileLink>
                    <a
                        href="https://youtube.saurabh-yadav.me"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-primary text-on-primary-container
                                   font-mono text-xs font-bold px-4 py-2 rounded tracking-widest
                                   uppercase w-fit transition-all duration-200 active:scale-95"
                        onClick={() => setMenuOpen(false)}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: 16 }}>play_circle</span>
                        YOUTUBE
                    </a>
                </div>
            )}
        </nav>
    )
}

const NavLink = ({ href, children, active, external }) => (
    <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className={`font-mono text-xs tracking-widest uppercase transition-all duration-200 active:scale-95
            ${active ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'}`}
    >
        {children}
    </a>
)

const MobileLink = ({ href, children, onClick, external }) => (
    <a
        href={href}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="font-mono text-xs tracking-widest uppercase text-on-surface-variant hover:text-primary transition-colors"
    >
        {children}
    </a>
)

export default Navbar
