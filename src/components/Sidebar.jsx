import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectItem } from "../store/shapesSlice";
import styles from "./Sidebar.module.css";

export default function Sidebar() {
  const items = useSelector((s) => s.shapes.items);
  const selectedId = useSelector((s) => s.shapes.selectedId);
  const dispatch = useDispatch();

  return (
    <aside className={styles.sidebar}>
      <h3 className={styles.title}>
        <span className={styles.titleIcon}>📋</span>
        Elements
      </h3>
      {items.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🎨</div>
          <div>No elements yet</div>
          <div style={{ fontSize: '12px', marginTop: '8px' }}>Add a rectangle or image to get started</div>
        </div>
      ) : (
        <ul className={styles.list}>
          {items.map((it, idx) => (
            <li
              key={it.id}
              className={`${styles.item} ${selectedId === it.id ? styles.selected : ""}`}
              onClick={() => dispatch(selectItem(it.id))}
            >
              <div className={styles.itemHeader}>
                <span className={styles.badge}>{it.type === "rect" ? "rect" : "img"}</span>
                <span className={styles.name}>{it.name}</span>
              </div>
              <div className={styles.meta}>
                #{idx + 1} • x:{Math.round(it.x)} y:{Math.round(it.y)} w:{Math.round(it.width)} h:{Math.round(it.height)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}


