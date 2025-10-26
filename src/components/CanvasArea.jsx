import React, { useRef, useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectItem, updateItem, saveSnapshot } from "../store/shapesSlice";
import styles from "./CanvasArea.module.css";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const HANDLE_SIZE = 8;
const MIN_SIZE = 20;

export default function CanvasArea() {
  const dispatch = useDispatch();
  const items = useSelector((s) => s.shapes.items);
  const selectedId = useSelector((s) => s.shapes.selectedId);

  const canvasRef = useRef(null);
  const [dragState, setDragState] = useState(null);
  const [images, setImages] = useState({});

  // Load images
  useEffect(() => {
    items.forEach((item) => {
      if (item.type === "image" && item.src && !images[item.id]) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          setImages((prev) => ({ ...prev, [item.id]: img }));
        };
        img.src = item.src;
      }
    });
  }, [items, images]);

  // Get selected item
  const selectedItem = items.find((item) => item.id === selectedId);

  // Draw everything
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw all items
    items.forEach((item) => {
      if (item.type === "rect") {
        ctx.fillStyle = item.fill || "#CBD5E1";
        ctx.fillRect(item.x, item.y, item.width, item.height);

        // Draw border if selected
        if (item.id === selectedId) {
          ctx.strokeStyle = "#4F46E5";
          ctx.lineWidth = 2;
          ctx.strokeRect(item.x, item.y, item.width, item.height);
        }
      } else if (item.type === "image") {
        const img = images[item.id];
        if (img) {
          ctx.drawImage(img, item.x, item.y, item.width, item.height);

          // Draw border if selected
          if (item.id === selectedId) {
            ctx.strokeStyle = "#4F46E5";
            ctx.lineWidth = 2;
            ctx.strokeRect(item.x, item.y, item.width, item.height);
          }
        } else {
          // Draw placeholder
          ctx.fillStyle = "#E2E8F0";
          ctx.fillRect(item.x, item.y, item.width, item.height);
          ctx.strokeStyle = "#CBD5E1";
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(item.x, item.y, item.width, item.height);
          ctx.setLineDash([]);
        }
      }
    });

    // Draw resize handles if selected
    if (selectedItem) {
      const handles = [
        { x: selectedItem.x, y: selectedItem.y, cursor: "nw-resize" }, // top-left
        { x: selectedItem.x + selectedItem.width, y: selectedItem.y, cursor: "ne-resize" }, // top-right
        { x: selectedItem.x, y: selectedItem.y + selectedItem.height, cursor: "sw-resize" }, // bottom-left
        { x: selectedItem.x + selectedItem.width, y: selectedItem.y + selectedItem.height, cursor: "se-resize" }, // bottom-right
        { x: selectedItem.x + selectedItem.width / 2, y: selectedItem.y, cursor: "n-resize" }, // top-center
        { x: selectedItem.x + selectedItem.width / 2, y: selectedItem.y + selectedItem.height, cursor: "s-resize" }, // bottom-center
        { x: selectedItem.x, y: selectedItem.y + selectedItem.height / 2, cursor: "w-resize" }, // left-center
        { x: selectedItem.x + selectedItem.width, y: selectedItem.y + selectedItem.height / 2, cursor: "e-resize" }, // right-center
      ];

      handles.forEach((handle) => {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#4F46E5";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(handle.x, handle.y, HANDLE_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
  }, [items, selectedId, selectedItem, images]);

  // Redraw on changes
  useEffect(() => {
    draw();
  }, [draw]);

  // Check if click is on a handle
  const getHandleAtPoint = (x, y) => {
    if (!selectedItem) return null;

    const handles = [
      { name: "tl", x: selectedItem.x, y: selectedItem.y },
      { name: "tr", x: selectedItem.x + selectedItem.width, y: selectedItem.y },
      { name: "bl", x: selectedItem.x, y: selectedItem.y + selectedItem.height },
      { name: "br", x: selectedItem.x + selectedItem.width, y: selectedItem.y + selectedItem.height },
      { name: "t", x: selectedItem.x + selectedItem.width / 2, y: selectedItem.y },
      { name: "b", x: selectedItem.x + selectedItem.width / 2, y: selectedItem.y + selectedItem.height },
      { name: "l", x: selectedItem.x, y: selectedItem.y + selectedItem.height / 2 },
      { name: "r", x: selectedItem.x + selectedItem.width, y: selectedItem.y + selectedItem.height / 2 },
    ];

    for (const handle of handles) {
      const dist = Math.sqrt((x - handle.x) ** 2 + (y - handle.y) ** 2);
      if (dist <= HANDLE_SIZE) {
        return handle.name;
      }
    }
    return null;
  };

  // Check if click is on an item
  const getItemAtPoint = (x, y) => {
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      if (x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height) {
        return item;
      }
    }
    return null;
  };

  // Mouse down
  const handleMouseDown = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check for handle
    const handle = getHandleAtPoint(x, y);
    if (handle) {
      setDragState({ type: "resize", handle, startX: x, startY: y, originalItem: { ...selectedItem } });
      return;
    }

    // Check for item
    const item = getItemAtPoint(x, y);
    if (item) {
      dispatch(selectItem(item.id));
      setDragState({ type: "move", startX: x, startY: y, originalItem: { ...item } });
    } else {
      dispatch(selectItem(null));
    }
  };

  // Mouse move
  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!dragState) {
      // Update cursor
      const handle = getHandleAtPoint(x, y);
      if (handle) {
        const cursors = {
          tl: "nw-resize",
          tr: "ne-resize",
          bl: "sw-resize",
          br: "se-resize",
          t: "n-resize",
          b: "s-resize",
          l: "w-resize",
          r: "e-resize",
        };
        canvas.style.cursor = cursors[handle];
      } else if (getItemAtPoint(x, y)) {
        canvas.style.cursor = "move";
      } else {
        canvas.style.cursor = "default";
      }
      return;
    }

    const dx = x - dragState.startX;
    const dy = y - dragState.startY;

    if (dragState.type === "move") {
      // Move item
      let newX = dragState.originalItem.x + dx;
      let newY = dragState.originalItem.y + dy;

      // Constrain to canvas
      newX = Math.max(0, Math.min(newX, CANVAS_WIDTH - dragState.originalItem.width));
      newY = Math.max(0, Math.min(newY, CANVAS_HEIGHT - dragState.originalItem.height));

      dispatch(updateItem({
        id: dragState.originalItem.id,
        updates: { x: newX, y: newY },
      }));
    } else if (dragState.type === "resize") {
      // Resize item
      let newX = dragState.originalItem.x;
      let newY = dragState.originalItem.y;
      let newWidth = dragState.originalItem.width;
      let newHeight = dragState.originalItem.height;

      const handle = dragState.handle;

      if (handle.includes("l")) {
        newWidth = dragState.originalItem.width - dx;
        newX = dragState.originalItem.x + dx;
      } else if (handle.includes("r")) {
        newWidth = dragState.originalItem.width + dx;
      }

      if (handle.includes("t")) {
        newHeight = dragState.originalItem.height - dy;
        newY = dragState.originalItem.y + dy;
      } else if (handle.includes("b")) {
        newHeight = dragState.originalItem.height + dy;
      }

      // Enforce minimum size
      if (newWidth < MIN_SIZE) {
        if (handle.includes("l")) {
          newX = dragState.originalItem.x + dragState.originalItem.width - MIN_SIZE;
        }
        newWidth = MIN_SIZE;
      }
      if (newHeight < MIN_SIZE) {
        if (handle.includes("t")) {
          newY = dragState.originalItem.y + dragState.originalItem.height - MIN_SIZE;
        }
        newHeight = MIN_SIZE;
      }

      // Constrain to canvas
      newX = Math.max(0, newX);
      newY = Math.max(0, newY);
      newWidth = Math.min(newWidth, CANVAS_WIDTH - newX);
      newHeight = Math.min(newHeight, CANVAS_HEIGHT - newY);

      dispatch(updateItem({
        id: dragState.originalItem.id,
        updates: { x: newX, y: newY, width: newWidth, height: newHeight },
      }));
    }
  };

  // Mouse up
  const handleMouseUp = () => {
    if (dragState) {
      dispatch(saveSnapshot());
      setDragState(null);
    }
  };

  return (
    <div className={styles.wrapper}>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className={styles.stage}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}
