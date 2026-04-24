import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where 
} from 'firebase/firestore';

export const useProducts = (categoryId = null) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const productsCollection = collection(db, 'products');

  // FETCH
  const fetchProducts = async () => {
    setLoading(true);
    try {
      let q = productsCollection;
      if (categoryId) {
        q = query(productsCollection, where('category', '==', categoryId));
      }
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // CREATE
  const addProduct = async (productData) => {
    try {
      const docRef = await addDoc(productsCollection, {
        ...productData,
        createdAt: new Date().toISOString()
      });
      fetchProducts(); // Refresh list
      return docRef.id;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // UPDATE
  const updateProduct = async (id, newData) => {
    try {
      const productDoc = doc(db, 'products', id);
      await updateDoc(productDoc, newData);
      fetchProducts();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // DELETE
  const deleteProduct = async (id) => {
    try {
      const productDoc = doc(db, 'products', id);
      await deleteDoc(productDoc);
      fetchProducts();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryId]);

  return { products, loading, error, addProduct, updateProduct, deleteProduct, refresh: fetchProducts };
};
