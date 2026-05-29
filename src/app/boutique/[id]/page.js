'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import { Star, ShoppingCart, MessageSquare, ArrowLeft, Heart, Shield, CheckCircle, Truck, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProductDetail({ params }) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  
  const router = useRouter();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [zoomStyle, setZoomStyle] = useState({ display: 'none', backgroundPosition: '0% 0%' });

  // Fetch product detail and similar products
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const allProducts = await res.json();
          const found = allProducts.find(p => p.id === productId);
          
          if (found) {
            setProduct(found);
            setActiveImage(found.images[0]);
            setSelectedColor(found.colors[0]);
            
            // Filter similar products
            const similar = allProducts.filter(p => p.category === found.category && p.id !== found.id);
            setSimilarProducts(similar);
          } else {
            // Redirect to boutique if product not found
            router.push('/boutique');
          }
        }
      } catch (err) {
        console.error("Erreur de récupération du produit :", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDetails();
  }, [productId, router]);

  // Mouse hover zoom helper
  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left - window.scrollX) / width) * 100;
    const y = ((e.pageY - top - window.scrollY) / height) * 100;
    setZoomStyle({
      display: 'block',
      backgroundPosition: `${x}% ${y}%`,
      backgroundImage: `url(${activeImage})`
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ display: 'none', backgroundPosition: '0% 0%' });
  };

  const handleWhatsAppOrder = () => {
    if (!product) return;
    const actualPrice = product.discountPercent > 0 
      ? product.price * (1 - product.discountPercent / 100) 
      : product.price;
    
    const formattedPrice = new Intl.NumberFormat('fr-FR').format(actualPrice) + ' FCFA';
    const phoneNumber = '24176471085'; // Gabon pre-configured WhatsApp
    
    const text = `Bonjour BS Dressing Service,\nJe souhaite commander le produit suivant :\n\n- Nom : ${product.name}\n- Couleur choisie : ${selectedColor}\n- Quantité : ${quantity}\n- Prix : ${formattedPrice}\n\nPouvez-vous me confirmer la disponibilité et le délai de fabrication/livraison ?`;
    
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(Math.round(price)) + ' FCFA';
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs text-foreground-muted uppercase tracking-widest">Chargement du produit...</p>
      </div>
    );
  }

  if (!product) return null;

  const actualPrice = product.discountPercent > 0 
    ? product.price * (1 - product.discountPercent / 100) 
    : product.price;

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto space-y-20">
      
      {/* BACK NAVIGATION */}
      <div>
        <Link 
          href="/boutique" 
          className="inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-foreground-muted hover:text-gold transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Retour à la Boutique</span>
        </Link>
      </div>

      {/* CORE DETAILS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        
        {/* LEFT GALLERY PANEL */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Main Large image with zoom */}
          <div 
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-neutral-900 border border-border relative cursor-zoom-in"
          >
            <img 
              src={activeImage} 
              alt={product.name}
              className="w-full h-full object-cover select-none"
            />
            {/* Magnifying glass overlay */}
            <div 
              style={{
                ...zoomStyle,
                backgroundSize: '200%',
                backgroundRepeat: 'no-repeat'
              }}
              className="absolute inset-0 z-10 pointer-events-none"
            />
            
            {product.discountPercent > 0 && (
              <span className="absolute top-6 left-6 z-10 bg-gold text-background text-[10px] font-bold px-3 py-1 rounded tracking-widest uppercase">
                -{product.discountPercent}% PROMO
              </span>
            )}
          </div>

          {/* Thumbnails grid */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`aspect-[4/3] rounded-lg overflow-hidden border transition-all cursor-pointer bg-neutral-900 ${
                    activeImage === img ? 'border-gold' : 'border-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover select-none" />
                </button>
              ))}
            </div>
          )}

        </div>

        {/* RIGHT DETAILS COLUMN */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            
            {/* Category & wishlist */}
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">{product.category}</span>
              <button 
                onClick={() => setIsWishlisted(!isWishlisted)}
                className="p-2 border border-border rounded-full hover:bg-surface-hover text-foreground transition-colors cursor-pointer"
              >
                <Heart size={16} className={isWishlisted ? 'fill-red-500 text-red-500' : ''} />
              </button>
            </div>

            {/* Title */}
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-foreground leading-tight">{product.name}</h1>

            {/* Ratings summary */}
            <div className="flex items-center space-x-4">
              <div className="flex text-gold space-x-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className={i < Math.floor(product.rating) ? 'fill-gold text-gold' : 'text-neutral-700'} />
                ))}
              </div>
              <span className="text-xs font-semibold font-mono text-gold">{product.rating} / 5</span>
              <span className="text-xs text-foreground-muted font-light">({product.reviews.length} avis clients)</span>
            </div>

            {/* Price section */}
            <div className="pb-6 border-b border-border">
              {product.discountPercent > 0 ? (
                <div className="flex items-baseline space-x-3">
                  <span className="text-2xl font-bold text-gold">{formatPrice(actualPrice)}</span>
                  <span className="text-sm text-foreground-muted line-through">{formatPrice(product.price)}</span>
                </div>
              ) : (
                <span className="text-2xl font-bold text-foreground">{formatPrice(product.price)}</span>
              )}
              <p className="text-[10px] text-green-500 uppercase tracking-widest font-semibold mt-2 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span> Modèle Disponible en fabrication
              </p>
            </div>

            {/* Description */}
            <p className="text-xs text-foreground-muted font-light leading-relaxed">{product.description}</p>

            {/* Spec sheet list */}
            <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-xs py-4 border-y border-border/50">
              <div>
                <span className="text-foreground-muted font-light block mb-0.5">Dimensions :</span>
                <span className="font-semibold text-foreground">{product.dimensions}</span>
              </div>
              <div>
                <span className="text-foreground-muted font-light block mb-0.5">Matériaux :</span>
                <span className="font-semibold text-foreground">{product.materials.join(', ')}</span>
              </div>
            </div>

            {/* Color picker */}
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-wider font-semibold text-foreground">Sélectionner la couleur :</span>
              <div className="flex space-x-3">
                {product.colors.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 border rounded-full text-xs font-medium cursor-pointer transition-all ${
                      selectedColor === color
                        ? 'border-gold text-gold bg-gold/10 font-bold'
                        : 'border-border text-foreground-muted hover:text-foreground hover:border-foreground'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-3 pt-2">
              <span className="text-xs uppercase tracking-wider font-semibold text-foreground">Quantité :</span>
              <div className="flex items-center border border-border w-32 rounded-lg bg-neutral-900">
                <button 
                  onClick={() => setQuantity(q => Math.max(q - 1, 1))} 
                  className="px-3 py-2 text-foreground-muted hover:text-white transition-colors cursor-pointer w-10 text-center text-sm font-bold"
                >
                  -
                </button>
                <span className="flex-grow text-center text-xs font-mono font-bold text-white select-none">{quantity}</span>
                <button 
                  onClick={() => setQuantity(q => q + 1)} 
                  className="px-3 py-2 text-foreground-muted hover:text-white transition-colors cursor-pointer w-10 text-center text-sm font-bold"
                >
                  +
                </button>
              </div>
            </div>

          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-border">
            <button
              onClick={() => addToCart(product, quantity, selectedColor)}
              className="flex-grow py-4 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest transition-all rounded flex items-center justify-center space-x-2 active:scale-98 cursor-pointer shadow-lg hover:shadow-gold/20"
            >
              <ShoppingCart size={16} />
              <span>Ajouter au Panier</span>
            </button>
            
            <button
              onClick={handleWhatsAppOrder}
              className="py-4 px-6 bg-neutral-900 border border-border hover:border-green-500 hover:text-green-500 text-foreground text-xs font-bold uppercase tracking-widest transition-all rounded flex items-center justify-center space-x-2 active:scale-98 cursor-pointer"
            >
              <MessageSquare size={16} />
              <span>Commander via WhatsApp</span>
            </button>
          </div>

          {/* VALUE ASSURANCE ITEMS */}
          <div className="grid grid-cols-3 gap-4 pt-6 text-[10px] text-foreground-muted uppercase tracking-wider font-light text-center border-t border-border/30">
            <div className="flex flex-col items-center space-y-1">
              <Shield size={16} className="text-gold" />
              <span>Garantie 5 ans</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <Truck size={16} className="text-gold" />
              <span>Pose Libreville</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <RefreshCw size={16} className="text-gold" />
              <span>Mesures sur site</span>
            </div>
          </div>

        </div>

      </div>

      {/* REVIEWS CRITIQUES */}
      <div className="border-t border-border pt-16 space-y-8">
        <div className="max-w-md space-y-2">
          <h3 className="font-serif text-xl md:text-2xl font-bold text-foreground">Avis de nos Clients</h3>
          <p className="text-xs text-foreground-muted font-light leading-relaxed">
            L'excellence validée par ceux qui ont fait confiance à notre savoir-faire ébéniste.
          </p>
        </div>

        {product.reviews.length === 0 ? (
          <p className="text-xs text-foreground-muted font-light italic">Aucun avis n'a encore été publié pour ce produit.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {product.reviews.map((rev, idx) => (
              <div key={idx} className="bg-surface border border-border p-6 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground uppercase tracking-wider">{rev.user}</span>
                  <div className="flex text-gold space-x-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={12} className={i < rev.rating ? 'fill-gold text-gold' : 'text-neutral-800'} />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-foreground-muted font-light leading-relaxed">
                  “ {rev.comment} ”
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RELATED PRODUCTS */}
      {similarProducts.length > 0 && (
        <div className="border-t border-border pt-16 space-y-8">
          <div className="flex items-end justify-between">
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-[0.25em] text-gold font-bold">Complétez Votre Projet</span>
              <h3 className="font-serif text-xl md:text-2xl font-bold text-foreground">Créations Similaires</h3>
            </div>
            <Link 
              href="/boutique" 
              className="text-xs font-bold uppercase tracking-widest text-gold hover:text-gold-light transition-colors"
            >
              Tout afficher
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.slice(0, 4).map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
