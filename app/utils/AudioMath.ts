/**
 * Utility for audio-related mathematical transformations.
 */
export const AudioMath = {
  /**
   * Converts a linear UI value (0-1) to a perceived exponential gain.
   * Using a cubic curve (x^3) is standard for high-fidelity audio controls.
   *
   * @param linearValue Value from the slider or controller (0 to 1)
   */
  toExponential(linearValue: number): number {
    return Math.pow(linearValue, 3);
  },

  /**
   * Converts an exponential gain back to a linear UI value.
   * Useful when loading a raw volume value from a media state.
   *
   * @param exponentialValue The actual gain value (0 to 1)
   */
  toLinear(exponentialValue: number): number {
    return Math.pow(exponentialValue, 1 / 3);
  }
};