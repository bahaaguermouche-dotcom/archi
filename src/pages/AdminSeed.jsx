import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const MenProductsSeed = () => {
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const menProducts = [
        // CHEMISES
        {
            name: "Chemise en Lin Azure",
            price: 190,
            description: "Une chemise légère et respirante, confectionnée dans un lin italien de première qualité. Parfaite pour une élégance décontractée sous le soleil de la Riviera.",
            images: [
                "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=1200",
                "https://images.unsplash.com/photo-1626497748470-281923f990a1?q=80&w=1200"
            ],
            colors: [{ name: "Bleu Ciel", hex: "#87CEEB" }, { name: "Blanc Pur", hex: "#FFFFFF" }],
            sizes: ["S", "M", "L", "XL"],
            category: "fashion-men",
            subCategory: "Chemises",
            isNew: true
        },
        {
            name: "Chemise Oxford Héritage",
            price: 155,
            description: "L'incontournable du vestiaire masculin. Un tissage Oxford robuste mais doux, une coupe ajustée et un col boutonné impeccable.",
            images: [
                "https://images.unsplash.com/photo-1598033129183-c4f50c7176c8?q=80&w=1200",
                "https://images.unsplash.com/photo-1621072156002-e2fccedff5d8?q=80&w=1200"
            ],
            colors: [{ name: "Blanc", hex: "#FFFFFF" }, { name: "Bleu Marine", hex: "#000080" }],
            sizes: ["S", "M", "L", "XL", "XXL"],
            category: "fashion-men",
            subCategory: "Chemises"
        },
        // PANTALONS
        {
            name: "Chino Slim Sable",
            price: 215,
            description: "Confectionné dans un sergé de coton stretch pour un confort optimal. Une teinte sable versatile qui s'adapte à tous vos looks.",
            images: [
                "https://images.unsplash.com/photo-1624371414361-e6e0ea2c6512?q=80&w=1200",
                "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?q=80&w=1200"
            ],
            colors: [{ name: "Sable", hex: "#C2B280" }, { name: "Bleu Marine", hex: "#000080" }],
            sizes: [38, 40, 42, 44, 46],
            category: "fashion-men",
            subCategory: "Pantalons"
        },
        {
            name: "Jean Selvedge Indigo",
            price: 285,
            description: "Un denim japonais brut de 14oz. Travail artisanal, liseré selvedge rouge et une patine qui se magnifiera avec les années.",
            images: [
                "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=1200",
                "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1200"
            ],
            colors: [{ name: "Indigo Brut", hex: "#00003F" }],
            sizes: [30, 31, 32, 33, 34, 36],
            category: "fashion-men",
            subCategory: "Pantalons",
            isNew: true
        },
        // VESTES
        {
            name: "Blouson Bombardier Daim",
            price: 680,
            description: "Luxe absolu en cuir de chèvre velours. Finitions en maille côtelée et doublure en satin de soie pour une silhouette sophistiquée.",
            images: [
                "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1200",
                "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=1200"
            ],
            colors: [{ name: "Cognac", hex: "#9A463D" }, { name: "Noir", hex: "#000000" }],
            sizes: ["M", "L", "XL"],
            category: "fashion-men",
            subCategory: "Vestes"
        },
        {
            name: "Blazer Laine & Cachemire",
            price: 540,
            description: "Une coupe déstructurée pour un confort moderne. Le mélange laine et cachemire offre une douceur et une tenue exceptionnelle.",
            images: [
                "https://images.unsplash.com/photo-1594932224828-b4b059b02447?q=80&w=1200",
                "https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=1200"
            ],
            colors: [{ name: "Gris Anthracite", hex: "#383E42" }, { name: "Bleu Nuit", hex: "#191970" }],
            sizes: [48, 50, 52, 54, 56],
            category: "fashion-men",
            subCategory: "Vestes"
        },
        // COSTUMES
        {
            name: "Costume Trois Pièces Napoléon",
            price: 1250,
            description: "L'essence du sur-mesure. Une laine super 130's, des revers en pointe et un gilet assorti pour une prestance inégalée.",
            images: [
                "https://images.unsplash.com/photo-1593032465175-481ac7f401a0?q=80&w=1200",
                "https://images.unsplash.com/photo-1598808503746-f34c53b4723d?q=80&w=1200"
            ],
            colors: [{ name: "Bleu Napoléon", hex: "#1D2951" }],
            sizes: [46, 48, 50, 52, 54],
            category: "fashion-men",
            subCategory: "Costumes",
            isNew: true
        },
        {
            name: "Smoking Midnight Tuxedo",
            price: 1580,
            description: "Pour vos soirées les plus exclusives. Revers en satin noir, coupe ajustée et finitions faites main.",
            images: [
                "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200",
                "https://images.unsplash.com/photo-1555069519-044439c71606?q=80&w=1200"
            ],
            colors: [{ name: "Noir Profond", hex: "#000000" }],
            sizes: [48, 50, 52, 54],
            category: "fashion-men",
            subCategory: "Costumes"
        },
        // CHAUSSURES
        {
            name: "Oxfords Brogues Artisan",
            price: 460,
            description: "Cuir pleine fleur tanné végétalement. Montage Goodyear pour une longévité garantie et une élégance britannique.",
            images: [
                "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?q=80&w=1200",
                "https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?q=80&w=1200"
            ],
            colors: [{ name: "Châtaigne", hex: "#8B4513" }, { name: "Noir", hex: "#000000" }],
            sizes: [40, 41, 42, 43, 44, 45],
            category: "fashion-men",
            subCategory: "Chaussures"
        },
        {
            name: "Sneakers Pure White",
            price: 310,
            description: "Le minimalisme à son paroxysme. Cuir de veau nappa, semelle cousue et silhouette iconique.",
            images: [
                "https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=1200",
                "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=1200"
            ],
            colors: [{ name: "Blanc Optique", hex: "#FFFFFF" }],
            sizes: [39, 40, 41, 42, 43, 44, 45],
            category: "fashion-men",
            subCategory: "Chaussures",
            isNew: true
        },
        {
            name: "Loafers Daim Penny",
            price: 395,
            description: "L'élégance sans effort. Daim ultra-souple et construction non doublée pour un confort 'pyjama' immédiat.",
            images: [
                "https://images.unsplash.com/photo-1616406432452-07bc5938759d?q=80&w=1200"
            ],
            colors: [{ name: "Taupe", hex: "#8B8589" }, { name: "Bleu Marine", hex: "#000080" }],
            sizes: [41, 42, 43, 44],
            category: "fashion-men",
            subCategory: "Chaussures"
        },
        // SPORT
        {
            name: "Veste Technique Aero",
            price: 340,
            description: "Technologie coupe-vent et déperlante. Conçue pour la performance sans sacrifier le style urbain.",
            images: [
                "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1200",
                "https://images.unsplash.com/photo-1520975661595-6453be3f7070?q=80&w=1200"
            ],
            colors: [{ name: "Gris Métal", hex: "#A8A9AD" }, { name: "Noir", hex: "#000000" }],
            sizes: ["S", "M", "L", "XL"],
            category: "fashion-men",
            subCategory: "Sport"
        },
        {
            name: "Jogger Cashmere Sport",
            price: 260,
            description: "Le fleuron du lounging de luxe. Un mélange coton et cachemire pour une douceur inégalée lors de vos moments de détente.",
            images: [
                "https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=1200"
            ],
            colors: [{ name: "Gris Chiné", hex: "#D3D3D3" }],
            sizes: ["S", "M", "L", "XL"],
            category: "fashion-men",
            subCategory: "Sport"
        },
        {
            name: "Polo Pro-Piqué",
            price: 135,
            description: "Double piqué de coton mercerisé. Respirant, durable et naturellement élégant, sur le court comme en ville.",
            images: [
                "https://images.unsplash.com/photo-1621072156002-e2fccedff5d8?q=80&w=1200"
            ],
            colors: [{ name: "Blanc", hex: "#FFFFFF" }, { name: "Bordeaux", hex: "#800000" }],
            sizes: ["M", "L", "XL"],
            category: "fashion-men",
            subCategory: "Sport"
        },
        {
            name: "Trench Coat Haute Performance",
            price: 490,
            description: "Réinterprétation du trench classique avec des matériaux techniques de pointe. Imperméable et respirant.",
            images: [
                "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1200"
            ],
            colors: [{ name: "Kaki", hex: "#4B5320" }, { name: "Beige", hex: "#F5F5DC" }],
            sizes: [48, 50, 52, 54],
            category: "fashion-men",
            subCategory: "Sport"
        }
    ];

    const runSeed = async () => {
        setLoading(true);
        setStatus('Initialisation...');
        try {
            const colRef = collection(db, 'products');
            for (const p of menProducts) {
                setStatus(`Ajout de : ${p.name}...`);
                await addDoc(colRef, {
                    ...p,
                    createdAt: serverTimestamp()
                });
            }
            setStatus('✅ 15 produits ajoutés avec succès ! Redirection...');
            setTimeout(() => navigate('/category/fashion-men'), 2000);
        } catch (err) {
            console.error(err);
            setStatus('❌ Erreur : ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ 
            height: '100vh', 
            background: '#0a0a0a', 
            color: 'white', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center',
            fontFamily: 'sans-serif'
        }}>
            <h1 style={{ color: '#c9a96e' }}>INITIALISATION DE L'UNIVERS HOMME</h1>
            <p style={{ margin: '2rem 0', fontSize: '1.2rem' }}>{status || 'Prêt à injecter 15 pièces d\'exception.'}</p>
            <button 
                onClick={runSeed} 
                disabled={loading}
                style={{
                    background: '#c9a96e',
                    color: '#0a0a0a',
                    padding: '1.5rem 3rem',
                    border: 'none',
                    borderRadius: '4px',
                    fontWeight: '900',
                    cursor: 'pointer',
                    opacity: loading ? 0.5 : 1
                }}
            >
                {loading ? 'CHARGEMENT...' : 'LANCER LE SEED'}
            </button>
        </div>
    );
};

export default MenProductsSeed;
