import { useEffect } from 'react';
import {
  Easing,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

export const useOceanAnimation = () => {
  const depthOffset = useSharedValue(0);
  const waveOffset = useSharedValue(0);

  useEffect(() => {
    depthOffset.value = withRepeat(
      withTiming(-2000, {
        duration: 40000,
        easing: Easing.linear,
      }),
      -1,
      false
    );

    waveOffset.value = withRepeat(
      withTiming(-120, {
        duration: 2600,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
  }, []);

  return {
    depthOffset,
    waveOffset,
  };
};