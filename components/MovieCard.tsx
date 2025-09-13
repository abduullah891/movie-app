import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { MovieSearchResult } from '../api/omdb';

interface MovieCardProps {
  movie: MovieSearchResult;
  onPress: (imdbID: string) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, onPress }) => {
  // Handle poster display - show placeholder if poster is "N/A"
  const posterSource = movie.Poster !== 'N/A' 
    ? { uri: movie.Poster }
    : require('../assets/images/icon.png'); // Using app icon as placeholder

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => onPress(movie.imdbID)}
      activeOpacity={0.7}
    >
      <Image 
        source={posterSource}
        style={styles.poster}
        resizeMode="cover"
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {movie.Title}
        </Text>
        <Text style={styles.year}>
          {movie.Year}
        </Text>
        <Text style={styles.type}>
          {movie.Type.charAt(0).toUpperCase() + movie.Type.slice(1)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  poster: {
    width: 80,
    height: 120,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    lineHeight: 22,
  },
  year: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  type: {
    fontSize: 12,
    color: '#888',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
});
