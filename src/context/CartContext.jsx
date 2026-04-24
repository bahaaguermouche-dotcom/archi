import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    // Initialise depuis localStorage pour persister entre les rechargements
    const [cartItems, setCartItems] = useState(() => {
        try {
            const saved = localStorage.getItem('cart');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (product, selectedSize, selectedColor, qty = 1) => {
        setCartItems(prev => {
            const key = `${product.id}-${selectedSize}-${selectedColor?.hex}`;
            const existing = prev.find(i => i.cartKey === key);
            if (existing) {
                return prev.map(i => i.cartKey === key ? { ...i, qty: i.qty + qty } : i);
            }
            return [...prev, {
                cartKey: key,
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.images?.[0] || '',
                selectedSize,
                selectedColor,
                qty,
                subCategory: product.subCategory,
                universe: product.category === 'fashion-men' ? 'men' : (product.category === 'gaming' ? 'gaming' : 'women')
            }];
        });
    };

    const removeFromCart = (cartKey) => {
        setCartItems(prev => prev.filter(i => i.cartKey !== cartKey));
    };

    const updateQty = (cartKey, newQty) => {
        if (newQty < 1) { removeFromCart(cartKey); return; }
        setCartItems(prev => prev.map(i => i.cartKey === cartKey ? { ...i, qty: newQty } : i));
    };

    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem('cart');
    };

    const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
    const cartSubtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart, cartCount, cartSubtotal }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    return ctx;
};
