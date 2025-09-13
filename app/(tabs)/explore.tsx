import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MovieSearchResult } from '../../api/omdb';

const { width } = Dimensions.get('window');
const numColumns = 2;
const itemWidth = (width - 48) / numColumns;

export default function FavoriteScreen() {
  const [favorites, setFavorites] = useState<MovieSearchResult[]>([]);
  const router = useRouter();

  useEffect(() => {
    loadFavorites();
  }, []);

  // Load favorites from AsyncStorage
  const loadFavorites = async () => {
    try {
      const storedFavorites = await AsyncStorage.getItem('favorites');
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  // Remove from favorites
  const removeFromFavorites = async (imdbID: string) => {
    try {
      const updatedFavorites = favorites.filter(movie => movie.imdbID !== imdbID);
      setFavorites(updatedFavorites);
      await AsyncStorage.setItem('favorites', JSON.stringify(updatedFavorites));
      Alert.alert('Success', 'Film dihapus dari favorit');
    } catch (error) {
      console.error('Error removing from favorites:', error);
      Alert.alert('Error', 'Gagal menghapus dari favorit');
    }
  };

  // Navigate to movie details
  const handleMoviePress = (imdbID: string) => {
    router.push(`/details/${imdbID}`);
  };

  // Render favorite movie item
  const renderFavoriteItem = ({ item }: { item: MovieSearchResult }) => {
    const posterSource = item.Poster !== 'N/A' 
      ? { uri: item.Poster }
      : require('../../assets/images/icon.png');

    return (
      <TouchableOpacity 
        style={styles.movieItem}
        onPress={() => handleMoviePress(item.imdbID)}
        activeOpacity={0.7}
      >
        <Image 
          source={posterSource}
          style={styles.moviePoster}
          resizeMode="cover"
        />
        <Text style={styles.movieTitle} numberOfLines={2}>
          {item.Title}
        </Text>
        <Text style={styles.movieYear}>
          {item.Year}
        </Text>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => removeFromFavorites(item.imdbID)}
        >
          <Text style={styles.removeButtonText}>Hapus</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  // Empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>Belum Ada Film Favorit</Text>
      <Text style={styles.emptyText}>
        Tambahkan film ke favorit dari halaman detail film
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {favorites.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderFavoriteItem}
          keyExtractor={(item) => item.imdbID}
          numColumns={numColumns}
          contentContainerStyle={styles.gridContainer}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gridContainer: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  movieItem: {
    width: itemWidth,
    marginBottom: 20,
  },
  moviePoster: {
    width: itemWidth,
    height: itemWidth * 1.5,
    borderRadius: 8,
    backgroundColor: '#333',
  },
  movieTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    lineHeight: 18,
  },
  movieYear: {
    color: '#999',
    fontSize: 12,
    marginTop: 4,
  },
  removeButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginTop: 8,
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyText: {
    color: '#999',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
});
