import React, { useState, useEffect } from 'react';
import { databases, storage, DATABASE_ID, COLLECTION_ID, BUCKET_ID } from './appwrite';
import { ID } from 'appwrite';

function TeacherForm() {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Mathematics');
  const [classLevel, setClassLevel] = useState('Class 6');
  
  // New States for the "Choice"
  const [uploadType, setUploadType] = useState('file'); // 'file' or 'youtube'
  const [file, setFile] = useState(null);
  const [youtubeLink, setYoutubeLink] = useState('');
  
  const [uploading, setUploading] = useState(false);
  const [myUploads, setMyUploads] = useState([]);

  const fetchUploads = async () => {
    try {
      const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID);
      setMyUploads(response.documents);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => { fetchUploads(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title) { alert("Please enter a title!"); return; }

    setUploading(true);
    try {
      let fileId = null; // Default to null (if using YouTube)

      // 1. IF FILE MODE: Upload the file first
      if (uploadType === 'file') {
        if (!file) { alert("Please select a file!"); setUploading(false); return; }
        const fileResponse = await storage.createFile(BUCKET_ID, ID.unique(), file);
        fileId = fileResponse.$id;
      } 
      // 2. IF YOUTUBE MODE: Check the link
      else {
        if (!youtubeLink) { alert("Please paste a link!"); setUploading(false); return; }
      }

      // 3. Save to Database (We save either fileId OR youtubeUrl)
      await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
        title: title,
        subject: subject,
        class: classLevel,
        fileId: fileId,         // Might be null
        youtubeUrl: youtubeLink // Might be empty
      });

      alert("Lesson Published!");
      setTitle('');
      setFile(null);
      setYoutubeLink('');
      fetchUploads();
      
    } catch (error) {
      alert("Error: " + error.message);
    }
    setUploading(false);
  };

  const handleDelete = async (docId, fileId) => {
    if(!window.confirm("Delete this lesson?")) return;
    try {
      await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, docId);
      // Only delete from storage if there was a real file (not a YouTube link)
      if (fileId) {
        await storage.deleteFile(BUCKET_ID, fileId);
      }
      alert("Deleted!");
      fetchUploads();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      
      <div className="shadow-box">
        <h2 style={{ marginTop: 0 }}>📝 Teacher Upload Panel</h2>
        <form onSubmit={handleUpload}>
          <label>Title:</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lesson Title" />

          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ flex: 1 }}>
              <label>Subject:</label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                <option>Mathematics</option><option>Science</option><option>English</option><option>History</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label>Class:</label>
              <select value={classLevel} onChange={(e) => setClassLevel(e.target.value)}>
                <option>Class 6</option><option>Class 7</option><option>Class 8</option><option>Class 9</option><option>Class 10</option>
              </select>
            </div>
          </div>

          {/* CHOICE TOGGLE */}
          <div style={{ marginBottom: '15px', padding: '10px', background: '#f1f5f9', borderRadius: '8px' }}>
            <label style={{ marginBottom: '10px' }}>Content Type:</label>
            <div style={{ display: 'flex', gap: '20px' }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 'normal' }}>
                <input 
                  type="radio" 
                  name="type" 
                  checked={uploadType === 'file'} 
                  onChange={() => setUploadType('file')} 
                  style={{ width: 'auto', marginRight: '8px', marginBottom: 0 }} 
                /> 
                Upload File (PDF/Video)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 'normal' }}>
                <input 
                  type="radio" 
                  name="type" 
                  checked={uploadType === 'youtube'} 
                  onChange={() => setUploadType('youtube')} 
                  style={{ width: 'auto', marginRight: '8px', marginBottom: 0 }} 
                /> 
                YouTube Link
              </label>
            </div>
          </div>

          {/* DYNAMIC INPUT: Shows File Input OR Link Input */}
          {uploadType === 'file' ? (
            <div>
              <label>Select File:</label>
              <input type="file" onChange={(e) => setFile(e.target.files[0])} style={{ background: 'white' }} />
            </div>
          ) : (
            <div>
              <label>YouTube Video Link:</label>
              <input 
                type="text" 
                placeholder="https://www.youtube.com/watch?v=..." 
                value={youtubeLink}
                onChange={(e) => setYoutubeLink(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={uploading}>
            {uploading ? "Publishing..." : "Publish Lesson"}
          </button>
        </form>
      </div>

      <h3>📂 Lesson Library</h3>
      {myUploads.length === 0 ? <p>No lessons yet.</p> : (
        <div style={{ background: 'white', border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
          {myUploads.map((item) => (
            <div key={item.$id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: '1px solid #eee' }}>
              <div>
                <strong>{item.title}</strong>
                <span style={{ fontSize: '0.8rem', color: '#666', marginLeft: '10px' }}>
                  {item.youtubeUrl ? '(YouTube)' : '(File)'}
                </span>
              </div>
              <button onClick={() => handleDelete(item.$id, item.fileId)} className="btn btn-danger">Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TeacherForm;