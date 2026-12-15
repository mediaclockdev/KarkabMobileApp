// import React from 'react';
// import {
//   View,
//   TouchableOpacity,
//   Text,
//   StyleSheet,
//   Image,
// } from 'react-native';
// import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
// import { BottomIcons, Images } from '../share/constants/media';
// import color, { useAppColors } from '../share/constants/color';
// import GradientText from '../share/components/GradientText';
// import AppImageLg from '../share/components/AppImageLg';
// import { useTranslation } from 'react-i18next';
// import { useSafeAreaInsets } from 'react-native-safe-area-context/lib/typescript/src/SafeAreaContext';

// const ACTIVE_COLOR = '#E52450';
// // const INACTIVE_COLOR = '#D4AF37';
// const INACTIVE_COLOR = '#8E8F94';

// const CustomTabBar: React.FC<BottomTabBarProps> = ({
//   state,
//   descriptors,
//   navigation,
//   insets,

// }) => {

//   const color = useAppColors();
//   const { t } = useTranslation();
//   // Hide the tab bar when '.' screen is focused
//   const currentRouteName = state.routes[state.index]?.name;
//   if (currentRouteName === 'Recording') {
//     return null;
//   }

//   //  { name: 'Home', component: Home },
//   //  { name: 'Library', component: Library },
//   // { name: 'Profile', component: Profile },
//   // { name: 'Search', component: Search },

//   const getIcon = (name: string, focused: boolean) => {
//     switch (name) {
//       case 'Home':
//         return focused
//           ? BottomIcons.home
//           : BottomIcons.home;
//       case 'PlayListScreen':
//         return focused
//           ? Images.songplay
//           : Images.songplay;

//       case 'Recording':
//         return focused
//           ? BottomIcons.singl
//           : BottomIcons.singl;

//       case 'Profile':
//         return focused
//           ? BottomIcons.profile
//           : BottomIcons.profile;
//       case 'Library':
//         return focused
//           ? BottomIcons.library
//           : BottomIcons.library;

//       default:
//         return BottomIcons.home;
//     }
//   };
// console.log('bottom inset:', useSafeAreaInsets().bottom);

//   return (
//     <View
//       style={[
//         styles.container,
//         {
//           backgroundColor: color.darkbackround,
//           paddingBottom: insets.bottom,
//         },
//       ]}
//     >
//       {state.routes
//         .filter(route => route.name !== 'ArtistScreen' && route.name !== 'SongsScreen'
//           && route.name !== 'SudaneseClassicsScreen'
//           && route.name !== 'Browsemood'
//           && route.name !== 'SongsListScreen'
//           && route.name !== 'SearchSongSecreen'
//           && route.name !== 'SelectedArtistScreen'
//           && route.name !== 'AllArtistScreen'
//           && route.name !== 'Search'
//           // && route.name !== 'PlayListScreen'
//           && route.name !== 'GenreScreen'
//           && route.name !== 'PerformanceScreen'
//           && route.name !== 'SettingScreen'
//           && route.name !== '.'
//           && route.name !== 'ManageProfileScreen'
//           && route.name !== 'NotificationScreen'
//           && route.name !== 'CreatePlaylist'
//           && route.name !== 'PlaylistDetailScreen'
//           && route.name !== 'RecordingList'
//           && route.name !== 'LanguageScreen'
//           && route.name !== 'DownloadsScreen'
//           && route.name !== 'VocalRecordingScreen'
//           && route.name !== 'TermsConditionsScreen'
//           && route.name !== 'PrivacyPolicyScreen'
//           && route.name !== 'AboutKarKabScreen'
//           && route.name !== 'ContactUsScreen'
//         )
//         .map((route, index) => {
//           const isFocused =
//             state.routes[state.index].name === route.name;

//           const onPress = () => {
//             const event = navigation.emit({
//               type: 'tabPress',
//               target: route.key,
//               canPreventDefault: true,
//             });

//             if (!isFocused && !event.defaultPrevented) {
//               navigation.navigate(route.name);
//             }
//           };

//           const icon = getIcon(route.name, isFocused);

//           return (
//             <TouchableOpacity
//               key={route.key}
//               onPress={onPress}
//               style={styles.tabItem}
//               activeOpacity={0.7}
//             >
//               {route.name === 'Recording' ? (
//                 <Image
//                   source={icon}
//                   style={[styles.icon, { height: 58, width: 58 }]}
//                   //  tintColor={isFocused ? undefined : INACTIVE_COLOR}
//                   resizeMode="cover"
//                 />
//               ) : route.name === 'Profile' ? (
//                 isFocused ? (
//                   <AppImageLg
//                     source={icon}
//                     width={14}
//                     height={22}
//                     style={[styles.icon, { height: 22, width: 15 }]}
//                     colors={['#FA6144', '#D83B7E', '#7E3FF2']}
//                     start={{ x: 0, y: 0 }}
//                     end={{ x: 1, y: 0 }}
//                     resizeMode="cover"
//                   />
//                 ) : (
//                   <Image
//                     source={icon}
//                     style={[styles.icon, { height: 22, width: 14 }]}
//                     tintColor={isFocused ? ACTIVE_COLOR : INACTIVE_COLOR}
//                     resizeMode="cover"
//                   />
//                 )
//               ) : (
//                 isFocused ? (
//                   <AppImageLg
//                     source={icon}
//                     width={18}
//                     height={19}
//                     style={styles.icon}
//                     colors={['#FA6144', '#D83B7E', '#7E3FF2']}
//                     start={{ x: 0, y: 0 }}
//                     end={{ x: 1, y: 0 }}
//                   />
//                 ) : (
//                   <Image
//                     source={icon}
//                     style={styles.icon}
//                     tintColor={INACTIVE_COLOR}
//                     resizeMode="contain"
//                   />
//                 )
//               )}

//               {route.name !== 'Recording' && (
//                 isFocused ? (
//                   // <GradientText style={styles.label}>
//                   //   {route.name === 'PlayListScreen' ? 'Playlist' : route.name}
//                   // </GradientText>
//                   <Text
//                     style={[
//                       styles.label,
//                       { color: '#FA6144' },
//                     ]}
//                   >
//                     {route.name === 'PlayListScreen' ? t('BottomTab.Playlist') :
//                       route.name === 'Home' ? t('BottomTab.Home') :
//                         route.name === 'Profile' ? t('BottomTab.Profile') :
//                           route.name === 'Library' ? t('BottomTab.Library') :
//                             route.name}
//                   </Text>
//                 ) : (
//                   <Text
//                     style={[
//                       styles.label,
//                       { color: INACTIVE_COLOR },
//                     ]}
//                   >
//                     {route.name === 'PlayListScreen' ? t('BottomTab.Playlist') :
//                       route.name === 'Home' ? t('BottomTab.Home') :
//                         route.name === 'Profile' ? t('BottomTab.Profile') :
//                           route.name === 'Library' ? t('BottomTab.Library') :
//                             route.name}
//                   </Text>
//                 )
//               )}
//             </TouchableOpacity>
//           );
//         })}
//     </View>
//   );
// };

// export default CustomTabBar;

// const styles = StyleSheet.create({
//   // container: {
//   //   flexDirection: 'row',
//   //   justifyContent: 'space-around',
//   //   alignItems: 'center',
//   //   flex: 1,
//   // },
//   container: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     alignItems: 'center',
//     paddingTop: 4,
//   },

//   tabItem: {
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   icon: {
//     width: 18,
//     height: 19,
//     marginBottom: 4,
//   },
//   label: {
//     fontSize: 10,
//     fontWeight: '500',
//   },
// });


import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Image, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomIcons, Images } from '../share/constants/media';
import { useAppColors } from '../share/constants/color';
import AppImageLg from '../share/components/AppImageLg';
import { useTranslation } from 'react-i18next';

const ACTIVE_COLOR = '#FA6144';
const INACTIVE_COLOR = '#8E8F94';

/** Height of the bar itself, NOT counting the phone's system navigation area. */
export const TAB_BAR_HEIGHT = 62;

/**
 * Android 15+ (and RN 0.85) draws the app edge-to-edge: the app now extends
 * UNDER the system back / home / recents bar. If the tab bar doesn't add the
 * bottom inset, the system buttons sit on top of the tabs (your screenshot).
 * Some devices report 0 for a moment on first render — keep a small minimum.
 */
const ANDROID_MIN_BOTTOM = 8;

const VISIBLE_TABS = ['Home', 'PlayListScreen', 'Recording', 'Library', 'Profile'];

const getIcon = (name: string) => {
  switch (name) {
    case 'Home':
      return BottomIcons.home;
    case 'PlayListScreen':
      return Images.songplay;
    case 'Recording':
      return BottomIcons.singl;
    case 'Profile':
      return BottomIcons.profile;
    case 'Library':
      return BottomIcons.library;
    default:
      return BottomIcons.home;
  }
};

/** Bottom padding the tab bar uses — reuse it for anything placed above the bar (e.g. MiniPlayer). */
export const useTabBarBottomInset = () => {
  // Inside tab screens the context reports 0, so also use the inset the OS
  // measured at launch. Works for 3-button (~48) and gesture (~16–24) nav.
  const ctx = useSafeAreaInsets().bottom;
  const native = initialWindowMetrics?.insets.bottom ?? 0;
  const bottom = Math.max(ctx, native);
  return Platform.OS === 'android' ? Math.max(bottom, ANDROID_MIN_BOTTOM) : bottom;
};

const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const color = useAppColors();
  const { t } = useTranslation();
  // Read insets directly: the `insets` prop can be 0 when the navigator
  // overrides safeAreaInsets or the bar is rendered outside the provider.
  const bottomInset = useTabBarBottomInset();

  const currentRouteName = state.routes[state.index]?.name;
  if (currentRouteName === 'Recording') return null;

  const labelFor = (name: string) =>
    name === 'PlayListScreen'
      ? t('BottomTab.Playlist')
      : name === 'Home'
        ? t('BottomTab.Home')
        : name === 'Profile'
          ? t('BottomTab.Profile')
          : name === 'Library'
            ? t('BottomTab.Library')
            : name;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: color.darkbackround,
          height: TAB_BAR_HEIGHT + bottomInset,
          paddingBottom: bottomInset,
        },
      ]}
    >
      {state.routes
        .filter(route => VISIBLE_TABS.includes(route.name))
        .map(route => {
          const isFocused = currentRouteName === route.name;
          const icon = getIcon(route.name);

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          // Centre mic button
          if (route.name === 'Recording') {
            return (
              <TouchableOpacity
                key={route.key}
                onPress={onPress}
                style={styles.tabItem}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Sing"
              >
                <Image source={icon} style={styles.micIcon} resizeMode="cover" />
              </TouchableOpacity>
            );
          }

          const isProfile = route.name === 'Profile';
          const iconSize = isProfile ? { width: 15, height: 22 } : { width: 18, height: 19 };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={styles.tabItem}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
            >
              {/* Fixed-height box so every label sits on the same line */}
              <View style={styles.iconBox}>
                {isFocused ? (
                  <AppImageLg
                    source={icon}
                    width={iconSize.width}
                    height={iconSize.height}
                    style={iconSize}
                    colors={['#FA6144', '#D83B7E', '#7E3FF2']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    resizeMode="contain"
                  />
                ) : (
                  <Image
                    source={icon}
                    style={iconSize}
                    tintColor={INACTIVE_COLOR}
                    resizeMode="contain"
                  />
                )}
              </View>

              <Text
                numberOfLines={1}
                style={[styles.label, { color: isFocused ? ACTIVE_COLOR : INACTIVE_COLOR }]}
              >
                {labelFor(route.name)}
              </Text>
            </TouchableOpacity>
          );
        })}
    </View>
  );
};

export default CustomTabBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  tabItem: {
    flex: 1, // equal width per tab on every screen size
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  micIcon: {
    width: 58,
    height: 58,
  },
  label: {
    fontSize: 10,
    fontWeight: '500',
    includeFontPadding: false, // Android: stops labels being pushed down
  },
});