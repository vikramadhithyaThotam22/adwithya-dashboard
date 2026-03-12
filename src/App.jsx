import { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, Phone, User, AlertCircle } from 'lucide-react';
import './App.css';

function App() {
  const [distData, setDistData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Lazy-load data at runtime instead of bundling it
  useEffect(() => {
    fetch('./data.json')
      .then(res => {
        if (!res.ok) throw new Error(`Failed to load data: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setDistData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading data:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Extract unique states and districts for filters
  const states = useMemo(() => {
    const uniqueStates = new Set(distData.map(item => item.state).filter(Boolean));
    return Array.from(uniqueStates).sort();
  }, [distData]);

  const districts = useMemo(() => {
    let filteredData = distData;
    if (selectedState) {
      filteredData = distData.filter(item => item.state === selectedState);
    }
    const uniqueDistricts = new Set(filteredData.map(item => item.district).filter(Boolean));
    return Array.from(uniqueDistricts).sort();
  }, [selectedState, distData]);

  // Filter data based on search and filters
  const filteredData = useMemo(() => {
    return distData.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.contact_person && item.contact_person.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.phone && item.phone.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchState = selectedState ? item.state === selectedState : true;
      const matchDistrict = selectedDistrict ? item.district === selectedDistrict : true;

      return matchSearch && matchState && matchDistrict;
    });
  }, [searchTerm, selectedState, selectedDistrict, distData]);

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleStateChange = (e) => {
    setSelectedState(e.target.value);
    setSelectedDistrict('');
    setCurrentPage(1);
  };

  const handleDistrictChange = (e) => {
    setSelectedDistrict(e.target.value);
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
        <div className="loader"></div>
        <p className="text-secondary" style={{ marginTop: '1rem' }}>Loading distributor data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>
        <AlertCircle size={48} className="text-secondary" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
        <h3>Failed to load data</h3>
        <p className="text-secondary">{error}</p>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="app-header animate-fade-in-up">
        <h1 className="app-title text-gradient">Adwithya Distributors</h1>
        <p className="app-subtitle text-secondary">
          Find and manage distributor details across India with ease. Total {distData.length} records available.
        </p>
      </header>

      <section className="search-section glass-card animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="search-input-wrapper" style={{ position: 'relative' }}>
          <Search size={20} className="text-secondary" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="search"
            placeholder="Search by name, contact person or phone..."
            value={searchTerm}
            onChange={handleSearchChange}
            style={{ paddingLeft: '48px' }}
          />
        </div>

        <div style={{ position: 'relative' }}>
          <select value={selectedState} onChange={handleStateChange}>
            <option value="">All States</option>
            {states.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>

        <div style={{ position: 'relative' }}>
          <select value={selectedDistrict} onChange={handleDistrictChange} disabled={!selectedState && districts.length > 50}>
            <option value="">All Districts</option>
            {districts.map(dist => (
              <option key={dist} value={dist}>{dist}</option>
            ))}
          </select>
        </div>
      </section>

      <div className="app-stats flex justify-between items-center" style={{ marginBottom: '1rem', padding: '0 0.5rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>Results ({filteredData.length})</h2>
      </div>

      <div className="data-grid">
        {paginatedData.length > 0 ? (
          paginatedData.map((item, index) => (
            <div
              key={`${item.name}-${index}`}
              className="distributor-card glass-card"
              style={{ animationDelay: `${0.1 * (index % itemsPerPage)}s` }}
            >
              <div className="card-header">
                <h3 className="card-title">{item.name}</h3>
                <span className="card-badge">{item.source}</span>
              </div>

              {item.contact_person && (
                <div className="card-row">
                  <User size={16} />
                  <span>{item.contact_person}</span>
                </div>
              )}

              {item.phone && (
                <div className="card-row">
                  <Phone size={16} />
                  <span>{item.phone}</span>
                </div>
              )}

              {(item.address || item.district || item.state) && (
                <div className="card-row">
                  <MapPin size={16} />
                  <span>
                    {[item.address, item.district, item.state, item.pin].filter(Boolean).join(', ')}
                  </span>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="no-results glass-card">
            <AlertCircle size={48} className="text-secondary" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3>No distributors found</h3>
            <p className="text-secondary">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            Previous
          </button>
          <span>Page {currentPage} of {totalPages}</span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
