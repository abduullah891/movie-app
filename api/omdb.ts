// OMDb API helper functions
const API_KEY = '966c4f4f';
const BASE_URL = 'http://www.omdbapi.com/';

// Types for OMDb API responses
export interface MovieSearchResult {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

export interface MovieSearchResponse {
  Search?: MovieSearchResult[];
  totalResults?: string;
  Response: string;
  Error?: string;
}

export interface MovieDetails {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: Array<{
    Source: string;
    Value: string;
  }>;
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  DVD: string;
  BoxOffice: string;
  Production: string;
  Website: string;
  Response: string;
  Error?: string;
}

/**
 * Search for movies by title
 * @param query - Search query string
 * @returns Promise with search results
 */
export const searchMovies = async (query: string): Promise<MovieSearchResponse> => {
  try {
    const response = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching movies:', error);
    throw new Error('Failed to search movies. Please check your internet connection.');
  }
};

/**
 * Get detailed movie information by IMDb ID
 * @param imdbID - IMDb ID of the movie
 * @returns Promise with movie details
 */
export const getMovieDetails = async (imdbID: string): Promise<MovieDetails> => {
  try {
    const response = await fetch(`${BASE_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching movie details:', error);
    throw new Error('Failed to load movie details. Please check your internet connection.');
  }
};

/**
 * Get similar movies based on genre/director
 * @param genre - Movie genre to search for similar movies
 * @returns Promise with similar movies
 */
export const getSimilarMovies = async (genre: string): Promise<MovieSearchResponse> => {
  try {
    // Extract first genre if multiple genres
    const firstGenre = genre.split(',')[0].trim();
    const response = await fetch(`${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(firstGenre)}&type=movie`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching similar movies:', error);
    throw new Error('Failed to load similar movies.');
  }
};
