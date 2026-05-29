'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import { ArrowRight, Star, ArrowLeft, Clock, ShieldCheck, Gem, Hammer, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Import Swiper React components and modules
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, EffectFade } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';

// Fallback initial products in case API is not fetched
const INITIAL_PRODUCTS_BACKUP = [
  {
    id: "prod-1",
    name: "Cuisine Moderne 'Onyx & Gold'",
    category: "Cuisine",
    price: 4500000,
    discountPercent: 10,
    description: "Une cuisine haut de gamme mariant le noir onyx mat et des touches de laiton doré. Plan de travail en quartz blanc Calacatta veiné or.",
    materials: ["Bois MDF hydrofuge", "Quartz Calacatta", "Laiton brossé"],
    dimensions: "420 x 240 x 95 cm",
    colors: ["Noir Onyx", "Blanc Quartz", "Or Brossé"],
    images: ["https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80"]
  },
  {
    id: "prod-2",
    name: "Dressing Walk-In 'Haussmann'",
    category: "Dressing",
    price: 3800000,
    discountPercent: 15,
    description: "Dressing sur mesure de style Haussmannien. Portes vitrées fumées, tiroirs en cuir cousu main et éclairage LED intelligent.",
    materials: ["Chêne massif", "Verre fumé", "Cuir noir"],
    dimensions: "360 x 220 x 250 cm",
    colors: ["Chêne Naturel", "Noir Anthracite"],
    images: ["https://images.unsplash.com/photo-1558882224-cca166733365?auto=format&fit=crop&w=1200&q=80"]
  },
  {
    id: "prod-3",
    name: "Meuble TV Mural 'Céleste'",
    category: "Meuble TV",
    price: 1250000,
    discountPercent: 0,
    description: "Ensemble meuble TV suspendu avec panneau arrière en marbre blanc effet bookmatch, tasseaux de bois de noyer naturel.",
    materials: ["Noyer naturel", "Effet Marbre Blanc"],
    dimensions: "280 x 45 x 180 cm",
    colors: ["Noyer", "Marbre Blanc"],
    images: ["https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80"]
  },
  {
    id: "prod-4",
    name: "Lit Premium 'Nuit Étoilée'",
    category: "Chambre",
    price: 1800000,
    discountPercent: 5,
    description: "Lit king size avec tête de lit capitonnée en velours haut de gamme, encadrée de bandes en laiton doré brossé.",
    materials: ["Structure Hêtre", "Velours Royal", "Laiton"],
    dimensions: "210 x 230 x 140 cm",
    colors: ["Bleu Nuit", "Gris Quartz"],
    images: ["https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80"]
  }
];

export default function Home() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS_BACKUP);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState({ days: 2, hours: 14, minutes: 45, seconds: 30 });

  // Load products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setProducts(data);
          }
        }
      } catch (err) {
        console.error("Impossible de récupérer les produits, utilisation du backup :", err);
      } finally {
        // Small premium loader duration simulation
        setTimeout(() => setLoading(false), 1200);
      }
    };
    fetchProducts();
  }, []);

  // Countdown timer logic
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        } else {
          clearInterval(interval);
          return prev;
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Hero carousel slides
  const heroSlides = [
    {
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80",
      title: "BS DRESSING SERVICE",
      subtitle: "L'excellence du meuble moderne sur mesure",
      desc: "Création et fabrication de cuisines haut de gamme et dressings d'exception pour sublimer vos espaces de vie."
    },
    {
      image: "https://images.unsplash.com/photo-1558882224-cca166733365?auto=format&fit=crop&w=1920&q=80",
      title: "ARTISANAT D'EXCEPTION",
      subtitle: "Des dressings de palace chez vous",
      desc: "Aménagements astucieux, éclairages LED intelligents intégrés et finitions en cuir ou bois noble."
    },
    {
      image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1920&q=80",
      title: "DESIGN ET TECHNOLOGIE",
      subtitle: "Salons & Mobilier TV Contemporains",
      desc: "Élégance minimaliste mariant marbre veiné, noyer et éclairages connectés pour un confort absolu."
    }
  ];

  // Filter products for flash sales
  const promoProducts = products.filter(p => p.discountPercent > 0);

  // Categories list
  const categories = [
    { name: "Cuisine", count: "Cuisines de Prestige", image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80" },
    { name: "Dressing", count: "Walk-in & Placards", image: "https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=600&q=80" },
    { name: "Meuble TV", count: "Panneaux & Salons", image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=600&q=80" },
    { name: "Chambre", count: "Suites Parentales", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80" },
    { name: "Bureau", count: "Espaces Professionnels", image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=600&q=80" },
    { name: "Rangement", count: "Bibliothèques & Consoles", image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=600&q=80" }
  ];

  // Testimonials
  const testimonials = [
    {
      name: "Jean-Pierre N.",
      role: "Architecte d'Intérieur, Libreville",
      stars: 5,
      comment: "La collaboration avec BS Dressing Service a été irréprochable. La précision des dessins 3D et le respect des cotes lors de la pose d'une cuisine en îlot quartz ont impressionné mon client le plus exigeant."
    },
    {
      name: "Emmanuelle O.",
      role: "Propriétaire de Villa, Sablière",
      stars: 5,
      comment: "Mon dressing de rêve est enfin réalité. L'intégration des LED automatiques et le tiroir secret en velours montrent à quel point ils maîtrisent l'art du mobilier de luxe."
    },
    {
      name: "Dr. André M.",
      role: "Cabinet Médical, Batterie IV",
      stars: 5,
      comment: "Nous avons fait faire les rangements de dossiers et le bureau d'accueil. Robustesse, beauté du placage en bois et ergonomie fantastique. Je recommande vivement pour tout projet professionnel."
    }
  ];

  return (
    <div className="relative">
      
      {/* LOADER */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-[9999] flex flex-col items-center justify-center"
          >
            <motion.div
              animate={{ 
                scale: [1, 1.05, 1],
                opacity: [0.6, 1, 0.6]
              }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="text-center"
            >
              <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-[0.25em] text-gold uppercase">
                BS DRESSING
              </h1>
              <p className="text-[10px] tracking-[0.4em] text-foreground-muted uppercase mt-2">
                Conception Haute Couture
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO SECTION */}
      <section className="relative h-[95vh] w-full bg-black overflow-hidden -mt-20">
        <Swiper
          modules={[Autoplay, Pagination, EffectFade, Navigation]}
          effect="fade"
          autoplay={{ delay: 6000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation={true}
          loop={true}
          className="h-full w-full"
        >
          {heroSlides.map((slide, idx) => (
            <SwiperSlide key={idx} className="h-full w-full relative">
              
              {/* Zoom image container */}
              <div className="absolute inset-0 w-full h-full overflow-hidden">
                <img 
                  src={slide.image} 
                  alt={slide.title}
                  className="w-full h-full object-cover animate-ken-burns"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
              </div>

              {/* Slide text */}
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto px-6 w-full">
                  <div className="max-w-2xl text-left space-y-6">
                    <motion.span 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.6 }}
                      className="text-xs md:text-sm font-bold tracking-[0.3em] text-gold uppercase"
                    >
                      {slide.title}
                    </motion.span>
                    
                    <motion.h2 
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.8 }}
                      className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold leading-tight text-white"
                    >
                      {slide.subtitle}
                    </motion.h2>

                    <motion.p 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6, duration: 0.6 }}
                      className="text-sm md:text-base text-neutral-300 font-light leading-relaxed"
                    >
                      {slide.desc}
                    </motion.p>

                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8, duration: 0.6 }}
                      className="flex flex-wrap gap-4 pt-4"
                    >
                      <Link 
                        href="/boutique" 
                        className="px-8 py-3.5 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest transition-all duration-300 rounded active:scale-95"
                      >
                        Commander maintenant
                      </Link>
                      <Link 
                        href="/realisations" 
                        className="px-8 py-3.5 bg-transparent border border-white/30 hover:border-gold hover:text-gold text-white text-xs font-bold uppercase tracking-widest transition-all duration-300 rounded active:scale-95"
                      >
                        Voir nos réalisations
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </div>

            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* FLASH PROMOTIONS / OFFRES LIMITÉES */}
      {promoProducts.length > 0 && (
        <section className="py-20 px-6 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 mb-12">
            
            {/* Header & countdown */}
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold flex items-center gap-1.5">
                <Clock size={14} className="animate-pulse" /> Offres Flash Limitées
              </span>
              <h2 className="font-serif text-2xl md:text-4xl font-bold text-foreground">
                Ventes Privées &amp; Nouvelles Collections
              </h2>
              <p className="text-xs text-foreground-muted font-light">
                Profitez de réductions exclusives temporaires sur notre mobilier de luxe.
              </p>
            </div>

            {/* Countdown block */}
            <div className="flex items-center space-x-3 bg-surface border border-border p-4 rounded-xl luxury-shadow shrink-0">
              <div className="text-center px-3">
                <span className="block text-xl font-bold text-gold font-mono">{String(countdown.days).padStart(2, '0')}</span>
                <span className="text-[9px] uppercase tracking-wider text-foreground-muted">Jours</span>
              </div>
              <span className="text-gold font-bold animate-pulse">:</span>
              <div className="text-center px-3">
                <span className="block text-xl font-bold text-gold font-mono">{String(countdown.hours).padStart(2, '0')}</span>
                <span className="text-[9px] uppercase tracking-wider text-foreground-muted">Hrs</span>
              </div>
              <span className="text-gold font-bold animate-pulse">:</span>
              <div className="text-center px-3">
                <span className="block text-xl font-bold text-gold font-mono">{String(countdown.minutes).padStart(2, '0')}</span>
                <span className="text-[9px] uppercase tracking-wider text-foreground-muted">Min</span>
              </div>
              <span className="text-gold font-bold animate-pulse">:</span>
              <div className="text-center px-3">
                <span className="block text-xl font-bold text-gold font-mono">{String(countdown.seconds).padStart(2, '0')}</span>
                <span className="text-[9px] uppercase tracking-wider text-foreground-muted">Sec</span>
              </div>
            </div>

          </div>

          {/* Swiper of promo products */}
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            spaceBetween={24}
            slidesPerView={1}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            breakpoints={{
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
              1280: { slidesPerView: 4 }
            }}
            pagination={{ clickable: true }}
            navigation={true}
            className="pb-12"
          >
            {promoProducts.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductCard product={product} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}

      {/* CATEGORIES GRID */}
      <section className="py-20 bg-surface/50 border-y border-border px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Collections</span>
            <h2 className="font-serif text-2xl md:text-4xl font-bold text-foreground">Explorez nos Univers de Création</h2>
            <div className="w-12 h-[1px] bg-gold mx-auto mt-4"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => (
              <Link 
                href={`/boutique?category=${encodeURIComponent(cat.name)}`} 
                key={idx}
                className="group relative h-80 rounded-xl overflow-hidden block border border-border luxury-shadow"
              >
                {/* Image background with zoom */}
                <div className="absolute inset-0 bg-neutral-900">
                  <img 
                    src={cat.image} 
                    alt={cat.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10 group-hover:via-black/45 transition-colors duration-300"></div>
                </div>

                {/* Content */}
                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                  <span className="text-[10px] tracking-[0.25em] uppercase text-gold font-semibold mb-1">
                    {cat.count}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2 group-hover:text-gold transition-colors duration-300">
                    {cat.name}
                    <ArrowRight size={16} className="translate-x-0 group-hover:translate-x-1.5 transition-transform" />
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SAVOIR-FAIRE (ARTISANAT ET VALEURS) */}
      <section className="py-24 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Images grid composite */}
        <div className="grid grid-cols-2 gap-4 relative">
          <div className="space-y-4">
            <div className="h-64 rounded-xl overflow-hidden border border-border">
              <img 
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80" 
                alt="Finitions de bois"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="h-44 rounded-xl overflow-hidden border border-border">
              <img 
                src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80" 
                alt="Bureau et plans"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
          <div className="space-y-4 pt-8">
            <div className="h-44 rounded-xl overflow-hidden border border-border">
              <img 
                src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80" 
                alt="Salon aménagement"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="h-64 rounded-xl overflow-hidden border border-border">
              <img 
                src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80" 
                alt="Cuisine d'art"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
          {/* Badge */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full bg-gold border-4 border-background flex flex-col items-center justify-center text-center luxury-shadow">
            <span className="font-serif text-lg font-bold text-black">15+</span>
            <span className="text-[8px] uppercase tracking-wider text-black font-bold">Ans de Savoir-Faire</span>
          </div>
        </div>

        {/* Text values */}
        <div className="space-y-8">
          <div className="space-y-3">
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">L'Art de la Perfection</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">Conception Haute Couture sur Mesure</h2>
            <p className="text-xs text-foreground-muted font-light leading-relaxed">
              BS Dressing Service crée des œuvres uniques. Nous ne fabriquons pas de simples meubles, nous façonnons vos espaces pour exprimer votre style de vie.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
            
            <div className="flex space-x-3.5">
              <div className="p-3 bg-surface border border-border rounded-xl text-gold shrink-0 h-fit">
                <Gem size={18} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-foreground">Matériaux Nobles</h4>
                <p className="text-[11px] text-foreground-muted font-light leading-relaxed">
                  Quartz poli, essences de chêne massif, cuirs italiens et laiton brossé pour une finition digne des plus grands palaces.
                </p>
              </div>
            </div>

            <div className="flex space-x-3.5">
              <div className="p-3 bg-surface border border-border rounded-xl text-gold shrink-0 h-fit">
                <Hammer size={18} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-foreground">Artisanat d'Art</h4>
                <p className="text-[11px] text-foreground-muted font-light leading-relaxed">
                  Chaque coupe, chaque assemblage et chaque chant est inspecté méticuleusement par nos maîtres ébénistes.
                </p>
              </div>
            </div>

            <div className="flex space-x-3.5">
              <div className="p-3 bg-surface border border-border rounded-xl text-gold shrink-0 h-fit">
                <Award size={18} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-foreground">Plans &amp; Rendu 3D</h4>
                <p className="text-[11px] text-foreground-muted font-light leading-relaxed">
                  Visualisez parfaitement votre aménagement avant fabrication grâce à nos maquettes 3D photo-réalistes ultra détaillées.
                </p>
              </div>
            </div>

            <div className="flex space-x-3.5">
              <div className="p-3 bg-surface border border-border rounded-xl text-gold shrink-0 h-fit">
                <ShieldCheck size={18} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-foreground">Garantie &amp; Pose</h4>
                <p className="text-[11px] text-foreground-muted font-light leading-relaxed">
                  Nos techniciens assurent une installation parfaite chez vous et notre mobilier bénéficie d'une garantie totale de 5 ans.
                </p>
              </div>
            </div>

          </div>

          <div className="pt-4">
            <Link 
              href="/a-propos" 
              className="px-8 py-3.5 bg-neutral-900 border border-border hover:border-gold hover:text-gold text-white text-xs font-bold uppercase tracking-widest rounded transition-all duration-300 inline-block active:scale-95"
            >
              Découvrir Notre Histoire
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED / BEST SELLER PRODUCTS */}
      <section className="py-20 bg-surface/30 border-t border-border px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-16">
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Le Choix Signature</span>
            <h2 className="font-serif text-2xl md:text-4xl font-bold text-foreground">Créations Les Plus Demandées</h2>
            <div className="w-12 h-[1px] bg-gold mx-auto mt-4"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link 
              href="/boutique" 
              className="px-8 py-3.5 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest transition-all duration-300 rounded inline-flex items-center gap-2 active:scale-95"
            >
              <span>Accéder à la boutique</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-xl mx-auto space-y-3 mb-16">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Témoignages Privés</span>
          <h2 className="font-serif text-2xl md:text-4xl font-bold text-foreground">La Confiance de nos Clients Prestige</h2>
          <div className="w-12 h-[1px] bg-gold mx-auto mt-4"></div>
        </div>

        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={24}
          slidesPerView={1}
          autoplay={{ delay: 6000, disableOnInteraction: false }}
          breakpoints={{
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 }
          }}
          pagination={{ clickable: true }}
          className="pb-12"
        >
          {testimonials.map((test, idx) => (
            <SwiperSlide key={idx}>
              <div className="bg-surface border border-border p-8 rounded-xl luxury-shadow flex flex-col h-full space-y-4">
                
                {/* Stars */}
                <div className="flex text-gold space-x-1">
                  {[...Array(test.stars)].map((_, i) => (
                    <Star key={i} size={14} className="fill-gold" />
                  ))}
                </div>

                <p className="text-xs text-foreground-muted font-light leading-relaxed flex-grow">
                  “ {test.comment} ”
                </p>

                <div className="pt-4 border-t border-border/50">
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">{test.name}</h4>
                  <p className="text-[10px] text-gold font-light mt-0.5">{test.role}</p>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

    </div>
  );
}
