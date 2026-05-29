'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Globe, Mail, Phone, MapPin, Send, Check, Smartphone } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-900 pt-16 pb-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        
        {/* BRAND COLUMN */}
        <div className="space-y-6">
          <Link href="/" className="flex flex-col">
            <span className="font-serif text-2xl font-bold tracking-widest text-gold uppercase leading-none">
              BS DRESSING
            </span>
            <span className="text-[9px] tracking-[0.25em] uppercase font-sans text-neutral-500 ml-0.5 mt-1">
              Service Premium
            </span>
          </Link>
          <p className="text-xs text-neutral-400 leading-relaxed font-light">
            Créateur d'espaces de vie exceptionnels sur mesure. Cuisines haut de gamme, dressings de palace, meubles TV sophistiqués et aménagement d'intérieur de prestige pour particuliers et professionnels.
          </p>
          {/* SOCIALS */}
          <div className="flex items-center space-x-4 pt-2">
            <a href="#" className="p-2 bg-neutral-900 hover:bg-gold hover:text-black transition-all duration-300 rounded-full text-neutral-400">
              <Globe size={16} />
            </a>
            <a href="#" className="p-2 bg-neutral-900 hover:bg-gold hover:text-black transition-all duration-300 rounded-full text-neutral-400">
              <Mail size={16} />
            </a>
            <a href="#" className="p-2 bg-neutral-900 hover:bg-gold hover:text-black transition-all duration-300 rounded-full text-neutral-400">
              <Smartphone size={16} />
            </a>
          </div>
        </div>

        {/* QUICK LINKS */}
        <div className="space-y-6">
          <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold relative after:absolute after:-bottom-2 after:left-0 after:w-8 after:h-[1px] after:bg-gold">
            Navigation
          </h4>
          <ul className="space-y-3 text-xs pt-2">
            <li>
              <Link href="/" className="hover:text-gold transition-colors duration-200">Accueil</Link>
            </li>
            <li>
              <Link href="/boutique" className="hover:text-gold transition-colors duration-200">La Boutique</Link>
            </li>
            <li>
              <Link href="/realisations" className="hover:text-gold transition-colors duration-200">Nos Réalisations</Link>
            </li>
            <li>
              <Link href="/a-propos" className="hover:text-gold transition-colors duration-200">À propos de nous</Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-gold transition-colors duration-200">Contact</Link>
            </li>
          </ul>
        </div>

        {/* CONTACT INFO */}
        <div className="space-y-6">
          <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold relative after:absolute after:-bottom-2 after:left-0 after:w-8 after:h-[1px] after:bg-gold">
            BS Dressing Service
          </h4>
          <ul className="space-y-4 text-xs pt-2">
            <li className="flex items-start space-x-3">
              <MapPin size={16} className="text-gold shrink-0 mt-0.5" />
              <span className="text-neutral-400 font-light leading-relaxed">
                Quartier pk8-Au niveau des deux ecoles, Libreville, Gabon
              </span>
            </li>
            <li className="flex items-center space-x-3">
              <Phone size={16} className="text-gold shrink-0" />
              <a href="tel:+24177620912" className="text-neutral-400 hover:text-gold transition-colors">+241 77 62 09 12</a>
            </li>
            <li className="flex items-center space-x-3">
              <Mail size={16} className="text-gold shrink-0" />
              <a href="mailto:moustekakawi@gmail.com" className="text-neutral-400 hover:text-gold transition-colors">moustekakawi@gmail.com</a>
            </li>
          </ul>
        </div>

        {/* NEWSLETTER */}
        <div className="space-y-6">
          <h4 className="text-xs uppercase tracking-[0.2em] text-white font-semibold relative after:absolute after:-bottom-2 after:left-0 after:w-8 after:h-[1px] after:bg-gold">
            La Lettre BS
          </h4>
          <p className="text-xs text-neutral-400 leading-relaxed font-light">
            Inscrivez-vous pour recevoir nos nouvelles collections privées, nos projets exclusifs et nos offres promotionnelles uniques.
          </p>
          
          <form onSubmit={handleSubscribe} className="flex flex-col space-y-2 pt-2">
            <div className="flex relative">
              <input
                type="email"
                placeholder="Votre adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-neutral-900 border border-neutral-800 text-xs text-white px-4 py-3 pr-10 focus:outline-none focus:border-gold rounded transition-colors duration-300"
              />
              <button
                type="submit"
                className="absolute right-0 top-0 h-full px-3 text-neutral-400 hover:text-gold transition-colors cursor-pointer"
              >
                {subscribed ? <Check size={14} className="text-green-500 animate-pulse" /> : <Send size={14} />}
              </button>
            </div>
            {subscribed && (
              <p className="text-[10px] text-green-500 font-light animate-fadeIn">
                Merci ! Vous êtes inscrit avec succès.
              </p>
            )}
          </form>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between text-neutral-500 text-[10px] uppercase tracking-wider font-light">
        <p>© {new Date().getFullYear()} BS Dressing Service. Tous droits réservés.</p>
        <p className="mt-2 sm:mt-0 font-sans">
          Artisanat d'excellence &bull; Design Contemporain
        </p>
      </div>
    </footer>
  );
}
