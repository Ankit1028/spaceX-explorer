import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Launch, Launchpad, LocationCoords } from '../types/spacex';
import { SpacexApiService } from '../services/spacexApi';
import { LocationService } from '../services/locationService';
import { MapsService } from '../services/mapService';
import { LoadingSpinner, ErrorState } from '../components/CommonComponents';
import { RootStackParamList } from '../../App';

type LaunchDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'LaunchDetails'>;
type LaunchDetailsScreenRouteProp = RouteProp<RootStackParamList, 'LaunchDetails'>;

interface LaunchDetailsScreenProps {
  navigation: LaunchDetailsScreenNavigationProp;
  route: LaunchDetailsScreenRouteProp;
}

export const LaunchDetailsScreen: React.FC<LaunchDetailsScreenProps> = ({
  navigation,
  route,
}) => {
  const { launch } = route.params;
  const [launchpad, setLaunchpad] = useState<Launchpad | null>(null);
  const [userLocation, setUserLocation] = useState<LocationCoords | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);

  const loadLaunchpadDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const launchpadData = await SpacexApiService.getLaunchpad(launch.launchpad);
      setLaunchpad(launchpadData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load launchpad details';
      setError(errorMessage);
      console.error('Error loading launchpad:', err);
    } finally {
      setLoading(false);
    }
  }, [launch.launchpad]);

  const requestLocationAndGetCurrent = useCallback(async () => {
    try {
      const permissionGranted = await LocationService.requestLocationPermission();
      setLocationPermissionGranted(permissionGranted);
      
      if (permissionGranted) {
        const currentLocation = await LocationService.getCurrentLocation();
        setUserLocation(currentLocation);
      } else {
        Alert.alert(
          'Location Permission Required',
          'This app needs location access to show your position relative to the launchpad and calculate distance.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Settings', 
              onPress: () => Linking.openSettings() 
            },
          ]
        );
      }
    } catch (err) {
      console.error('Error getting location:', err);
      Alert.alert('Error', 'Failed to get your current location.');
    }
  }, []);

  const handleGetDirections = useCallback(async () => {
    if (!launchpad) return;

    try {
      await MapsService.openDirections(
        {
          latitude: launchpad.latitude,
          longitude: launchpad.longitude,
        },
        launchpad.name
      );
    } catch (err) {
      console.error('Error opening directions:', err);
      Alert.alert('Error', 'Failed to open directions. Please try again.');
    }
  }, [launchpad]);

  const retryLoad = useCallback(() => {
    loadLaunchpadDetails();
  }, [loadLaunchpadDetails]);

  useEffect(() => {
    loadLaunchpadDetails();
    requestLocationAndGetCurrent();
  }, [loadLaunchpadDetails, requestLocationAndGetCurrent]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = () => {
    if (launch.upcoming) return '#FF9500';
    if (launch.success === true) return '#34C759';
    if (launch.success === false) return '#FF3B30';
    return '#8E8E93';
  };

  const getStatusText = () => {
    if (launch.upcoming) return 'Upcoming';
    if (launch.success === true) return 'Successful';
    if (launch.success === false) return 'Failed';
    return 'Unknown';
  };

  const calculateDistance = () => {
    if (!userLocation || !launchpad) return null;
    
    const distance = LocationService.calculateDistance(userLocation, {
      latitude: launchpad.latitude,
      longitude: launchpad.longitude,
    });
    
    return `${distance.toFixed(1)} km`;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorState
          title="Failed to Load Details"
          message={error}
          onRetry={retryLoad}
        />
      </SafeAreaView>
    );
  }

  const distance = calculateDistance();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header with mission patch */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          
          {launch.links.patch.large && (
            <Image
              source={{ uri: launch.links.patch.large }}
              style={styles.missionPatch}
              resizeMode="contain"
            />
          )}
        </View>

        {/* Mission Info */}
        <View style={styles.section}>
          <Text style={styles.missionName}>{launch.name}</Text>
          <Text style={styles.flightNumber}>Flight #{launch.flight_number}</Text>
          
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
            <Text style={styles.statusText}>{getStatusText()}</Text>
          </View>

          <Text style={styles.launchDate}>{formatDate(launch.date_utc)}</Text>
          
          {launch.details && (
            <Text style={styles.details}>{launch.details}</Text>
          )}
        </View>

        {/* Launchpad Info */}
        {launchpad && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Launchpad</Text>
            <Text style={styles.launchpadName}>{launchpad.full_name}</Text>
            <Text style={styles.launchpadLocation}>
              {launchpad.locality}, {launchpad.region}
            </Text>
            <Text style={styles.launchpadStatus}>
              Status: {launchpad.status}
            </Text>
            
            {launchpad.details && (
              <Text style={styles.launchpadDetails}>{launchpad.details}</Text>
            )}

            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{launchpad.launch_attempts}</Text>
                <Text style={styles.statLabel}>Attempts</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{launchpad.launch_successes}</Text>
                <Text style={styles.statLabel}>Successes</Text>
              </View>
              {distance && (
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{distance}</Text>
                  <Text style={styles.statLabel}>Distance</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Map Section */}
        {launchpad && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Launchpad Location</Text>
            
            <View style={styles.mapContainer}>
              <MapView
                provider={PROVIDER_GOOGLE}
                style={styles.map}
                initialRegion={{
                  latitude: launchpad.latitude,
                  longitude: launchpad.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                showsUserLocation={locationPermissionGranted}
                showsMyLocationButton={false}
                showsCompass={true}
                showsScale={true}
              >
                <Marker
                  coordinate={{
                    latitude: launchpad.latitude,
                    longitude: launchpad.longitude,
                  }}
                  title={launchpad.name}
                  description={launchpad.full_name}
                  pinColor="#FF3B30"
                />
              </MapView>
            </View>

            <TouchableOpacity
              style={styles.directionsButton}
              onPress={handleGetDirections}
            >
              <Ionicons name="navigate" size={20} color="#FFFFFF" />
              <Text style={styles.directionsButtonText}>Get Directions</Text>
            </TouchableOpacity>

            {!locationPermissionGranted && (
              <TouchableOpacity
                style={styles.locationButton}
                onPress={requestLocationAndGetCurrent}
              >
                <Ionicons name="location" size={20} color="#007AFF" />
                <Text style={styles.locationButtonText}>Enable Location</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Links */}
        {launch.links.webcast && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => Linking.openURL(launch.links.webcast!)}
            >
              <Ionicons name="play-circle" size={20} color="#007AFF" />
              <Text style={styles.linkButtonText}>Watch Webcast</Text>
            </TouchableOpacity>
          </View>
        )}

        {launch.links.article && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => Linking.openURL(launch.links.article!)}
            >
              <Ionicons name="newspaper" size={20} color="#007AFF" />
              <Text style={styles.linkButtonText}>Read Article</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
  },
  backButton: {
    position: 'absolute',
    left: 16,
    top: 20,
    zIndex: 1,
  },
  missionPatch: {
    width: 120,
    height: 120,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  missionName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
    textAlign: 'center',
  },
  flightNumber: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 12,
    textAlign: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  launchDate: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 16,
    textAlign: 'center',
  },
  details: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  launchpadName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  launchpadLocation: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  launchpadStatus: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 12,
  },
  launchpadDetails: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textTransform: 'uppercase',
  },
  mapContainer: {
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  map: {
    flex: 1,
  },
  directionsButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 8,
  },
  directionsButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  locationButton: {
    backgroundColor: '#F2F2F7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  locationButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 8,
  },
  linkButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
  },
});
