import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors'; // The lifestyle piece
import { addDoc, collection, onSnapshot, query, serverTimestamp } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { db } from './utils/firebaseConfig';

export default function MapScreen() {
  const [region, setRegion] = useState<any>(null);
  const [hazards, setHazards] = useState<any[]>([]);
  const [steps, setSteps] = useState(0); // Lifestyle tracking

  // 1. THE AUTOMATED BRAIN: Logic to report without buttons
  const autoReport = async (type: string) => {
    try {
      let location = await Location.getCurrentPositionAsync({});
      await addDoc(collection(db, "hazard"), {
        type: type,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        createdAt: serverTimestamp(),
      });
      console.log(`📡 AI DETECTED ${type}: Pushed to community map.`);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    let subscription: any;
    (async () => {
      // PERMISSIONS: GPS & Steps
      let { status } = await Location.requestForegroundPermissionsAsync();
      const isAvailable = await Pedometer.isAvailableAsync();
      
      if (status === 'granted') {
        let location = await Location.getCurrentPositionAsync({});
        setRegion({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }

      // 2. LIFESTYLE TRACKING: Real-time step counting
      if (isAvailable) {
        subscription = Pedometer.watchStepCount((result: any) => {
          setSteps(result.steps);
        });
      }

      // 3. COMMUNITY MAP: Listening for pins from other users
      const q = query(collection(db, "hazard"));
      const unsubscribeMap = onSnapshot(q, (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
        setHazards(list);
      });

      return () => {
        if (subscription) subscription.remove();
        unsubscribeMap();
      };
    })();
  }, []);

  return (
    <View style={styles.container}>
      {region && (
        <MapView style={styles.map} initialRegion={region} showsUserLocation={true}>
          {hazards.map((h) => (
            <Marker 
              key={h.id} 
              coordinate={{ latitude: Number(h.latitude), longitude: Number(h.longitude) }} 
              title={h.type} 
              pinColor="red" 
            />
          ))}
        </MapView>
      )}

      {/* LIFESTYLE OVERLAY: Proof of inclusive fitness tracking */}
      <View style={styles.stepBox}>
        <Text style={styles.stepText}>🏃 Steps: {steps}</Text>
        <Text style={styles.subText}>Inclusive Fitness Active</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  stepBox: { 
    position: 'absolute', top: 60, left: 20, 
    backgroundColor: 'white', padding: 15, borderRadius: 10,
    elevation: 5, shadowColor: '#000' 
  },
  stepText: { fontSize: 22, fontWeight: 'bold' },
  subText: { fontSize: 12, color: 'gray' }
});