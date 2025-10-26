import { configureStore } from "@reduxjs/toolkit";
import shapesReducer from "./shapesSlice";
import { loadState, saveState } from "./localStorage";

const preloaded = loadState();

// Ensure the preloaded state has the new history fields
const initialState = preloaded ? {
  shapes: {
    items: preloaded.shapes?.items || [],
    selectedId: preloaded.shapes?.selectedId || null,
    history: preloaded.shapes?.history || [],
    historyIndex: preloaded.shapes?.historyIndex ?? -1,
  }
} : undefined;

export const store = configureStore({
  reducer: {
    shapes: shapesReducer,
  },
  preloadedState: initialState,
});

store.subscribe(() => {
  const state = store.getState();
  saveState({ shapes: state.shapes });
});

export function getStore() {
  return store;
}


