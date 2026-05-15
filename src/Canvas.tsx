import React, { useRef, useState, useCallback } from 'react';
import { Stage, Layer, Line, Rect, Circle, Text, Transformer, Group, Image as KonvaImage } from 'react-konva';
import Konva from 'konva';
import { DrawingElement, MediaElement, Point, ToolType } from './types';
import useImage from 'use-image';

interface CanvasProps {
  tool: ToolType;
  color: string;
  strokeWidth: number;
  elements: DrawingElement[];
  setElements: React.Dispatch<React.SetStateAction<DrawingElement[]>>;
  media: MediaElement[];
  setMedia: React.Dispatch<React.SetStateAction<MediaElement[]>>;
  zoom: number;
  setZoom: (z: number) => void;
  offset: Point;
  setOffset: (p: Point) => void;
}

const MediaImage = ({ element, onSelect, onChange }: { 
  element: MediaElement, 
  onSelect: () => void,
  onChange: (newAttrs: Partial<MediaElement>) => void 
}) => {
  const [img] = useImage(element.url);
  const shapeRef = useRef<Konva.Image>(null);

  return (
    <Group
      onClick={onSelect}
      onTap={onSelect}
      draggable
      x={element.x}
      y={element.y}
      onDragEnd={(e) => {
        onChange({ x: e.target.x(), y: e.target.y() });
      }}
    >
      <Rect
        width={element.width}
        height={element.height}
        fill="white"
        shadowBlur={5}
        shadowColor="rgba(0,0,0,0.1)"
        cornerRadius={4}
      />
      {img && (
        <KonvaImage
          ref={shapeRef}
          image={img}
          width={element.width}
          height={element.height}
          cornerRadius={4}
        />
      )}
    </Group>
  );
};

const Grid = ({ zoom, offset }: { zoom: number, offset: Point }) => {
  const size = 40;
  const opacity = Math.min(0.1, zoom * 0.1);
  
  // Basic grid - for efficiency we usually draw a pattern or just limited lines
  // Let's draw a few lines for effect
  return (
    <Group opacity={opacity}>
      {Array.from({ length: 100 }).map((_, i) => (
        <React.Fragment key={i}>
          <Line
            points={[i * size, -5000, i * size, 5000]}
            stroke="#000"
            strokeWidth={1 / zoom}
          />
          <Line
            points={[-5000, i * size, 5000, i * size]}
            stroke="#000"
            strokeWidth={1 / zoom}
          />
        </React.Fragment>
      ))}
    </Group>
  );
};

export default function Canvas({
  tool,
  color,
  strokeWidth,
  elements,
  setElements,
  media,
  setMedia,
  zoom,
  setZoom,
  offset,
  setOffset
}: CanvasProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const stageRef = useRef<Konva.Stage>(null);

  const handleMouseDown = (e: any) => {
    if (tool === 'select') {
      const clickedOnEmpty = e.target === e.target.getStage();
      if (clickedOnEmpty) {
        setSelectedId(null);
      }
      return;
    }

    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();
    const x = (pos.x - offset.x) / zoom;
    const y = (pos.y - offset.y) / zoom;

    if (tool === 'pen' || tool === 'highlighter') {
      const newElement: DrawingElement = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'line',
        points: [x, y],
        stroke: color,
        strokeWidth: tool === 'highlighter' ? strokeWidth * 2 : strokeWidth,
        opacity: tool === 'highlighter' ? 0.3 : 1,
      };
      setElements([...elements, newElement]);
    } else if (tool === 'rect') {
       const newElement: DrawingElement = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'rect',
        x,
        y,
        width: 0,
        height: 0,
        stroke: color,
        strokeWidth,
        opacity: 1,
      };
      setElements([...elements, newElement]);
    }
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing) return;

    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    const x = (pos.x - offset.x) / zoom;
    const y = (pos.y - offset.y) / zoom;

    const lastElement = elements[elements.length - 1];
    if (!lastElement) return;

    if (lastElement.type === 'line') {
      const newPoints = lastElement.points!.concat([x, y]);
      const updatedElement = { ...lastElement, points: newPoints };
      setElements(elements.slice(0, -1).concat([updatedElement]));
    } else if (lastElement.type === 'rect') {
      const updatedElement = { 
        ...lastElement, 
        width: x - lastElement.x!, 
        height: y - lastElement.y! 
      };
      setElements(elements.slice(0, -1).concat([updatedElement]));
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = stageRef.current;
    if (!stage) return;

    const oldScale = zoom;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const mousePointTo = {
      x: (pointer.x - offset.x) / oldScale,
      y: (pointer.y - offset.y) / oldScale,
    };

    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    const clampedScale = Math.min(Math.max(newScale, 0.1), 10);
    
    setZoom(clampedScale);
    setOffset({
      x: pointer.x - mousePointTo.x * clampedScale,
      y: pointer.y - mousePointTo.y * clampedScale,
    });
  };

  return (
    <div className="w-full h-full bg-[#f9fafb] overflow-hidden">
      <Stage
        width={window.innerWidth}
        height={window.innerHeight}
        ref={stageRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
        onWheel={handleWheel}
        scaleX={zoom}
        scaleY={zoom}
        x={offset.x}
        y={offset.y}
      >
        <Layer>
          {/* Background Grid */}
          <Grid zoom={zoom} offset={offset} />

          {elements.map((el) => {
            if (el.type === 'line') {
              return (
                <Line
                  key={el.id}
                  points={el.points}
                  stroke={el.stroke}
                  strokeWidth={el.strokeWidth}
                  tension={0.5}
                  lineCap="round"
                  lineJoin="round"
                  opacity={el.opacity}
                  globalCompositeOperation={
                    tool === 'eraser' ? 'destination-out' : 'source-over'
                  }
                />
              );
            }
            if (el.type === 'rect') {
              return (
                <Rect
                  key={el.id}
                  x={el.x}
                  y={el.y}
                  width={el.width}
                  height={el.height}
                  stroke={el.stroke}
                  strokeWidth={el.strokeWidth}
                />
              );
            }
            return null;
          })}

          {media.map((m) => (
             <MediaImage
              key={m.id}
              element={m}
              onSelect={() => setSelectedId(m.id)}
              onChange={(newAttrs) => {
                const updated = media.map((item) => 
                  item.id === m.id ? { ...item, ...newAttrs } : item
                );
                setMedia(updated);
              }}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}
