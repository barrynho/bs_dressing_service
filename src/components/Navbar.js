'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Menu, X, ShoppingBag, User, Sun, Moon, LogOut, LayoutDashboard, Briefcase, Info, MessageSquare, PhoneCall } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [theme, setTheme] = useState('dark');
  
  const pathname = usePathname();
  const { cartCount } = useCart();
  const { user, logout } = useAuth();

  // Listen to scroll to adjust navbar background
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Initialize theme from document element
  useEffect(() => {
    const isLight = document.documentElement.classList.contains('light');
    setTheme(isLight ? 'light' : 'dark');
  }, []);

  // Close menus on path change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    if (theme === 'dark') {
      document.documentElement.classList.add('light');
      setTheme('light');
    } else {
      document.documentElement.classList.remove('light');
      setTheme('dark');
    }
  };

  const navLinks = [
    { label: 'Accueil', href: '/' },
    { label: 'Boutique', href: '/boutique' },
    { label: 'Réalisations', href: '/realisations' },
    { label: 'À propos', href: '/a-propos' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
      scrolled 
        ? 'py-4 glassmorphism border-b border-border luxury-shadow' 
        : 'py-6 bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        
        {/* LOGO */}
        <Link href="/" className="flex flex-col">
          <span className="font-serif text-2xl font-bold tracking-widest text-gold-text-gradient uppercase leading-none">
            BS DRESSING
          </span>
          <span className="text-[9px] tracking-[0.25em] uppercase font-sans text-foreground-muted ml-0.5 mt-1">
            Service
          </span>
        </Link>

        {/* DESKTOP NAV LINKS */}
        <nav className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`relative text-xs uppercase tracking-widest transition-colors duration-300 font-medium ${
                  isActive ? 'text-gold' : 'text-foreground hover:text-gold'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span 
                    layoutId="activeNavIndicator" 
                    className="absolute -bottom-1.5 left-0 w-full h-[1px] bg-gold"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* ACTIONS */}
        <div className="flex items-center space-x-4">
          
          {/* THEME TOGGLE */}
          <button 
            onClick={toggleTheme} 
            className="p-2 text-foreground hover:text-gold transition-colors duration-300 rounded-full hover:bg-surface-hover"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* SHOPPING BAG */}
          <Link 
            href="/panier" 
            className="p-2 text-foreground hover:text-gold transition-colors duration-300 relative rounded-full hover:bg-surface-hover"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-gold text-background text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center border border-background">
                {cartCount}
              </span>
            )}
          </Link>

          {/* USER ACTIONS */}
          <div className="relative">
            {user ? (
              <>
                <button 
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-1 p-2 text-foreground hover:text-gold transition-colors duration-300 rounded-full hover:bg-surface-hover cursor-pointer"
                >
                  <User size={18} />
                  <span className="hidden lg:inline text-xs font-medium max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                </button>

                <AnimatePresence>
                  {userDropdownOpen && (
                    <>
                      {/* Overlay to close */}
                      <div className="fixed inset-0 z-40" onClick={() => setUserDropdownOpen(false)}></div>
                      
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-3 w-56 glassmorphism border border-border rounded-lg shadow-xl py-2 z-50"
                      >
                        <div className="px-4 py-2 border-b border-border">
                          <p className="text-xs text-foreground-muted">Connecté en tant que</p>
                          <p className="text-sm font-semibold truncate text-foreground">{user.name}</p>
                        </div>

                        {user.role === 'admin' && (
                          <Link 
                            href="/admin" 
                            className="flex items-center space-x-2 px-4 py-2.5 text-xs text-foreground hover:text-gold hover:bg-surface-hover transition-colors"
                          >
                            <LayoutDashboard size={14} className="text-gold" />
                            <span>Tableau de Bord Admin</span>
                          </Link>
                        )}

                        <Link 
                          href="/login" 
                          className="flex items-center space-x-2 px-4 py-2.5 text-xs text-foreground hover:text-gold hover:bg-surface-hover transition-colors"
                        >
                          <User size={14} className="text-gold" />
                          <span>Mon Profil & Suivi</span>
                        </Link>

                        <button 
                          onClick={() => { logout(); setUserDropdownOpen(false); }}
                          className="w-full flex items-center space-x-2 px-4 py-2.5 text-xs text-red-500 hover:bg-red-500/10 transition-colors text-left border-t border-border mt-1"
                        >
                          <LogOut size={14} />
                          <span>Se Déconnecter</span>
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link 
                href="/login" 
                className="p-2 text-foreground hover:text-gold transition-colors duration-300 flex items-center space-x-1 text-xs uppercase tracking-wider font-semibold hover:bg-surface-hover rounded-full lg:px-4"
              >
                <User size={18} />
                <span className="hidden lg:inline ml-1">Se Connecter</span>
              </Link>
            )}
          </div>

          {/* MOBILE BURGER MENU */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-foreground hover:text-gold transition-colors duration-300"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

        </div>
      </div>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden w-full glassmorphism border-b border-border luxury-shadow overflow-hidden absolute top-full left-0 z-50"
          >
            <div className="px-6 py-6 space-y-4 flex flex-col">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    className={`text-sm uppercase tracking-widest py-2 border-b border-border/50 transition-colors ${
                      isActive ? 'text-gold font-bold' : 'text-foreground hover:text-gold'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              
              {/* Extra Mobile items */}
              {user && user.role === 'admin' && (
                <Link 
                  href="/admin" 
                  className="text-sm uppercase tracking-widest py-2 border-b border-border/50 text-gold flex items-center space-x-2"
                >
                  <LayoutDashboard size={14} />
                  <span>Admin Dashboard</span>
                </Link>
              )}

              {user ? (
                <button 
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="text-sm uppercase tracking-widest py-2 text-red-500 text-left flex items-center space-x-2"
                >
                  <LogOut size={14} />
                  <span>Se Déconnecter</span>
                </button>
              ) : (
                <Link 
                  href="/login" 
                  className="text-sm uppercase tracking-widest py-2 text-gold font-bold flex items-center space-x-2"
                >
                  <User size={14} />
                  <span>Se Connecter / S'inscrire</span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
