import { useKV, getKV, setKV } from './lib/store';

export const SETTING_DEFAULTS = { geo: true, city: true, note: true, style: 'classic', dark: 'auto', hand: true, tmdb: '' };
export function useSettings() {
  const [s] = useKV('settings', {});
  return [{ ...SETTING_DEFAULTS, ...s }, patch => setKV('settings', { ...getKV('settings', {}), ...patch })];
}
export const getSettings = () => ({ ...SETTING_DEFAULTS, ...getKV('settings', {}) });
