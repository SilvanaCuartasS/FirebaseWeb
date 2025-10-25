import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { useEffect } from "react";
import { getDocs, collection, deleteDoc, doc } from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import type { Product } from "../types/productsType";
import { clearCart, removeFromCart, setCart } from "../redux/slices/productsSlice";
import { useNavigate } from "react-router-dom";

export const Cart = () => {
  const cartSlice = useSelector((state: RootState) => state.productsSlice.cart);
  const userID = useSelector((state: RootState) => state.auth.userID);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const getCart = async () => {
      dispatch(clearCart());

      const querySnapshot = await getDocs(collection(db, "users", userID, "cart"));
      querySnapshot.forEach((docSnap) => {
        const productData = docSnap.data() as Product;
        dispatch(setCart({ ...productData, id: docSnap.id }));
      });
    };

    getCart();
  }, []);

  const handleDelete = async (product: Product) => {
    try {
      await deleteDoc(doc(db, "users", userID, "cart", product.id));
      dispatch(removeFromCart(product.id));
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  }
  const groupedCart = cartSlice.reduce((acc, product) => {
    const existingIndex = acc.findIndex((item) => item.name === product.name);
    if (existingIndex !== -1) {
      acc[existingIndex].quantity += 1;
    } else {
      acc.push({ ...product, quantity: 1 });
    }
    return acc;
  }, [] as (Product & { quantity: number })[]);


  return (
    <div className="cart-container">
      <h1>Tu carrito de compras</h1>
      <button className="go-home" onClick={() => navigate("/home")}>Ir a home</button>
      <div className="product-list">
        {groupedCart.map((product, index) => (
          <div className="cart-item" key={product.id + index}>
            <div>
              <h3>{product.name}</h3>
              <p>${product.price}</p>
              <p>Cantidad: {product.quantity}</p>
            </div>
            <button onClick={() => handleDelete(product)}>Eliminar</button>
        </div>
        ))}
      </div>
    </div>
  );
};