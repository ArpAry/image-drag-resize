import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  selectedId: null,
  history: [],
  historyIndex: -1,
};

const saveHistory = (state) => {
  const snapshot = { items: JSON.parse(JSON.stringify(state.items)), selectedId: state.selectedId };
  state.history = state.history.slice(0, state.historyIndex + 1);
  state.history.push(snapshot);
  if (state.history.length > 50) state.history.shift();
  else state.historyIndex++;
};

const shapesSlice = createSlice({
  name: "shapes",
  initialState,
  reducers: {
    addRectangle: {
      reducer(state, action) {
        saveHistory(state);
        state.items.push(action.payload);
        state.selectedId = action.payload.id;
      },
      prepare(partial = {}) {
        const id = nanoid();
        const name = partial.name || `Rectangle ${id.slice(0, 4)}`;
        
        // Generate a unique color if not provided
        const colors = [
          "#4F46E5", // Indigo
          "#EC4899", // Pink
          "#10B981", // Green
          "#F59E0B", // Amber
          "#8B5CF6", // Purple
          "#EF4444", // Red
          "#06B6D4", // Cyan
          "#F97316", // Orange
          "#14B8A6", // Teal
          "#6366F1", // Indigo light
          "#A855F7", // Purple light
          "#F43F5E", // Rose
        ];
        
        const randomColor = partial.fill || colors[Math.floor(Math.random() * colors.length)];
        
        return {
          payload: {
            id,
            type: "rect",
            name,
            x: partial.x ?? 50,
            y: partial.y ?? 50,
            width: partial.width ?? 150,
            height: partial.height ?? 100,
            fill: randomColor,
            rotation: 0,
          },
        };
      },
    },
    addImage: {
      reducer(state, action) {
        saveHistory(state);
        state.items.push(action.payload);
        state.selectedId = action.payload.id;
      },
      prepare({ src, width = 200, height = 150, name }) {
        const id = nanoid();
        return {
          payload: {
            id,
            type: "image",
            name: name || `Image ${id.slice(0, 4)}`,
            x: 60,
            y: 60,
            width,
            height,
            src,
            rotation: 0,
          },
        };
      },
    },
    updateItem(state, action) {
      const { id, updates } = action.payload;
      const item = state.items.find((it) => it.id === id);
      if (item) {
        Object.assign(item, updates);
      }
    },
    selectItem(state, action) {
      state.selectedId = action.payload ?? null;
    },
    deleteSelected(state) {
      if (!state.selectedId) return;
      saveHistory(state);
      state.items = state.items.filter((it) => it.id !== state.selectedId);
      state.selectedId = null;
    },
    clearAll(state) {
      saveHistory(state);
      state.items = [];
      state.selectedId = null;
    },
    undo(state) {
      if (state.historyIndex > 0) {
        state.historyIndex--;
        const snapshot = state.history[state.historyIndex];
        state.items = JSON.parse(JSON.stringify(snapshot.items));
        state.selectedId = snapshot.selectedId;
      }
    },
    redo(state) {
      if (state.historyIndex < state.history.length - 1) {
        state.historyIndex++;
        const snapshot = state.history[state.historyIndex];
        state.items = JSON.parse(JSON.stringify(snapshot.items));
        state.selectedId = snapshot.selectedId;
      }
    },
    saveSnapshot(state) {
      saveHistory(state);
    },
  },
});

export const {
  addRectangle,
  addImage,
  updateItem,
  selectItem,
  deleteSelected,
  clearAll,
  undo,
  redo,
  saveSnapshot,
} = shapesSlice.actions;

export default shapesSlice.reducer;


