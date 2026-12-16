import { Text, type TextProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
  className?: string;
};

const typeClasses = {
  small: 'font-sans-medium text-sm leading-5',
  smallBold: 'font-sans-bold text-sm leading-5',
  default: 'font-sans-medium text-base leading-6',
  title: 'font-display text-5xl font-semibold leading-[52px]',
  subtitle: 'font-display-semibold text-[32px] leading-[44px]',
  link: 'font-sans text-sm leading-[30px]',
  linkPrimary: 'font-sans-bold text-sm leading-[30px]',
  code: 'font-mono text-xs font-medium',
} satisfies Record<NonNullable<ThemedTextProps['type']>, string>;

export function ThemedText({ style, className, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const color = themeColor ? theme[themeColor] : type === 'linkPrimary' ? theme.primary : theme.text;
  const hasColorClass = className?.split(/\s+/).some((token) =>
    token === 'text-white' ||
    token === 'text-black' ||
    /^text-\[(?:#|rgba?\(|hsla?\()/i.test(token) ||
    /^text-(?:cream|ink|terracotta|olive|surface-light|border-light|muted-light|muted-bg-light|cream-dark|ink-dark|terracotta-dark|olive-dark|surface-dark|border-dark|muted-dark|muted-bg-dark)$/.test(token),
  );

  return (
    <Text
      className={`${typeClasses[type]} ${className ?? ''}`}
      style={[hasColorClass ? undefined : { color }, style]}
      {...rest}
    />
  );
}
