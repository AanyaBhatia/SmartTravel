import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from './firebaseConfig';

export const logEcoRoute = async (mode, distanceKm) => {
  try {
    // Math based on average transit data
    const co2Saved = mode === 'WALKING' ? (distanceKm * 0.4).toFixed(2) : 0;
    const calories = mode === 'WALKING' ? (distanceKm * 55).toFixed(0) : 0;

    // Push clean data to the eco_ledger
    await addDoc(collection(db, "eco_ledger"), {
      mode: mode,
      co2SavedKg: parseFloat(co2Saved),
      caloriesBurned: parseInt(calories),
      distanceKm: distanceKm,
      timestamp: serverTimestamp(),
    });

    return { co2Saved, calories };
  } catch (e) {
    console.error("Eco Log Error: ", e);
  }
};