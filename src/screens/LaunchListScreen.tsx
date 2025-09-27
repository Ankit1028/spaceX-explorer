import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { Launch } from '../types/spacex';
import { SpacexApiService } from '../services/spacexApi';
import { LaunchCard } from '../components/LaunchCard';
import { SearchBar } from '../components/SearchBar';
import { LoadingSpinner, EmptyState, ErrorState } from '../components/CommonComponents';
import { RootStackParamList } from '../../App';

type LaunchListScreenNavigationProp = StackNavigationProp<RootStackParamList, 'LaunchList'>;

interface LaunchListScreenProps {
  navigation: LaunchListScreenNavigationProp;
}

export const LaunchListScreen: React.FC<LaunchListScreenProps> = ({ navigation }) => {
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMoreData, setHasMoreData] = useState(true);

  const loadLaunches = useCallback(async (pageNum = 1, isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
        setError(null);
      } else if (pageNum === 1) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      const newLaunches = await SpacexApiService.getLaunches(pageNum, 20);
      
      if (pageNum === 1 || isRefresh) {
        setLaunches(newLaunches);
      } else {
        setLaunches(prev => [...prev, ...newLaunches]);
      }

      setHasMoreData(newLaunches.length === 20);
      setPage(pageNum);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load launches';
      setError(errorMessage);
      console.error('Error loading launches:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  const onRefresh = useCallback(() => {
    setPage(1);
    loadLaunches(1, true);
  }, [loadLaunches]);

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMoreData && !searchQuery) {
      loadLaunches(page + 1);
    }
  }, [loadingMore, hasMoreData, page, searchQuery, loadLaunches]);

  const searchLaunches = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchQuery('');
      setPage(1);
      loadLaunches(1);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const searchResults = await SpacexApiService.searchLaunches(query);
      setLaunches(searchResults);
      setSearchQuery(query);
      setHasMoreData(false); // Search results don't support pagination
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Search failed';
      setError(errorMessage);
      console.error('Error searching launches:', err);
    } finally {
      setLoading(false);
    }
  }, [loadLaunches]);

  const handleLaunchPress = useCallback((launch: Launch) => {
    navigation.navigate('LaunchDetails', { launch });
  }, [navigation]);

  const retryLoad = useCallback(() => {
    if (searchQuery) {
      searchLaunches(searchQuery);
    } else {
      loadLaunches(1);
    }
  }, [searchQuery, searchLaunches, loadLaunches]);

  // Memoized filtered launches for client-side search
  const filteredLaunches = useMemo(() => {
    if (!searchQuery.trim()) return launches;
    
    return launches.filter(launch =>
      launch.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [launches, searchQuery]);

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim()) {
        searchLaunches(searchQuery);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, searchLaunches]);

  useEffect(() => {
    loadLaunches(1);
  }, [loadLaunches]);

  const renderLaunch = useCallback(({ item }: { item: Launch }) => (
    <LaunchCard launch={item} onPress={handleLaunchPress} />
  ), [handleLaunchPress]);

  const renderFooter = useCallback(() => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <LoadingSpinner size="small" />
      </View>
    );
  }, [loadingMore]);

  const renderEmpty = useCallback(() => {
    if (loading) return null;
    
    if (error) {
      return (
        <ErrorState
          title="Failed to Load Launches"
          message={error}
          onRetry={retryLoad}
        />
      );
    }

    if (searchQuery && filteredLaunches.length === 0) {
      return (
        <EmptyState
          title="No Missions Found"
          message={`No missions match "${searchQuery}"`}
        />
      );
    }

    return (
      <EmptyState
        title="No Launches Available"
        message="There are currently no SpaceX launches to display."
      />
    );
  }, [loading, error, searchQuery, filteredLaunches.length, retryLoad]);

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search SpaceX missions..."
          />
        </View>
        <LoadingSpinner />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search SpaceX missions..."
        />
      </View>
      
      <FlatList
        data={filteredLaunches}
        keyExtractor={(item) => item.id}
        renderItem={renderLaunch}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#007AFF"
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={filteredLaunches.length === 0 ? styles.emptyContainer : undefined}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
        getItemLayout={(data, index) => ({
          length: 88, // Approximate item height
          offset: 88 * index,
          index,
        })}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flexGrow: 1,
  },
});
