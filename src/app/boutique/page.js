'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { SlidersHorizontal, Search, RotateCcw, X, Grid, List, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Mock list of categories
const CATEGORIES = ["Tous", "Cuisine", "Dressing", "Meuble TV", "Chambre", "Salon", "Bureau", "Rangement"];

// Loader shown during Suspense resolution
function BoutiqueLoader() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-20 text-center">
      <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-xs text-foreground-muted uppercase tracking-widest">Chargement du catalogue...</p>
    </div>
  );
}

function BoutiqueContent() {
  const searchParams = useSearchParams();
  const initialCategoryQuery = searchParams.get('category') || 'Tous';

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryQuery);
  const [priceRange, setPriceRange] = useState(6000000); // Max price limit
  const [sortBy, setSortBy] = useState('popularite');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // React to initial query change from navigation
  useEffect(() => {
    const cat = searchParams.get('category') || 'Tous';
    setSelectedCategory(cat);
  }, [searchParams]);

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
          setFilteredProducts(data);
        }
      } catch (err) {
        console.error("Erreur de récupération des produits :", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    let result = [...products];

    // Search query filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) ||
        p.materials.some(m => m.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory !== 'Tous') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Price range filter
    result = result.filter(p => {
      const actualPrice = p.discountPercent > 0 
        ? p.price * (1 - p.discountPercent / 100) 
        : p.price;
      return actualPrice <= priceRange;
    });

    // Sorting
    if (sortBy === 'prix-croissant') {
      result.sort((a, b) => {
        const pA = a.discountPercent > 0 ? a.price * (1 - a.discountPercent / 100) : a.price;
        const pB = b.discountPercent > 0 ? b.price * (1 - b.discountPercent / 100) : b.price;
        return pA - pB;
      });
    } else if (sortBy === 'prix-decroissant') {
      result.sort((a, b) => {
        const pA = a.discountPercent > 0 ? a.price * (1 - a.discountPercent / 100) : a.price;
        const pB = b.discountPercent > 0 ? b.price * (1 - b.discountPercent / 100) : b.price;
        return pB - pA;
      });
    } else if (sortBy === 'popularite') {
      result.sort((a, b) => b.rating - a.rating);
    }

    setFilteredProducts(result);
    setCurrentPage(1); // Reset to page 1 on filter change
  }, [products, searchQuery, selectedCategory, priceRange, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Tous');
    setPriceRange(6000000);
    setSortBy('popularite');
  };

  // Format price
  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  };

  // Pagination calculation
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto">
      
      {/* HEADER SECTION */}
      <div className="space-y-4 mb-12 text-center md:text-left">
        <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Showroom Virtuel</span>
        <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground">Notre Collection Mobilier</h1>
        <p className="text-xs text-foreground-muted font-light max-w-2xl leading-relaxed">
          Découvrez notre catalogue de meubles sur mesure. Choisissez parmi nos designs haut de gamme ou contactez notre bureau d'études pour une création entièrement personnalisée.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        
        {/* DESKTOP SIDEBAR FILTERS */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-8">
          <div className="border border-border rounded-xl p-6 bg-surface space-y-6">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border/50">
              <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                <SlidersHorizontal size={14} className="text-gold" /> Filtres
              </h3>
              <button 
                onClick={handleResetFilters} 
                className="text-[10px] uppercase tracking-widest text-gold hover:text-gold-light flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw size={10} /> Réinitialiser
              </button>
            </div>

            {/* Category selection */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">Catégories</h4>
              <div className="flex flex-col space-y-2">
                {CATEGORIES.map((cat, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-xs text-left py-1.5 transition-colors cursor-pointer flex items-center justify-between ${
                      selectedCategory === cat 
                        ? 'text-gold font-bold' 
                        : 'text-foreground-muted hover:text-foreground'
                    }`}
                  >
                    <span>{cat}</span>
                    {selectedCategory === cat && <span className="w-1 h-1 rounded-full bg-gold"></span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-4 pt-4 border-t border-border/50">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">Budget Max</h4>
              </div>
              <input
                type="range"
                min="500000"
                max="6000000"
                step="100000"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full h-1 bg-border rounded-lg appearance-none cursor-pointer accent-gold"
              />
              <div className="flex justify-between text-[10px] text-foreground-muted font-mono">
                <span>500K FCFA</span>
                <span className="text-gold font-bold">{formatPrice(priceRange)}</span>
              </div>
            </div>

          </div>
        </aside>

        {/* CATALOG AREA */}
        <div className="flex-grow space-y-8">
          
          {/* SEARCH BAR & SORTING TOP PANEL */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border border-border rounded-xl bg-surface">
            
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" size={14} />
              <input
                type="text"
                placeholder="Rechercher un modèle..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-neutral-900 border border-border text-xs text-white pl-9 pr-4 py-2.5 rounded-lg focus:outline-none focus:border-gold placeholder:text-neutral-500"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')} 
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted hover:text-white"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Mobil filters toggle & sorting */}
            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
              
              {/* Mobile filter btn */}
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden px-4 py-2.5 bg-neutral-900 border border-border hover:border-gold hover:text-gold text-foreground text-xs font-semibold rounded-lg flex items-center gap-2 cursor-pointer transition-all"
              >
                <SlidersHorizontal size={14} />
                <span>Filtres</span>
              </button>

              {/* Sort by selector */}
              <div className="flex items-center space-x-2 shrink-0">
                <span className="hidden sm:inline text-[10px] uppercase tracking-wider text-foreground-muted">Trier par :</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-neutral-900 border border-border text-xs text-white px-3 py-2.5 rounded-lg focus:outline-none focus:border-gold cursor-pointer"
                >
                  <option value="popularite">Popularité / Avis</option>
                  <option value="prix-croissant">Prix : Croissant</option>
                  <option value="prix-decroissant">Prix : Décroissant</option>
                </select>
              </div>

            </div>

          </div>

          {/* ACTIVE CATEGORY TAGS PREVIEW */}
          {(selectedCategory !== 'Tous' || searchQuery || priceRange < 6000000) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-foreground-muted">Filtres actifs :</span>
              {selectedCategory !== 'Tous' && (
                <span className="text-[10px] bg-gold/10 border border-gold/30 text-gold px-2.5 py-1 rounded-full flex items-center gap-1.5 font-bold">
                  {selectedCategory}
                  <X size={10} className="cursor-pointer" onClick={() => setSelectedCategory('Tous')} />
                </span>
              )}
              {searchQuery && (
                <span className="text-[10px] bg-gold/10 border border-gold/30 text-gold px-2.5 py-1 rounded-full flex items-center gap-1.5 font-bold">
                  "{searchQuery}"
                  <X size={10} className="cursor-pointer" onClick={() => setSearchQuery('')} />
                </span>
              )}
              {priceRange < 6000000 && (
                <span className="text-[10px] bg-gold/10 border border-gold/30 text-gold px-2.5 py-1 rounded-full flex items-center gap-1.5 font-bold">
                  Max: {formatPrice(priceRange)}
                  <X size={10} className="cursor-pointer" onClick={() => setPriceRange(6000000)} />
                </span>
              )}
            </div>
          )}

          {/* LOADING STATE */}
          {loading ? (
            <BoutiqueLoader />
          ) : filteredProducts.length === 0 ? (
            
            /* EMPTY PRODUCT STATE */
            <div className="text-center py-20 border border-border border-dashed rounded-xl bg-surface/30 space-y-4">
              <SlidersHorizontal size={24} className="text-gold mx-auto opacity-50" />
              <h3 className="font-serif text-lg font-bold text-foreground">Aucun produit ne correspond</h3>
              <p className="text-xs text-foreground-muted font-light max-w-sm mx-auto leading-relaxed">
                Ajustez vos filtres ou élargissez vos recherches pour découvrir nos créations.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-6 py-2.5 bg-gold text-black text-[10px] uppercase tracking-widest font-bold rounded hover:bg-gold-light transition-all cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            </div>
            
          ) : (
            
            /* PRODUCTS GRID */
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {currentItems.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* PAGINATION PANEL */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2 pt-12">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="p-2 border border-border rounded-lg text-foreground-muted hover:text-gold hover:border-gold disabled:opacity-30 disabled:hover:text-foreground-muted disabled:hover:border-border transition-all cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
                        className={`w-9 h-9 border rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          currentPage === pageNumber
                            ? 'bg-gold text-black border-gold'
                            : 'border-border text-foreground hover:text-gold hover:border-gold'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="p-2 border border-border rounded-lg text-foreground-muted hover:text-gold hover:border-gold disabled:opacity-30 disabled:hover:text-foreground-muted disabled:hover:border-border transition-all cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}

        </div>

      </div>

      {/* MOBILE DRAWER FILTERS */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            {/* Dark overlay background */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-black z-[999] lg:hidden"
            ></motion.div>

            {/* Slider Drawer panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-80 max-w-full bg-neutral-950 border-l border-border p-6 shadow-2xl z-[1000] lg:hidden overflow-y-auto flex flex-col justify-between"
            >
              <div className="space-y-6">
                
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-border/50">
                  <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-white">
                    <SlidersHorizontal size={14} className="text-gold" /> Filtres
                  </h3>
                  <button 
                    onClick={() => setMobileFiltersOpen(false)} 
                    className="p-1 text-foreground-muted hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Categories */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gold">Catégories</h4>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedCategory(cat)}
                        className={`text-[10px] uppercase tracking-wider px-3.5 py-2 rounded-full border cursor-pointer transition-all ${
                          selectedCategory === cat
                            ? 'bg-gold text-black border-gold font-bold'
                            : 'border-border text-foreground-muted hover:text-white hover:border-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price range */}
                <div className="space-y-4 pt-4 border-t border-border/50">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gold">Budget Max</h4>
                  <input
                    type="range"
                    min="500000"
                    max="6000000"
                    step="100000"
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-full h-1 bg-border rounded-lg appearance-none cursor-pointer accent-gold"
                  />
                  <div className="flex justify-between text-[10px] text-foreground-muted font-mono">
                    <span>500K FCFA</span>
                    <span className="text-gold font-bold">{formatPrice(priceRange)}</span>
                  </div>
                </div>

              </div>

              {/* Bottom Drawer actions */}
              <div className="pt-6 border-t border-border/50 space-y-3">
                <button
                  onClick={handleResetFilters}
                  className="w-full py-3 bg-neutral-900 border border-border text-[10px] uppercase tracking-widest font-bold text-white rounded hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw size={12} /> Réinitialiser
                </button>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full py-3 bg-gold text-black text-[10px] uppercase tracking-widest font-bold rounded hover:bg-gold-light transition-colors cursor-pointer"
                >
                  Appliquer les filtres
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}

export default function Boutique() {
  return (
    <Suspense fallback={<BoutiqueLoader />}>
      <BoutiqueContent />
    </Suspense>
  );
}
