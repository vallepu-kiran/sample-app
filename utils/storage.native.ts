// Native storage implementation using AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

export const nativeStorage = {
  getItem: AsyncStorage.getItem,
  setItem: AsyncStorage.setItem,
  removeItem: AsyncStorage.removeItem,
  clear: AsyncStorage.clear,
};

export default nativeStorage;