import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppStore } from '../store';
import { Platform } from 'react-native';

export const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';

export default function NetworkListener() {
  const { state, dispatch } = useAppStore();

  useEffect(() => {
    let isProcessing = false;
    const processQueue = async () => {
      // Don't process if no items are waiting
      if (state.queue.length === 0 || isProcessing) return;
      isProcessing = true;
      
      console.log('Processing offline queue... Tasks:', state.queue.length);
      for (const task of state.queue) {
        try {
          let endpoint = '';
          let method = 'POST';
          if (task.type === 'ADD_FOLDER') endpoint = '/folders';
          else if (task.type === 'ADD_LINK') endpoint = '/links';
          else if (task.type === 'DELETE_FOLDER') { endpoint = `/folders/${task.payload}`; method = 'DELETE'; }
          else if (task.type === 'DELETE_LINK') { endpoint = `/links/${task.payload}`; method = 'DELETE'; }

          const options: any = { method };
          if (method !== 'DELETE') {
             options.headers = { 'Content-Type': 'application/json' };
             options.body = JSON.stringify(task.payload);
          }

          const response = await fetch(`${API_URL}${endpoint}`, options);
          if (response.ok) {
            console.log('Task processed successfully', task.type);
            dispatch({ type: 'DEQUEUE_TASK', payload: task.id });
          }
        } catch (e) {
          console.log('Task failed to sync, keeping in queue', e);
        }
      }
      isProcessing = false;
    };

    const unsubscribe = NetInfo.addEventListener(netState => {
      if (netState.isConnected) {
        processQueue();
      }
    });

    NetInfo.fetch().then(netState => {
      if (netState.isConnected) processQueue();
    });

    return () => unsubscribe();
  }, [state.queue]); // listen for queue dynamically

  return null; // pure logic wrapper, no UI output
}
