import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MobileSignInScreen } from '../../src/features/auth/MobileSignInScreen';
import { JioGharColors } from '../../src/shared/ui/tokens';

export default function AccountTab() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: JioGharColors.canvas }}>
      <MobileSignInScreen />
    </SafeAreaView>
  );
}
