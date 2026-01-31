import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Toaster, toast } from 'react-hot-toast';
import { Copy, Upload, FileText, Download, Clock, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { BrowserRouter, Routes, Route, useParams, useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5000/api';

// --- COMPONENT: UPLOAD PAGE ---
function UploadPage() {
  const [type, setType] = useState('text'); // 'text' or 'file'
  const [textData, setTextData] = useState('');
  const [file, setFile] = useState(null);
  const [expiry, setExpiry] = useState(10);
  const [generatedLink, setGeneratedLink] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append('type', type);
    formData.append('expiry', expiry);

    if (type === 'text') {
      if (!textData) return toast.error('Please enter some text');
      formData.append('textData', textData);
    } else {
      if (!file) return toast.error('Please select a file');
      formData.append('file', file);
    }

    try {
      const res = await axios.post(`${API_BASE}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setGeneratedLink(res.data.link);
      toast.success('Link Generated Successfully!');
    } catch (err) {
      toast.error('Upload failed. Try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-lg bg-slate-800 p-8 rounded-xl shadow-2xl border border-slate-700">
        <h1 className="text-3xl font-bold text-center mb-6 text-blue-400 flex justify-center items-center gap-2">
          <LinkIcon /> LinkVault
        </h1>

        {/* RESULT VIEW */}
        {generatedLink ? (
          <div className="bg-slate-900 p-6 rounded-lg text-center animate-fade-in">
            <p className="text-gray-400 mb-2">Share this secure link:</p>
            <div className="flex items-center gap-2 bg-slate-800 p-3 rounded border border-slate-600 mb-4">
              <code className="text-green-400 flex-1 break-all">{generatedLink}</code>
              <button 
                onClick={() => { navigator.clipboard.writeText(generatedLink); toast.success('Copied!'); }}
                className="p-2 hover:bg-slate-700 rounded transition"
              >
                <Copy size={18} />
              </button>
            </div>
            <p className="text-xs text-red-400 flex items-center justify-center gap-1">
              <Clock size={12} /> Expires in {expiry} minutes
            </p>
            <button onClick={() => window.location.reload()} className="mt-6 text-sm text-blue-400 hover:underline">
              Create Another Link
            </button>
          </div>
        ) : (
          /* UPLOAD VIEW */
          <>
            {/* TABS */}
            <div className="flex bg-slate-700 rounded-lg p-1 mb-6">
              <button 
                onClick={() => setType('text')} 
                className={`flex-1 py-2 rounded-md transition ${type === 'text' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Text
              </button>
              <button 
                onClick={() => setType('file')} 
                className={`flex-1 py-2 rounded-md transition ${type === 'file' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                File
              </button>
            </div>

            {/* INPUTS */}
            <div className="mb-6">
              {type === 'text' ? (
                <textarea 
                  className="w-full h-40 bg-slate-900 border border-slate-700 rounded-lg p-3 focus:outline-none focus:border-blue-500 transition resize-none"
                  placeholder="Paste your secret text here..."
                  value={textData}
                  onChange={(e) => setTextData(e.target.value)}
                />
              ) : (
                <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:bg-slate-750 transition relative">
                  <input 
                    type="file" 
                    onChange={(e) => setFile(e.target.files[0])}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                  <p className="text-sm text-gray-300">
                    {file ? file.name : "Click or Drag file to upload"}
                  </p>
                </div>
              )}
            </div>

            {/* SETTINGS */}
            <div className="flex items-center justify-between mb-6">
              <label className="text-sm text-gray-400 flex items-center gap-2">
                <Clock size={16} /> Expires in:
              </label>
              <select 
                value={expiry} 
                onChange={(e) => setExpiry(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded px-3 py-1 text-sm focus:outline-none focus:border-blue-500"
              >
                <option value="5">5 Mins</option>
                <option value="10">10 Mins</option>
                <option value="60">1 Hour</option>
                <option value="1440">1 Day</option>
              </select>
            </div>

            <button 
              onClick={handleUpload}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Creating Link...' : 'Generate Secure Link'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// --- COMPONENT: VIEW PAGE ---
function ViewPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${API_BASE}/${id}`);
        setData(res.data);
      } catch (err) {
        setError('This link has expired or does not exist.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (error) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
      <AlertCircle size={64} className="text-red-500 mb-4" />
      <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
      <p className="text-gray-400">{error}</p>
      <a href="/" className="mt-6 px-4 py-2 bg-slate-800 rounded hover:bg-slate-700 transition">Go Home</a>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-800 p-8 rounded-xl shadow-2xl border border-slate-700">
        <h2 className="text-xl font-semibold mb-6 text-gray-300 border-b border-slate-700 pb-4">
          Shared Content
        </h2>

        {data.type === 'text' ? (
          <div className="relative">
            <pre className="bg-slate-900 p-4 rounded-lg overflow-x-auto text-sm font-mono text-gray-300 min-h-[150px]">
              {data.data}
            </pre>
            <button 
              onClick={() => { navigator.clipboard.writeText(data.data); toast.success('Copied!'); }}
              className="absolute top-2 right-2 p-2 bg-slate-800 hover:bg-slate-700 rounded transition"
            >
              <Copy size={16} />
            </button>
          </div>
        ) : (
          <div className="text-center py-10">
            <FileText size={48} className="mx-auto text-blue-400 mb-4" />
            <h3 className="text-lg font-medium mb-1">{data.filename}</h3>
            <p className="text-sm text-gray-500 mb-6">Ready for download</p>
            <a 
              href={data.data} 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 px-6 py-3 rounded-lg font-semibold transition"
            >
              <Download size={20} /> Download File
            </a>
          </div>
        )}
        
        <div className="mt-8 text-center">
            <a href="/" className="text-sm text-gray-500 hover:text-gray-300">Create your own link</a>
        </div>
      </div>
    </div>
  );
}

// --- MAIN APP ROUTER ---
export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" toastOptions={{ style: { background: '#334155', color: '#fff' } }} />
      <Routes>
        <Route path="/" element={<UploadPage />} />
        <Route path="/view/:id" element={<ViewPage />} />
      </Routes>
    </BrowserRouter>
  );
}