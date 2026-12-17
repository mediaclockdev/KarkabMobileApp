import React from 'react';
import { Modal, ModalProps } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

/**
 * Drop-in replacement for <Modal>.
 * A Modal is a separate window on Android, so the app's padding and
 * SafeAreaProvider don't reach it. This wrapper:
 * - draws the modal edge-to-edge like the rest of the app (no grey system strip)
 * - gives the modal its own SafeAreaProvider, so insets work inside it
 * Content still has to add the bottom padding itself — see useBottomInset().
 */
const SafeModal = ({ children, ...props }: ModalProps) => (
  <Modal statusBarTranslucent navigationBarTranslucent {...props}>
    <SafeAreaProvider>{children}</SafeAreaProvider>
  </Modal>
);

export default SafeModal;