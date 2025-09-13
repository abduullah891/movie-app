import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Alert,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { getMovieDetails, getSimilarMovies, MovieDetails, MovieSearchResult } from '../../api/omdb';

const { width } = Dimensions.get('window');

export default function MovieDetailsScreen() {
  const { imdbID } = useLocalSearchParams<{ imdbID: string }>();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [similarMovies, setSimilarMovies] = useState<MovieSearchResult[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);

  useEffect(() => {
    if (imdbID) {
      fetchMovieDetails();
      checkIfFavorite();
    }
  }, [imdbID]);

  // Check if movie is in favorites
  const checkIfFavorite = async () => {
    try {
      const storedFavorites = await AsyncStorage.getItem('favorites');
      if (storedFavorites) {
        const favorites: MovieSearchResult[] = JSON.parse(storedFavorites);
        setIsFavorite(favorites.some(fav => fav.imdbID === imdbID));
      }
    } catch (error) {
      console.error('Error checking favorites:', error);
    }
  };

  // Toggle favorite status
  const toggleFavorite = async () => {
    if (!movie) return;

    try {
      const storedFavorites = await AsyncStorage.getItem('favorites');
      let favorites: MovieSearchResult[] = storedFavorites ? JSON.parse(storedFavorites) : [];

      if (isFavorite) {
        // Remove from favorites
        favorites = favorites.filter(fav => fav.imdbID !== imdbID);
        setIsFavorite(false);
        Alert.alert('Success', 'Film dihapus dari favorit');
      } else {
        // Add to favorites - convert MovieDetails to MovieSearchResult
        const favoriteMovie: MovieSearchResult = {
          Title: movie.Title,
          Year: movie.Year,
          imdbID: movie.imdbID,
          Type: movie.Type,
          Poster: movie.Poster,
        };
        favorites.push(favoriteMovie);
        setIsFavorite(true);
        Alert.alert('Success', 'Film ditambahkan ke favorit');
      }

      await AsyncStorage.setItem('favorites', JSON.stringify(favorites));
    } catch (error) {
      console.error('Error updating favorites:', error);
      Alert.alert('Error', 'Gagal mengupdate favorit');
    }
  };

  // Fetch detailed movie information
  const fetchMovieDetails = async () => {
    try {
      setLoading(true);
      const details = await getMovieDetails(imdbID);
      
      if (details.Response === 'True') {
        setMovie(details);
        // Fetch similar movies based on genre
        if (details.Genre && details.Genre !== 'N/A') {
          fetchSimilarMovies(details.Genre);
        }
      } else {
        Alert.alert('Error', details.Error || 'Failed to load movie details');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load movie details. Please check your internet connection.');
      console.error('Details fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch similar movies
  const fetchSimilarMovies = async (genre: string) => {
    try {
      setLoadingSimilar(true);
      const response = await getSimilarMovies(genre);
      
      if (response.Response === 'True' && response.Search) {
        // Filter out current movie and limit to 6 movies
        const filtered = response.Search
          .filter(m => m.imdbID !== imdbID)
          .slice(0, 6);
        setSimilarMovies(filtered);
      }
    } catch (error) {
      console.error('Error fetching similar movies:', error);
    } finally {
      setLoadingSimilar(false);
    }
  };


  // Display loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#DC2626" />
          <Text style={styles.loadingText}>Loading movie details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Display error state if no movie data
  if (!movie) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load movie details</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Handle poster display - show placeholder if poster is "N/A"
  const posterSource = movie.Poster !== 'N/A' 
    ? { uri: movie.Poster }
    : require('../../assets/images/icon.png');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Header with back button and share */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={toggleFavorite} style={styles.headerButton}>
            <Ionicons 
              name={isFavorite ? "heart" : "heart-outline"} 
              size={24} 
              color={isFavorite ? "#DC2626" : "#fff"} 
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Movie Poster and Basic Info */}
        <View style={styles.heroSection}>
          <Image 
            source={posterSource}
            style={styles.poster}
            resizeMode="cover"
          />
          
          <View style={styles.movieInfo}>
            <Text style={styles.title}>{movie.Title}</Text>
            
            <View style={styles.metaRow}>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={16} color="#FFD700" />
                <Text style={styles.ratingText}>{movie.imdbRating}</Text>
              </View>
              <Text style={styles.metaText}>{movie.Year}</Text>
              <Text style={styles.metaText}>•</Text>
              <Text style={styles.metaText}>{movie.Runtime}</Text>
            </View>
            
            <Text style={styles.genre}>{movie.Genre}</Text>
          </View>
        </View>


        {/* Synopsis */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sinopsis</Text>
          <Text style={styles.synopsis}>{movie.Plot}</Text>
        </View>

        {/* Cast & Crew */}
        {movie.Actors && movie.Actors !== 'N/A' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pemeran Utama</Text>
            <Text style={styles.castText}>{movie.Actors}</Text>
          </View>
        )}

        {movie.Director && movie.Director !== 'N/A' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sutradara</Text>
            <Text style={styles.castText}>{movie.Director}</Text>
          </View>
        )}

        {/* Film Synopsis Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Film Synopsis</Text>
          <View style={styles.synopsisCard}>
            <Text style={styles.synopsisCardText}>{movie.Plot}</Text>
          </View>
        </View>

        {/* Additional Details */}
        <View style={styles.detailsSection}>
          <Text style={styles.sectionTitle}>Detail Film</Text>
          
          {movie.Released && movie.Released !== 'N/A' && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Tanggal Rilis</Text>
              <Text style={styles.detailValue}>{movie.Released}</Text>
            </View>
          )}
          
          {movie.Language && movie.Language !== 'N/A' && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Bahasa</Text>
              <Text style={styles.detailValue}>{movie.Language}</Text>
            </View>
          )}
          
          {movie.Country && movie.Country !== 'N/A' && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Negara</Text>
              <Text style={styles.detailValue}>{movie.Country}</Text>
            </View>
          )}
          
          {movie.Rated && movie.Rated !== 'N/A' && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Rating</Text>
              <Text style={styles.detailValue}>{movie.Rated}</Text>
            </View>
          )}
          
          {movie.Awards && movie.Awards !== 'N/A' && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Penghargaan</Text>
              <Text style={styles.detailValue}>{movie.Awards}</Text>
            </View>
          )}
          
          {movie.BoxOffice && movie.BoxOffice !== 'N/A' && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Box Office</Text>
              <Text style={styles.detailValue}>{movie.BoxOffice}</Text>
            </View>
          )}
        </View>

        {/* Similar Movies */}
        {similarMovies.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Film Serupa</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.similarMoviesContainer}
            >
              {similarMovies.map((similarMovie) => (
                <TouchableOpacity
                  key={similarMovie.imdbID}
                  style={styles.similarMovieItem}
                  onPress={() => router.push(`/details/${similarMovie.imdbID}`)}
                  activeOpacity={0.7}
                >
                  <Image
                    source={{
                      uri: similarMovie.Poster !== 'N/A' ? similarMovie.Poster : undefined
                    }}
                    style={styles.similarMoviePoster}
                    resizeMode="cover"
                    defaultSource={require('../../assets/images/icon.png')}
                  />
                  <Text style={styles.similarMovieTitle} numberOfLines={2}>
                    {similarMovie.Title}
                  </Text>
                  <Text style={styles.similarMovieYear}>
                    {similarMovie.Year}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Loading Similar Movies */}
        {loadingSimilar && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Film Serupa</Text>
            <View style={styles.loadingSimilarContainer}>
              <ActivityIndicator size="small" color="#DC2626" />
              <Text style={styles.loadingSimilarText}>Memuat film serupa...</Text>
            </View>
          </View>
        )}

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: '#000',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#fff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#000',
  },
  errorText: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
  },
  heroSection: {
    paddingTop: 100,
    paddingHorizontal: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  poster: {
    width: 200,
    height: 300,
    borderRadius: 12,
    backgroundColor: '#262626',
    marginBottom: 20,
  },
  movieInfo: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  ratingText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  metaText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  genre: {
    fontSize: 16,
    color: '#DC2626',
    fontWeight: '500',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  synopsis: {
    fontSize: 16,
    lineHeight: 24,
    color: '#D1D5DB',
  },
  castText: {
    fontSize: 16,
    lineHeight: 22,
    color: '#D1D5DB',
  },
  synopsisCard: {
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 8,
  },
  synopsisCardText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#D1D5DB',
  },
  detailsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  detailLabel: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '500',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    color: '#fff',
    flex: 2,
    textAlign: 'right',
  },
  bottomSpacing: {
    height: 40,
  },
  similarMoviesContainer: {
    paddingRight: 20,
  },
  similarMovieItem: {
    width: 120,
    marginRight: 12,
  },
  similarMoviePoster: {
    width: 120,
    height: 180,
    borderRadius: 8,
    backgroundColor: '#262626',
    marginBottom: 8,
  },
  similarMovieTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
    textAlign: 'center',
  },
  similarMovieYear: {
    color: '#9CA3AF',
    fontSize: 10,
    textAlign: 'center',
  },
  loadingSimilarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingSimilarText: {
    color: '#9CA3AF',
    fontSize: 14,
    marginLeft: 8,
  },
});
