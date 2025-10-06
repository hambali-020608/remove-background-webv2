'use client'
import {
  Upload,
  Download,
  ImageIcon,
  Sparkles,
  Loader2,
  X,
  Check,
  Palette,
  Image as ImagePlusIcon
} from 'lucide-react'
import Image from 'next/image';
import { useState, useRef } from 'react';


export default function App() {
  const [file, setFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [useCustomBg, setUseCustomBg] = useState(false);
  const canvasRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setUploadResult(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      setFile(droppedFile);
      setPreviewUrl(URL.createObjectURL(droppedFile));
      setUploadResult(null);
    }
  };

  const handleSubmit = async (e) => {
    setIsLoading(true);
    e.preventDefault();
    try{
      const formData = new FormData();
      formData.append('file', file);
      
      console.log(file)
    const res = await fetch('/api/remove-bg', {
      method: 'POST',
      body: formData,
    })

    const data = await res.json();
    setUploadResult(data);

    console.log('Upload berhasil:', data);
    }catch(err){
      setIsLoading(false)
      console.error(err)
    }
    finally{
      setIsLoading(false)
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreviewUrl(null);
    setUploadResult(null);
    setBackgroundColor('#ffffff');
    setBackgroundImage(null);
    setUseCustomBg(false);
  };

  const handleBgImageChange = (e) => {
    const bgFile = e.target.files[0];
    if (bgFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setBackgroundImage(event.target.result);
        setUseCustomBg(true);
      };
      reader.readAsDataURL(bgFile);
    }
  };

  const downloadImage = async () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = uploadResult.cutout;
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw background
      if (useCustomBg && backgroundImage) {
        const bgImg = new window.Image();
        bgImg.src = backgroundImage;
        bgImg.onload = () => {
          ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          downloadCanvas(canvas);
        };
      } else {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        downloadCanvas(canvas);
      }
    };
  };

  const downloadCanvas = (canvas) => {
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `background-removed-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const presetColors = [
    { name: 'Putih', color: '#ffffff' },
    { name: 'Hitam', color: '#000000' },
    { name: 'Merah', color: '#ef4444' },
    { name: 'Biru', color: '#3b82f6' },
    { name: 'Hijau', color: '#10b981' },
    { name: 'Kuning', color: '#fbbf24' },
    { name: 'Ungu', color: '#a855f7' },
    { name: 'Pink', color: '#ec4899' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-600 rounded-2xl mb-4 shadow-lg shadow-purple-500/50">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-3 bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">
            Background Remover
          </h1>
          <p className="text-slate-400 text-lg">
            Hapus background gambar dengan AI dalam hitungan detik
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {!uploadResult ? (
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-slate-800/50 shadow-2xl p-8">
              <div onSubmit={handleSubmit}>
                {/* Upload Area */}
                <div
                  className={`relative border-2 border-dashed rounded-2xl transition-all duration-300 ${
                    isDragging
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-slate-700 hover:border-purple-500/50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />

                  {!previewUrl ? (
                    <label
                      htmlFor="file-upload"
                      className="flex flex-col items-center justify-center py-16 cursor-pointer"
                    >
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-500/20 to-violet-600/20 rounded-full flex items-center justify-center mb-4">
                        <Upload className="w-10 h-10 text-purple-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-2">
                        Upload Gambar
                      </h3>
                      <p className="text-slate-400 mb-1">
                        Klik untuk memilih atau drag & drop
                      </p>
                      <p className="text-slate-500 text-sm">
                        PNG, JPG, WEBP (Max 10MB)
                      </p>
                    </label>
                  ) : (
                    <div className="p-4">
                      <div className="relative group">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="w-full h-auto max-h-96 object-contain rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={handleReset}
                          className="absolute top-4 right-4 bg-slate-900/90 hover:bg-red-600 text-white p-2 rounded-full transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="mt-4 flex items-center gap-3 text-sm">
                        <ImageIcon className="w-5 h-5 text-purple-400" />
                        <span className="text-slate-300">{file?.name}</span>
                        <Check className="w-5 h-5 text-green-400 ml-auto" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                {file && (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="w-full mt-6 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 disabled:from-slate-700 disabled:to-slate-700 text-white font-semibold py-4 rounded-xl transition-all duration-300 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 disabled:shadow-none flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Hapus Background
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Background Editor */}
              <div className="bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-purple-800/50 shadow-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Palette className="w-5 h-5 text-purple-400" />
                  <h3 className="text-white font-semibold">Edit Background</h3>
                </div>

                <div className="space-y-4">
                  {/* Color Selector */}
                  <div>
                    <label className="text-slate-300 text-sm mb-2 block">Pilih Warna</label>
                    <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                      {presetColors.map((preset) => (
                        <button
                          key={preset.color}
                          onClick={() => {
                            setBackgroundColor(preset.color);
                            setUseCustomBg(false);
                          }}
                          className={`h-12 rounded-lg border-2 transition-all ${
                            backgroundColor === preset.color && !useCustomBg
                              ? 'border-purple-500 scale-110'
                              : 'border-slate-700 hover:border-purple-400'
                          }`}
                          style={{ backgroundColor: preset.color }}
                          title={preset.name}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Custom Color */}
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="text-slate-300 text-sm mb-2 block">Warna Custom</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={backgroundColor}
                          onChange={(e) => {
                            setBackgroundColor(e.target.value);
                            setUseCustomBg(false);
                          }}
                          className="w-16 h-12 rounded-lg cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={backgroundColor}
                          onChange={(e) => {
                            setBackgroundColor(e.target.value);
                            setUseCustomBg(false);
                          }}
                          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 text-white focus:border-purple-500 focus:outline-none"
                          placeholder="#ffffff"
                        />
                      </div>
                    </div>

                    {/* Upload Background Image */}
                    <div className="flex-1">
                      <label className="text-slate-300 text-sm mb-2 block">Upload Gambar Background</label>
                      <label className="flex items-center justify-center h-12 bg-slate-800 border border-slate-700 rounded-lg cursor-pointer hover:border-purple-500 transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleBgImageChange}
                          className="hidden"
                        />
                        <ImagePlusIcon className="w-5 h-5 text-purple-400 mr-2" />
                        <span className="text-slate-300 text-sm">
                          {useCustomBg ? 'Ganti Gambar' : 'Pilih Gambar'}
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Result Cards */}
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Result with Custom Background */}
                <div className="bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-purple-800/50 shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-900 to-violet-900 px-6 py-4 border-b border-purple-700/50">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-purple-400" />
                      Hasil dengan Background Baru
                    </h3>
                  </div>
                  <div 
                    className="p-6 relative"
                    style={{
                      backgroundColor: useCustomBg ? 'transparent' : backgroundColor,
                      backgroundImage: useCustomBg ? `url(${backgroundImage})` : 'none',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  >
                    <img
                      ref={canvasRef}
                      src={uploadResult.cutout}
                      alt="Result"
                      className="w-full h-auto rounded-xl shadow-lg"
                    />
                  </div>
                </div>
                {/* Original */}
                <div className="bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-slate-800/50 shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4 border-b border-slate-700/50">
                    <h3 className="text-white font-semibold flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-slate-400" />
                      Gambar Original
                    </h3>
                  </div>
                  <div className="p-6">
                    {console.log('result',uploadResult)}
                    <img
                      src={uploadResult.original}
                      alt="Original"
                      className="w-full h-auto rounded-xl shadow-lg"
                    />
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleReset}
                  className="flex-1 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-white font-semibold py-4 rounded-xl transition-all duration-300"
                >
                  Upload Gambar Baru
                </button>
                <button
                  onClick={downloadImage}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-semibold py-4 rounded-xl transition-all duration-300 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Download Hasil
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-16">
          <div className="bg-slate-900/30 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-white font-semibold mb-2">AI Powered</h3>
            <p className="text-slate-400 text-sm">Teknologi AI terkini untuk hasil terbaik</p>
          </div>
          <div className="bg-slate-900/30 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Palette className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-white font-semibold mb-2">Custom Background</h3>
            <p className="text-slate-400 text-sm">Ganti background dengan warna atau gambar apapun</p>
          </div>
          <div className="bg-slate-900/30 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-6 text-center">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Download className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-white font-semibold mb-2">Kualitas Tinggi</h3>
            <p className="text-slate-400 text-sm">Download hasil dengan kualitas original</p>
          </div>
        </div>
      </div>
    </div>
  );
}