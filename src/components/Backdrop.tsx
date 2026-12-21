import { BlurTargetView } from 'expo-blur';
import { createContext, useContext, useRef, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { SkyBackground } from './SkyBackground';

type BlurTargetRef = RefObject<ComponentRef<typeof View> | null>;

const BlurTargetContext = createContext<BlurTargetRef | null>(null);

/** The view that glass panels blur on Android (expo-blur needs an explicit target). */
export function useBlurTarget(): BlurTargetRef | null {
  return useContext(BlurTargetContext);
}

/**
 * Full-screen sky behind every screen. Glass panels rendered inside `children`
 * blur the sky through the shared blur target.
 */
export function Backdrop({ clarity, children }: { clarity: number; children: ReactNode }) {
  const target = useRef<ComponentRef<typeof View>>(null);
  return (
    <BlurTargetContext.Provider value={target}>
      <View style={styles.root}>
        <BlurTargetView ref={target} style={StyleSheet.absoluteFill}>
          <SkyBackground clarity={clarity} />
        </BlurTargetView>
        {children}
      </View>
    </BlurTargetContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
