import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  User as FirebaseUser
} from "firebase/auth";
import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where,
  orderBy,
  runTransaction 
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { Product } from "../data";
import { Order, OrderStatus } from "../types/account";

// ==========================================
// 1. AUTHENTICATION SERVICES
// ==========================================

export async function signUpUser(email: string, pass: string, name: string) {
  const credential = await createUserWithEmailAndPassword(auth, email, pass);
  if (name) {
    await updateProfile(credential.user, { displayName: name });
  }
  return credential.user;
}

export async function signInUser(email: string, pass: string) {
  const credential = await signInWithEmailAndPassword(auth, email, pass);
  return credential.user;
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function logoutUser() {
  await firebaseSignOut(auth);
}

export function onAuthChange(callback: (user: { name: string; email: string; uid: string } | null) => void) {
  return onAuthStateChanged(auth, (fbUser: FirebaseUser | null) => {
    if (fbUser) {
      callback({
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Member',
        email: fbUser.email || '',
        uid: fbUser.uid
      });
    } else {
      callback(null);
    }
  });
}

// ==========================================
// 2. FIRESTORE PRODUCTS SERVICES (STRICTLY FIREBASE SYNCED)
// ==========================================

const PRODUCTS_COLLECTION = "products";

export function subscribeProducts(callback: (products: Product[]) => void) {
  const colRef = collection(db, PRODUCTS_COLLECTION);
  
  return onSnapshot(colRef, (snapshot) => {
    const fetched: Product[] = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    } as Product));
    callback(fetched);
  }, (error) => {
    console.error("Error subscribing to products from Firestore:", error);
    callback([]);
  });
}

export async function saveProductToFirestore(product: Product) {
  try {
    const prodRef = doc(db, PRODUCTS_COLLECTION, product.id);
    await setDoc(prodRef, {
      ...product,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log("Product saved successfully to Cloud Firestore:", product.id);
  } catch (error) {
    console.error("Error saving product to Cloud Firestore:", error);
    throw error;
  }
}

export async function seedInitialProductsToFirestore(products: Product[]) {
  try {
    for (const prod of products) {
      const prodRef = doc(db, PRODUCTS_COLLECTION, prod.id);
      await setDoc(prodRef, {
        ...prod,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    }
    console.log("Seeded initial catalog to Cloud Firestore successfully");
  } catch (error) {
    console.error("Error seeding initial catalog to Cloud Firestore:", error);
    throw error;
  }
}

export async function deleteProductFromFirestore(productId: string) {
  try {
    const prodRef = doc(db, PRODUCTS_COLLECTION, productId);
    await deleteDoc(prodRef);
    console.log("Product deleted successfully from Cloud Firestore:", productId);
  } catch (error) {
    console.error("Error deleting product from Cloud Firestore:", error);
    throw error;
  }
}


// ==========================================
// 3. FIRESTORE ORDERS SERVICES (ACID TRANSACTIONAL)
// ==========================================

const ORDERS_COLLECTION = "orders";

// Stream ALL orders (for Admin Panel)
export function subscribeOrders(callback: (orders: Order[]) => void) {
  const colRef = collection(db, ORDERS_COLLECTION);
  
  return onSnapshot(colRef, (snapshot) => {
    const fetched: Order[] = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    } as Order));
    callback(fetched);
  }, (error) => {
    console.error("Error subscribing to admin orders:", error);
    callback([]);
  });
}

// Stream USER-SPECIFIC orders (for Account View)
export function subscribeUserOrders(userEmail: string, callback: (orders: Order[]) => void) {
  if (!userEmail) {
    callback([]);
    return () => {};
  }

  const colRef = collection(db, ORDERS_COLLECTION);
  
  return onSnapshot(colRef, (snapshot) => {
    const userOrders: Order[] = snapshot.docs
      .map(d => ({ id: d.id, ...d.data() } as Order & { userEmail?: string }))
      .filter(o => o.userEmail && o.userEmail.toLowerCase() === userEmail.toLowerCase());
    
    callback(userOrders);
  }, (error) => {
    console.error("Error subscribing to user orders:", error);
    callback([]);
  });
}

// ==========================================
// 4. USER PROFILE PERSISTENCE SERVICES
// ==========================================

const USERS_COLLECTION = "users";

export function subscribeUserProfile(uid: string, callback: (data: any) => void) {
  if (!uid) {
    callback(null);
    return () => {};
  }

  const userRef = doc(db, USERS_COLLECTION, uid);
  return onSnapshot(userRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data());
    } else {
      callback(null);
    }
  }, (err) => {
    console.error("Error subscribing to user profile:", err);
    callback(null);
  });
}

export async function saveUserProfileToFirestore(uid: string, profileData: any) {
  if (!uid) return;
  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    await setDoc(userRef, {
      ...profileData,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (err) {
    console.error("Error saving user profile to Firestore:", err);
  }
}


// Save a real placed order to Firestore using ACID compliant transaction
export async function saveOrderToFirestore(order: Order, userEmail?: string) {
  const orderRef = doc(db, ORDERS_COLLECTION, order.id);
  const payload = {
    ...order,
    userEmail: userEmail || order.shippingAddress.recipient || '',
    createdAt: new Date().toISOString()
  };

  await runTransaction(db, async (transaction) => {
    transaction.set(orderRef, payload);
  });
}

export async function seedOrdersToFirestore(ordersList: Order[]) {
  try {
    for (const ord of ordersList) {
      const orderRef = doc(db, ORDERS_COLLECTION, ord.id);
      await setDoc(orderRef, {
        ...ord,
        userEmail: (ord as any).userEmail || ord.shippingAddress?.recipient || '',
        updatedAt: new Date().toISOString()
      }, { merge: true });
    }
    console.log("Seeded orders to Cloud Firestore successfully");
  } catch (error) {
    console.error("Error seeding orders to Cloud Firestore:", error);
    throw error;
  }
}

// Update order status live in Firestore using ACID compliant transaction
export async function updateOrderStatusInFirestore(orderId: string, newStatus: OrderStatus) {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' • Just now';

  await runTransaction(db, async (transaction) => {
    const orderDoc = await transaction.get(orderRef);
    if (!orderDoc.exists()) {
      return;
    }
    
    const existingData = orderDoc.data() as Order;
    const updatedHistory = (existingData.trackingHistory || []).map(step => {
      if (step.status === newStatus) {
        return { ...step, completed: true, current: true, timestamp: nowStr };
      }
      if (newStatus === 'Delivered') {
        return { ...step, completed: true, current: step.status === 'Delivered' };
      }
      if (newStatus === 'Out for Delivery') {
        if (step.status === 'Delivered') return { ...step, completed: false, current: false };
        return { ...step, completed: true, current: step.status === 'Out for Delivery', timestamp: step.completed ? step.timestamp : nowStr };
      }
      return step;
    });

    transaction.update(orderRef, {
      status: newStatus,
      trackingHistory: updatedHistory,
      updatedAt: nowStr
    });
  });
}
