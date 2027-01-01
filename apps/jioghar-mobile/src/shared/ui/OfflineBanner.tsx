import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { JioGharColors } from './tokens';

/**
 * Offline & connectivity banner (MOB-015 / M-001).
 * Never allows offline approvals or payments to appear successful.
 */
export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOffline(state.isConnected === false);
    });
    return () => unsub();
  }, []);

  if (!isOffline) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.text}>
        Offline mode — viewing non-sensitive cached info only. Approvals and payments require connection.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: JioGharColors.warningSurface,
    borderBottomWidth: 1,
    borderBottomColor: JioGharColors.border,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  text: { color: JioGharColors.warningInk, fontSize: 12, fontWeight: '600' }
});
