export const getRouteImpact = (lat1, lon1, lat2, lon2) => {
  // Haversine formula: Calculates distance between two points on Earth
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distanceKm = R * c;

  return {
    carbonKg: (distanceKm * 0.25).toFixed(2), // 0.25kg CO2 saved per km
    calories: (distanceKm * 55).toFixed(0),   // ~55 calories burned per km
    distance: distanceKm.toFixed(2)
  };
};