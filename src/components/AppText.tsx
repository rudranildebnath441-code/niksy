import { Text, type TextProps } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { typeScale, type TypeVariant } from '../theme/tokens';

type Props = TextProps & {
  variant?: TypeVariant;
  muted?: boolean;
  /** Fixed-width digits so timers and counters don't jump. */
  numeric?: boolean;
  color?: string;
  align?: 'left' | 'center' | 'right';
};

export function AppText({
  variant = 'body',
  muted,
  numeric,
  color,
  align,
  style,
  ...rest
}: Props) {
  const { theme } = useTheme();
  return (
    <Text
      {...rest}
      style={[
        typeScale[variant],
        { color: color ?? (muted ? theme.textMuted : theme.text), textAlign: align },
        numeric && { fontVariant: ['tabular-nums'] },
        style,
      ]}
    />
  );
}
