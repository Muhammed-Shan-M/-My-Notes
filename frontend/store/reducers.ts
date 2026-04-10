import { RootState, RootAction } from './types';

export const initialState: RootState = {
  folders: [],
  links: [],
  queue: [],
};

export const rootReducer = (state: RootState, action: RootAction): RootState => {
  switch (action.type) {
    case 'HYDRATE_STATE':
      return { ...action.payload };
    case 'SET_FOLDERS':
      return { ...state, folders: action.payload };
    case 'SET_LINKS':
      return { ...state, links: action.payload };
    case 'ADD_FOLDER_OPTIMISTIC':
      return {
        ...state,
        folders: state.folders.find(f => f._id === action.payload._id)
          ? state.folders
          : [action.payload, ...state.folders],
      };
    case 'ADD_LINK_OPTIMISTIC':
      return {
        ...state,
        links: state.links.find(l => l._id === action.payload._id)
          ? state.links
          : [action.payload, ...state.links],
      };
    case 'ENQUEUE_TASK':
      return { ...state, queue: [...state.queue, action.payload] };
    case 'DEQUEUE_TASK':
      return { ...state, queue: state.queue.filter(t => t.id !== action.payload) };
    case 'CLEAR_QUEUE':
      return { ...state, queue: [] };
    case 'MERGE_FOLDER_LINKS':
      const otherLinks = state.links.filter(l => l.folderId !== action.payload.folderId);
      return { ...state, links: [...otherLinks, ...action.payload.links] };
    case 'DELETE_FOLDER_OPTIMISTIC':
      return { ...state, folders: state.folders.filter(f => f._id !== action.payload) };
    case 'DELETE_LINK_OPTIMISTIC':
      return { ...state, links: state.links.filter(l => l._id !== action.payload) };
    default:
      return state;
  }
};
