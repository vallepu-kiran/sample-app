import React, { useMemo, useCallback, memo } from 'react';
import {
  FlatList,
  VirtualizedList as RNVirtualizedList,
  ListRenderItem,
  ViewToken,
  FlatListProps,
  View,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Theme';

interface VirtualizedListProps<T> extends Omit<FlatListProps<T>, 'data' | 'renderItem'> {
  data: T[];
  renderItem: ListRenderItem<T>;
  itemHeight?: number;
  estimatedItemSize?: number;
  windowSize?: number;
  maxToRenderPerBatch?: number;
  updateCellsBatchingPeriod?: number;
  initialNumToRender?: number;
  removeClippedSubviews?: boolean;
  optimizationEnabled?: boolean;
  onViewableItemsChanged?: (info: { viewableItems: ViewToken[]; changed: ViewToken[] }) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}

// Memoized list item wrapper for better performance
interface MemoizedItemProps<T> {
  item: T;
  index: number;
  renderItem: ListRenderItem<T>;
}

const MemoizedItem = memo(<T,>({ item, index, renderItem }: MemoizedItemProps<T>) => {
  return renderItem({ item, index, separators: {} as any });
}) as <T>(props: MemoizedItemProps<T>) => JSX.Element;

// Optimized separator component
const MemoizedSeparator = memo(({ height = 1 }: { height?: number }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  return (
    <View 
      style={[
        styles.separator, 
        { 
          height, 
          backgroundColor: colors.border 
        }
      ]} 
    />
  );
});

export function VirtualizedList<T>({
  data,
  renderItem,
  itemHeight,
  estimatedItemSize = 60,
  windowSize = 10,
  maxToRenderPerBatch = 10,
  updateCellsBatchingPeriod = 50,
  initialNumToRender = 10,
  removeClippedSubviews = true,
  optimizationEnabled = true,
  onViewableItemsChanged,
  refreshing = false,
  onRefresh,
  ItemSeparatorComponent,
  ListEmptyComponent,
  ListHeaderComponent,
  ListFooterComponent,
  keyExtractor,
  ...props
}: VirtualizedListProps<T>) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Memoized render item function
  const memoizedRenderItem = useCallback(
    ({ item, index }: { item: T; index: number }) => {
      if (optimizationEnabled) {
        return (
          <MemoizedItem
            item={item}
            index={index}
            renderItem={renderItem}
          />
        );
      }
      return renderItem({ item, index, separators: {} as any });
    },
    [renderItem, optimizationEnabled]
  );

  // Memoized key extractor
  const memoizedKeyExtractor = useCallback(
    (item: T, index: number) => {
      if (keyExtractor) {
        return keyExtractor(item, index);
      }
      // Fallback key generation
      return `item-${index}`;
    },
    [keyExtractor]
  );

  // Memoized getItemLayout for fixed height items
  const getItemLayout = useMemo(() => {
    if (itemHeight) {
      return (data: any, index: number) => ({
        length: itemHeight,
        offset: itemHeight * index,
        index,
      });
    }
    return undefined;
  }, [itemHeight]);

  // Memoized separator component
  const memoizedSeparator = useMemo(() => {
    if (ItemSeparatorComponent) {
      return ItemSeparatorComponent;
    }
    return () => <MemoizedSeparator />;
  }, [ItemSeparatorComponent]);

  // Optimized viewability config
  const viewabilityConfig = useMemo(
    () => ({
      waitForInteraction: true,
      itemVisiblePercentThreshold: 50,
      minimumViewTime: 300,
    }),
    []
  );

  // Refresh control
  const refreshControl = useMemo(() => {
    if (onRefresh) {
      return (
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      );
    }
    return undefined;
  }, [refreshing, onRefresh, colors.primary]);

  return (
    <FlatList
      data={data}
      renderItem={memoizedRenderItem}
      keyExtractor={memoizedKeyExtractor}
      getItemLayout={getItemLayout}
      ItemSeparatorComponent={memoizedSeparator}
      ListEmptyComponent={ListEmptyComponent}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={ListFooterComponent}
      refreshControl={refreshControl}
      
      // Performance optimizations
      windowSize={windowSize}
      maxToRenderPerBatch={maxToRenderPerBatch}
      updateCellsBatchingPeriod={updateCellsBatchingPeriod}
      initialNumToRender={initialNumToRender}
      removeClippedSubviews={removeClippedSubviews}
      
      // Viewability
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
      
      // Scroll optimizations
      disableIntervalMomentum
      decelerationRate="fast"
      scrollEventThrottle={16}
      
      {...props}
    />
  );
}

// Specialized virtualized list for large datasets
interface LargeDatasetListProps<T> extends VirtualizedListProps<T> {
  chunkSize?: number;
  loadMoreThreshold?: number;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
}

export function LargeDatasetList<T>({
  data,
  chunkSize = 50,
  loadMoreThreshold = 0.8,
  onLoadMore,
  isLoadingMore = false,
  ...props
}: LargeDatasetListProps<T>) {
  // Chunked data for better performance
  const chunkedData = useMemo(() => {
    if (data.length <= chunkSize) {
      return data;
    }
    
    // Return only visible chunks initially
    const chunks = Math.ceil(data.length / chunkSize);
    const visibleChunks = Math.min(chunks, 3); // Show first 3 chunks initially
    
    return data.slice(0, visibleChunks * chunkSize);
  }, [data, chunkSize]);

  // Handle scroll to load more
  const handleEndReached = useCallback(() => {
    if (onLoadMore && !isLoadingMore && chunkedData.length < data.length) {
      onLoadMore();
    }
  }, [onLoadMore, isLoadingMore, chunkedData.length, data.length]);

  return (
    <VirtualizedList
      {...props}
      data={chunkedData}
      onEndReached={handleEndReached}
      onEndReachedThreshold={loadMoreThreshold}
      
      // Enhanced performance settings for large datasets
      windowSize={5}
      maxToRenderPerBatch={5}
      initialNumToRender={5}
      removeClippedSubviews={true}
      optimizationEnabled={true}
    />
  );
}

// Grid virtualized list for better performance with grid layouts
interface VirtualizedGridProps<T> extends Omit<VirtualizedListProps<T>, 'renderItem'> {
  renderItem: (item: T, index: number) => React.ReactElement;
  numColumns?: number;
  itemWidth: number;
  itemHeight: number;
  spacing?: number;
}

export function VirtualizedGrid<T>({
  data,
  renderItem,
  numColumns = 2,
  itemWidth,
  itemHeight,
  spacing = 8,
  ...props
}: VirtualizedGridProps<T>) {
  // Convert to grid data
  const gridData = useMemo(() => {
    const rows = [];
    for (let i = 0; i < data.length; i += numColumns) {
      rows.push(data.slice(i, i + numColumns));
    }
    return rows;
  }, [data, numColumns]);

  const renderRow = useCallback(
    ({ item: row, index }: { item: T[]; index: number }) => (
      <View style={[styles.gridRow, { marginBottom: spacing }]}>
        {row.map((item, itemIndex) => (
          <View
            key={`${index}-${itemIndex}`}
            style={[
              styles.gridItem,
              {
                width: itemWidth,
                height: itemHeight,
                marginRight: itemIndex < row.length - 1 ? spacing : 0,
              },
            ]}
          >
            {renderItem(item, index * numColumns + itemIndex)}
          </View>
        ))}
        {/* Fill empty cells */}
        {row.length < numColumns &&
          Array.from({ length: numColumns - row.length }).map((_, emptyIndex) => (
            <View
              key={`empty-${index}-${emptyIndex}`}
              style={[
                styles.gridItem,
                {
                  width: itemWidth,
                  height: itemHeight,
                  marginRight: emptyIndex < numColumns - row.length - 1 ? spacing : 0,
                },
              ]}
            />
          ))}
      </View>
    ),
    [renderItem, numColumns, itemWidth, itemHeight, spacing]
  );

  return (
    <VirtualizedList
      {...(props as any)}
      data={gridData}
      renderItem={renderRow as any}
      itemHeight={itemHeight + spacing}
      estimatedItemSize={itemHeight + spacing}
    />
  );
}

const styles = StyleSheet.create({
  separator: {
    width: '100%',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  gridItem: {
    // Grid item styles
  },
});