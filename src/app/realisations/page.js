'use client';

import React, { useState } from 'react';
import { Eye, X, Sliders, Calendar, Tag, Layers, Play, Minimize } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Mock Before/After images
const BEFORE_AFTER = {
  title: "Transformation Résidence Sablière",
  desc: "Transformation complète d'une pièce brute de 25m² en un dressing de luxe intégré avec îlot central.",
  before: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80", // Empty room
  after: "https://images.unsplash.com/photo-1558882224-cca166733365?auto=format&fit=crop&w=1200&q=80"  // Luxury dressing
};

// Portfolio list
const PROJECTS = [
  {
    id: "proj-1",
    title: "Cuisine Royal Onyx",
    category: "Cuisines",
    location: "Libreville, Sablière",
    date: "Janvier 2026",
    materials: "Quartz veiné or, MDF mat anti-traces, Laiton",
    desc: "Aménagement d'une cuisine moderne de 35m² avec îlot central intégrant des prises invisibles et une hotte aspirante téléscopique.",
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1000&q=80"
  },
  {
    id: "proj-2",
    title: "Dressing Walk-In Chêne & Verre",
    category: "Dressings",
    location: "Libreville, Batterie IV",
    date: "Mars 2026",
    materials: "Chêne naturel massif, Profilés aluminium noir, Verre fumé",
    desc: "Un dressing de prestige de 18m² avec éclairage LED automatique et tiroirs à bijoux capitonnés en velours beige.",
    image: "https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1000&q=80"
  },
  {
    id: "proj-3",
    title: "Meuble TV Bookmatch",
    category: "Salons",
    location: "Libreville, Angondjé",
    date: "Novembre 2025",
    materials: "Panneau effet Marbre de Carrare, Noyer américain, LED RGB",
    desc: "Conception d'un meuble TV mural de 3m de long suspendu avec panneau arrière rétroéclairé et dissimulation totale du câblage.",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80"
  },
  {
    id: "proj-4",
    title: "Bureau Présidentiel Vanguard",
    category: "Bureaux",
    location: "Libreville, Boulevard Triomphal",
    date: "Février 2026",
    materials: "Placage Ébène de Macassar, Cuir pleine fleur noir, Acier poli",
    desc: "Mobilier de direction sur mesure intégrant des passages de câbles invisibles et des rangements sécurisés par empreinte digitale.",
    image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1000&q=80"
  },
  {
    id: "proj-5",
    title: "Bibliothèque Murale Symmetry",
    category: "Dressings",
    location: "Libreville, Sablière",
    date: "Décembre 2025",
    materials: "Chêne noir mat, Profilés or satiné, Étagères verre trempé",
    desc: "Grande bibliothèque sur mesure de 4m de haut avec échelle en métal doré et spots directionnels intégrés.",
    image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1000&q=80"
  },
  {
    id: "proj-6",
    title: "Cuisine Contemporaine Bright Oak",
    category: "Cuisines",
    location: "Port-Gentil, Quartier Roc",
    date: "Mai 2026",
    materials: "Chêne clair brossé, Marbre de Carrare blanc, Électroménager intégré",
    desc: "Rénovation d'une cuisine familiale ouverte sur le séjour, alliant la chaleur du bois naturel et la pureté du marbre.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80"
  }
];

export default function RealisationsPage() {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [selectedCategory, setSelectedCategory] = useState("Tous");
  const [activeProject, setActiveProject] = useState(null);
  
  // Video mock state
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  const handleSliderMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const filteredProjects = selectedCategory === "Tous"
    ? PROJECTS
    : PROJECTS.filter(p => p.category === selectedCategory);

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto space-y-20">
      
      {/* HEADER */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Galerie d'Exception</span>
        <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground">Nos Réalisations</h1>
        <p className="text-xs text-foreground-muted font-light leading-relaxed">
          Admirez nos projets d'aménagement intérieurs les plus prestigieux réalisés à Libreville et dans tout le Gabon.
        </p>
      </div>

      {/* INTERACTIVE BEFORE/AFTER SLIDER */}
      <div className="border border-border rounded-2xl overflow-hidden bg-surface p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <span className="text-xs text-gold uppercase tracking-wider font-semibold">Focus Transformation</span>
          <h2 className="font-serif text-xl md:text-2xl font-bold text-white">{BEFORE_AFTER.title}</h2>
          <p className="text-xs text-foreground-muted font-light leading-relaxed">{BEFORE_AFTER.desc}</p>
        </div>

        {/* The Slider container */}
        <div 
          onMouseMove={handleSliderMove}
          onTouchMove={handleTouchMove}
          className="relative aspect-[16/9] w-full max-h-[500px] rounded-xl overflow-hidden cursor-ew-resize border border-border select-none"
        >
          {/* Before image (always bottom) */}
          <img 
            src={BEFORE_AFTER.before} 
            alt="Avant" 
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4 z-20 bg-black/75 px-3 py-1 rounded text-[10px] font-bold text-white uppercase tracking-widest border border-white/10">
            Avant
          </div>

          {/* After image (clipped at top layer based on sliderPosition) */}
          <div 
            style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
            className="absolute inset-0 w-full h-full z-10"
          >
            <img 
              src={BEFORE_AFTER.after} 
              alt="Après" 
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 z-20 bg-gold/90 px-3 py-1 rounded text-[10px] font-bold text-black uppercase tracking-widest">
              Après
            </div>
          </div>

          {/* Central handle line indicator */}
          <div 
            style={{ left: `${sliderPosition}%` }}
            className="absolute top-0 bottom-0 w-[2px] bg-gold z-20 pointer-events-none -translate-x-[1px]"
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gold text-black flex items-center justify-center luxury-shadow border border-white/20">
              <Sliders size={12} className="rotate-90" />
            </div>
          </div>
        </div>
        <p className="text-center text-[10px] text-foreground-muted uppercase tracking-wider font-light">
          Glissez votre souris ou votre doigt sur l'image pour comparer l'état Brut (Avant) et l'état Fini (Après)
        </p>
      </div>

      {/* PORTFOLIO GRID GALLERY */}
      <div className="space-y-10">
        
        {/* Category Filters */}
        <div className="flex flex-wrap gap-3 justify-center">
          {["Tous", "Cuisines", "Dressings", "Salons", "Bureaux"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2.5 rounded-full border text-xs font-semibold tracking-wider cursor-pointer transition-all ${
                selectedCategory === cat
                  ? 'bg-gold text-black border-gold font-bold'
                  : 'border-border text-foreground-muted hover:text-white hover:border-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry-like Flex grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                onClick={() => setActiveProject(project)}
                className="group relative h-80 rounded-xl overflow-hidden border border-border luxury-shadow cursor-pointer"
              >
                {/* Background image */}
                <div className="absolute inset-0 bg-neutral-900">
                  <img 
                    src={project.image} 
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10 group-hover:via-black/45 transition-colors duration-300"></div>
                </div>

                {/* Details overlays */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between">
                  <span className="self-start text-[9px] bg-gold text-black px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                    {project.category}
                  </span>
                  
                  <div className="space-y-1">
                    <span className="text-[10px] text-gold/80 block font-light">{project.location}</span>
                    <h3 className="font-serif text-lg font-bold text-white group-hover:text-gold transition-colors duration-300 flex items-center gap-1.5">
                      {project.title}
                      <Eye size={14} className="opacity-0 group-hover:opacity-100 transition-opacity translate-x-1" />
                    </h3>
                  </div>
                </div>

              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>

      {/* MOCK VIDEO SECTION */}
      <div className="border border-border rounded-2xl overflow-hidden bg-surface p-6 md:p-8 space-y-6">
        <div className="space-y-2">
          <span className="text-xs text-gold uppercase tracking-wider font-semibold">Tours Virtuels 3D</span>
          <h2 className="font-serif text-xl md:text-2xl font-bold text-white">Vidéos de Présentation Chantiers</h2>
          <p className="text-xs text-foreground-muted font-light leading-relaxed">
            Visionnez nos clips cinématiques et visites 3D immersives de nos réalisations haut de gamme.
          </p>
        </div>

        {/* Video placeholder display */}
        <div className="relative aspect-[16/9] w-full max-h-[450px] rounded-xl overflow-hidden border border-border bg-neutral-950 flex items-center justify-center">
          {isPlayingVideo ? (
            <div className="absolute inset-0 p-8 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-gold font-light uppercase tracking-wider">Chargement de la visite virtuelle 3D...</p>
              <button 
                onClick={() => setIsPlayingVideo(false)}
                className="mt-4 px-4 py-2 border border-border rounded text-[10px] uppercase text-foreground-muted hover:text-white"
              >
                Arrêter
              </button>
            </div>
          ) : (
            <>
              <img 
                src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80" 
                alt="Video Thumbnail"
                className="w-full h-full object-cover opacity-35"
              />
              <button
                onClick={() => setIsPlayingVideo(true)}
                className="absolute w-16 h-16 rounded-full bg-gold text-black flex items-center justify-center cursor-pointer shadow-xl hover:scale-110 hover:bg-gold-light active:scale-95 transition-all z-10"
              >
                <Play size={20} className="fill-black ml-1" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* PORTFOLIO LIGHTBOX DETAILS */}
      <AnimatePresence>
        {activeProject && (
          <>
            {/* Background blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveProject(null)}
              className="fixed inset-0 bg-black z-[999] backdrop-blur-sm"
            ></motion.div>

            {/* Modal Detail panel */}
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-4xl max-h-[85vh] bg-neutral-950 border border-border rounded-2xl overflow-hidden shadow-2xl z-[1000] flex flex-col md:flex-row"
            >
              {/* Left Image half */}
              <div className="md:w-1/2 bg-neutral-900 h-64 md:h-auto relative">
                <img src={activeProject.image} alt={activeProject.title} className="w-full h-full object-cover" />
                <button
                  onClick={() => setActiveProject(null)}
                  className="absolute top-4 left-4 p-2 bg-black/60 rounded-full text-white md:hidden"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Right Content half */}
              <div className="md:w-1/2 p-8 flex flex-col justify-between overflow-y-auto space-y-6">
                
                {/* Header detail */}
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] bg-gold/10 border border-gold/30 text-gold px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                      {activeProject.category}
                    </span>
                    <button
                      onClick={() => setActiveProject(null)}
                      className="hidden md:block p-1.5 text-foreground-muted hover:text-white transition-colors cursor-pointer"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <h3 className="font-serif text-2xl font-bold text-white">{activeProject.title}</h3>
                  <p className="text-xs text-foreground-muted font-light leading-relaxed">{activeProject.desc}</p>
                </div>

                {/* Specs block */}
                <div className="space-y-3 pt-4 border-t border-border/50 text-xs">
                  <div className="flex items-center space-x-3 text-neutral-400">
                    <Calendar size={14} className="text-gold" />
                    <span>Réalisé en : <strong>{activeProject.date}</strong></span>
                  </div>
                  <div className="flex items-center space-x-3 text-neutral-400">
                    <Tag size={14} className="text-gold" />
                    <span>Lieu : <strong>{activeProject.location}</strong></span>
                  </div>
                  <div className="flex items-start space-x-3 text-neutral-400">
                    <Layers size={14} className="text-gold shrink-0 mt-0.5" />
                    <span>Matériaux : <strong className="text-white">{activeProject.materials}</strong></span>
                  </div>
                </div>

                {/* Action CTA */}
                <div className="pt-6 border-t border-border/50">
                  <button
                    onClick={() => {
                      setActiveProject(null);
                      const contactText = `Bonjour BS Dressing,\nJe suis intéressé par votre réalisation "${activeProject.title}" à ${activeProject.location}.\n\nJe souhaiterais concevoir un projet similaire. Pouvez-vous me recontacter ?`;
                      window.open(`https://wa.me/24176471085?text=${encodeURIComponent(contactText)}`, '_blank');
                    }}
                    className="w-full py-3.5 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest rounded flex items-center justify-center space-x-2 transition-all cursor-pointer active:scale-98"
                  >
                    <Play size={12} className="fill-black" />
                    <span>Discuter de ce projet</span>
                  </button>
                </div>

              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
