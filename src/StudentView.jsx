import React, { useState, useEffect } from 'react';
import { databases, storage, DATABASE_ID, COLLECTION_ID, BUCKET_ID } from './appwrite';

function StudentView() {
  const [materials, setMaterials] = useState([]);
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [viewingItem, setViewingItem] = useState(null); 

  useEffect(() => {
    const getMaterials = async () => {
      try {
        const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID);
        setMaterials(response.documents);
      } catch (error) {
        console.error("Error fetching materials:", error);
      }
    };
    getMaterials();
  }, []);

  // --- HELPER: Convert YouTube Links to Embed Format ---
  const getYouTubeEmbed = (url) => {
    if (!url) return '';
    let videoId = '';
    
    // Handle "Shorts" (e.g., youtube.com/shorts/ID)
    if (url.includes('/shorts/')) {
      videoId = url.split('/shorts/')[1];
    } 
    // Handle Standard (e.g., watch?v=ID)
    else if (url.includes('v=')) {
      videoId = url.split('v=')[1];
    }
    // Handle pure ID (rare but possible)
    else {
      videoId = url;
    }

    // Clean up any extra parameters (like &t=...)
    if (videoId.includes('&')) {
      videoId = videoId.split('&')[0];
    }

    return `https://www.youtube.com/embed/${videoId}`;
  };

  const filteredMaterials = materials.filter((item) => {
    const classMatch = selectedClass === 'All' || item.class === selectedClass;
    const subjectMatch = selectedSubject === 'All' || item.subject === selectedSubject;
    return classMatch && subjectMatch;
  });

  // --- RENDER: CINEMA MODE ---
  if (viewingItem) {
    let contentUrl = '';
    
    // DECISION: Is it YouTube or a File?
    if (viewingItem.youtubeUrl) {
      contentUrl = getYouTubeEmbed(viewingItem.youtubeUrl);
    } else {
      contentUrl = storage.getFileView(BUCKET_ID, viewingItem.fileId);
    }

    return (
      <div style={{ marginTop: '30px' }}>
        <button 
          className="btn btn-outline" 
          onClick={() => setViewingItem(null)} 
          style={{ color: '#333', borderColor: '#333', marginBottom: '20px' }}
        >
          ← Back to List
        </button>

        <div className="shadow-box" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
            <h2 style={{ margin: 0 }}>{viewingItem.title}</h2>
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>
              {viewingItem.subject} • {viewingItem.class}
            </p>
          </div>

          <iframe 
            src={contentUrl} 
            width="100%" 
            height="600px" 
            style={{ border: 'none', display: 'block' }} 
            title="Lesson Player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowFullScreen
          ></iframe>
        </div>
      </div>
    );
  }

  // --- RENDER: LIST MODE ---
  return (
    <div style={{ marginTop: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>📚 Student Dashboard</h2>
      </div>

      <div className="shadow-box" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'end' }}>
        <div style={{ flex: 1 }}>
          <label>Filter by Class</label>
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} style={{ margin: 0 }}>
            <option value="All">All Classes</option>
            <option>Class 6</option>
            <option>Class 7</option>
            <option>Class 8</option>
            <option>Class 9</option>
            <option>Class 10</option>
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <label>Filter by Subject</label>
          <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} style={{ margin: 0 }}>
            <option value="All">All Subjects</option>
            <option>Mathematics</option>
            <option>Science</option>
            <option>English</option>
            <option>History</option>
          </select>
        </div>
      </div>

      <div className="video-grid">
        {filteredMaterials.length === 0 ? <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#888' }}>No lessons found.</p> : null}

        {filteredMaterials.map((item) => (
          <div key={item.$id} className="video-card">
            <div className="card-content">
              <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>{item.title}</h3>
              <div style={{ marginBottom: '15px' }}>
                <span className="tag tag-class">{item.class}</span>
                <span className="tag tag-subject">{item.subject}</span>
              </div>
              
              {/* Show icon based on type */}
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>
                {item.youtubeUrl ? '📺 YouTube Video' : '📄 Document / File'}
              </div>

              <button 
                className="btn btn-primary" 
                style={{ width: '100%' }}
                onClick={() => setViewingItem(item)}
              >
                {item.youtubeUrl ? '▶ Play Video' : '📄 View File'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StudentView;