// import React, { useEffect } from 'react';
// import {
//   StyleSheet,
//   Platform,
//   useWindowDimensions,
//   View,
// } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import CustomTabBar from './CustomTabBar';
// import { useAppDispatch, useAppSelector } from '../share/hooks/useAppSelector';
// import MiniPlayer from '../share/components/MiniPlayer';
// import { restoreLastPlayedSong } from '../services/player';

// const Tab = createBottomTabNavigator();

// type Props = {
//   screens: {
//     name: string;
//     component: React.ComponentType<any>;
//   }[];
// };

// export const HideableBottomTabs = ({ screens }: Props) => {
//   const { width } = useWindowDimensions();
//   const insets = useSafeAreaInsets();
//   const dispatch = useAppDispatch();
//   const playsong = useAppSelector((state: any) => state.auth.playsong);
//   const loginState = useAppSelector(
//     (state: any) => state.auth.loginState
//   );

//   const isTablet = width >= 768;
//   const TAB_HEIGHT = isTablet ? 85 : 65;

//   useEffect(() => {
//     restoreLastPlayedSong();
//   }, []);

//   return (
//     <View style={styles.root}>
//       <Tab.Navigator
//         screenOptions={{
//           headerShown: false,
//           tabBarShowLabel: false,
//           tabBarStyle:
//             loginState === 'first'
//               ? { display: 'none' }
//               : styles.tabBar,
//         }}
//         tabBar={(props) => {
//           const currentRoute =
//             props.state.routes[props.state.index]?.name;

//           // Always hide tab bar for these screens
//           if (
//             loginState === 'first' ||
//             currentRoute === '.' ||
//             currentRoute === 'Recording' ||
//             currentRoute === 'SearchSongSecreen' ||
//             currentRoute === 'SelectedArtistScreen' ||
//             currentRoute === 'AllArtistScreen' ||
//             // currentRoute === 'PlayListScreen' ||
//             currentRoute === 'GenreScreen' ||
//             currentRoute === 'PerformanceScreen' ||
//             currentRoute === 'SettingScreen' ||
//             currentRoute === 'ManageProfileScreen' ||
//             currentRoute === 'NotificationScreen' ||
//             currentRoute === 'CreatePlaylist' ||
//             currentRoute === 'PlaylistDetailScreen' ||
//             currentRoute === 'RecordingList' ||

//             currentRoute === 'LanguageScreen' ||
//             currentRoute === 'DownloadsScreen' ||
//             currentRoute === 'VocalRecordingScreen' ||
//             currentRoute === 'SongsListScreen' ||
//             currentRoute === 'TermsConditionsScreen' ||
//             currentRoute === 'PrivacyPolicyScreen' ||
//             currentRoute === 'AboutKarKabScreen' ||
//             currentRoute === 'ContactUsScreen' ||
//             currentRoute === 'Search'
//           ) {
//             return null;
//           }

//           return (
//             <View
//               style={[
//                 styles.tabContainer,
//                 {
//                   height: TAB_HEIGHT,
//                 },
//               ]}
//             >
//               <CustomTabBar {...props} />
//             </View>
//           );
//         }}
//       >
//         {screens.map((screen) => (
//           <Tab.Screen
//             key={screen.name}
//             name={screen.name}
//             component={screen.component}
//           />
//         ))}
//       </Tab.Navigator>
//       <MiniPlayer bottomOffset={78} />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   root: {
//     flex: 1,
//   },

//   tabBar: {
//     backgroundColor: 'transparent',
//     borderTopWidth: 0,
//   },

//   tabContainer: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,

//     backgroundColor:
//       Platform.OS === 'android'
//         ? 'rgba(255,255,255,0.95)'
//         : 'transparent',

//     elevation: 12,

//     shadowColor: '#000',
//     shadowOpacity: 0.12,
//     shadowRadius: 8,
//     shadowOffset: {
//       width: 0,
//       height: -2,
//     },

//     overflow: 'hidden',
//     zIndex: 999,
//     borderTopColor: '#333',
//     borderTopWidth: 1,
//   },
// });


import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import CustomTabBar, { TAB_BAR_HEIGHT, useTabBarBottomInset } from './CustomTabBar';
import { useAppSelector } from '../share/hooks/useAppSelector';
import MiniPlayer from '../share/components/MiniPlayer';

const Tab = createBottomTabNavigator();

type Props = {
  screens: {
    name: string;
    component: React.ComponentType<any>;
  }[];
};

/** Background shown in the space kept free under a screen (match your app background). */
const SCREEN_BG = '#000000';

/**
 * Screens WITH the tab bar: also keep space for the bar itself, so the last
 * list item / button is never under it. Leave false if those screens already
 * add their own bottom spacing (otherwise you'd get double space).
 */
const PAD_SCREENS_WITH_TAB_BAR = false;

/** Screens where the tab bar is hidden. */
const HIDE_TAB_BAR_ON = new Set([
  '.',
  'Recording',
  'Search',
  'SearchSongSecreen',
  'SelectedArtistScreen',
  'AllArtistScreen',
  'GenreScreen',
  'PerformanceScreen',
  'SettingScreen',
  'ManageProfileScreen',
  'NotificationScreen',
  'CreatePlaylist',
  'PlaylistDetailScreen',
  'RecordingList',
  'LanguageScreen',
  'DownloadsScreen',
  'VocalRecordingScreen',
  'SongsListScreen',
  'TermsConditionsScreen',
  'PrivacyPolicyScreen',
  'AboutKarKabScreen',
  'ContactUsScreen',
]);

export const HideableBottomTabs = ({ screens }: Props) => {
  const loginState = useAppSelector((state: any) => state.auth.loginState);
  const bottomInset = useTabBarBottomInset();

  // NOTE: restoreLastPlayedSong() is already called by the MiniPlayer
  // (once per launch) — calling it here too was a duplicate.

  return (
    <View style={styles.root}>
      <Tab.Navigator
        // ONE place that keeps every tab screen clear of Android's
        // back/home/recents bar (and the iPhone home indicator).
        // Screens no longer need their own `isThreeButtonNav ? ms(35) : 0`.
        screenOptions={({ route }) => {
          const tabBarHidden = loginState === 'first' || HIDE_TAB_BAR_ON.has(route.name);
          const paddingBottom = tabBarHidden
            ? bottomInset
            : PAD_SCREENS_WITH_TAB_BAR
              ? TAB_BAR_HEIGHT + bottomInset
              : 0;
          return {
            headerShown: false,
            tabBarShowLabel: false,
            sceneStyle: { paddingBottom, backgroundColor: SCREEN_BG },
          };
        }}
        tabBar={props => {
          const currentRoute = props.state.routes[props.state.index]?.name;
          if (loginState === 'first' || HIDE_TAB_BAR_ON.has(currentRoute)) {
            return null;
          }

          // No fixed height and no overflow:hidden here.
          // CustomTabBar sizes itself (bar + Android system-button area).
          // The old wrapper was height 65 + overflow hidden + bottom 0, which
          // put the tabs under Android's back/home/recents buttons and
          // clipped the padding CustomTabBar added.
          return (
            <View style={styles.tabContainer}>
              <CustomTabBar {...props} />
            </View>
          );
        }}
      >
        {screens.map(screen => (
          <Tab.Screen key={screen.name} name={screen.name} component={screen.component} />
        ))}
      </Tab.Navigator>

      {/* Sits just above the tab bar on every device */}
      <MiniPlayer bottomOffset={TAB_BAR_HEIGHT + bottomInset + 8} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tabContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
    zIndex: 999,
  },
});
