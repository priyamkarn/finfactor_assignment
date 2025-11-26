import React, { useState, useEffect } from 'react';
import { Calendar, Info, Loader2, ChevronLeft, ChevronRight, Image } from 'lucide-react';
import './App.css';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [currentAPOD, setCurrentAPOD] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [view, setView] = useState('today');
  const [loading, setLoading] = useState(true);
  const [detailItem, setDetailItem] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTodayAPOD();
    fetchGallery();
  }, []);

  const fetchTodayAPOD = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/apod/today`);
      if (!response.ok) throw new Error('Failed to fetch today APOD');
      const data = await response.json();
      setCurrentAPOD(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchGallery = async () => {
    try {
      const response = await fetch(`${API_BASE}/apod/gallery?count=12`);
      if (!response.ok) throw new Error('Failed to fetch gallery');
      const data = await response.json();
      setGallery(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchByDate = async (date) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/apod/date/${date}`);
      if (!response.ok) throw new Error('Failed to fetch APOD for date');
      const data = await response.json();
      setCurrentAPOD(data);
      setView('today');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSubmit = (e) => {
    e.preventDefault();
    if (selectedDate) {
      fetchByDate(selectedDate);
    }
  };

  const navigateDate = (direction) => {
    if (!currentAPOD || !currentAPOD.date) return;
    
    const currentDate = new Date(currentAPOD.date);
    currentDate.setDate(currentDate.getDate() + direction);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (currentDate > today) return;
    
    const newDate = currentDate.toISOString().split('T')[0];
    fetchByDate(newDate);
  };

  const openDetail = (item) => {
    setDetailItem(item);
  };

  const closeDetail = () => {
    setDetailItem(null);
  };

  const maxDate = new Date().toISOString().split('T')[0];

  return (
    <div className="app-container">
      <div className="container">
        <header className="header">
          <h1 className="title">NASA APOD Explorer</h1>
          <p className="subtitle">Discover the universe, one picture at a time</p>
        </header>

        <div className="nav-buttons">
          <button
            onClick={() => setView('today')}
            className={`nav-btn ${view === 'today' ? 'active' : ''}`}
          >
            Today's APOD
          </button>
          <button
            onClick={() => setView('gallery')}
            className={`nav-btn ${view === 'gallery' ? 'active' : ''}`}
          >
            Gallery
          </button>
        </div>

        {view === 'today' && (
          <div className="today-view">
            <div className="date-picker-container">
              <div className="date-input-wrapper">
                <Calendar className="calendar-icon" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  max={maxDate}
                  className="date-input"
                />
              </div>
              <button onClick={handleDateSubmit} className="go-btn">
                Go
              </button>
            </div>

            {loading ? (
              <div className="loading-container">
                <Loader2 className="spinner" />
              </div>
            ) : error ? (
              <div className="error-container">
                <p>{error}</p>
              </div>
            ) : currentAPOD ? (
              <div className="apod-card">
                <div className="apod-image-container">
                  {currentAPOD.media_type === 'image' ? (
                    <img
                      src={currentAPOD.url}
                      alt={currentAPOD.title}
                      className="apod-image"
                      onClick={() => openDetail(currentAPOD)}
                    />
                  ) : (
                    <iframe
                      src={currentAPOD.url}
                      title={currentAPOD.title}
                      className="apod-video"
                      allowFullScreen
                    />
                  )}
                  <div className="nav-arrows">
                    <button onClick={() => navigateDate(-1)} className="arrow-btn">
                      <ChevronLeft />
                    </button>
                    <button onClick={() => navigateDate(1)} className="arrow-btn">
                      <ChevronRight />
                    </button>
                  </div>
                </div>
                <div className="apod-content">
                  <div className="apod-header">
                    <h2 className="apod-title">{currentAPOD.title}</h2>
                    <span className="apod-date">{currentAPOD.date}</span>
                  </div>
                  {currentAPOD.copyright && (
                    <p className="apod-copyright">© {currentAPOD.copyright}</p>
                  )}
                  <p className="apod-explanation">{currentAPOD.explanation}</p>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {view === 'gallery' && (
          <div className="gallery-view">
            <h2 className="gallery-title">Recent APODs</h2>
            <div className="gallery-grid">
              {gallery.map((item, index) => (
                <div
                  key={index}
                  className="gallery-item"
                  onClick={() => openDetail(item)}
                >
                  {item.media_type === 'image' ? (
                    <img src={item.url} alt={item.title} className="gallery-image" />
                  ) : (
                    <div className="gallery-placeholder">
                      <Image />
                    </div>
                  )}
                  <div className="gallery-item-content">
                    <h3 className="gallery-item-title">{item.title}</h3>
                    <p className="gallery-item-date">{item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {detailItem && (
          <div className="modal-overlay" onClick={closeDetail}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-image-container">
                {detailItem.media_type === 'image' ? (
                  <img
                    src={detailItem.hdurl || detailItem.url}
                    alt={detailItem.title}
                    className="modal-image"
                  />
                ) : (
                  <iframe
                    src={detailItem.url}
                    title={detailItem.title}
                    className="modal-video"
                    allowFullScreen
                  />
                )}
                <button onClick={closeDetail} className="close-btn">
                  ×
                </button>
              </div>
              <div className="modal-body">
                <div className="modal-header">
                  <h2 className="modal-title">{detailItem.title}</h2>
                  <span className="modal-date">{detailItem.date}</span>
                </div>
                {detailItem.copyright && (
                  <p className="modal-copyright">© {detailItem.copyright}</p>
                )}
                <p className="modal-explanation">{detailItem.explanation}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;