export interface Folder {
  _id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface Link {
  _id: string;
  folderId: string;
  url: string;
  title: string;
  description?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface OfflineTask {
  id: string;
  type: 'ADD_FOLDER' | 'ADD_LINK' | 'DELETE_FOLDER' | 'DELETE_LINK';
  payload: any;
}

export interface RootState {
  folders: Folder[];
  links: Link[];
  queue: OfflineTask[];
}

export type RootAction =
  | { type: 'SET_FOLDERS'; payload: Folder[] }
  | { type: 'SET_LINKS'; payload: Link[] }
  | { type: 'ADD_FOLDER_OPTIMISTIC'; payload: Folder }
  | { type: 'ADD_LINK_OPTIMISTIC'; payload: Link }
  | { type: 'ENQUEUE_TASK'; payload: OfflineTask }
  | { type: 'DEQUEUE_TASK'; payload: string } 
  | { type: 'CLEAR_QUEUE' }
  | { type: 'HYDRATE_STATE'; payload: RootState }
  | { type: 'MERGE_FOLDER_LINKS'; payload: { folderId: string; links: Link[] } }
  | { type: 'DELETE_FOLDER_OPTIMISTIC'; payload: string }
  | { type: 'DELETE_LINK_OPTIMISTIC'; payload: string };
