import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, ActivityIndicator, Image, Linking, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAppStore } from '../../store';
import { API_URL } from '../../components/NetworkListener';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';

export default function FolderView() {
  const { id } = useLocalSearchParams();
  const { state, dispatch } = useAppStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [loading, setLoading] = useState(true);

  const { width } = useWindowDimensions();
  const numCols = width >= 1024 ? 3 : (width >= 768 ? 2 : 1);

  const folderLinks = state.links.filter(l => l.folderId === id);

  useEffect(() => {
    fetchLinks();
  }, [id]);

  const fetchLinks = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const response = await fetch(`${API_URL}/links?folderId=${id}`, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (response.ok) {
        const data = await response.json();
        dispatch({ type: 'MERGE_FOLDER_LINKS', payload: { folderId: id as string, links: data.links } });
      }
    } catch (e) {
      console.log('Failed to fetch links, using cache', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLink = () => {
    if (!urlInput.trim()) return;
    
    let validUrl = urlInput;
    if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://')) {
        validUrl = 'https://' + validUrl;
    }

    const newLink = {
      _id: Date.now().toString(),
      folderId: id as string,
      url: validUrl,
      title: validUrl, 
      description: descInput,
      imageUrl: `https://www.google.com/s2/favicons?domain=${validUrl}&sz=128`, 
      createdAt: new Date().toISOString()
    };
    
    dispatch({ type: 'ADD_LINK_OPTIMISTIC', payload: newLink });
    
    dispatch({
      type: 'ENQUEUE_TASK',
      payload: {
        id: Date.now().toString() + Math.random().toString(),
        type: 'ADD_LINK',
        payload: { folderId: id, url: validUrl, description: descInput }
      }
    });

    setUrlInput('');
    setDescInput('');
    setModalVisible(false);
  };

  const handleDeleteLink = (linkId: string) => {
    dispatch({ type: 'DELETE_LINK_OPTIMISTIC', payload: linkId });
    dispatch({
      type: 'ENQUEUE_TASK',
      payload: {
        id: Date.now().toString() + Math.random().toString(),
        type: 'DELETE_LINK',
        payload: linkId
      }
    });
  };

  const renderLink = ({ item }: { item: any }) => {
    // If the database scraper failed to save an image, or it's currently stuck in queue offline, natively generate the HD icon on render!
    const displayImage = item.imageUrl || `https://www.google.com/s2/favicons?domain=${item.url}&sz=128`;

    return (
      <View style={[styles.linkWrapper, { flex: 1 / numCols }]}>
        <View style={styles.linkCard}>
          <TouchableOpacity 
            style={styles.linkTouch} 
            activeOpacity={0.8}
            onPress={() => Linking.openURL(item.url)}
          >
            {displayImage ? (
              <Image source={{ uri: displayImage }} style={styles.linkImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.imagePlaceholderText}>No Image</Text>
              </View>
            )}
            <View style={styles.linkContent}>
              <Text style={styles.linkTitle} numberOfLines={2}>{item.title || item.url}</Text>
              {item.description ? (
                <Text style={styles.linkDesc} numberOfLines={2}>{item.description}</Text>
              ) : null}
              <Text style={styles.linkUrl} numberOfLines={1}>{item.url}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.deleteBtn} 
            onPress={() => handleDeleteLink(item._id)}
          >
            <FontAwesome5 name="trash" size={18} color="#a0a0a0" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
       {loading && folderLinks.length === 0 ? (
        <ActivityIndicator size="large" color="#4e8dff" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          key={numCols}
          data={folderLinks}
          keyExtractor={(item) => item._id}
          renderItem={renderLink}
          contentContainerStyle={styles.listContent}
          numColumns={numCols}
          columnWrapperStyle={numCols > 1 ? styles.row : undefined}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No links in this folder yet.</Text>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Save Link</Text>
            <TextInput
              style={styles.input}
              placeholder="https://example.com"
              placeholderTextColor="#888"
              value={urlInput}
              autoCapitalize="none"
              keyboardType="url"
              onChangeText={setUrlInput}
            />
            <TextInput
              style={styles.input}
              placeholder="Private Note (Optional)"
              placeholderTextColor="#888"
              value={descInput}
              onChangeText={setDescInput}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.btnCancel} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={handleAddLink}>
                <Text style={styles.btnPrimaryText}>Add Link</Text>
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
  linkWrapper: {
    padding: 8,
  },
  linkCard: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    flex: 1,
  },
  linkTouch: {
    flex: 1,
    flexDirection: 'row',
  },
  linkImage: {
    width: 100,
    height: 100,
    backgroundColor: '#2a2a2a',
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    color: '#666',
    fontSize: 12,
  },
  linkContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  linkTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  linkDesc: {
    color: '#a0a0a0',
    fontSize: 13,
    marginBottom: 4,
  },
  linkUrl: {
    color: '#4e8dff',
    fontSize: 12,
  },
  deleteBtn: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#252525',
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
