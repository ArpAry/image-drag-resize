import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addRectangle, addImage, deleteSelected, undo, redo } from "../store/shapesSlice";
import styles from "./Controls.module.css";

export default function Controls() {
  const dispatch = useDispatch();
  const selectedId = useSelector((s) => s.shapes.selectedId);
  const canUndo = useSelector((s) => s.shapes.historyIndex > 0);
  const canRedo = useSelector((s) => s.shapes.history && s.shapes.historyIndex < s.shapes.history.length - 1);
  
  const fileInputRef = useRef(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  const onAddRect = () => dispatch(addRectangle({}));

  const onPickImage = () => fileInputRef.current?.click();

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      e.target.value = '';
      return;
    }
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > 8) {
      alert('Image too large. Please choose a file under 8MB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result;
      dispatch(addImage({ src }));
      e.target.value = "";
    };
    reader.readAsDataURL(file);
  };

  const onAddImageUrl = () => {
    if (!imageUrl.trim()) return;
    dispatch(addImage({ src: imageUrl }));
    setImageUrl("");
    setShowUrlInput(false);
  };

  const onDelete = () => {
    if (!selectedId) return;
    dispatch(deleteSelected());
  };

  return (
    <div className={styles.controls}>
      <div className={styles.toolbar}>
        <button className={styles.btnPrimary} onClick={onAddRect} title="Add Rectangle">
          <span className={styles.icon}>◼</span> Rectangle
        </button>
        <button className={styles.btn} onClick={onPickImage} title="Upload Image">
          <span className={styles.icon}>🖼</span> Upload
        </button>
        <button className={styles.btn} onClick={() => setShowUrlInput(!showUrlInput)} title="Add Image from URL">
          <span className={styles.icon}>🔗</span> URL
        </button>
        <div className={styles.divider}></div>
        <button className={styles.btn} onClick={() => dispatch(undo())} disabled={!canUndo} title="Undo (Ctrl+Z)">
          <span className={styles.icon}>↶</span> Undo
        </button>
        <button className={styles.btn} onClick={() => dispatch(redo())} disabled={!canRedo} title="Redo (Ctrl+Y)">
          <span className={styles.icon}>↷</span> Redo
        </button>
        <div className={styles.divider}></div>
        <button className={styles.btnDanger} onClick={onDelete} disabled={!selectedId} title="Delete (Del)">
          <span className={styles.icon}>🗑</span> Delete
        </button>
      </div>
      
      {showUrlInput && (
        <div className={styles.urlInput}>
          <input
            type="text"
            placeholder="Enter image URL..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onAddImageUrl()}
            className={styles.input}
          />
          <button className={styles.btnPrimary} onClick={onAddImageUrl}>Add</button>
          <button className={styles.btn} onClick={() => setShowUrlInput(false)}>Cancel</button>
        </div>
      )}
      
      <input ref={fileInputRef} className={styles.hidden} type="file" accept="image/*" onChange={onFileChange} />
    </div>
  );
}


