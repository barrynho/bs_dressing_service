'use client';

import React from 'react';
import { Target, Eye, Gem, Award, ShieldAlert, Heart, Users, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AboutPage() {
  
  const stats = [
    { label: "Projets Réalisés", value: "500+" },
    { label: "Clients Satisfaits", value: "350+" },
    { label: "Années d'Expérience", value: "15" },
    { label: "Maîtres Ébénistes", value: "12" }
  ];

  const values = [
    {
      icon: <Gem className="text-gold" size={20} />,
      title: "Exigence Absolue",
      desc: "Nous sélectionnons uniquement des bois certifiés, du quartz de première qualité et des mécanismes de précision à fermeture amortie (Blum) pour garantir la perfection dans le temps."
    },
    {
      icon: <Target className="text-gold" size={20} />,
      title: "Conception Sur Mesure",
      desc: "Chaque projet est unique. Notre bureau d'études dessine des plans 3D photo-réalistes personnalisés pour épouser parfaitement les formes et l'architecture de votre demeure."
    },
    {
      icon: <Users className="text-gold" size={20} />,
      title: "Accompagnement Client",
      desc: "De la prise de mesures à votre domicile jusqu'à la pose finale par nos équipes de techniciens qualifiés, nous assurons un suivi de chantier rigoureux et de confiance."
    },
    {
      icon: <Award className="text-gold" size={20} />,
      title: "Savoir-Faire Artisanal",
      desc: "Nos compagnons menuisiers et ébénistes perpétuent les techniques de chant, de placage et d'assemblage traditionnels combinés aux machines numériques de dernière génération."
    }
  ];

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto space-y-24">
      
      {/* HEADER */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Qui Sommes-Nous</span>
        <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground">Notre Histoire &amp; Vision</h1>
        <p className="text-xs text-foreground-muted font-light leading-relaxed">
          BS Dressing Service : l'art du mobilier haut de gamme personnalisé au Gabon.
        </p>
      </div>

      {/* HISTOIRE SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-6">
          <span className="text-xs text-gold uppercase tracking-wider font-semibold">15 Ans d'Excellence</span>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-white">De l'Atelier de Menuiserie d'Art au Leader de l'Aménagement</h2>
          <p className="text-xs text-foreground-muted font-light leading-relaxed">
            Fondé il y a plus de 15 ans à Libreville, BS Dressing Service est né de la passion de l'ébénisterie fine et de la volonté d'apporter en Afrique des standards de finitions internationaux de prestige.
            <br />
            <br />
            Ce qui a commencé comme un petit atelier de menuiserie traditionnelle s'est développé pour devenir le bureau d'études et de fabrication de mobilier sur mesure le plus réputé du pays. Nous concevons et réalisons des cuisines contemporaines d'îlot, des dressings monumentaux transparents et du mobilier TV intégré d'une finesse incomparable.
          </p>

          <div className="border-l-2 border-gold pl-6 py-2 italic text-xs text-neutral-300 font-light leading-relaxed">
            “ Chaque meuble sortant de nos ateliers porte notre signature : l'amour du détail parfait et l'exigence d'un confort moderne absolu. ”
          </div>
        </div>

        <div className="h-96 rounded-2xl overflow-hidden border border-border relative luxury-shadow">
          <img 
            src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80" 
            alt="Bureau d'études BS Dressing"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        </div>
      </section>

      {/* STATS SECTION (ANIMATED CARDS) */}
      <section className="py-12 bg-surface border border-border rounded-2xl luxury-shadow grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y lg:divide-y-0 lg:divide-x divide-border/50">
        {stats.map((stat, idx) => (
          <div key={idx} className="text-center p-6 space-y-2 first:border-t-0 first:pt-6 lg:first:pt-6">
            <span className="font-serif text-3xl md:text-5xl font-bold text-gold-text-gradient block font-mono">{stat.value}</span>
            <span className="text-[10px] uppercase tracking-wider text-foreground-muted block font-light">{stat.label}</span>
          </div>
        ))}
      </section>

      {/* OUR VALUES */}
      <section className="space-y-16">
        <div className="text-center max-w-xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Nos Piliers</span>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground">Les Valeurs BS Dressing</h2>
          <div className="w-12 h-[1px] bg-gold mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {values.map((val, idx) => (
            <div key={idx} className="bg-surface border border-border p-8 rounded-2xl space-y-4 hover:border-gold/30 transition-all">
              <div className="p-3 bg-neutral-900 border border-border rounded-xl w-fit">
                {val.icon}
              </div>
              <h3 className="font-serif text-base font-bold text-white">{val.title}</h3>
              <p className="text-xs text-foreground-muted font-light leading-relaxed">{val.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MATERIALS AND QUALITY SIGNATURE */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center bg-surface/30 border border-border p-8 md:p-12 rounded-2xl">
        <div className="h-80 md:h-96 rounded-2xl overflow-hidden border border-border order-last lg:order-first">
          <img 
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80" 
            alt="Matières nobles"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-6">
          <span className="text-xs text-gold uppercase tracking-wider font-semibold">Exigence des Matières</span>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-white">Le Choix sans Compromis</h2>
          <p className="text-xs text-foreground-muted font-light leading-relaxed">
            Un beau design n'est rien sans des matériaux durables et robustes. Pour résister aux climats tropicaux et à l'usure du quotidien, BS Dressing Service a mis en place des processus d'approvisionnement extrêmement rigoureux :
          </p>

          <ul className="space-y-3 text-xs text-neutral-300 font-light">
            <li className="flex items-center space-x-3">
              <CheckCircle2 size={16} className="text-gold shrink-0" />
              <span><strong>MDF Hydrofuge Haute Densité</strong> : résistance totale à l'humidité.</span>
            </li>
            <li className="flex items-center space-x-3">
              <CheckCircle2 size={16} className="text-gold shrink-0" />
              <span><strong>Quartz et Marbre Naturel</strong> : plans de travail inrayables et résistants aux hautes températures.</span>
            </li>
            <li className="flex items-center space-x-3">
              <CheckCircle2 size={16} className="text-gold shrink-0" />
              <span><strong>Quincaillerie Blum autrichienne</strong> : charnières garanties à vie pour des milliers de cycles d'ouverture.</span>
            </li>
            <li className="flex items-center space-x-3">
              <CheckCircle2 size={16} className="text-gold shrink-0" />
              <span><strong>Chêne, Noyer et Ébène</strong> : placages de bois précieux travaillés avec des vernis polyuréthanes protecteurs de haute qualité.</span>
            </li>
          </ul>
        </div>
      </section>

    </div>
  );
}
