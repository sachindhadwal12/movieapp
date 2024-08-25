import React, { useState, useEffect } from 'react';
import './styles/app.css';
import YouTube from 'react-youtube'; 
function App() {
 const [searchQuery, setSearchQuery] = useState('');
 const [movies, setMovies] = useState([]);
 const [selectedMovie, setSelectedMovie] = useState(null);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const [category, setCategory] = useState('popular'); 
 const apiKey = '26957df9c60e1a884500048eaf6f95fd'; 
 useEffect(() => {
   fetchMovies(category);
 }, [category]);
 const fetchMovies = (category) => {
   setLoading(true);
   setError('');
   fetch(`https://api.themoviedb.org/3/movie/${category}?api_key=${apiKey}`)
     .then(response => response.json())
     .then(data => {
       setMovies(data.results);
       setLoading(false);
     })
     .catch(error => {
       setError('Error fetching movies');
       setLoading(false);
     });
 };
 const handleSearch = () => {
   if (!searchQuery) return;
   setLoading(true);
   setError('');
   fetch(`https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(searchQuery)}`)
     .then(response => response.json())
     .then(data => {
       setMovies(data.results);
       setLoading(false);
     })
     .catch(error => {
       setError('Error fetching movies');
       setLoading(false);
     });
 };
 const handleInputChange = (event) => {
   setSearchQuery(event.target.value);
 };
 const handleMovieClick = (movie) => {
   fetch(`https://api.themoviedb.org/3/movie/${movie.id}/videos?api_key=${apiKey}`)
     .then(response => response.json())
     .then(data => {
       const trailer = data.results.find(video => video.type === 'Trailer');
       if (trailer) {
         setSelectedMovie({
           ...movie,
           trailerUrl: `https://www.youtube.com/watch?v=${trailer.key}`
         });
       } else {
         setError('No trailer available for this movie.');
       }
     })
     .catch(error => {
       setError('Error fetching movie trailer');
     });
 };
 const handleHomeClick = () => {
   setSelectedMovie(null); 
   setCategory('popular'); 
   setSearchQuery(''); 
 };
 const handleCategoryClick = (category) => {
   setSelectedMovie(null); 
   setCategory(category); 
   setSearchQuery(''); 
 };
 const handleKeyDown = (event) => {
   if (event.key === 'Enter') {
     handleSearch();
   }
 };
 return (
<div className="app">
<header className="app-header">
<div className="sticky-menu">
<button onClick={handleHomeClick}>Home</button>
<input
           type="text"
           value={searchQuery}
           onChange={handleInputChange}
           onKeyDown={handleKeyDown} 
           placeholder="Search for movies..."
         />
<button onClick={handleSearch} disabled={loading}>
           {loading ? 'Searching...' : 'Search'}
</button>
</div>
</header>
<main className="app-main">
       {error && <div className="error">{error}</div>}
       {selectedMovie ? (
<div className="movie-trailer">
<h2>{selectedMovie.title}</h2>
           {selectedMovie.trailerUrl && (
<YouTube
               videoId={new URL(selectedMovie.trailerUrl).searchParams.get('v')}
               opts={{ height: '390', width: '640', playerVars: { autoplay: 1 } }}
             />
           )}
<button onClick={() => setSelectedMovie(null)}>Back to Movies</button>
</div>
       ) : (
<div>
<div className="category-buttons">
<button onClick={() => handleCategoryClick('popular')}>Popular</button>
<button onClick={() => handleCategoryClick('top_rated')}>Top Rated</button>
<button onClick={() => handleCategoryClick('upcoming')}>Upcoming</button>
<button onClick={() => handleCategoryClick('now_playing')}>Now Playing</button>
</div>
           {movies.length > 0 ? (
<div className="movie-grid">
               {movies.map((movie) => (
<div key={movie.id} className="movie-item" onClick={() => handleMovieClick(movie)}>
<img
                     src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                     alt={movie.title}
                     className="movie-poster"
                   />
<h2>{movie.title}</h2>
</div>
               ))}
</div>
           ) : (
<div className="no-results">No movies found.</div>
           )}
</div>
       )}
</main>
</div>
 );
}
export default App;