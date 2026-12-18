import { useColorScheme } from 'nativewind';
import { View, type DimensionValue } from 'react-native';

type SkeletonBlockProps = {
  width?: DimensionValue;
  height?: number;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
  className?: string;
};

const roundMap = {
  full: 'rounded-full',
  lg: 'rounded-xl',
  md: 'rounded-md',
  sm: 'rounded',
} as const;

export function SkeletonBlock({ className = '', height = 16, rounded = 'md', width = '100%' }: SkeletonBlockProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View
      className={`${roundMap[rounded]} ${className}`}
      style={{
        backgroundColor: isDark ? '#374151' : '#E5E7EB',
        height,
        width,
      }}
    />
  );
}
