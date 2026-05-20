import { ViewStyle } from 'react-native';

export interface LiveMapProps {
  customerLocation?: { latitude: number; longitude: number };
  customerName?: string;
  customerDescription?: string;
  providerLocation?: { latitude: number; longitude: number };
  providerName?: string;
  providerStatus?: 'pending' | 'accepted' | 'declined' | 'completed' | 'en_route' | 'confirmed';
  style?: ViewStyle | ViewStyle[];
}
