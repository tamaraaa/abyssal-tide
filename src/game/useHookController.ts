import { Dimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import { useSharedValue, withTiming } from 'react-native-reanimated';

const SCREEN_WIDTH = Dimensions.get('window').width;

export const useHookController = () => {
  const hookX = useSharedValue(SCREEN_WIDTH / 2);
  const hookY = useSharedValue(180);

  const gesture = Gesture.Pan().onUpdate((event) => {
    hookX.value = withTiming(event.x, {
      duration: 80,
    });
  });

  return {
    hookX,
    hookY,
    gesture,
  };
};