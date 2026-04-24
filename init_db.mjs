import { db } from './src/firebase/config.js';
import { collection, doc, setDoc } from 'firebase/firestore';

const categories = [
  { id: 'fashion-women', title: 'MODE FEMMES', image: 'https://images.unsplash.com/photo-1490481651871-ab68625d5e21?q=80&w=1280&auto=format&fit=crop', gridArea: '1 / 1 / 3 / 2', theme: 'fashion-women', order: 1 },
  { id: 'fashion-men', title: 'MODE HOMMES', image: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=1280&auto=format&fit=crop', gridArea: '1 / 2 / 2 / 4', theme: 'fashion-men', order: 2 },
  { id: 'kids', title: 'ENFANTS', image: 'https://images.unsplash.com/photo-1514091028718-3a48f6125c10?q=80&w=1280&auto=format&fit=crop', gridArea: '1 / 4 / 3 / 5', theme: 'kids', order: 3 },
  { id: 'gaming', title: 'JEUX VIDÉO', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1280&auto=format&fit=crop', gridArea: '2 / 2 / 3 / 3', theme: 'gaming', order: 4 },
  { id: 'smart-tech', title: 'SMART TECH', image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=1280&auto=format&fit=crop', gridArea: '2 / 3 / 4 / 4', theme: 'smart-tech', order: 5 },
  { id: 'beauty-care', title: 'BEAUTÉ & SOINS', image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1280&auto=format&fit=crop', gridArea: '3 / 1 / 5 / 2', theme: 'beauty', order: 6 },
  { id: 'sport-fitness', title: 'SPORT & FITNESS', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1280&auto=format&fit=crop', gridArea: '3 / 2 / 5 / 3', theme: 'sport', order: 7 },
  { id: 'home-appliances', title: 'ARTICLES MÉNAGERS', image: 'https://images.unsplash.com/photo-1556911220-e1502da02844?q=80&w=1280&auto=format&fit=crop', gridArea: '4 / 3 / 5 / 4', theme: 'appliances', order: 8 },
  { id: 'culture-books', title: 'CULTURE & LIVRES', image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1280&auto=format&fit=crop', gridArea: '4 / 4 / 5 / 5', theme: 'culture', order: 9 },
  { id: 'home-electronics', title: 'ÉLECTRONIQUE MAISON', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1280&auto=format&fit=crop', gridArea: '3 / 4 / 4 / 5', theme: 'home-tech', order: 10 }
];

async function seedDatabase() {
  console.log("🚀 Initialisation de Firestore...");
  for (const cat of categories) {
    try {
      await setDoc(doc(db, 'categories', cat.id), cat);
      console.log(`✅ Catégorie ajoutée : ${cat.title}`);
    } catch (e) {
      console.error(`❌ Erreur pour ${cat.title}:`, e);
    }
  }
  console.log("✨ Toutes les catégories ont été injectées dans Firebase !");
}

seedDatabase();
