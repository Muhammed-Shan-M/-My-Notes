import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store';
import { API_URL } from '../components/NetworkListener';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';

export default function Home() {
  const router = useRouter();
  const { state, dispatch } = useAppStore();
  const { folders } = state;
  const [modalVisible, setModalVisible] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [folderDesc, setFolderDesc] = useState('');
  const [loading, setLoading] = useState(true);

  const { width } = useWindowDimensions();
  const numCols = width >= 1024 ? 3 : (width >= 768 ? 2 : 1);

  useEffect(() => {
    fetchFolders();
  }, []);

  const fetchFolders = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const response = await fetch(`${API_URL}/folders`, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (response.ok) {
        const data = await response.json();
        dispatch({ type: 'SET_FOLDERS', payload: data.folders });
      }
    } catch (e) {
      console.log('Failed to fetch folders, using cache', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFolder = () => {
    if (!folderName.trim()) return;
    
    const newFolder = {
      _id: Date.now().toString(),
      name: folderName,
      description: folderDesc,
      createdAt: new Date().toISOString()
    };
    
    dispatch({ type: 'ADD_FOLDER_OPTIMISTIC', payload: newFolder });
    
    dispatch({
      type: 'ENQUEUE_TASK',
      payload: {
        id: Date.now().toString() + Math.random().toString(),
        type: 'ADD_FOLDER',
        payload: { name: folderName, description: folderDesc }
      }
    });

    setFolderName('');
    setFolderDesc('');
    setModalVisible(false);
  };

  const handleDeleteFolder = (id: string) => {
    dispatch({ type: 'DELETE_FOLDER_OPTIMISTIC', payload: id });
    dispatch({
      type: 'ENQUEUE_TASK',
      payload: {
        id: Date.now().toString() + Math.random().toString(),
        type: 'DELETE_FOLDER',
        payload: id
      }
    });
  };

  const renderFolder = ({ item }: { item: any }) => (
    <View style={[styles.folderCardWrapper, { flex: 1 / numCols }]}>
      <View style={styles.folderCard}>
        <TouchableOpacity 
          style={styles.folderContent}
          activeOpacity={0.8}
          onPress={() => router.push(`/folder/${item._id}`)}
        >
          <Text style={styles.folderName}>{item.name}</Text>
          {item.description ? <Text style={styles.folderDesc}>{item.description}</Text> : null}
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.deleteBtn} 
          onPress={() => handleDeleteFolder(item._id)}
        >
          <FontAwesome5 name="trash" size={18} color="#a0a0a0" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading && folders.length === 0 ? (
        <ActivityIndicator size="large" color="#4e8dff" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          key={numCols}
          data={folders}
          keyExtractor={(item) => item._id}
          renderItem={renderFolder}
          contentContainerStyle={styles.listContent}
          numColumns={numCols}
          columnWrapperStyle={numCols > 1 ? styles.row : undefined}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No folders yet. Create your first one!</Text>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent={true} animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Folder</Text>
            <TextInput
              style={styles.input}
              placeholder="Folder Name"
              placeholderTextColor="#888"
              value={folderName}
              onChangeText={setFolderName}
            />
            <TextInput
              style={styles.input}
              placeholder="Description (Optional)"
              placeholderTextColor="#888"
              value={folderDesc}
              onChangeText={setFolderDesc}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.btnCancel} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={handleAddFolder}>
                <Text style={styles.btnPrimaryText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  listContent: {
    padding: 12,
  },
  row: {
    justifyContent: 'flex-start',
  },
  folderCardWrapper: {
    padding: 8,
  },
  folderCard: {
    backgroundColor: '#1e1e1e',
    flex: 1,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    minHeight: 120,
    flexDirection: 'row',
  },
  folderContent: {
    flex: 1,
    padding: 20,
  },
  folderName: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  folderDesc: {
    color: '#a0a0a0',
    fontSize: 14,
  },
  deleteBtn: {
    padding: 16,
    justifyContent: 'flex-start',
  },
  deleteText: {
    color: '#ff4e4e',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#4e8dff',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#4e8dff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  fabIcon: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '300',
    marginTop: -4,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1e1e1e',
    width: '100%',
    borderRadius: 20,
    padding: 24,
    maxWidth: 500,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    color: '#fff',
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  btnCancel: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  btnCancelText: {
    color: '#a0a0a0',
    fontSize: 16,
    fontWeight: 'bold',
  },
  btnPrimary: {
    backgroundColor: '#4e8dff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginLeft: 10,
  },
  btnPrimaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
