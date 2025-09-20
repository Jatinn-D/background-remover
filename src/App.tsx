import { useState, useRef, useCallback } from 'react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Slider } from './components/ui/slider';
import { Upload, Download, RotateCcw } from 'lucide-react';

export default function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [tolerance, setTolerance] = useState([30]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setOriginalImage(result);
        setProcessedImage(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const removeBackground = useCallback(async () => {
    if (!originalImage || !canvasRef.current) return;
    
    setIsProcessing(true);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Set canvas size to match image
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Draw original image
      ctx.drawImage(img, 0, 0);
      
      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Sample background color from corners
      const corners = [
        { x: 0, y: 0 },
        { x: canvas.width - 1, y: 0 },
        { x: 0, y: canvas.height - 1 },
        { x: canvas.width - 1, y: canvas.height - 1 }
      ];
      
      const bgColors = corners.map(corner => {
        const index = (corner.y * canvas.width + corner.x) * 4;
        return {
          r: data[index],
          g: data[index + 1],
          b: data[index + 2]
        };
      });
      
      // Calculate average background color
      const avgBgColor = {
        r: Math.round(bgColors.reduce((sum, color) => sum + color.r, 0) / bgColors.length),
        g: Math.round(bgColors.reduce((sum, color) => sum + color.g, 0) / bgColors.length),
        b: Math.round(bgColors.reduce((sum, color) => sum + color.b, 0) / bgColors.length)
      };
      
      // Remove background
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        // Calculate color difference
        const diff = Math.sqrt(
          Math.pow(r - avgBgColor.r, 2) +
          Math.pow(g - avgBgColor.g, 2) +
          Math.pow(b - avgBgColor.b, 2)
        );
        
        // If color is similar to background, make it transparent
        if (diff < tolerance[0]) {
          data[i + 3] = 0; // Set alpha to 0 (transparent)
        }
      }
      
      // Put modified image data back
      ctx.putImageData(imageData, 0, 0);
      
      // Convert to base64
      const processedDataUrl = canvas.toDataURL('image/png');
      setProcessedImage(processedDataUrl);
      setIsProcessing(false);
    };
    
    img.src = originalImage;
  }, [originalImage, tolerance]);

  const downloadImage = useCallback(() => {
    if (!processedImage) return;
    
    const link = document.createElement('a');
    link.download = 'background-removed.png';
    link.href = processedImage;
    link.click();
  }, [processedImage]);

  const reset = useCallback(() => {
    setOriginalImage(null);
    setProcessedImage(null);
    setTolerance([30]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Background Remover
          </h1>
          <p className="text-gray-600">
            Upload an image and automatically remove its background using smart detection
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Section */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Image
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Click to upload an image</p>
                <p className="text-sm text-gray-400 mt-2">PNG, JPG, JPEG supported</p>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                aria-label="Upload image"  
              />

              {originalImage && (
                <div className="space-y-4">
                  <div>
                    <label className="block mb-2">
                      Background Removal Sensitivity: {tolerance[0]}
                    </label>
                    <Slider
                      value={tolerance}
                      onValueChange={setTolerance}
                      max={100}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Higher values remove more similar colors
                    </p>
                  </div>

                  <Button 
                    onClick={removeBackground} 
                    disabled={isProcessing}
                    className="w-full"
                  >
                    {isProcessing ? 'Processing...' : 'Remove Background'}
                  </Button>

                  {processedImage && (
                    <div className="flex gap-2">
                      <Button onClick={downloadImage} variant="outline" className="flex-1">
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                      <Button onClick={reset} variant="outline">
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="lg:col-span-2 space-y-6">
            {originalImage && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Original</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative">
                      <img
                        src={originalImage}
                        alt="Original"
                        className="w-full h-auto rounded-lg border"
                      />
                    </div>
                  </CardContent>
                </Card>

                {processedImage && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Background Removed</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div 
                        className="relative rounded-lg border overflow-hidden"
                        style={{
                          background: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
                          backgroundSize: '20px 20px',
                          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                        }}
                      >
                        <img
                          src={processedImage}
                          alt="Background Removed"
                          className="w-full h-auto"
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {!originalImage && (
              <Card>
                <CardContent className="text-center py-16">
                  <Upload className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">Upload an image to get started</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Hidden canvas for processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}


