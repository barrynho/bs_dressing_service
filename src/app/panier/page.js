'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { Trash2, ArrowLeft, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CartPage() {
  const { 
    cartItems, 
    updateQuantity, 
    removeFromCart, 
    cartSubtotal, 
    cartShipping, 
    cartTax, 
    cartTotal,
    isInitialized
  } = useCart();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR').format(Math.round(price)) + ' FCFA';
  };

  if (!isInitialized) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs text-foreground-muted uppercase tracking-widest">Chargement de votre panier...</p>
      </div>
    );
  }

  return (
    <div className="py-12 px-6 max-w-7xl mx-auto space-y-10">
      
      {/* HEADER */}
      <div className="border-b border-border pb-6">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">Votre Panier</h1>
        <p className="text-xs text-foreground-muted font-light mt-2">
          Revoyez vos sélections de meubles de prestige avant de procéder à la commande.
        </p>
      </div>

      {cartItems.length === 0 ? (
        
        /* EMPTY CART VIEW */
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-24 border border-border border-dashed rounded-xl bg-surface/30 space-y-6"
        >
          <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center text-gold mx-auto">
            <ShoppingBag size={28} />
          </div>
          <div className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-foreground">Votre panier est encore vide</h3>
            <p className="text-xs text-foreground-muted font-light max-w-xs mx-auto leading-relaxed">
              Explorez nos univers et concevez le mobilier moderne sur mesure idéal pour votre demeure.
            </p>
          </div>
          <Link
            href="/boutique"
            className="px-8 py-3.5 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest transition-all rounded inline-flex items-center gap-2 active:scale-95"
          >
            <span>Visiter le Showroom</span>
            <ArrowRight size={14} />
          </Link>
        </motion.div>
        
      ) : (
        
        /* CART CONTENT GRID */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* ITEMS LIST (LEFT) */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => (
              <motion.div 
                key={`${item.id}-${item.selectedColor}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row items-center justify-between p-5 bg-surface border border-border rounded-xl gap-4 hover:border-border/80 transition-all"
              >
                {/* Product Image and Name */}
                <div className="flex items-center space-x-4 w-full sm:w-auto">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-neutral-900 border border-border shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="text-[9px] tracking-widest uppercase text-gold font-bold">{item.selectedColor}</span>
                    <h3 className="font-serif text-sm font-bold text-foreground line-clamp-1 mt-0.5">
                      <Link href={`/boutique/${item.id}`} className="hover:text-gold transition-colors">{item.name}</Link>
                    </h3>
                    <p className="text-xs font-semibold text-foreground mt-1">{formatPrice(item.price)}</p>
                  </div>
                </div>

                {/* Quantity controller & line total */}
                <div className="flex items-center justify-between sm:justify-end gap-8 w-full sm:w-auto">
                  
                  {/* Quantity selector */}
                  <div className="flex items-center border border-border rounded-lg bg-neutral-900">
                    <button 
                      onClick={() => updateQuantity(item.id, item.selectedColor, item.quantity - 1)}
                      className="px-2.5 py-1 text-foreground-muted hover:text-white transition-colors text-xs font-bold"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-mono font-bold text-white select-none">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.selectedColor, item.quantity + 1)}
                      className="px-2.5 py-1 text-foreground-muted hover:text-white transition-colors text-xs font-bold"
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal of item */}
                  <span className="text-xs font-mono font-bold text-foreground text-right w-28">
                    {formatPrice(item.price * item.quantity)}
                  </span>

                  {/* Remove button */}
                  <button
                    onClick={() => removeFromCart(item.id, item.selectedColor)}
                    className="p-2 border border-border/50 text-foreground-muted hover:text-red-500 hover:border-red-500/20 hover:bg-red-500/5 rounded-lg transition-colors cursor-pointer"
                    title="Supprimer du panier"
                  >
                    <Trash2 size={14} />
                  </button>

                </div>

              </motion.div>
            ))}

            {/* BACK TO SHOP ACTION */}
            <div className="pt-4">
              <Link 
                href="/boutique"
                className="inline-flex items-center space-x-2 text-xs uppercase tracking-widest text-foreground-muted hover:text-gold transition-colors"
              >
                <ArrowLeft size={14} />
                <span>Continuer le Shopping</span>
              </Link>
            </div>
          </div>

          {/* CHECKOUT SUMMARY CARD (RIGHT) */}
          <div className="lg:col-span-4">
            <div className="border border-border rounded-xl p-6 bg-surface space-y-6 luxury-shadow">
              <h3 className="text-sm font-bold uppercase tracking-wider pb-4 border-b border-border/50">Résumé du Panier</h3>
              
              <div className="space-y-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-foreground-muted font-light">Sous-total :</span>
                  <span className="font-semibold text-foreground">{formatPrice(cartSubtotal)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-foreground-muted font-light">Livraison &amp; Pose :</span>
                  <span className="font-semibold text-foreground">
                    {cartShipping === 0 ? (
                      <span className="text-green-500 font-bold uppercase tracking-wider text-[10px]">Gratuit</span>
                    ) : (
                      formatPrice(cartShipping)
                    )}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-foreground-muted font-light">Taxes (TVA 18%) :</span>
                  <span className="font-semibold text-foreground">{formatPrice(cartTax)}</span>
                </div>

                {cartShipping > 0 && (
                  <p className="text-[9px] text-gold font-light leading-relaxed pt-1">
                    * La livraison et l'installation à Libreville sont offertes pour tout panier supérieur à 2 000 000 FCFA.
                  </p>
                )}

                <div className="flex justify-between pt-4 border-t border-border/50 text-sm font-bold">
                  <span className="text-white">Total estimé :</span>
                  <span className="text-gold font-mono">{formatPrice(cartTotal)}</span>
                </div>
              </div>

              {/* Checkout action */}
              <div className="space-y-4 pt-4">
                <Link
                  href="/checkout"
                  className="w-full py-4 bg-gold hover:bg-gold-light text-black text-xs font-bold uppercase tracking-widest transition-all rounded flex items-center justify-center space-x-2 active:scale-98 shadow-lg hover:shadow-gold/15"
                >
                  <span>Passer au Paiement</span>
                  <ArrowRight size={14} />
                </Link>
                
                <div className="flex items-center justify-center space-x-2 text-[10px] text-foreground-muted uppercase tracking-widest font-light">
                  <ShieldCheck size={14} className="text-gold" />
                  <span>Commande 100% Sécurisée</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
