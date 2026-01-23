enum PlayerStorageKey {
  VOLUME = 'anisekai.player.volume',
  MUTED  = 'anisekai.player.muted'
}


export const PlayerSettingsService = {
  saveVolume(value: number): void {
    localStorage.setItem(PlayerStorageKey.VOLUME, value.toString());
  },
  saveMuted(isMuted: boolean): void {
    localStorage.setItem(PlayerStorageKey.MUTED, isMuted ? '1' : '0');
  },
  loadSettings() {
    return {
      volume: parseFloat(localStorage.getItem(PlayerStorageKey.VOLUME) ?? '1'),
      muted:  localStorage.getItem(PlayerStorageKey.MUTED) === '1'
    };
  }
};