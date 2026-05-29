'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { Heart, ShoppingCart, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Format price in French style (e.g. 4 500 000 FCFA)
  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(Math.round(price)) + ' FCFA';
  };

  const discountPrice = product.discountPercent > 0
    ? product.price * (1 - product.discountPercent / 100)
    : product.price;

  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group bg-surface border border-border rounded-xl overflow-hidden relative luxury-shadow flex flex-col h-full"
    >
      {/* WISHLIST TOGGLE */}
      <button
        onClick={() => setIsWishlisted(!isWishlisted)}
        className="absolute top-4 right-4 z-10 p-2.5 bg-background/80 hover:bg-background backdrop-blur-md rounded-full border border-border/50 text-foreground transition-all duration-300 shadow cursor-pointer"
        aria-label="Ajouter aux favoris"
      >
        <Heart
          size={14}
          className={`transition-colors duration-300 ${
            isWishlisted ? 'fill-red-500 text-red-500' : 'text-foreground hover:text-red-500'
          }`}
        />
      </button>

      {/* PROMO TAG */}
      {product.discountPercent > 0 && (
        <span className="absolute top-4 left-4 z-10 bg-gold text-background text-[10px] font-bold px-2 py-1 rounded tracking-widest uppercase">
          -{product.discountPercent}% OFF
        </span>
      )}

      {/* IMAGE WITH HOVER ZOOM */}
      <div className="block overflow-hidden aspect-[4/3] bg-neutral-900 relative">
        <Link href={`/boutique/${product.id}`} className="absolute inset-0 z-10" aria-label={`Voir ${product.name}`}>
          <span className="sr-only">Voir les détails de {product.name}</span>
        </Link>

        <motion.img
          src={product.images[0]}
          alt={product.name}
          animate={{ scale: isHovered ? 1.05 : 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full h-full object-cover select-none"
          loading="lazy"
        />

        {/* Hover overlay with action buttons */}
        <div className="absolute inset-0 bg-neutral-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-3 backdrop-blur-[2px]">
          <button
            type="button"
            onClick={() => router.push(`/boutique/${product.id}`)}
            className="p-3 bg-background hover:bg-gold hover:text-background text-foreground rounded-full border border-border/50 transition-all duration-300 shadow"
            title="Voir les détails"
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            className="p-3 bg-gold hover:bg-gold-light text-background rounded-full transition-all duration-300 shadow cursor-pointer active:scale-95"
            title="Ajouter au panier"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>

      {/* DETAILS */}
      <div className="p-5 flex-grow flex flex-col">
        <span className="text-[10px] tracking-[0.2em] uppercase text-gold font-semibold mb-1">
          {product.category}
        </span>
        
        <h3 className="font-serif text-sm font-bold text-foreground group-hover:text-gold transition-colors duration-300 line-clamp-1 mb-2">
          <Link href={`/boutique/${product.id}`}>{product.name}</Link>
        </h3>
        
        <p className="text-[11px] text-foreground-muted font-light line-clamp-2 leading-relaxed flex-grow mb-4">
          {product.description}
        </p>

        {/* PRICING AND ACTION */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
          <div className="flex flex-col">
            {product.discountPercent > 0 ? (
              <>
                <span className="text-[10px] text-foreground-muted line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm font-bold text-gold">
                  {formatPrice(discountPrice)}
                </span>
              </>
            ) : (
              <span className="text-sm font-bold text-foreground">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          
          <button
            onClick={() => addToCart(product, 1)}
            className="text-[10px] uppercase tracking-widest font-bold text-gold hover:text-gold-light flex items-center space-x-1.5 transition-colors cursor-pointer group/btn"
          >
            <span>Ajouter</span>
            <ShoppingCart size={12} className="group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
