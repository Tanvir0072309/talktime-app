import React from 'react';
import { Platform, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useColorScheme } from 'nativewind';

interface CrossPlatformDatePickerProps {
  value: Date;
  onChange: (event: unknown, date?: Date) => void;
  display?: 'default' | 'spinner' | 'calendar' | 'clock' | 'compact' | 'inline';
  onDismissWeb?: () => void;
}

const toInputDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** Renders native DateTimePicker on iOS/Android and an HTML date input on Web. */
export function CrossPlatformDatePicker({
  value,
  onChange,
  display,
  onDismissWeb,
}: CrossPlatformDatePickerProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  if (Platform.OS === 'web') {
    return (
      <View className="mt-2 mb-2">
        {React.createElement('input' as any, {
          type: 'date',
          value: toInputDate(value),
          onChange: (e: { target?: { value?: string } }) => {
            const raw = e?.target?.value;
            if (!raw) {
              onChange(e, undefined);
              onDismissWeb?.();
              return;
            }
            const parsed = new Date(`${raw}T00:00:00`);
            if (!Number.isNaN(parsed.getTime())) {
              onChange(e, parsed);
            }
            onDismissWeb?.();
          },
          style: {
            width: '100%',
            padding: 10,
            borderRadius: 10,
            border: `1px solid ${isDark ? '#374151' : '#d1d5db'}`,
            backgroundColor: isDark ? '#111827' : '#ffffff',
            color: isDark ? '#f9fafb' : '#111827',
            fontSize: 14,
          },
        })}
      </View>
    );
  }

  return (
    <DateTimePicker
      value={value}
      mode="date"
      display={display ?? (Platform.OS === 'ios' ? 'inline' : 'default')}
      onChange={onChange as any}
    />
  );
}
