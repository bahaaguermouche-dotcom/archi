import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc, getDocs, query, where, deleteDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const cultureProducts = [
    // LIVRES
    {
        name: "L'Alchimiste - Édition Spéciale",
        price: 24.90,
        description: "Un conte philosophique intemporel sur la poursuite de ses rêves.",
        category: "culture",
        subCategory: "Livres",
        images: ["https://images.unsplash.com/photo-1544648156-538845188201?q=80&w=800"],
        stock: 50,
        featured: true,
        rating: 4.9
    },
    {
        name: "Une Terre Promise - Barack Obama",
        price: 32.00,
        description: "Le premier volume des mémoires présidentielles.",
        category: "culture",
        subCategory: "Livres",
        images: ["https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=800"],
        stock: 30,
        featured: false,
        rating: 4.8
    },
    // MUSIQUE
    {
        name: "Kind of Blue - Miles Davis (Vinyle)",
        price: 45.00,
        description: "Le chef-d'œuvre absolu du jazz modal en vinyle 180g.",
        category: "culture",
        subCategory: "Musique",
        images: ["https://images.unsplash.com/photo-1514525253344-9914f6b0d911?q=80&w=800"],
        stock: 15,
        featured: true,
        rating: 5.0
    },
    {
        name: "Random Access Memories - Daft Punk",
        price: 38.00,
        description: "L'album iconique qui célèbre l'ère du disco et de l'électronique.",
        category: "culture",
        subCategory: "Musique",
        images: ["https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=800"],
        stock: 20,
        featured: false,
        rating: 4.9
    },
    // ART & LUXE
    {
        name: "Catalogue Chanel Haute Couture",
        price: 120.00,
        description: "Un ouvrage d'art retraçant les plus belles créations de la maison.",
        category: "culture",
        subCategory: "Luxe",
        images: ["https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=800"],
        stock: 10,
        featured: true,
        rating: 4.7
    },
    {
        name: "The Louvre: All the Paintings",
        price: 75.00,
        description: "Une rétrospective complète de la collection du plus grand musée du monde.",
        category: "culture",
        subCategory: "Art",
        images: ["https://images.unsplash.com/photo-1505327067914-7296b7cc8262?q=80&w=800"],
        stock: 12,
        featured: false,
        rating: 4.9
    }
];

const AdminSeedCulture = () => {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState('');
    const navigate = useNavigate();

    const seedCulture = async () => {
        setLoading(true);
        setStatus('Seeding culture products...');
        try {
            for (const product of cultureProducts) {
                await addDoc(collection(db, 'products'), {
                    ...product,
                    createdAt: new Date()
                });
            }
            setStatus('Culture products seeded successfully!');
            setTimeout(() => navigate('/category/culture'), 2000);
        } catch (error) {
            console.error("Error seeding culture:", error);
            setStatus('Error: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const clearCulture = async () => {
        setLoading(true);
        setStatus('Clearing old culture products...');
        try {
            const q = query(collection(db, 'products'), where("category", "==", "culture"));
            const querySnapshot = await getDocs(q);
            const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
            await Promise.all(deletePromises);
            setStatus('Culture products cleared!');
        } catch (error) {
            console.error("Error clearing culture:", error);
            setStatus('Error: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '100px', textAlign: 'center', backgroundColor: '#FDFCF8', minHeight: '100vh' }}>
            <h1 style={{ fontFamily: 'Playfair Display, serif', color: '#8C2F39' }}>Plantation Culturelle</h1>
            <p style={{ color: '#666', marginBottom: '40px' }}>Générez des données pour la section Culture & Savoir</p>
            
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
                <button 
                    onClick={seedCulture} 
                    disabled={loading}
                    style={{
                        padding: '15px 30px',
                        backgroundColor: '#8C2F39',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    {loading ? 'Opération en cours...' : 'Planter les Graines (Culture)'}
                </button>
                
                <button 
                    onClick={clearCulture} 
                    disabled={loading}
                    style={{
                        padding: '15px 30px',
                        backgroundColor: 'transparent',
                        color: '#8C2F39',
                        border: '1px solid #8C2F39',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Vider la Galerie
                </button>
            </div>
            
            {status && <p style={{ marginTop: '20px', fontWeight: 'bold', color: '#1A1A1A' }}>{status}</p>}
        </div>
    );
};

export default AdminSeedCulture;
