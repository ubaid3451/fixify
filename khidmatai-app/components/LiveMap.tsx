import React from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { MapPin, Wrench } from 'phosphor-react-native';
import { colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LiveMapProps } from './LiveMapProps';

const mapDarkStyle = [
  {
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#151821"
      }
    ]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#8a90a4"
      }
    ]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#0d0f14"
      }
    ]
  },
  {
    "featureType": "administrative",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#252a3b"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#1e2233"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "geometry.stroke",
    "stylers": [
      {
        "color": "#252a3b"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#0d0f14"
      }
    ]
  }
];

export default function LiveMap({
  customerLocation = { latitude: 33.6403, longitude: 72.9730 },
  customerName = "Your Location",
  customerDescription = "G-13, Islamabad",
  providerLocation = { latitude: 33.6435, longitude: 72.9785 },
  providerName = "Provider",
  providerStatus = "pending",
  style
}: LiveMapProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;

  const showProvider = providerStatus !== 'pending' && providerStatus !== 'declined' && providerStatus !== 'confirmed';

  return (
    <View style={[styles.mapWrapper, style]}>
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          latitude: customerLocation.latitude,
          longitude: customerLocation.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        }}
        customMapStyle={colorScheme === 'dark' ? mapDarkStyle : []}
      >
        <Marker
          coordinate={customerLocation}
          title={customerName}
          description={customerDescription}
        >
          <View style={[styles.customerMarker, { backgroundColor: theme.accentPrimary }]}>
            <MapPin size={16} color={colors.dark.bgBase} weight="fill" />
          </View>
        </Marker>

        {showProvider && (
          <Marker
            coordinate={providerLocation}
            title={providerName}
            description="En Route"
          >
            <View style={[styles.providerMarker, { backgroundColor: theme.accentWarm }]}>
              <Wrench size={16} color={colors.dark.bgBase} weight="fill" />
            </View>
          </Marker>
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  mapWrapper: {
    height: '100%',
    width: '100%',
  },
  customerMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  providerMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
});
