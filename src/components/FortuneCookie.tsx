import React from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';

type FortuneCookieProps = {
  isOpen: boolean;
  onClose: () => void;
  onFortuneClick: () => void;
};

export default function FortuneCookie({ isOpen, onClose, onFortuneClick }: FortuneCookieProps) {
  // Animated rotation for the cookie
  const rotation = useRef(new Animated.Value(0)).current;
  const flapRotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      // Open the cookie with animation
      Animated.parallel([
        Animated.timing(rotation, {
          toValue: 360,
          duration: 500,
          useNativeDriver: false,
        }),
        Animated.timing(flapRotation, {
          toValue: 720,
          duration: 500,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      // Close the cookie
      rotation.setValue(0);
      flapRotation.setValue(0);
      onClose();
    }
  }, [isOpen, rotation, flapRotation, onClose]);

  return (
    <TouchableOpacity
      style={[
        styles.cookieContainer,
        isOpen && styles.cookieOpen,
      ]}
      onPress={onFortuneClick}
    >
      <Animated.View style={styles.cookie}>
        <Animated.View style={styles.flap1} transform={{ rotateY: flapRotation }} />
        <Animated.View style={styles.flap2} transform={{ rotateY: Animated.add(flapRotation, 180) }} />
        <Text style={styles.fortuneText}>לחץ לקבלת מזל</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cookieContainer: {
    width: 120,
    height: 120,
    backgroundColor: '#f87171',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
    elevation: 4,
  },
  cookieOpen: {
    transform: [{ rotateX: Animated.sub(360, flapRotation) }],
  },
  cookie: {
    width: 100,
    height: 120,
    background: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
  },
  flap1: {
    position: 'absolute',
    width: '100%',
    height: '50%',
    backgroundColor: '#f87171',
  },
  flap2: {
    position: 'absolute',
    width: '100%',
    height: '50%',
    backgroundColor: '#fbbf24',
  },
  fortuneText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 16,
  },
});