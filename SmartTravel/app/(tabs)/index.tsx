import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet, Text, View, SafeAreaView, TextInput, 
  TouchableOpacity, ScrollView, Keyboard, Alert,
} from "react-native";
import MapView, { PROVIDER_GOOGLE, Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import * as Location from "expo-location";
import { COLORS, SIZES } from "../../constants/theme";

export default function SmartTravelIntegrated() {
  const mapRef = useRef<any>(null);

  // --- 1. STATE & NAVIGATION ---
  const [activeTab, setActiveTab] = useState("Home");
  const [originText, setOriginText] = useState("");
  const [destinationText, setDestinationText] = useState("");
  const [originCoords, setOriginCoords] = useState<any>(null);
  const [destinationCoords, setDestinationCoords] = useState<any>(null);
  const [travelMode, setTravelMode] = useState<"DRIVING" | "WALKING">("WALKING");
  
  const [weightLbs, setWeightLbs] = useState('160'); 
  const [heightFt, setHeightFt] = useState('5'); 
  const [heightIn, setHeightIn] = useState('9'); 

  const [impact, setImpact] = useState({ 
    co2: "0.00", cal: "0", dist: "0.00", steps: "0", trees: "0.00", time: "0" 
  });

  const GOOGLE_API_KEY = "AIzaSyDC0KfygegAikKmm0vP0Rt1SVZJCH4jn7k";

  // --- 2. CORE LOGIC ---
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setOriginCoords({ latitude: 43.0731, longitude: -89.4012 });
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      const current = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setOriginCoords(current);
      mapRef.current?.animateToRegion({ ...current, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 1000);
    })();
  }, []);

  const geocodeAddress = async (address: string) => {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_API_KEY}`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      if (data.results.length > 0) {
        return { latitude: data.results[0].geometry.location.lat, longitude: data.results[0].geometry.location.lng };
      }
      Alert.alert("Location Not Found", "Check the address and try again.");
      return null;
    } catch (e) { return null; }
  };

  const calculateImpact = (miles: number, mode: string, durationMin: number) => {
    const weightKg = parseFloat(weightLbs) * 0.453592;
    const totalInches = (parseFloat(heightFt) * 12) + parseFloat(heightIn);
    const heightCm = totalInches * 2.54;

    const co2Val = mode === "WALKING" ? (miles * 0.411) : -(miles * 0.411);
    const treeEquiv = mode === "WALKING" ? (co2Val / 0.057) : 0;
    
    let met = 3.5; 
    if (mode === "WALKING" && destinationCoords && originCoords) {
      if (destinationCoords.latitude > originCoords.latitude) met = 5.0; 
    }
    
    const calVal = mode === "WALKING" ? ((met * 3.5 * weightKg) / 200) * durationMin : 0;
    const strideM = (heightCm * 0.413) / 100;
    const stepVal = mode === "WALKING" ? (miles * 1609.34) / strideM : 0;

    setImpact({
      co2: co2Val.toFixed(2),
      cal: calVal.toFixed(0),
      dist: miles.toFixed(2),
      steps: Math.round(stepVal).toString(),
      trees: treeEquiv.toFixed(2),
      time: Math.round(durationMin).toString()
    });
  };

  // --- 3. VIEWS ---
  const renderHomeView = () => (
    <View style={styles.viewContainer}>
      <View style={styles.colorHeader}>
        <Text style={styles.headerTextWhite}>Smart Travel</Text>
        <Text style={styles.subHeaderTextWhite}>Eco-routing for Madison.</Text>
      </View>
      <View style={styles.inputCard}>
        <TextInput style={styles.input} placeholder="Start (Current Location)" value={originText} onChangeText={setOriginText} />
        <TextInput style={styles.input} placeholder="Destination" value={destinationText} onChangeText={setDestinationText} />
        
        <View style={styles.buttonRow}>
          {/* DRIVE BUTTON: Pink when unclicked, White when active */}
          <TouchableOpacity 
            style={[styles.modeBtn, travelMode === 'DRIVING' && {backgroundColor: COLORS.accentRose}]} 
            onPress={async () => {
              const start = originText ? await geocodeAddress(originText) : originCoords;
              const dest = await geocodeAddress(destinationText);
              if (start && dest) { setOriginCoords(start); setDestinationCoords(dest); setTravelMode("DRIVING"); }
            }}>
            <Text style={[styles.modeText, travelMode !== 'DRIVING' && {color: COLORS.accentRose}]}>🚗 Drive</Text>
          </TouchableOpacity>

          {/* WALK BUTTON: Green when unclicked, White when active */}
          <TouchableOpacity 
            style={[styles.modeBtn, travelMode === 'WALKING' && {backgroundColor: COLORS.primaryTeal}]} 
            onPress={async () => {
              const start = originText ? await geocodeAddress(originText) : originCoords;
              const dest = await geocodeAddress(destinationText);
              if (start && dest) { setOriginCoords(start); setDestinationCoords(dest); setTravelMode("WALKING"); }
            }}>
            <Text style={[styles.modeText, travelMode !== 'WALKING' && {color: COLORS.primaryTeal}]}>🚶 Walk</Text>
          </TouchableOpacity>
        </View>
      </View>
      <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={{ flex: 1 }} initialRegion={{ latitude: 43.0731, longitude: -89.4012, latitudeDelta: 0.05, longitudeDelta: 0.05 }} showsUserLocation={true}>
        {originCoords && <Marker coordinate={originCoords} title="Start" pinColor="blue" />}
        {destinationCoords && <Marker coordinate={destinationCoords} title="End" />}
        {originCoords && destinationCoords && (
          <MapViewDirections
            origin={originCoords} destination={destinationCoords} apikey={GOOGLE_API_KEY}
            strokeWidth={4} strokeColor={travelMode === 'WALKING' ? COLORS.primaryTeal : COLORS.accentRose}
            mode={travelMode} onReady={(res) => {
              mapRef.current.fitToCoordinates(res.coordinates, { edgePadding: { top: 50, right: 50, bottom: 50, left: 50 }});
              calculateImpact(res.distance * 0.621371, travelMode, res.duration);
            }}
          />
        )}
      </MapView>
      {impact.dist !== "0.00" && (
        <View style={styles.miniStats}>
          <Text style={styles.miniStatsText}>{impact.time} mins • {impact.dist} miles</Text>
        </View>
      )}
    </View>
  );

  const renderHealthView = () => (
    <ScrollView style={styles.viewContainer}>
      <View style={[styles.colorHeader, {backgroundColor: COLORS.primaryTeal}]}>
        <Text style={styles.headerTextWhite}>Health Profile</Text>
      </View>
      <View style={styles.inputCard}>
        <Text style={styles.sectionTitle}>Body Metrics</Text>
        <Text style={styles.miniLabelDark}>WEIGHT (LBS)</Text>
        <TextInput style={styles.miniInputDark} keyboardType="numeric" value={weightLbs} onChangeText={setWeightLbs} />
        <View style={[styles.profileRow, {marginTop: 20}]}>
          <View style={{width: '45%'}}>
            <Text style={styles.miniLabelDark}>FEET</Text>
            <TextInput style={styles.miniInputDark} keyboardType="numeric" value={heightFt} onChangeText={setHeightFt} />
          </View>
          <View style={{width: '45%'}}>
            <Text style={styles.miniLabelDark}>INCHES</Text>
            <TextInput style={styles.miniInputDark} keyboardType="numeric" value={heightIn} onChangeText={setHeightIn} />
          </View>
        </View>
      </View>
      <View style={styles.statCard}>
        <Text style={styles.statTitle}>Active Breakdown</Text>
        <Text style={styles.statValue}>{impact.cal} kcal</Text>
        <Text style={styles.statSub}>{impact.steps} steps in {impact.time} minutes</Text>
      </View>
    </ScrollView>
  );

  const renderImpactView = () => (
    <View style={styles.viewContainer}>
      <View style={[styles.colorHeader, {backgroundColor: COLORS.accentRose}]}>
        <Text style={styles.headerTextWhite}>Planet Impact</Text>
      </View>
      <View style={styles.centeredContent}>
        <Text style={styles.impactEmoji}>{parseFloat(impact.co2) >= 0 ? "🌳" : "⚠️"}</Text>
        <Text style={styles.impactSub}>Daily Tree Absorption Equivalent</Text>
        <Text style={styles.impactValue}>{impact.trees}</Text>
        <View style={styles.divider} />
        <Text style={[styles.impactValue, parseFloat(impact.co2) < 0 && {color: COLORS.textDark}]}>
          {impact.co2} kg
        </Text>
        <Text style={styles.impactSub}>
          {parseFloat(impact.co2) >= 0 ? "Carbon Footprint Saved" : "Carbon Footprint Produced"}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {activeTab === "Home" && renderHomeView()}
      {activeTab === "Health" && renderHealthView()}
      {activeTab === "Impact" && renderImpactView()}
      <View style={styles.navBar}>
        {['Home', 'Health', 'Impact'].map(t => (
          <TouchableOpacity key={t} style={styles.navItem} onPress={() => setActiveTab(t)}>
            <Text style={[styles.navText, activeTab === t && {color: COLORS.primaryTeal}]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  viewContainer: { flex: 1 },
  colorHeader: { backgroundColor: COLORS.primaryTeal, padding: 25, paddingTop: 50, borderBottomLeftRadius: 25, borderBottomRightRadius: 25 },
  headerTextWhite: { fontSize: SIZES.h2, color: COLORS.white, fontWeight: "bold" },
  subHeaderTextWhite: { fontSize: SIZES.body, color: COLORS.lightMint, marginTop: 5 },
  inputCard: { padding: 20, backgroundColor: COLORS.white, margin: 15, borderRadius: 15, elevation: 4 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 15, color: COLORS.textDark },
  profileRow: { flexDirection: 'row', justifyContent: 'space-between' },
  miniLabelDark: { fontSize: 10, color: '#666', fontWeight: 'bold' },
  miniInputDark: { color: COLORS.textDark, borderBottomWidth: 1, borderBottomColor: '#DDD', paddingVertical: 5, fontSize: 18, fontWeight: 'bold' },
  input: { backgroundColor: '#F0F0F0', padding: 12, borderRadius: 8, marginBottom: 10 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  modeBtn: { flex: 0.48, padding: 12, borderRadius: 10, backgroundColor: '#EEE', alignItems: 'center' },
  modeText: { fontWeight: 'bold', color: COLORS.white },
  statCard: { padding: 25, borderRadius: 20, backgroundColor: COLORS.white, margin: 15, elevation: 3 },
  statTitle: { fontSize: 14, color: '#666', fontWeight: 'bold' },
  statValue: { fontSize: 32, color: COLORS.primaryTeal, fontWeight: 'bold', marginTop: 10 },
  statSub: { fontSize: 14, color: '#999', marginTop: 5 },
  centeredContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  impactEmoji: { fontSize: 80, marginBottom: 10 },
  impactValue: { fontSize: 40, fontWeight: 'bold', color: COLORS.accentRose, marginVertical: 5 },
  impactSub: { fontSize: 16, color: '#666', textAlign: 'center' },
  divider: { height: 1, width: '80%', backgroundColor: '#EEE', marginVertical: 30 },
  navBar: { flexDirection: 'row', height: 80, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: '#EEE', paddingBottom: 20 },
  navItem: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  navText: { fontWeight: 'bold', color: '#AAA' },
  miniStats: { position: 'absolute', bottom: 20, left: 20, backgroundColor: COLORS.textDark, padding: 10, borderRadius: 15, elevation: 5 },
  miniStatsText: { color: COLORS.white, fontWeight: 'bold', fontSize: 12 }
});