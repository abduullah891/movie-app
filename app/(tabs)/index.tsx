// app/(tabs)/index.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MovieSearchResult } from '../../api/omdb';

const { width } = Dimensions.get("window");
const numColumns = 2;
const itemWidth = (width - 48) / numColumns; // 48 = padding + margins

// Generate a data URI placeholder image
const generatePlaceholderDataUri = (text: string) => {
  // Create a simple SVG placeholder with red background and white text
  const svg = `
    <svg width="300" height="450" xmlns="http://www.w3.org/2000/svg">
      <rect width="300" height="450" fill="#DC2626"/>
      <text x="150" y="225" font-family="Arial, sans-serif" font-size="16" fill="white" text-anchor="middle" dominant-baseline="middle">
        ${text}
      </text>
    </svg>
  `;
  
  // Convert SVG to base64 data URI
  const base64 = btoa(svg);
  return `data:image/svg+xml;base64,${base64}`;
};

export default function HomeScreen() {
  const [movies, setMovies] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState<{[key: string]: boolean}>({});
  const router = useRouter();


  const fetchPopularMovies = async () => {
    setLoading(true);
    try {
      // Dummy movie data for testing since API keys are expired
      // Removed movies with broken poster URLs (404 errors)
      const dummyMovies: MovieSearchResult[] = [
        {
          Title: "Avengers: Endgame",
          Year: "2019",
          imdbID: "tt4154796",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMTc5MDE2ODcwNV5BMl5BanBnXkFtZTgwMzI2NzQ2NzM@._V1_SX300.jpg"
        },
        {
          Title: "The Batman",
          Year: "2022",
          imdbID: "tt1877830",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BOGE2NWUwMDItMjA4Yi00N2Y3LWJjMzEtMDJjZTMzZTdlZGE5XkEyXkFqcGdeQXVyODk4OTc3MTY@._V1_SX300.jpg"
        },
        {
          Title: "Top Gun: Maverick",
          Year: "2022",
          imdbID: "tt1745960",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BZWYzOGEwNTgtNWU3NS00ZTQ0LWJkODUtMmVhMjIwMjA1ZmQwXkEyXkFqcGdeQXVyMjkwOTAyMDU@._V1_SX300.jpg"
        },
        {
          Title: "Black Panther",
          Year: "2018",
          imdbID: "tt1825683",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMTg1MTY2MjYzNV5BMl5BanBnXkFtZTgwMTc4NTMwNDI@._V1_SX300.jpg"
        },
        {
          Title: "Dune",
          Year: "2021",
          imdbID: "tt1160419",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BN2FjNmEyNWMtYzM0ZS00NjIyLTg5YzYtYThlMGVjNzE1OGViXkEyXkFqcGdeQXVyMTkxNjUyNQ@@._V1_SX300.jpg"
        },
        {
          Title: "Inception",
          Year: "2010",
          imdbID: "tt1375666",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg"
        },
        {
          Title: "Interstellar",
          Year: "2014",
          imdbID: "tt0816692",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFmMjktY2FiMmZkNWIyODZiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg"
        },
        {
          Title: "The Dark Knight",
          Year: "2008",
          imdbID: "tt0468569",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg"
        },
        {
          Title: "Iron Man",
          Year: "2008",
          imdbID: "tt0371746",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMTczNTI2ODUwOF5BMl5BanBnXkFtZTcwMTU0NTIzMw@@._V1_SX300.jpg"
        },
        {
          Title: "Wonder Woman",
          Year: "2017",
          imdbID: "tt0451279",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMTYzODQzYjQtNTczNC00MzZhLTg1ZWYtZDUxYmQ3ZTY4NzA1XkEyXkFqcGdeQXVyODE5NzE3OTE@._V1_SX300.jpg"
        },
        {
          Title: "Guardians of the Galaxy",
          Year: "2014",
          imdbID: "tt2015381",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMTAwMjU5OTgxNjZeQTJeQWpwZ15BbWU4MDUxNDYxODEx._V1_SX300.jpg"
        },
        {
          Title: "Doctor Strange",
          Year: "2016",
          imdbID: "tt1211837",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BNjgwNzAzNjk1Nl5BMl5BanBnXkFtZTgwMzQ2NjI1OTE@._V1_SX300.jpg"
        },
        {
          Title: "Thor: Ragnarok",
          Year: "2017",
          imdbID: "tt3501632",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMjMyNDkzMzI1OF5BMl5BanBnXkFtZTgwODcxODg5MjI@._V1_SX300.jpg"
        },
        {
          Title: "Captain America: Civil War",
          Year: "2016",
          imdbID: "tt3498820",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMjQ0MTgyNjAxMV5BMl5BanBnXkFtZTgwNjUzMDkyODE@._V1_SX300.jpg"
        },
        {
          Title: "Aquaman",
          Year: "2018",
          imdbID: "tt1477834",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BOTk5ODg0OTU5M15BMl5BanBnXkFtZTgwMDQ3MDY3NjM@._V1_SX300.jpg"
        },
        {
          Title: "Ant-Man",
          Year: "2015",
          imdbID: "tt0478970",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMjM2NTQ5Mzc2M15BMl5BanBnXkFtZTgwNTcxMDI2NTE@._V1_SX300.jpg"
        },
        {
          Title: "Captain Marvel",
          Year: "2019",
          imdbID: "tt4154664",
          Type: "movie",
          Poster: "https://m.media-amazon.com/images/M/MV5BMTE0YWFmOTMtYTU2ZS00ZTIxLWE3OTEtYTNiYzBkZjViZThiXkEyXkFqcGdeQXVyODMzMzQ4OTI@._V1_SX300.jpg"
        }
      ];
      
      setMovies(dummyMovies);
    } catch (error) {
      console.error('Error loading movies:', error);
      Alert.alert('Error', 'Gagal memuat film');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPopularMovies();
  }, []);

  // Navigate to movie details
  const handleMoviePress = (imdbID: string) => {
    console.log('Navigating to details for imdbID:', imdbID);
    router.push(`/details/${imdbID}`);
  };

  // Render movie item for grid
  const renderMovieItem = ({ item }: { item: MovieSearchResult }) => {
    return (
      <TouchableOpacity 
        style={styles.movieItem}
        onPress={() => handleMoviePress(item.imdbID)}
        activeOpacity={0.7}
      >
        <View style={styles.posterContainer}>
          <Image 
            source={{ 
              uri: item.Poster && item.Poster !== 'N/A' ? item.Poster : undefined 
            }}
            style={styles.moviePoster}
            resizeMode="cover"
            onError={() => console.log('Failed to load poster for:', item.Title)}
            onLoad={() => console.log('Loaded poster for:', item.Title)}
            defaultSource={require('../../assets/images/icon.png')}
          />
          {(!item.Poster || item.Poster === 'N/A') && (
            <View style={styles.posterPlaceholder}>
              <Text style={styles.posterText} numberOfLines={3}>
                {item.Title}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.movieTitle} numberOfLines={2}>
          {item.Title}
        </Text>
        <Text style={styles.movieYear}>
          {item.Year}
        </Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#DC2626" />
          <Text style={styles.loadingText}>Memuat film...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={movies}
        renderItem={renderMovieItem}
        keyExtractor={(item) => item.imdbID}
        numColumns={numColumns}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 16,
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
  posterContainer: {
    width: '100%',
    height: itemWidth * 1.5,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    marginBottom: 8,
  },
  moviePoster: {
    width: '100%',
    height: '100%',
  },
  posterPlaceholder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  posterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  posterOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
  },
  posterTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  movieTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  movieYear: {
    color: '#999',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  logoutButton: {
    marginRight: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#DC2626',
    borderRadius: 6,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
