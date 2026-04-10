
"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { RotateCcw, Palette } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";

interface CanvasProps {
  guideText: string;
  onClear?: () => void;
}

const COLORS = [
  "#76E01A", // Primary Green
  "#ECF87C", // Accent Yellow
  "#3B82F6", // Blue
  "#EF4444", // Red
  "#8B5CF6", // Purple
  "#F59E0B", // Orange
];

export function Canvas({ guideText, onClear }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);
  const [brushColor, setBrushColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(12);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width || canvas.height !== rect.height) {
        canvas.width = rect.width;
        canvas.height = rect.height;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.strokeStyle = brushColor;
        context.lineWidth = brushSize;
      }
    };

    handleResize();
    setCtx(context);

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (ctx) {
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
    }
  }, [brushColor, brushSize, ctx]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!ctx) return;
    setIsDrawing(true);
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !ctx) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const clearCanvas = () => {
    if (!ctx || !canvasRef.current) return;
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    onClear?.();
  };

  return (
    <div className="relative w-full aspect-square max-w-md mx-auto bg-white rounded-3xl shadow-inner border-4 border-dashed border-primary/20 overflow-hidden cursor-crosshair">
      {/* Guide Background */}
      <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none opacity-10">
        <span className="text-[15rem] font-bold text-primary font-body">{guideText}</span>
      </div>

      <canvas
        ref={canvasRef}
        className="relative z-10 w-full h-full touch-none"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />

      <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full h-12 w-12 shadow-md bg-white border-2 border-primary/20 hover:bg-muted"
            >
              <Palette className="h-6 w-6" style={{ color: brushColor }} />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-4 rounded-3xl" align="end" side="top">
            <div className="space-y-4">
              <div>
                <p className="text-sm font-bold mb-3">Brush Color</p>
                <div className="grid grid-cols-3 gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setBrushColor(c)}
                      className={`h-10 w-full rounded-xl transition-transform hover:scale-110 ${brushColor === c ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-bold mb-2">Brush Size</p>
                <Slider
                  value={[brushSize]}
                  onValueChange={(v) => setBrushSize(v[0])}
                  min={4}
                  max={30}
                  step={2}
                  className="py-4"
                />
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Button
          variant="secondary"
          size="icon"
          onClick={clearCanvas}
          className="rounded-full h-12 w-12 shadow-md bg-secondary text-secondary-foreground"
        >
          <RotateCcw className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
