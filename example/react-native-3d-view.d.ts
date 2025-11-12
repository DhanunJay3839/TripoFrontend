declare module 'react-native-3d-view' {
  import * as React from 'react';
  import { ViewStyle, ColorValue } from 'react-native';

  export interface ThreeDViewProps {
    url: string;
    color?: ColorValue;
    duration?: number;
    loadingColor?: ColorValue;
    style?: ViewStyle;
  }

  export const ThreeDView: React.ComponentType<ThreeDViewProps>;
}
