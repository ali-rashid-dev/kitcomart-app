import { useMemo, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, Search, X } from 'lucide-react-native';

import { Text } from '@/components/ui/text';
import { Radii, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { CatalogCategory, CatalogProductSort } from '@/services/catalog';

export type ShopBrandOption = { id: string; name: string };
export type ShopSortValue = CatalogProductSort | 'featured';

const SORT_OPTIONS: { label: string; value: ShopSortValue }[] = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Name: A to Z', value: 'name_asc' },
  { label: 'Newest Arrivals', value: 'newest' },
];

function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View className="gap-3 border-t pt-4" style={{ borderColor: theme.border }}>
      <Text className="text-[11px] font-bold uppercase tracking-[1.5px] text-muted-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}

function ChoiceRow({
  label,
  selected,
  onPress,
  detail,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  detail?: string;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className="min-h-11 flex-row items-center gap-3 rounded-xl border px-3"
      onPress={onPress}
      style={{
        backgroundColor: selected ? theme.accent : theme.surface,
        borderColor: selected ? theme.primary : theme.border,
      }}>
      <Text numberOfLines={1} className="flex-1 text-sm font-medium">
        {label}
      </Text>
      {detail ? <Text className="text-xs text-muted-foreground">{detail}</Text> : null}
      {selected ? <Check color={theme.primary} size={18} /> : null}
    </Pressable>
  );
}

export function ShopFilterSheet({
  visible,
  onClose,
  categories,
  selectedCategories,
  onToggleCategory,
  onClearCategories,
  categoryCounts,
  brands,
  selectedBrands,
  onToggleBrand,
  onClearBrands,
  brandsLoading,
  brandsError,
  minimumPrice,
  maximumPrice,
  onApplyPriceRange,
  inStockOnly,
  onToggleInStock,
  sort,
  onSelectSort,
  resultCount,
  onReset,
}: {
  visible: boolean;
  onClose: () => void;
  categories: CatalogCategory[];
  selectedCategories: string[];
  onToggleCategory: (id: string) => void;
  onClearCategories: () => void;
  categoryCounts: Map<string, number>;
  brands: ShopBrandOption[];
  selectedBrands: string[];
  onToggleBrand: (id: string) => void;
  onClearBrands: () => void;
  brandsLoading: boolean;
  brandsError?: string;
  minimumPrice: string;
  maximumPrice: string;
  onApplyPriceRange: (minimum: string, maximum: string) => string | undefined;
  inStockOnly: boolean;
  onToggleInStock: () => void;
  sort: ShopSortValue;
  onSelectSort: (value: ShopSortValue) => void;
  resultCount: number;
  onReset: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [brandSearch, setBrandSearch] = useState('');
  const [draftMinimumPrice, setDraftMinimumPrice] = useState(minimumPrice);
  const [draftMaximumPrice, setDraftMaximumPrice] = useState(maximumPrice);
  const [priceError, setPriceError] = useState<string>();

  const visibleBrands = useMemo(
    () => brands.filter((brand) => brand.name.toLowerCase().includes(brandSearch.trim().toLowerCase())),
    [brandSearch, brands],
  );

  function applyFilters() {
    const error = onApplyPriceRange(draftMinimumPrice.trim(), draftMaximumPrice.trim());
    if (error) {
      setPriceError(error);
      return;
    }
    setPriceError(undefined);
    onClose();
  }

  function resetFilters() {
    setDraftMinimumPrice('');
    setDraftMaximumPrice('');
    setPriceError(undefined);
    onReset();
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      onShow={() => {
        setDraftMinimumPrice(minimumPrice);
        setDraftMaximumPrice(maximumPrice);
        setPriceError(undefined);
      }}
      statusBarTranslucent
      transparent
      visible={visible}>
      <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.42)' }}>
        <Pressable
          accessibilityLabel="Close filters"
          className="absolute inset-0"
          onPress={onClose}
        />
        <View
          className="max-h-[90%] overflow-hidden bg-background"
          style={{
            borderTopLeftRadius: Radii['4xl'],
            borderTopRightRadius: Radii['4xl'],
          }}>
          <View
            className="flex-row items-center justify-between border-b px-5 pb-4 pt-5"
            style={{ borderColor: theme.border }}>
            <View>
              <Text className="font-display text-xl">Filters &amp; Sort</Text>
              <Text className="mt-1 text-xs text-muted-foreground">
                Refine the market shelf
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center px-2"
                onPress={resetFilters}>
                <Text className="text-xs font-bold uppercase tracking-wider text-primary">
                  Reset
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close filters"
                className="h-11 w-11 items-center justify-center rounded-full"
                onPress={onClose}
                style={{ backgroundColor: theme.muted }}>
                <X color={theme.textSecondary} size={20} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              gap: Spacing.four,
              paddingHorizontal: Spacing.three,
              paddingVertical: Spacing.four,
            }}>
            <FilterSection title="Categories">
              <ChoiceRow
                label="All categories"
                selected={!selectedCategories.length}
                onPress={onClearCategories}
              />
              {categories.map((category) => (
                <ChoiceRow
                  key={category.id}
                  label={`${category.emoji ? `${category.emoji}  ` : ''}${category.name}`}
                  detail={String(categoryCounts.get(category.id) ?? 0)}
                  selected={selectedCategories.includes(category.id)}
                  onPress={() => onToggleCategory(category.id)}
                />
              ))}
            </FilterSection>

            <FilterSection title="Brands">
              {brands.length > 4 ? (
                <View
                  className="min-h-11 flex-row items-center gap-2 rounded-xl border px-3"
                  style={{ backgroundColor: theme.surface, borderColor: theme.border }}>
                  <Search color={theme.textSecondary} size={17} />
                  <TextInput
                    accessibilityLabel="Search brands"
                    autoCapitalize="none"
                    onChangeText={setBrandSearch}
                    placeholder="Search brands…"
                    placeholderTextColor={theme.textSecondary}
                    style={{ color: theme.text, flex: 1, fontSize: 14, minHeight: 44 }}
                    value={brandSearch}
                  />
                </View>
              ) : null}
              {brandsLoading ? (
                <ActivityIndicator color={theme.primary} className="py-3" />
              ) : brandsError ? (
                <Text accessibilityRole="alert" className="text-sm text-alert-text">
                  Brands could not be loaded: {brandsError}
                </Text>
              ) : brands.length ? (
                <>
                  <ChoiceRow
                    label="All brands"
                    selected={!selectedBrands.length}
                    onPress={onClearBrands}
                  />
                  {visibleBrands.map((brand) => (
                    <ChoiceRow
                      key={brand.id}
                      label={brand.name}
                      selected={selectedBrands.includes(brand.id)}
                      onPress={() => onToggleBrand(brand.id)}
                    />
                  ))}
                  {!visibleBrands.length ? (
                    <Text className="px-1 text-xs text-muted-foreground">
                      No brands match.
                    </Text>
                  ) : null}
                </>
              ) : (
                <Text className="text-sm text-muted-foreground">
                  No brands are available for this catalog.
                </Text>
              )}
            </FilterSection>

            <FilterSection title="Price range">
              <View className="flex-row gap-3">
                <TextInput
                  accessibilityLabel="Minimum price"
                  keyboardType="decimal-pad"
                  maxLength={11}
                  onChangeText={setDraftMinimumPrice}
                  placeholder="Min price"
                  placeholderTextColor={theme.textSecondary}
                  value={draftMinimumPrice}
                  style={{
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    borderRadius: Radii.lg,
                    borderWidth: 1,
                    color: theme.text,
                    flex: 1,
                    fontSize: 14,
                    minHeight: 44,
                    paddingHorizontal: 12,
                  }}
                />
                <TextInput
                  accessibilityLabel="Maximum price"
                  keyboardType="decimal-pad"
                  maxLength={11}
                  onChangeText={setDraftMaximumPrice}
                  placeholder="Max price"
                  placeholderTextColor={theme.textSecondary}
                  value={draftMaximumPrice}
                  style={{
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    borderRadius: Radii.lg,
                    borderWidth: 1,
                    color: theme.text,
                    flex: 1,
                    fontSize: 14,
                    minHeight: 44,
                    paddingHorizontal: 12,
                  }}
                />
              </View>
              {priceError ? (
                <Text accessibilityRole="alert" className="text-xs text-alert-text">
                  {priceError}
                </Text>
              ) : null}
            </FilterSection>

            <FilterSection title="Availability">
              <ChoiceRow
                label="In Stock Only"
                selected={inStockOnly}
                onPress={onToggleInStock}
              />
            </FilterSection>

            <FilterSection title="Sort by">
              {SORT_OPTIONS.map((option) => (
                <ChoiceRow
                  key={option.value}
                  label={option.label}
                  selected={sort === option.value}
                  onPress={() => onSelectSort(option.value)}
                />
              ))}
            </FilterSection>
          </ScrollView>

          <View
            className="border-t px-5 pt-3"
            style={{ borderColor: theme.border, paddingBottom: Math.max(insets.bottom, Spacing.two) }}>
            <Pressable
              accessibilityRole="button"
              className="min-h-12 flex-row items-center justify-center gap-2 rounded-xl"
              onPress={applyFilters}
              style={{ backgroundColor: theme.primary }}>
              <Text className="font-bold" style={{ color: theme.primaryForeground }}>
                Show {resultCount} {resultCount === 1 ? 'product' : 'products'}
              </Text>
              <Check color={theme.primaryForeground} size={17} />
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
