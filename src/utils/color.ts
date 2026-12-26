/**
 * Color luminance and WCAG contrast helpers for White-Label brand theming.
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function getAgencyInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return 'DD';
}

export function normalizeHex(input: string, fallback = '#1E3A5F'): string {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return fallback;
}

export function hexToRgb(hex: string): RgbColor {
  const safe = normalizeHex(hex).slice(1);
  return {
    r: parseInt(safe.slice(0, 2), 16),
    g: parseInt(safe.slice(2, 4), 16),
    b: parseInt(safe.slice(4, 6), 16),
  };
}

function channelToLinear(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getAccessibleTextColor(backgroundHex: string): '#FFFFFF' | '#0F172A' {
  const whiteContrast = getContrastRatio(backgroundHex, '#FFFFFF');
  const darkContrast = getContrastRatio(backgroundHex, '#0F172A');
  return whiteContrast >= darkContrast ? '#FFFFFF' : '#0F172A';
}

export function mixWithWhite(hex: string, ratio: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamped = Math.max(0, Math.min(1, ratio));
  const mix = (c: number) => Math.round(c + (255 - c) * clamped);
  const toHex = (c: number) => c.toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}

export function getLogoContainerStyle(
  brandHex: string,
  logoIsLight: boolean,
): { backgroundColor: string; borderColor: string; label: string } {
  const brandLum = getRelativeLuminance(brandHex);

  if (logoIsLight) {
    // Light logo always needs a dark backdrop for crisp visibility
    if (brandLum < 0.35) {
      return {
        backgroundColor: normalizeHex(brandHex),
        borderColor: 'rgba(255,255,255,0.2)',
        label: 'Темна підкладка для світлого логотипа',
      };
    }
    return {
      backgroundColor: '#0F172A',
      borderColor: 'rgba(255,255,255,0.16)',
      label: 'Автоконтрастна темна підкладка',
    };
  }

  return {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(15,23,42,0.12)',
    label: 'Світла підкладка логотипа',
  };
}
