import { colors, fonts, radii, spacing } from '@/constants/theme';
import { destinations } from '@/constants/homes';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

type Props = {
  selected: string;
  onSelect: (value: string) => void;
};

export function DestinationChips({ selected, onSelect }: Props) {
  const items = ['All', ...destinations];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {items.map((item) => {
        const active = selected === item;
        return (
          <Pressable
            key={item}
            onPress={() => onSelect(item)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{item}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: spacing.lg,
    gap: 8,
    paddingBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(12,18,16,0.08)',
  },
  chipActive: {
    backgroundColor: colors.pine,
    borderColor: colors.pine,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.inkSoft,
  },
  labelActive: {
    color: colors.white,
  },
});
