import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, Calendar, Clock, Armchair, Loader2, Check, Ticket } from 'lucide-react';
import './index.css'


// --- MOCK DATA --- //
const THEATER_DATA = {
  id: 'pvr-kochi',
  name: 'PVR Cinemas, Lulu Mall, Kochi',
  movies: [
    {
      id: 'movie-1',
      title: 'Kalki 2898 AD',
      posterUrl: 'https://placehold.co/300x450/1a202c/ffffff?text=Kalki+2898+AD',
      duration: '181 mins',
      genre: 'Sci-Fi / Action',
      showtimes: ['10:00 AM', '02:30 PM', '07:00 PM', '10:30 PM'],
    },
    {
      id: 'movie-2',
      title: 'Aavesham',
      posterUrl: 'https://placehold.co/300x450/2d3748/ffffff?text=Aavesham',
      duration: '158 mins',
      genre: 'Action / Comedy',
      showtimes: ['11:15 AM', '03:00 PM', '06:45 PM'],
    },
    {
      id: 'movie-3',
      title: 'Manjummel Boys',
      posterUrl: 'https://placehold.co/300x450/4a5568/ffffff?text=Manjummel+Boys',
      duration: '135 mins',
      genre: 'Thriller / Survival',
      showtimes: ['10:30 AM', '01:45 PM', '05:00 PM', '09:15 PM'],
    },
  ],
};

const SEAT_CATEGORIES = {
  RECLINER: {
    name: 'RECLINER',
    price: 350,
    rows: ['T'],
  },
  PRIME: {
    name: 'PRIME',
    price: 190,
    rows: ['S', 'R', 'Q', 'P', 'N', 'M', 'L'],
  },
  CLASSIC: {
    name: 'CLASSIC PLUS',
    price: 170,
    rows: ['K', 'J', 'H'],
  },
};

// --- HELPER COMPONENTS --- //

const Seat = ({ number, row, status, onClick }) => {
  const baseClasses = "w-7 h-7 flex items-center justify-center rounded border text-xs cursor-pointer transition-colors";
  const statusClasses = {
    available: "border-green-500 text-green-600 hover:bg-green-50",
    selected: "bg-green-500 border-green-500 text-white",
    sold: "bg-gray-200 border-gray-200 text-gray-400 cursor-not-allowed"
  };

  return (
    <div 
      onClick={status !== 'sold' ? () => onClick(`${row}${number}`) : undefined}
      className={`${baseClasses} ${statusClasses[status]}`}
      title={`${row}${number}`}
    >
      {number}
    </div>
  );
};

const SeatLegend = () => (
  <div className="flex justify-center items-center space-x-4 my-4 text-sm text-gray-600">
    <div className="flex items-center space-x-2"><div className="w-4 h-4 rounded-t-md bg-gray-200"></div><span>Available</span></div>
    <div className="flex items-center space-x-2"><div className="w-4 h-4 rounded-t-md bg-emerald-500"></div><span>Selected</span></div>
    <div className="flex items-center space-x-2"><div className="w-4 h-4 rounded-t-md bg-gray-500"></div><span>Booked</span></div>
  </div>
);

// --- MAIN COMPONENTS --- //

const MovieList = ({ movies, onSelectShowtime }) => (
  <div className="p-4 md:p-6">
    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Now Showing</h1>
    <p className="text-sm text-gray-500 mb-6">{THEATER_DATA.name}</p>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {movies.map((movie) => (
        <div key={movie.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
          <img src={movie.posterUrl} alt={movie.title} className="w-full h-48 object-cover" />
          <div className="p-3">
            <h3 className="font-semibold text-sm text-gray-900 truncate">{movie.title}</h3>
            <p className="text-xs text-gray-600 mb-2">{movie.genre}</p>
            <div className="flex flex-wrap gap-1">
              {movie.showtimes.map((showtime) => (
                <button
                  key={showtime}
                  onClick={() => onSelectShowtime(movie.id, showtime)}
                  className="bg-emerald-500 text-white text-xs font-medium py-1 px-2 rounded hover:bg-emerald-600 transition-colors"
                >
                  {showtime}
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const BookingPage = ({ movie, showtime, onGoBack, onBookingSuccess }) => {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [showSeatDetails, setShowSeatDetails] = useState(false);

  // Get the current time once
  const now = useMemo(() => new Date(), []);

  // Effect to fetch or create booked seats from localStorage
  useEffect(() => {
    setIsLoading(true);
    const showId = `bookings-${movie.id}-${showtime.replace(/\s/g, '')}`;
    setTimeout(() => {
      try {
        let storedBookings = localStorage.getItem(showId);
        let finalBookedSeats;
        if (storedBookings) {
          finalBookedSeats = new Set(JSON.parse(storedBookings));
        } else {
          const newBookedSeats = new Set();
          const totalSeats = 10 * 8 - 10;
          const numBooked = Math.floor(Math.random() * (totalSeats / 2.5));
          for (let i = 0; i < numBooked; i++) {
            const row = Math.floor(Math.random() * 10);
            const col = Math.floor(Math.random() * 8);
            if (col !== 4) {
              newBookedSeats.add(`${row}-${col}`);
            }
          }
          localStorage.setItem(showId, JSON.stringify(Array.from(newBookedSeats)));
          finalBookedSeats = newBookedSeats;
        }
        setBookedSeats(finalBookedSeats);
      } catch (error) {
        setBookedSeats(new Set());
      }
      setIsLoading(false);
    }, 300);
  }, [movie.id, showtime]);

  const renderSeatCategory = (category) => {
    const { name, price, rows } = SEAT_CATEGORIES[category];
    
    return (
      <div key={category} className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <span className="text-gray-700">{name}</span>
          <span className="text-gray-700">₹ {price}</span>
        </div>
        <div className="space-y-2">
          {rows.map(row => (
            <div key={row} className="flex items-center gap-2">
              <span className="w-6 text-gray-500">{row}</span>
              <div className="flex gap-2">
                {Array.from({ length: 22 }).map((_, idx) => {
                  const seatId = `${row}${idx + 1}`;
                  const status = bookedSeats.has(seatId) ? 'sold'
                    : selectedSeats.includes(seatId) ? 'selected'
                    : 'available';
                  
                  return (
                    <Seat
                      key={seatId}
                      number={idx + 1}
                      row={row}
                      status={status}
                      onClick={() => handleSeatClick(seatId)}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const handleSeatClick = (seatId) => {
    if (bookedSeats.has(seatId)) return;
    setSelectedSeat(seatId);
    setShowSeatDetails(true);
  };

  // Get price for a seat
  const getSeatPrice = (seatId) => {
    const category = Object.entries(SEAT_CATEGORIES).find(([_, value]) => 
      value.rows.includes(seatId[0])
    );
    return category ? category[1].price : 0;
  };

  const handleConfirmBooking = () => {
    const showId = `bookings-${movie.id}-${showtime.replace(/\s/g, '')}`;
    try {
      const storedBookings = localStorage.getItem(showId);
      const currentBookedSeats = storedBookings ? JSON.parse(storedBookings) : [];
      const newBookedSeats = [...new Set([...currentBookedSeats, selectedSeat])];
      localStorage.setItem(showId, JSON.stringify(newBookedSeats));
      
      // Add booking details
      const bookingDetails = {
        seat: selectedSeat,
        amount: getSeatPrice(selectedSeat),
        date: new Date().toLocaleDateString()
      };
      
      // Call success handler and redirect
      onBookingSuccess(bookingDetails);
      onGoBack(); // This will redirect to home
    } catch (error) {
      alert("Could not confirm booking. Please try again.");
    }
  };

  if (showSeatDetails && selectedSeat) {
    return (
      <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-lg mt-8">
        <div className="border-b pb-4 mb-6">
          <button onClick={() => setShowSeatDetails(false)} className="flex items-center text-gray-600">
            <ChevronLeft size={20} />
            <span>Back to Seat Selection</span>
          </button>
        </div>

        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Seat Details</h2>
            <p className="text-gray-600">{movie.title} • {showtime}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Seat Number</span>
              <span className="font-semibold">{selectedSeat}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Category</span>
              <span className="font-semibold">
                {Object.entries(SEAT_CATEGORIES).find(([_, value]) => 
                  value.rows.includes(selectedSeat[0])
                )?.[1].name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Price</span>
              <span className="font-semibold">₹{getSeatPrice(selectedSeat)}</span>
            </div>
          </div>

          <button
            onClick={handleConfirmBooking}
            className="w-full bg-red-500 text-white py-3 rounded-lg hover:bg-red-600 transition-colors"
          >
            Confirm Booking
          </button>
        </div>
      </div>
    );
  }

  const handleBooking = () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat to continue.");
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmBooking = () => {
    const showId = `bookings-${movie.id}-${showtime.replace(/\s/g, '')}`;
    try {
      const storedBookings = localStorage.getItem(showId);
      const currentBookedSeats = storedBookings ? JSON.parse(storedBookings) : [];
      const newBookedSeats = [...new Set([...currentBookedSeats, selectedSeat])];
      localStorage.setItem(showId, JSON.stringify(newBookedSeats));
      
      // Add booking details
      const bookingDetails = {
        seat: selectedSeat,
        amount: getSeatPrice(selectedSeat),
        date: new Date().toLocaleDateString()
      };
      
      // Call success handler and redirect
      onBookingSuccess(bookingDetails);
      onGoBack(); // This will redirect to home
    } catch (error) {
      alert("Could not confirm booking. Please try again.");
    }
  };

  if (bookingComplete) {
    return (
      <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-lg mt-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Booking Confirmed!</h2>
        </div>

        <div className="space-y-4 border-t border-b py-4">
          <div>
            <p className="text-sm text-gray-600">Movie</p>
            <p className="font-semibold">{movie.title}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Show Time</p>
            <p className="font-semibold">{showtime}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Seat Number</p>
            <p className="font-semibold">{selectedSeat}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Amount Paid</p>
            <p className="font-semibold">₹{getSeatPrice(selectedSeat)}</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <button
            onClick={onGoBack}
            className="w-full bg-emerald-500 text-white py-3 rounded-lg hover:bg-emerald-600"
          >
            Book Another Ticket
          </button>
        </div>
      </div>
    );
  }

  const totalSeats = 10 * 8 - 10;
  const availableSeats = totalSeats - bookedSeats.size;

  return (
    <div className="max-w-7xl mx-auto bg-white p-4">
      <div className="sticky top-0 bg-white z-10 pb-4 border-b">
        <button onClick={onGoBack} className="flex items-center text-gray-700">
          <ChevronLeft size={24} />
          <span className="ml-2 font-semibold">{movie.title}</span>
        </button>
        <div className="mt-2 text-gray-600 text-sm">{showtime}</div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <div className="mt-8">
          {Object.keys(SEAT_CATEGORIES).map(renderSeatCategory)}
          
          <div className="mt-8 text-center">
            <div className="w-full max-w-xl mx-auto h-2 bg-gray-200 rounded-lg mb-4" />
            <p className="text-sm text-gray-500">SCREEN THIS WAY</p>
          </div>
        </div>
      )}

      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div>
              <div className="text-lg font-bold">
                {selectedSeats.length} Tickets
              </div>
              <div className="text-sm text-gray-500">Including convenience fee</div>
            </div>
            <button 
              onClick={handleBooking}
              className="bg-red-500 text-white px-8 py-3 rounded-lg hover:bg-red-600"
            >
              Pay ₹{getTotal()}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const TicketPopup = ({ tickets, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div className="p-4 border-b sticky top-0 bg-white">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">My Tickets</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              ✕
            </button>
          </div>
        </div>
        
        <div className="p-4 space-y-4">
          {tickets.length === 0 ? (
            <p className="text-center text-gray-500">No tickets booked yet</p>
          ) : (
            tickets.map(ticket => (
              <div key={ticket.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-800 mb-1">{ticket.movie}</h3>
                    <p className="text-sm text-gray-600">{ticket.showtime}</p>
                  </div>
                  <span className="text-sm text-gray-500">{ticket.date}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-md space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Seat</span>
                    <span className="font-medium">{ticket.seat}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Amount</span>
                    <span className="font-medium">₹{ticket.amount}</span>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-center text-emerald-600 text-sm">
                  <Check size={16} className="mr-1" />
                  <span>Booking Confirmed</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [showThankYou, setShowThankYou] = useState(false);
  const [showTicketPopup, setShowTicketPopup] = useState(false);
  const [ticketHistory, setTicketHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ticketHistory')) || [];
    } catch {
      return [];
    }
  });

  const handleSelectShowtime = (movieId, showtime) => {
    setSelectedMovieId(movieId);
    setSelectedShowtime(showtime);
    window.scrollTo(0, 0);
  };

  const handleGoBack = () => {
    setSelectedMovieId(null);
    setSelectedShowtime(null);
    setShowThankYou(false);
  };

  const handleBookingSuccess = (bookingDetails) => {
    const selectedMovie = THEATER_DATA.movies.find(m => m.id === selectedMovieId);
    const newTicket = {
      id: Date.now(),
      movie: selectedMovie.title,
      showtime: selectedShowtime,
      seat: bookingDetails.seat,
      amount: bookingDetails.amount,
      date: bookingDetails.date
    };
    
    const updatedHistory = [newTicket, ...ticketHistory];
    setTicketHistory(updatedHistory);
    localStorage.setItem('ticketHistory', JSON.stringify(updatedHistory));
    
    // Show ticket popup immediately
    setShowTicketPopup(true);
    
    // Close popup after 3 seconds
    setTimeout(() => {
      setShowTicketPopup(false);
    }, 3000);
  };

  const selectedMovie = THEATER_DATA.movies.find(m => m.id === selectedMovieId);

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">BookMyShow</h1>
          <button 
            onClick={() => setShowTicketPopup(true)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <Ticket size={20} />
            <span className="text-sm">My Tickets</span>
          </button>
        </div>
      </header>

      <main>
        {showThankYou ? (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <h2 className="text-3xl font-bold text-emerald-600 mb-4">Thank you for booking!</h2>
            <p className="text-lg text-gray-700">Enjoy your movie 🎬</p>
          </div>
        ) : selectedMovie && selectedShowtime ? (
          <BookingPage
            movie={selectedMovie}
            showtime={selectedShowtime}
            onGoBack={handleGoBack}
            onBookingSuccess={handleBookingSuccess}
          />
        ) : (
          <MovieList movies={THEATER_DATA.movies} onSelectShowtime={handleSelectShowtime} />
        )}
      </main>

      {showTicketPopup && (
        <TicketPopup 
          tickets={ticketHistory} 
          onClose={() => setShowTicketPopup(false)} 
        />
      )}

      <footer className="text-center py-4 text-gray-500 text-sm">
        <p>BookMyShow MVP by Gemini</p>
      </footer>
    </div>
  );
}
