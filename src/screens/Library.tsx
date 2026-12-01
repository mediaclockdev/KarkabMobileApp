// import {
//   StyleSheet,
//   View,
//   TouchableOpacity,
//   ImageBackground,
//   TextInput,
//   ActivityIndicator,
//   TouchableWithoutFeedback,
//   Keyboard,
//   Platform,
//   KeyboardAvoidingView,
//   ScrollView,
// } from "react-native"
// import Header from "../share/components/Header";
// import color, { useAppColors } from "../share/constants/color";
// import AppText from "../share/components/AppText";
// import LinearGradient from 'react-native-linear-gradient';
// import AppImage from "../share/components/AppImage";
// import { Banner, BottomIcons, Images, Logo } from "../share/constants/media";
// import Librarylist, { MusicItem } from "../share/components/Librarylist";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { Inter } from "../share/constants/fonts";
// import apiUrls from "../services/apiUrls";
// import ApiService from '../services/api';
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { useFocusEffect, useNavigation } from '@react-navigation/native'
// import { useAppSelector } from "../share/hooks/useAppSelector";
// import Sound from 'react-native-nitro-sound';
// import { GlobalImage } from "../share/utils/GlobalImage";
// import { useTranslation } from "react-i18next";
// import Toast from "react-native-toast-message";
// import SearchBar from '../share/components/SearchBar';
// const LIMIT = 15;

// export type LibraryTab = 'Songs' | 'Favorites' | 'Recently Played' | 'My Recordings';

// const Library = () => {
//   const color = useAppColors();
//   const { t } = useTranslation();
//   const navigation = useNavigation();

//   // Counts & Stats
//   const [favoritescount, setFavoritescount] = useState(0);
//   const [recordingcount, setRecordingcount] = useState(0);
//   const [numberofsong, setNumberofsong] = useState(0);

//   // Songs & Pagination States
//   const [songdata, setSongdata] = useState<MusicItem[]>([]);
//   const [page, setPage] = useState(1);
//   const [hasMore, setHasMore] = useState(true);
//   const [isLoading, setIsLoading] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);
//   const [loadingMore, setLoadingMore] = useState(false);

//   // Filter & Search
//   const [searchText, setSearchText] = useState('');
//   const [visible, setVisible] = useState(true);
//   const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
//   const [isRecentlyPlayedSorted, setIsRecentlyPlayedSorted] = useState(false);
//   const [selectedTab, setSelectedTab] = useState<LibraryTab>('Songs');

//   const tabList = useMemo<{ id: LibraryTab; title: string }[]>(() => [
//     { id: 'Songs', title: t('Home.Songs') || 'Songs' },
//     { id: 'Favorites', title: t('Library.Favorites') || 'Favorites' },
//     { id: 'Recently Played', title: t('Home.RecentlyPlayed') || 'Recently Played' },
//     { id: 'My Recordings', title: t('Profile.Myrecordings') || 'My Recordings' },
//   ], [t]);
//   // Recordings & Audio States
//   const [recdata, setRecdata] = useState<any[]>([]);
//   const [playingId, setPlayingId] = useState<string | null>(null);
//   const [progressMap, setProgressMap] = useState<Record<string, number>>({});

//   const playsong = useAppSelector((state: any) => state.auth.playsong);
//   const recordingRefresh = useAppSelector((state: any) => state.auth.recordingRefresh);
//   const songRequestsRef = useRef(new Set<string>());

//   const activeTabRef = useRef<LibraryTab>('Songs');
//   const requestIdRef = useRef<number>(0);

//   const ferture = [
//     {
//       image: Images.music,
//       title: 'Songs\nAvailable',
//       number: numberofsong,
//       bordercolor: '#8F4602',
//     },
//     {
//       image: Images.like,
//       title: 'Favourites\nSongs',
//       number: favoritescount,
//       bordercolor: '#8F4602',
//     },
//     {
//       image: Images.mic,
//       title: 'Karaoke\nSessions',
//       number: recordingcount,
//       bordercolor: '#8F4602',
//     },
//     // {
//     //   image: Logo.headponeicon,
//     //   title: 'Recently\nSung',
//     //   number: 0,
//     //   bordercolor: '#9E8F1F',
//     // },
//   ];

//   useFocusEffect(
//     useCallback(() => {
//       return async () => {
//         try {
//           await Sound.stopPlayer();
//           Sound.removePlayBackListener();
//         } catch (e) { }
//       };
//     }, [])
//   );



//   // Load tab data helper
//   const loadTabData = (tab: LibraryTab, pageNumber = 1, isRefresh = false) => {
//     if (tab === 'Songs') {
//       songlist(pageNumber, isRefresh);
//     } else if (tab === 'Favorites') {
//       getFavorites(pageNumber, isRefresh);
//     } else if (tab === 'Recently Played') {
//       getRecentplay(pageNumber, isRefresh);
//     } else if (tab === 'My Recordings') {
//       getRecording(isRefresh);
//     }
//   };




//   useFocusEffect(
//     useCallback(() => {
//       if (activeTabRef.current !== 'Songs') {
//         setSongdata([]);
//       }
//       activeTabRef.current = 'Songs';
//       setSelectedTab('Songs');
//       setIsRecentlyPlayedSorted(false);
//       setPage(1);
//       setHasMore(true);
//       setSearchText('');
//       setVisible(true);
//       setLoadingMore(false);
//       loadTabData('Songs', 1, false);
//     }, [])
//   );




//   useEffect(() => {
//     if (activeTabRef.current === 'My Recordings') {
//       getRecording(false);
//     }
//   }, [recordingRefresh]);

//   const normalizeText = (text: any) => {
//     return String(text ?? '')
//       .toLowerCase()
//       .trim()
//       // Normalize Arabic letters
//       .replace(/[إأآ]/g, 'ا')
//       .replace(/ى/g, 'ي')
//       .replace(/ة/g, 'ه')
//       .replace(/ؤ/g, 'و')
//       .replace(/ئ/g, 'ي')
//       // Remove Arabic diacritics
//       .replace(/[\u064B-\u065F\u0670]/g, '')
//       // Remove Arabic tatweel
//       .replace(/ـ/g, '')
//       // Normalize extra spaces
//       .replace(/\s+/g, ' ');
//   };

//   // Fetch songs with pagination
//   const songlist = async (pageNumber = 1, isRefresh = false) => {
//     const reqId = ++requestIdRef.current;
//     const tab: LibraryTab = 'Songs';

//     try {
//       if (isRefresh) {
//         setRefreshing(true);
//       } else if (pageNumber === 1) {
//         setIsLoading(true);
//       } else {
//         setLoadingMore(true);
//       }

//       const response = await ApiService.get(apiUrls.getsonglist, {
//         params: {
//           page: pageNumber,
//           limit: LIMIT,
//         },
//       });

//       if (reqId !== requestIdRef.current || activeTabRef.current !== tab) {
//         return;
//       }

//       const data = (response as any).data;
//       if (data?.success) {
//         const incomingSongs = data?.songs || [];

//         if (pageNumber === 1) {
//           setSongdata(incomingSongs);
//         } else {
//           setSongdata(prev => {
//             const existingIds = new Set(prev.map(s => String(s.id)));
//             const newSongs = incomingSongs.filter((s: any) => !existingIds.has(String(s.id)));
//             if (newSongs.length === 0) {
//               setHasMore(false);
//               return prev;
//             }
//             return [...prev, ...newSongs];
//           });
//         }

//         const total = data?.total_songs ?? data?.total ?? incomingSongs.length;
//         setNumberofsong(total);
//         if (data?.favorite_songs_count !== undefined) {
//           setFavoritescount(data.favorite_songs_count);
//         }
//         if (data?.overall_recordings_count !== undefined) {
//           setRecordingcount(data.overall_recordings_count);
//         }

//         setHasMore(incomingSongs.length >= LIMIT);
//         setPage(pageNumber);
//       } else {
//         if (pageNumber === 1) {
//           setSongdata([]);
//         }
//         setHasMore(false);
//       }
//     } catch (error) {
//       console.log('songlist ERROR:', error);
//     } finally {
//       if (reqId === requestIdRef.current) {
//         setIsLoading(false);
//         setRefreshing(false);
//         setLoadingMore(false);
//       }
//     }
//   };

//   const getFavorites = async (pageNumber = 1, isRefresh = false) => {
//     const reqId = ++requestIdRef.current;
//     const tab: LibraryTab = 'Favorites';

//     try {
//       if (isRefresh) {
//         setRefreshing(true);
//       } else if (pageNumber === 1) {
//         setIsLoading(true);
//       } else {
//         setLoadingMore(true);
//       }

//       const response = await ApiService.get(apiUrls.favorites, {
//         params: {
//           page: pageNumber,
//           limit: LIMIT,
//         },
//       });

//       if (reqId !== requestIdRef.current || activeTabRef.current !== tab) {
//         return;
//       }

//       const data = (response as any).data;

//       if (data?.success) {
//         const incomingSongs = data?.songs || [];

//         if (pageNumber === 1) {
//           setSongdata(incomingSongs);
//           const total = data?.total_songs ?? data?.total ?? incomingSongs.length;
//           setNumberofsong(total);
//           setFavoritescount(total);
//         } else {
//           setSongdata(prev => {
//             const existingIds = new Set(prev.map(s => String(s.id)));
//             const newSongs = incomingSongs.filter((s: any) => !existingIds.has(String(s.id)));
//             if (newSongs.length === 0) {
//               setHasMore(false);
//               return prev;
//             }
//             const updated = [...prev, ...newSongs];
//             setNumberofsong(data?.total_songs ?? data?.total ?? updated.length);
//             return updated;
//           });
//         }
//         setHasMore(incomingSongs.length >= LIMIT);
//         setPage(pageNumber);
//       } else {
//         if (pageNumber === 1) {
//           setSongdata([]);
//         }
//         setHasMore(false);
//       }
//     } catch (error) {
//       console.log("FAVORITES ERROR:", error);
//     } finally {
//       if (reqId === requestIdRef.current) {
//         setIsLoading(false);
//         setRefreshing(false);
//         setLoadingMore(false);
//       }
//     }
//   };

//   const getRecentplay = async (pageNumber = 1, isRefresh = false) => {
//     const reqId = ++requestIdRef.current;
//     const tab: LibraryTab = 'Recently Played';

//     try {
//       if (isRefresh) {
//         setRefreshing(true);
//       } else if (pageNumber === 1) {
//         setIsLoading(true);
//       } else {
//         setLoadingMore(true);
//       }

//       const response = await ApiService.get(apiUrls.recentlypalyed, {
//         params: {
//           page: pageNumber,
//           limit: LIMIT,
//         },
//       });

//       if (reqId !== requestIdRef.current || activeTabRef.current !== tab) {
//         return;
//       }

//       const data = (response as any).data;

//       if (data?.success) {
//         const incomingSongs = data?.songs || [];

//         if (pageNumber === 1) {
//           setSongdata(incomingSongs);
//           const total = data?.total_songs ?? data?.total ?? incomingSongs.length;
//           setNumberofsong(total);
//         } else {
//           setSongdata(prev => {
//             const existingIds = new Set(prev.map(s => String(s.id)));
//             const newSongs = incomingSongs.filter((s: any) => !existingIds.has(String(s.id)));
//             if (newSongs.length === 0) {
//               setHasMore(false);
//               return prev;
//             }
//             const updated = [...prev, ...newSongs];
//             setNumberofsong(data?.total_songs ?? data?.total ?? updated.length);
//             return updated;
//           });
//         }
//         setHasMore(incomingSongs.length >= LIMIT);
//         setPage(pageNumber);
//       } else {
//         if (pageNumber === 1) {
//           setSongdata([]);
//         }
//         setHasMore(false);
//       }
//     } catch (error) {
//       console.log("RECENTLY PLAYED ERROR:", error);
//     } finally {
//       if (reqId === requestIdRef.current) {
//         setIsLoading(false);
//         setRefreshing(false);
//         setLoadingMore(false);
//       }
//     }
//   };

//   const getRecording = async (isRefresh = false) => {
//     const reqId = ++requestIdRef.current;
//     const tab: LibraryTab = 'My Recordings';

//     try {
//       if (isRefresh) {
//         setRefreshing(true);
//       } else {
//         setIsLoading(true);
//       }

//       const response = await ApiService.get(apiUrls.getrecording);

//       if (reqId !== requestIdRef.current || activeTabRef.current !== tab) {
//         return;
//       }

//       const data = (response as any).data;
//       if (data?.success) {
//         const recordings = (data?.recordings || []).map((r: any) => ({
//           ...r,
//           isRecording: true,
//         }));
//         setSongdata(recordings);
//         setNumberofsong(recordings.length);
//         setRecordingcount(recordings.length);
//       } else {
//         setSongdata([]);
//         setNumberofsong(0);
//       }
//       setHasMore(false);
//       setPage(1);
//     } catch (error) {
//       console.log("getrecording ERROR:", error);
//     } finally {
//       if (reqId === requestIdRef.current) {
//         setIsLoading(false);
//         setRefreshing(false);
//         setLoadingMore(false);
//       }
//     }
//   };


//   useEffect(() => {
//     handleRefresh()
//   }, [recordingRefresh])

//   // Pull-to-refresh
//   const handleRefresh = async () => {
//     setHasMore(activeTabRef.current !== 'My Recordings');
//     loadTabData(activeTabRef.current, 1, true);
//   };

//   // Pagination on scroll
//   const handleLoadMore = () => {
//     const ids = songdata
//   .map(song => song?.id)
//   .filter(id => id != null)
//   .map(String);

// console.log('[Library] onLoadMore', JSON.stringify({
//   page,
//   loaded: songdata.length,
//   uniqueIds: new Set(ids).size,
//   missingIds: songdata.length - ids.length,
//   lastLoaded: songdata.slice(-3).map(song => ({
//     id: song.id,
//     title: song.title,
//   })),
//   lastDisplayed: filteredSongs.slice(-3).map(song => ({
//     id: song.id,
//     title: song.title,
//   })),
// }));
//     if (isLoading || loadingMore || !hasMore || searchText.trim().length > 0) {
//       return;
//     }
//     const currentTab = activeTabRef.current;
//     if (currentTab === 'My Recordings') {
//       return; // Recordings are not paginated
//     }
//     loadTabData(currentTab, page + 1, false);
//   };

//   const handlepages = (item: string) => {
//     if (item === 'Playlists') {
//       (navigation as any).navigate('PlayListScreen', {
//         previousScreen: 'Library',
//       });
//       return;
//     }

//     if (item !== 'Songs' && item !== 'Favorites' && item !== 'Recently Played' && item !== 'My Recordings') {
//       return;
//     }

//     const tab = item as LibraryTab;
//     if (tab === selectedTab && songdata.length > 0) {
//       return;
//     }

//     activeTabRef.current = tab;
//     setSelectedTab(tab);
//     setIsRecentlyPlayedSorted(false);
//     setSongdata([]);
//     setPage(1);
//     setHasMore(tab !== 'My Recordings');
//     setSearchText('');
//     setIsLoading(true);
//     setLoadingMore(false);

//     if (tab === 'Songs') {
//       setVisible(true);
//     } else if (tab === 'Favorites') {
//       setVisible(false);
//     }

//     loadTabData(tab, 1, false);
//   };

//   // Search & Sort filter
//   const filteredSongs = (() => {
//     const list = (songdata || []).filter(item => {
//       if (!searchText.trim()) return true;

//       const search = normalizeText(searchText);

//       const title = normalizeText(item?.title);

//       const artist = normalizeText(
//         typeof item?.artist === 'object'
//           ? (item?.artist as any)?.name
//           : item?.artist
//       );

//       const badge = normalizeText(item?.badge);

//       return (
//         title.includes(search) ||
//         artist.includes(search) ||
//         badge.includes(search)
//       );
//     });

//     if (selectedTab === 'Recently Played' && !isRecentlyPlayedSorted) {
//       return list;
//     }

//     return [...list].sort((a, b) => {
//       if (selectedTab === 'My Recordings') {
//         const timeA = a?.created_at ? new Date(a.created_at).getTime() : 0;
//         const timeB = b?.created_at ? new Date(b.created_at).getTime() : 0;
//         const safeA = Number.isNaN(timeA) ? 0 : timeA;
//         const safeB = Number.isNaN(timeB) ? 0 : timeB;
//         return sortOrder === 'asc' ? safeB - safeA : safeA - safeB;
//       }

//       const comparison = normalizeText(a?.title).localeCompare(
//         normalizeText(b?.title),
//         ['ar', 'en'],
//         { sensitivity: 'base' }
//       );

//       return sortOrder === 'asc' ? comparison : -comparison;
//     });
//   })();

//   useEffect(() => {
//     if (!__DEV__ || selectedTab !== 'Songs' || !filteredSongs.length) return;

//     const ids = filteredSongs
//       .map(song => song.id)
//       .filter(id => id != null)
//       .map(String);

//     console.log('[Library] songs passed to Librarylist', {
//       page,
//       rows: filteredSongs.length,
//       uniqueIds: new Set(ids).size,
//       missingIds: filteredSongs.length - ids.length,
//       lastFive: filteredSongs.slice(-5).map(song => ({
//         id: song.id,
//         title: song.title,
//       })),
//     });
//   }, [selectedTab, page, filteredSongs]);

//   // Render everything above the songs list inside ListHeaderComponent
//   const renderHeader = () => (
//     <View style={{ gap: 20, paddingTop: 16 }}>

//       {/* 4 Feature Cards */}


//       {visible && (
//         <>

//           {/* Karaoke Banner */}
//           {/* <View
//             style={{
//               borderWidth: 1,
//               borderColor: 'brown',
//               height: 133,
//               borderRadius: 10,
//               overflow: 'hidden',
//             }}
//           >
//             <ImageBackground source={Banner.addbanner} resizeMode="cover" style={{ flex: 1, width: '100%' }}>
//               <View style={{ paddingVertical: 10, marginHorizontal: 15 }}>
//                 <AppText color="#fff" fontSize={16} fontFamily={Inter.bold}>
//                   {t('Library.featuredsudanese')}
//                 </AppText>
//                 <AppText color="#F29803" fontSize={16} fontFamily={Inter.bold}>
//                   {t('Library.Karaoke')}
//                 </AppText>
//                 <AppText color="#FFFFFF" fontSize={10} fontFamily={Inter.bold}>
//                   {t('Library.madeyournextgathering')}
//                 </AppText>

//                 <TouchableOpacity
//                   style={{ height: 29, width: 105 }}
//                   onPress={() => {
//                     (navigation as any).navigate('Recording', { prevScreen: 'Library', data: '' });
//                   }}
//                 >
//                   <LinearGradient
//                     colors={['#F36902', '#E04A0F', '#BD1221']}
//                     start={{ x: 0.2, y: 0 }}
//                     end={{ x: 1, y: 1 }}
//                     style={{
//                       width: 135,
//                       height: 29,
//                       borderRadius: 10,
//                       overflow: 'hidden',
//                       justifyContent: 'center',
//                       alignItems: 'center',
//                       borderWidth: 1,
//                       borderColor: '#D86F0C',
//                       marginTop: 8,
//                     }}
//                   >
//                     <View style={{ paddingHorizontal: 8, justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center', width: 135 }}>
//                       <AppImage source={Images.hmic} height={14.58} width={14.58} />
//                       <AppText color="#FFFFFF" fontSize={11} fontFamily={Inter.bold}>
//                         {t('Library.SingItYourOwn')}
//                       </AppText>
//                       <AppImage source={Images.arrow} height={8} width={9} tintColor={"#FFFFFF"} />
//                     </View>
//                   </LinearGradient>
//                 </TouchableOpacity>
//               </View>
//             </ImageBackground>
//           </View> */}

//           {/* {recdata?.length ? (
//             <>

        
//               <View style={[styles.titles, { width: '100%' }]}>
//                 <View style={{ flexDirection: 'row', gap: 5, justifyContent: "center", alignItems: 'center' }}>
//                   <AppText color={'#FB6B01'} fontSize={14} fontWeight="500" fontFamily={Inter.regular}>
//                     {t('Library.continuesinging')}
//                   </AppText>
//                   <AppImage source={Banner.brightstar} height={12} width={12} />
//                 </View>

//                 <TouchableOpacity
//                   onPress={() => {
//                     (navigation as any).navigate('RecordingList', {
//                       recordings: recdata,
//                       previousScreen: 'Library',
//                       isRecordings: true,
//                     });
//                   }}
//                   style={{ flexDirection: 'row', gap: 5, justifyContent: 'center', alignItems: 'center' }}
//                 >
//                   <AppText color={color.darkthemetext} fontSize={14} fontWeight="500" fontFamily={Inter.regular}>
//                     {t('Library.Viewall')}
//                   </AppText>
//                   <AppImage source={Images.arrow} width={5} height={8} tintColor={color.darkthemetext} />
//                 </TouchableOpacity>
//               </View>





//               <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
//                 {recdata.slice(0, 4).map((item, index) => (
//                   <View
//                     key={index}
//                     style={{
//                       borderWidth: 1,
//                       borderColor: 'brown',
//                       borderRadius: 8,
//                       width: '23%',
//                       height: 116,
//                       overflow: 'hidden',
//                     }}
//                   >
//                     <ImageBackground
//                       source={GlobalImage(item?.album_picture_url)}
//                       resizeMode="cover"
//                       style={{ flex: 1, padding: 8, justifyContent: 'space-between' }}
//                     >
//                       <TouchableOpacity
//                         onPress={() => (navigation as any).navigate('.', { id: item.id, type: 'recordings', previousScreen: 'Library' })}
//                         style={{
//                           height: 27,
//                           width: 27,
//                           borderRadius: 20,
//                           borderWidth: 1,
//                           borderColor: '#40413E',
//                           backgroundColor: '#050808',
//                           justifyContent: 'center',
//                           alignItems: 'center',
//                           alignSelf: 'flex-end',
//                         }}
//                       >
//                         {playingId === item.id ? (
//                           <AppImage source={Images.playicon} height={10} width={10} />
//                         ) : (
//                           // <View style={styles.pauseContainer}>
//                           //   <View style={styles.pauseLine} />
//                           //   <View style={styles.pauseLine} />
//                           // </View>
//                           <AppImage source={Images.playicon} height={10} width={10} />
//                         )}
//                       </TouchableOpacity>

//                       <View>
//                         <AppText fontSize={11} fontFamily={Inter.regular} color="#FFFFFF" numberOfLines={1}>
//                           {item.album_name}
//                         </AppText>
//                         <AppText fontSize={10} fontFamily={Inter.regular} color="#C0C2C1" numberOfLines={1}>
//                           {item.status}
//                         </AppText>
//                         <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, marginTop: 6 }}>
//                           <View
//                             style={{
//                               width: `${progressMap[item.id] || 0}%`,
//                               height: '100%',
//                               backgroundColor: '#F3870C',
//                               borderRadius: 4,
//                             }}
//                           />
//                         </View>
//                       </View>
//                     </ImageBackground>
//                   </View>
//                 ))}
//               </View>
//             </>

//           ) : (
           
//             null
//           )} */}



//           {/* All Songs Count & Search Bar */}
//           {/* <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
//             <View style={{ flexDirection: 'row' }}>
//               <AppText color="#F46E00" fontSize={12} fontFamily={Inter.regular}>
//                 {t('Library.allsongs')}
//               </AppText>
//               <AppText color="#CDCECB" fontSize={12} fontFamily={Inter.regular}>
//                 {" (" + (numberofsong || songdata.length) + ")"}
//               </AppText>
//             </View>

//             <View style={{ flexDirection: 'row', gap: 10 }}>
//               <View
//                 style={{
//                   flexDirection: 'row',
//                   borderWidth: 1,
//                   borderColor: '#242424',
//                   alignItems: 'center',
//                   borderRadius: 12,
//                   width: 204,
//                   gap: 5,
//                   paddingHorizontal: 10,
//                 }}
//               >
//                 <AppImage source={BottomIcons.search} height={14} width={14} tintColor={"#CDCECB"} />
//                 <TextInput
//                   value={searchText}
//                   onChangeText={setSearchText}
//                   placeholder={t('Library.searchsongs,artists...')}
//                   placeholderTextColor={"#CDCECB"}
//                   style={{ fontSize: 10, color: '#FFFF', flex: 1 }}
//                 />
//               </View>

//               <TouchableOpacity style={{ padding: 10, borderWidth: 1, borderColor: '#303030', borderRadius: 12 }}>
//                 <AppImage source={Logo.gfilter} height={12} width={25} />
//               </TouchableOpacity>
//             </View>
//           </View> */}
//         </>
//       )}
//     </View>
//   );
//   const toggleSort = () => {
//     if (selectedTab === 'Recently Played') {
//       if (!isRecentlyPlayedSorted) {
//         setIsRecentlyPlayedSorted(true);
//         setSortOrder('asc');
//         return;
//       }
//       if (sortOrder === 'asc') {
//         setSortOrder('desc');
//         return;
//       }
//       setIsRecentlyPlayedSorted(false);
//       setSortOrder('asc');
//       return;
//     }
//     setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
//   };

//   const memoizedHeader = useMemo(() => {
//     return renderHeader();
//   }, [
//     numberofsong,
//     favoritescount,
//     recordingcount,
//     visible,
//     recdata,
//     searchText,
//     songdata.length,
//     t,
//     color.darkthemetext,
//   ]);

//   return (
//     <SafeAreaView
//       style={[styles.container, { backgroundColor: color.darkbackround }]}
//     >
//       <View style={{ flex: 1 }}>
//         <Header
//           rightIcon={Images.bell}
//           headername={t('BottomTab.Library')}
//           headertitle={t('Library.KaraokeSessions')}
//           headertitle2={numberofsong}
//           onRightPress={() => { (navigation as any).navigate('NotificationScreen', { previousScreen: 'Library' }) }}
//           rightView={
//             <LinearGradient
//               colors={['#845726', '#4D2001']}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={{ borderRadius: 8 }}
//             >
//               <TouchableOpacity
//                 style={{
//                   width: 62,
//                   height: 28,
//                   borderRadius: 8,
//                   flexDirection: 'row',
//                   backgroundColor: color.darkbackround,
//                   justifyContent: 'center',
//                   alignItems: 'center',
//                   gap: 2,
//                   margin: 1,
//                 }}
//                 onPress={() => {
//                   (navigation as any).navigate('Recording');
//                 }}
//               >
//                 <AppImage source={Images.mic} width={15} height={15} tintColor={color.darkthemetext} />
//                 <AppText color={color.darkthemetext} fontSize={10} fontWeight="400" fontFamily={Inter.bold}>
//                   {t('Library.Sing')}
//                 </AppText>
//               </TouchableOpacity>
//             </LinearGradient>
//           }
//         />
//         <SearchBar

//           value={''}
//           onFilterPress={() => console.log('filter')}
//           onPress={() => {
//             (navigation as any).navigate('SearchSongSecreen', { previousScreen: 'Home' });
//           }}
//         />

//         {/* Top Tabs */}
//         <View style={[styles.toptitle, { backgroundColor: color.darkbackround, borderColor: '#302E2E', marginTop: 10 }]}>
//           <ScrollView
//             horizontal
//             showsHorizontalScrollIndicator={false}
//             contentContainerStyle={styles.toptitleScroll}
//           >
//             {tabList.map((tab) => (
//               <TouchableOpacity
//                 key={tab.id}
//                 style={styles.tabItem}
//                 onPress={() => handlepages(tab.id)}
//               >
//                 <AppText
//                   color={color.darkthemetext}
//                   fontSize={12}
//                   fontWeight="500"
//                   fontFamily={Inter.medium}
//                 >
//                   {tab.title}
//                 </AppText>
//                 {selectedTab === tab.id && (
//                   <LinearGradient
//                     colors={['#FF741D', '#E52B8D', '#9A16F5']}
//                     start={{ x: 0, y: 0 }}
//                     end={{ x: 1, y: 0 }}
//                     style={styles.bottomLine}
//                   />
//                 )}
//               </TouchableOpacity>
//             ))}
//           </ScrollView>
//         </View>



//         {/* Filter Row */}
//         <View style={styles.filterview}>
//           {/* All Genres */}
//           <View
//             style={{
//               borderRadius: 25,
//               // backgroundColor: color.graycolor,
//               borderWidth: 1,
//               borderColor: '#292727',
//             }}
//           >
//             <TouchableOpacity
//               // onPress={() => {
//               //   setPage(1);
//               //   songlist(1);
//               //   setVisible(true);
//               // }}
//               onPress={() => handlepages('Songs')}
//               style={[styles.filter, { margin: 1 }]}
//             >
//               {selectedTab === 'Songs' ? (
//                 <LinearGradient
//                   colors={['#FF741D', '#E52B8D', '#9A16F5']}
//                   start={{ x: 0, y: 0 }}
//                   end={{ x: 1, y: 0 }}
//                   style={{
//                     flex: 1,
//                     borderRadius: 25,
//                     justifyContent: 'center',
//                     alignItems: 'center',
//                     height: 28,
//                     width: 80,
//                   }}
//                 >
//                   <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
//                     <AppImage source={Images.music} tintColor="white" height={10} width={10} />
//                     <AppText color="white" fontSize={8} fontWeight="500" fontFamily={Inter.medium}>
//                       {t('Library.allsongs')}
//                     </AppText>
//                   </View>
//                 </LinearGradient>
//               ) : (
//                 <View style={{
//                   flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center',

//                 }}>


//                   <View
//                     style={{
//                       flex: 1,
//                       flexDirection: 'row',
//                       gap: 5,
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                     }}
//                   >
//                     <AppImage
//                       source={Images.music}
//                       tintColor="white"
//                       height={10}
//                       width={10}
//                     />
//                     <AppText
//                       color="white"
//                       fontSize={8}
//                       fontWeight="500"
//                       fontFamily={Inter.medium}
//                     >
//                       {t('Library.allsongs')}
//                     </AppText>
//                   </View>
//                 </View>
//               )}
//             </TouchableOpacity>
//           </View>

//           {/* Sudanese Arabic */}
//           <View
//             style={{
//               borderRadius: 25,
//               backgroundColor: color.graycolor,
//               borderWidth: 1,
//               borderColor: '#292727',
//             }}
//           >
//             <TouchableOpacity
//               onPress={() => handlepages('Favorites')}
//               style={[
//                 styles.filter,
//                 {
//                   backgroundColor: color.darkbackround,
//                   margin: 1,
//                   overflow: 'hidden',
//                 },
//               ]}
//             >
//               {selectedTab === 'Favorites' ? (
//                 <LinearGradient
//                   colors={['#FF741D', '#E52B8D', '#9A16F5']}
//                   start={{ x: 0, y: 0 }}
//                   end={{ x: 1, y: 0 }}
//                   style={{
//                     flex: 1,
//                     borderRadius: 25,
//                     justifyContent: 'center',
//                     alignItems: 'center',
//                     height: 28,
//                     width: 80,
//                   }}
//                 >
//                   <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
//                     <AppImage
//                       source={Banner.filllike}
//                       tintColor="white"
//                       height={10}
//                       width={10}
//                     />
//                     <AppText
//                       color="white"
//                       fontSize={8}
//                       fontWeight="500"
//                       fontFamily={Inter.medium}
//                     >
//                       {t('Library.Favorites')}
//                     </AppText>
//                   </View>
//                 </LinearGradient>
//               ) : (
//                 <View
//                   style={{
//                     flex: 1,
//                     flexDirection: 'row',
//                     gap: 5,
//                     alignItems: 'center',
//                     justifyContent: 'center',
//                   }}
//                 >
//                   <AppImage
//                     source={Banner.filllike}
//                     tintColor="white"
//                     height={10}
//                     width={10}
//                   />
//                   <AppText
//                     color="white"
//                     fontSize={8}
//                     fontWeight="500"
//                     fontFamily={Inter.medium}
//                   >
//                     {t('Library.Favorites')}
//                   </AppText>
//                 </View>
//               )}
//             </TouchableOpacity>
//           </View>

//           {/* Sort */}
//           <TouchableOpacity
//             onPress={toggleSort}
//             style={[
//               styles.filter,
//               {
//                 backgroundColor: color.darkbackround,
//                 margin: 1,
//                 overflow: 'hidden',
//               },
//             ]}
//           >
//             <LinearGradient
//               colors={['#FF741D', '#E52B8D', '#9A16F5']}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 0 }}
//               style={{
//                 flex: 1,
//                 borderRadius: 25,
//                 justifyContent: 'center',
//                 alignItems: 'center',
//                 height: 28,
//                 width: 80,
//               }}
//             >
//               <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
//                 <AppImage source={Logo.sort} height={10} width={10} tintColor="white" />

//                 <AppText color="white" fontSize={8} fontFamily={Inter.medium}>
//                   {t('Library.Sort')}{' '}
//                   {selectedTab === 'Recently Played' && !isRecentlyPlayedSorted
//                     ? ''
//                     : sortOrder === 'asc'
//                       ? '▲'
//                       : '▼'}
//                 </AppText>
//               </View>
//             </LinearGradient>
//           </TouchableOpacity>
//           {/* Filter */}
//           {/* <LinearGradient
//           colors={['#8E6B3E', '#292727']}
//           start={{ x: 0.5, y: 0 }}
//           end={{ x: 0.5, y: 1 }}
//           style={{ borderRadius: 25 }}
//         >
//           <TouchableOpacity style={[styles.filter, { backgroundColor: color.darkbackround, margin: 1 }]}>
//             <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
//               <AppImage source={Logo.lfilter} height={10} width={10} />
//               <AppText color={color.darkthemetext} fontSize={8} fontWeight="500" fontFamily={Inter.medium}>
//                 Filter
//               </AppText>
//             </View>
//           </TouchableOpacity>
//         </LinearGradient> */}
//         </View>
//         {/* <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
//           {ferture.map((item, index) => (
//             <View
//               key={index}
//               style={{
//                 borderColor: '#FF741D',
//                 borderWidth: 1,
//                 justifyContent: 'center',
//                 alignItems: 'center',
//                 width: '30.6%',
//                 flexDirection: 'row',
//                 gap: 13,
//                 paddingHorizontal: 0,
//                 paddingVertical: 8,
//                 borderRadius: 8,
//               }}
//             >
//               <View
//                 style={{
//                   borderWidth: 1,
//                   borderColor: item.bordercolor,
//                   justifyContent: 'center',
//                   alignItems: 'center',
//                   padding: 6,
//                   borderRadius: 50,
//                 }}
//               >
//                 <AppImage source={item.image} height={20} width={20} tintColor={"#FF741D"} />
//               </View>

//               <View>
//                 <AppText fontSize={8} fontFamily={Inter.regular} color={color.darkthemetext}>
//                   {item.title}
//                 </AppText>
//                 <AppText fontSize={16} fontFamily={Inter.regular} color={color.darkthemetext}>
//                   {item.number}
//                 </AppText>
//               </View>
//             </View>
//           ))}
//         </View> */}
//         <AppText fontSize={14} fontFamily={Inter.bold} color={color.darkthemetext} style={{ marginTop: 10, marginLeft: 10 }}>
//           {numberofsong + ' '} {selectedTab === 'My Recordings' ? t('Search.Recordings') : t('Home.Songs')}
//         </AppText>
//         {/* Main List with Integrated Header and Pagination */}
//         <View style={{ flex: 1 }}>
//           <Librarylist
//             ListHeaderComponent={memoizedHeader}
//             musicData={filteredSongs}
//             loading={isLoading && page === 1}
//             refreshing={refreshing}
//             loadingMore={loadingMore}
//             hasMore={hasMore}
//             type={selectedTab === 'My Recordings' ? 'recordings' : undefined}
//             onRefresh={handleRefresh}
//             onLoadMore={handleLoadMore}
//             onLikePress={(item) => {
//               setFavoritescount(prev => prev + 1);
//               if (item?.id) {
//                 setSongdata(prev =>
//                   prev.map(s => String(s.id) === String(item.id) ? { ...s, is_favorite: true } : s)
//                 );
//               }
//             }}
//             onDislikePress={(item) => {
//               setFavoritescount(prev => Math.max(0, prev - 1));
//               if (selectedTab === 'Favorites' && item?.id) {
//                 setSongdata(prev => prev.filter(s => String(s.id) !== String(item.id)));
//                 setNumberofsong(prev => Math.max(0, prev - 1));
//               } else if (item?.id) {
//                 setSongdata(prev =>
//                   prev.map(s => String(s.id) === String(item.id) ? { ...s, is_favorite: false } : s)
//                 );
//               }
//             }}
//           />
//         </View>
//       </View>
//     </SafeAreaView >
//   );
// };

// export default Library;

// const styles = StyleSheet.create({
//   container: {
//     backgroundColor: color.darkbackround,
//     flex: 1,
//     paddingHorizontal: 10,
//   },
//   toptitle: {
//     borderTopWidth: 0,
//     borderBottomWidth: 1,
//     borderColor: '#31200E',
//     width: '100%',
//     backgroundColor: '#080808',
//     borderRadius: 11,
//   },
//   toptitleScroll: {
//     flexGrow: 1,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//     paddingVertical: 15,
//     gap: 20,
//   },
//   filterview: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 25,
//     marginTop: 10,
//     //justifyContent: 'space-between',
//     marginBottom: 5,
//   },
//   filter: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     // paddingHorizontal: 8,
//     // 
//     height: 28,
//     width: 80,
//     borderRadius: 24,
//     borderWidth: 0,
//     gap: 8,
//   },
//   titles: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   pauseContainer: {
//     flexDirection: 'row',
//     gap: 4,
//   },
//   pauseLine: {
//     width: 3,
//     height: 12,
//     backgroundColor: '#FFF',
//     borderRadius: 10,
//   },
//   tabItem: {
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   bottomLine: {
//     position: 'absolute',
//     bottom: -15,
//     width: '125%',
//     height: 2,
//     backgroundColor: '#F66A01',
//     borderRadius: 2,
//   },
//   centerContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingVertical: 40,
//   },
// });




import {
  StyleSheet,
  View,
  TouchableOpacity,
  ImageBackground,
  TextInput,
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native"
import Header from "../share/components/Header";
import color, { useAppColors } from "../share/constants/color";
import AppText from "../share/components/AppText";
import LinearGradient from 'react-native-linear-gradient';
import AppImage from "../share/components/AppImage";
import { Banner, BottomIcons, Images, Logo } from "../share/constants/media";
import Librarylist, { MusicItem } from "../share/components/Librarylist";
import { SafeAreaView } from "react-native-safe-area-context";
import { Inter } from "../share/constants/fonts";
import apiUrls from "../services/apiUrls";
import ApiService from '../services/api';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { useAppSelector } from "../share/hooks/useAppSelector";
import Sound from 'react-native-nitro-sound';
import { GlobalImage } from "../share/utils/GlobalImage";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";
import SearchBar from '../share/components/SearchBar';
const LIMIT = 15; // Rows revealed per scroll.
const SONG_REQUEST_LIMIT = 500;
const MAX_PAGE_REQUESTS = 3;
const titleCollator = new Intl.Collator(['ar', 'en'], { sensitivity: 'base' });

export type LibraryTab = 'Songs' | 'Favorites' | 'Recently Played' | 'My Recordings';

const normalizeText = (text: any) => {
    return String(text ?? '')
      .toLowerCase()
      .trim()
      // Normalize Arabic letters
      .replace(/[إأآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      // Remove Arabic diacritics
      .replace(/[\u064B-\u065F\u0670]/g, '')
      // Remove Arabic tatweel
      .replace(/ـ/g, '')
      // Normalize extra spaces
      .replace(/\s+/g, ' ');
  };

const Library = () => {
  const color = useAppColors();
  const { t } = useTranslation();
  const navigation = useNavigation();

  // Counts & Stats
  const [favoritescount, setFavoritescount] = useState(0);
  const [recordingcount, setRecordingcount] = useState(0);
  const [numberofsong, setNumberofsong] = useState(0);

  // Songs & Pagination States
  const [songdata, setSongdata] = useState<MusicItem[]>([]);
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);


  // Filter & Search
  const [searchText, setSearchText] = useState('');
  const [visible, setVisible] = useState(true);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isRecentlyPlayedSorted, setIsRecentlyPlayedSorted] = useState(false);
  const [selectedTab, setSelectedTab] = useState<LibraryTab>('Songs');

  const tabList = useMemo<{ id: LibraryTab; title: string }[]>(() => [
    { id: 'Songs', title: t('Home.Songs') || 'Songs' },
    { id: 'Favorites', title: t('Library.Favorites') || 'Favorites' },
    { id: 'Recently Played', title: t('Home.RecentlyPlayed') || 'Recently Played' },
    { id: 'My Recordings', title: t('Profile.Myrecordings') || 'My Recordings' },
  ], [t]);
  // Recordings & Audio States
  const [recdata, setRecdata] = useState<any[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});

  const playsong = useAppSelector((state: any) => state.auth.playsong);
  const recordingRefresh = useAppSelector((state: any) => state.auth.recordingRefresh);
  const previousRecordingRefresh = useRef(recordingRefresh);

  const activeTabRef = useRef<LibraryTab>('Songs');
  const requestIdRef = useRef<number>(0);

  const ferture = [
    {
      image: Images.music,
      title: 'Songs\nAvailable',
      number: numberofsong,
      bordercolor: '#8F4602',
    },
    {
      image: Images.like,
      title: 'Favourites\nSongs',
      number: favoritescount,
      bordercolor: '#8F4602',
    },
    {
      image: Images.mic,
      title: 'Karaoke\nSessions',
      number: recordingcount,
      bordercolor: '#8F4602',
    },
    // {
    //   image: Logo.headponeicon,
    //   title: 'Recently\nSung',
    //   number: 0,
    //   bordercolor: '#9E8F1F',
    // },
  ];

  useFocusEffect(
    useCallback(() => {
      return async () => {
        try {
          await Sound.stopPlayer();
          Sound.removePlayBackListener();
        } catch (e) { }
      };
    }, [])
  );



  // The API accepts page and limit. Collect a consistent client-side sort
  // before exposing windows of that order to the list.
  const loadTabData = useCallback(async (tab: LibraryTab, refresh = false) => {
    const requestId = ++requestIdRef.current;
    const isCurrent = () => requestId === requestIdRef.current;
    setRefreshing(refresh);
    setIsLoading(!refresh);

    try {
      if (tab === 'My Recordings') {
        const response = await ApiService.get(apiUrls.getrecording);
        if (!isCurrent()) return;
        const data = (response as any).data;
        if (!data?.success) throw new Error(data?.message || 'Unable to load recordings');
        const rows = (data.recordings ?? []).map((row: MusicItem) => ({
          ...row, isRecording: true,
        }));
        setSongdata(rows);
        setNumberofsong(rows.length);
        setRecordingcount(rows.length);
        return;
      }

      const endpoint = tab === 'Songs' ? apiUrls.getsonglist
        : tab === 'Favorites' ? apiUrls.favorites : apiUrls.recentlypalyed;
      const rows: MusicItem[] = [];
      const seen = new Set<string>();
      const fetchPage = async (pageNumber: number, limit: number) => {
        const response = await ApiService.get(endpoint, {
          params: { page: pageNumber, limit },
        });
        const data = (response as any).data;
        if (!data?.success || !Array.isArray(data.songs)) {
          throw new Error(data?.message || 'Unable to load songs');
        }
        return data;
      };

      let limit = tab === 'Songs' ? SONG_REQUEST_LIMIT : LIMIT;
      let first;
      try {
        first = await fetchPage(1, limit);
      } catch (error: any) {
        if (!isCurrent()) return;
        if (limit === LIMIT || (error?.response?.status &&
            ![400, 413, 422].includes(error.response.status))) throw error;
        limit = LIMIT;
        first = await fetchPage(1, limit);
      }
      if (!isCurrent()) return;

      const reported = first.total_songs ?? first.total;
      const total = reported != null && Number.isFinite(Number(reported))
        ? Number(reported) : undefined;
      const favoriteCount = first.favorite_songs_count;
      const recordingCount = first.overall_recordings_count;
      const addBatch = (batch: MusicItem[]) => {
        const oldSize = rows.length;
        for (const song of batch) {
          const id = String(song.id);
          if (!seen.has(id)) {
            seen.add(id);
            rows.push(song);
          }
        }
        if (batch.length && rows.length === oldSize) {
          throw new Error('The server returned a page with no new songs.');
        }
      };
      addBatch(first.songs);

      // Align subsequent offsets with the number the server actually returned.
      const pageSize = first.songs.length;
      let nextPage = 2;
      while (pageSize > 0 && (total === undefined || rows.length < total)) {
        const remaining = total === undefined ? 1 : Math.ceil((total - rows.length) / pageSize);
        const count = Math.min(MAX_PAGE_REQUESTS, remaining);
        const batchPages = await Promise.all(Array.from({ length: count }, (_, i) =>
          fetchPage(nextPage + i, pageSize)
        ));
        if (!isCurrent()) return;
        let atEnd = false;
        for (const result of batchPages) {
          addBatch(result.songs);
          if (result.songs.length < pageSize) {
            atEnd = true;
            break;
          }
        }
        if (atEnd) break;
        nextPage += count;
      }
      setSongdata(rows);
      setNumberofsong(total ?? rows.length);
      if (tab === 'Favorites') setFavoritescount(total ?? rows.length);
      if (tab === 'Songs') {
        if (favoriteCount != null) setFavoritescount(favoriteCount);
        if (recordingCount != null) setRecordingcount(recordingCount);
      }
    } catch (error) {
      if (isCurrent()) Toast.show({
        type: 'error',
        text1: error instanceof Error ? error.message : 'Unable to load Library',
      });
    } finally {
      if (isCurrent()) {
        setIsLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadTabData('Songs');
    return () => { requestIdRef.current++; };
  }, [loadTabData]);

  useEffect(() => {
    if (Object.is(previousRecordingRefresh.current, recordingRefresh)) return;
    previousRecordingRefresh.current = recordingRefresh;
    void loadTabData(activeTabRef.current, true);
  }, [recordingRefresh, loadTabData]);

  const handleRefresh = () => loadTabData(activeTabRef.current, true);

  const handlepages = (item: string) => {
    if (item === 'Playlists') {
      (navigation as any).navigate('PlayListScreen', {
        previousScreen: 'Library',
      });
      return;
    }

    if (item !== 'Songs' && item !== 'Favorites' && item !== 'Recently Played' && item !== 'My Recordings') {
      return;
    }

    const tab = item as LibraryTab;
    if (tab === selectedTab && songdata.length > 0) {
      return;
    }

    activeTabRef.current = tab;
    setSelectedTab(tab);
    setIsRecentlyPlayedSorted(false);
    setSongdata([]);
    setPage(1);
    setSearchText('');
    setIsLoading(true);

    if (tab === 'Songs') {
      setVisible(true);
    } else if (tab === 'Favorites') {
      setVisible(false);
    }

    void loadTabData(tab);
  };

  // Search & Sort filter
  const filteredSongs = useMemo(() => {
    const search = normalizeText(searchText);
    const list = (songdata || []).filter(item => {
      if (!searchText.trim()) return true;



      const title = normalizeText(item?.title);

      const artist = normalizeText(
        typeof item?.artist === 'object'
          ? (item?.artist as any)?.name
          : item?.artist
      );

      const badge = normalizeText(item?.badge);

      return (
        title.includes(search) ||
        artist.includes(search) ||
        badge.includes(search)
      );
    });

    if (selectedTab === 'Recently Played' && !isRecentlyPlayedSorted) {
      return list;
    }

    return [...list].sort((a, b) => {
      if (selectedTab === 'My Recordings') {
        const timeA = a?.created_at ? new Date(a.created_at).getTime() : 0;
        const timeB = b?.created_at ? new Date(b.created_at).getTime() : 0;
        const safeA = Number.isNaN(timeA) ? 0 : timeA;
        const safeB = Number.isNaN(timeB) ? 0 : timeB;
        return sortOrder === 'asc' ? safeB - safeA : safeA - safeB;
      }

      const comparison = titleCollator.compare(normalizeText(a?.title), normalizeText(b?.title));

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [songdata, selectedTab, searchText, sortOrder, isRecentlyPlayedSorted]);

  const windowed = selectedTab !== 'My Recordings' && !searchText.trim();
  const displayedSongs = useMemo(
    () => windowed ? filteredSongs.slice(0, page * LIMIT) : filteredSongs,
    [filteredSongs, page, windowed],
  );
  const hasMore = displayedSongs.length < filteredSongs.length;
  const handleLoadMore = () => {
    // Repeated end events from one render expose the same next page.
    if (hasMore && !refreshing && !isLoading) setPage(page + 1);
  };

  // Render everything above the songs list inside ListHeaderComponent
  const renderHeader = () => (
    <View style={{ gap: 20, paddingTop: 16 }}>

      {/* 4 Feature Cards */}


      {visible && (
        <>

          {/* Karaoke Banner */}
          {/* <View
            style={{
              borderWidth: 1,
              borderColor: 'brown',
              height: 133,
              borderRadius: 10,
              overflow: 'hidden',
            }}
          >
            <ImageBackground source={Banner.addbanner} resizeMode="cover" style={{ flex: 1, width: '100%' }}>
              <View style={{ paddingVertical: 10, marginHorizontal: 15 }}>
                <AppText color="#fff" fontSize={16} fontFamily={Inter.bold}>
                  {t('Library.featuredsudanese')}
                </AppText>
                <AppText color="#F29803" fontSize={16} fontFamily={Inter.bold}>
                  {t('Library.Karaoke')}
                </AppText>
                <AppText color="#FFFFFF" fontSize={10} fontFamily={Inter.bold}>
                  {t('Library.madeyournextgathering')}
                </AppText>

                <TouchableOpacity
                  style={{ height: 29, width: 105 }}
                  onPress={() => {
                    (navigation as any).navigate('Recording', { prevScreen: 'Library', data: '' });
                  }}
                >
                  <LinearGradient
                    colors={['#F36902', '#E04A0F', '#BD1221']}
                    start={{ x: 0.2, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      width: 135,
                      height: 29,
                      borderRadius: 10,
                      overflow: 'hidden',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: '#D86F0C',
                      marginTop: 8,
                    }}
                  >
                    <View style={{ paddingHorizontal: 8, justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center', width: 135 }}>
                      <AppImage source={Images.hmic} height={14.58} width={14.58} />
                      <AppText color="#FFFFFF" fontSize={11} fontFamily={Inter.bold}>
                        {t('Library.SingItYourOwn')}
                      </AppText>
                      <AppImage source={Images.arrow} height={8} width={9} tintColor={"#FFFFFF"} />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </ImageBackground>
          </View> */}

          {/* {recdata?.length ? (
            <>

        
              <View style={[styles.titles, { width: '100%' }]}>
                <View style={{ flexDirection: 'row', gap: 5, justifyContent: "center", alignItems: 'center' }}>
                  <AppText color={'#FB6B01'} fontSize={14} fontWeight="500" fontFamily={Inter.regular}>
                    {t('Library.continuesinging')}
                  </AppText>
                  <AppImage source={Banner.brightstar} height={12} width={12} />
                </View>

                <TouchableOpacity
                  onPress={() => {
                    (navigation as any).navigate('RecordingList', {
                      recordings: recdata,
                      previousScreen: 'Library',
                      isRecordings: true,
                    });
                  }}
                  style={{ flexDirection: 'row', gap: 5, justifyContent: 'center', alignItems: 'center' }}
                >
                  <AppText color={color.darkthemetext} fontSize={14} fontWeight="500" fontFamily={Inter.regular}>
                    {t('Library.Viewall')}
                  </AppText>
                  <AppImage source={Images.arrow} width={5} height={8} tintColor={color.darkthemetext} />
                </TouchableOpacity>
              </View>





              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {recdata.slice(0, 4).map((item, index) => (
                  <View
                    key={index}
                    style={{
                      borderWidth: 1,
                      borderColor: 'brown',
                      borderRadius: 8,
                      width: '23%',
                      height: 116,
                      overflow: 'hidden',
                    }}
                  >
                    <ImageBackground
                      source={GlobalImage(item?.album_picture_url)}
                      resizeMode="cover"
                      style={{ flex: 1, padding: 8, justifyContent: 'space-between' }}
                    >
                      <TouchableOpacity
                        onPress={() => (navigation as any).navigate('.', { id: item.id, type: 'recordings', previousScreen: 'Library' })}
                        style={{
                          height: 27,
                          width: 27,
                          borderRadius: 20,
                          borderWidth: 1,
                          borderColor: '#40413E',
                          backgroundColor: '#050808',
                          justifyContent: 'center',
                          alignItems: 'center',
                          alignSelf: 'flex-end',
                        }}
                      >
                        {playingId === item.id ? (
                          <AppImage source={Images.playicon} height={10} width={10} />
                        ) : (
                          // <View style={styles.pauseContainer}>
                          //   <View style={styles.pauseLine} />
                          //   <View style={styles.pauseLine} />
                          // </View>
                          <AppImage source={Images.playicon} height={10} width={10} />
                        )}
                      </TouchableOpacity>

                      <View>
                        <AppText fontSize={11} fontFamily={Inter.regular} color="#FFFFFF" numberOfLines={1}>
                          {item.album_name}
                        </AppText>
                        <AppText fontSize={10} fontFamily={Inter.regular} color="#C0C2C1" numberOfLines={1}>
                          {item.status}
                        </AppText>
                        <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, marginTop: 6 }}>
                          <View
                            style={{
                              width: `${progressMap[item.id] || 0}%`,
                              height: '100%',
                              backgroundColor: '#F3870C',
                              borderRadius: 4,
                            }}
                          />
                        </View>
                      </View>
                    </ImageBackground>
                  </View>
                ))}
              </View>
            </>

          ) : (
           
            null
          )} */}



          {/* All Songs Count & Search Bar */}
          {/* <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row' }}>
              <AppText color="#F46E00" fontSize={12} fontFamily={Inter.regular}>
                {t('Library.allsongs')}
              </AppText>
              <AppText color="#CDCECB" fontSize={12} fontFamily={Inter.regular}>
                {" (" + (numberofsong || songdata.length) + ")"}
              </AppText>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View
                style={{
                  flexDirection: 'row',
                  borderWidth: 1,
                  borderColor: '#242424',
                  alignItems: 'center',
                  borderRadius: 12,
                  width: 204,
                  gap: 5,
                  paddingHorizontal: 10,
                }}
              >
                <AppImage source={BottomIcons.search} height={14} width={14} tintColor={"#CDCECB"} />
                <TextInput
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholder={t('Library.searchsongs,artists...')}
                  placeholderTextColor={"#CDCECB"}
                  style={{ fontSize: 10, color: '#FFFF', flex: 1 }}
                />
              </View>

              <TouchableOpacity style={{ padding: 10, borderWidth: 1, borderColor: '#303030', borderRadius: 12 }}>
                <AppImage source={Logo.gfilter} height={12} width={25} />
              </TouchableOpacity>
            </View>
          </View> */}
        </>
      )}
    </View>
  );
  const toggleSort = () => {
    if (selectedTab === 'Recently Played') {
      if (!isRecentlyPlayedSorted) {
        setIsRecentlyPlayedSorted(true);
        setSortOrder('asc');
        return;
      }
      if (sortOrder === 'asc') {
        setSortOrder('desc');
        return;
      }
      setIsRecentlyPlayedSorted(false);
      setSortOrder('asc');
      return;
    }
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  const memoizedHeader = useMemo(() => {
    return renderHeader();
  }, [
    selectedTab,
    sortOrder,
    isRecentlyPlayedSorted,
    numberofsong,
    favoritescount,
    recordingcount,
    visible,
    recdata,
    searchText,
    songdata.length,
    t,
    color.darkthemetext,
  ]);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: color.darkbackround }]}
    >
      <View style={{ flex: 1 }}>
        <Header
          rightIcon={Images.bell}
          headername={t('BottomTab.Library')}
          headertitle={t('Library.KaraokeSessions')}
          headertitle2={numberofsong}
          onRightPress={() => { (navigation as any).navigate('NotificationScreen', { previousScreen: 'Library' }) }}
          rightView={
            <LinearGradient
              colors={['#845726', '#4D2001']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 8 }}
            >
              <TouchableOpacity
                style={{
                  width: 62,
                  height: 28,
                  borderRadius: 8,
                  flexDirection: 'row',
                  backgroundColor: color.darkbackround,
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 2,
                  margin: 1,
                }}
                onPress={() => {
                  (navigation as any).navigate('Recording');
                }}
              >
                <AppImage source={Images.mic} width={15} height={15} tintColor={color.darkthemetext} />
                <AppText color={color.darkthemetext} fontSize={10} fontWeight="400" fontFamily={Inter.bold}>
                  {t('Library.Sing')}
                </AppText>
              </TouchableOpacity>
            </LinearGradient>
          }
        />
        <SearchBar

          value={''}
          onFilterPress={() => console.log('filter')}
          onPress={() => {
            (navigation as any).navigate('SearchSongSecreen', { previousScreen: 'Home' });
          }}
        />

        {/* Top Tabs */}
        <View style={[styles.toptitle, { backgroundColor: color.darkbackround, borderColor: '#302E2E', marginTop: 10 }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.toptitleScroll}
          >
            {tabList.map((tab) => (
              <TouchableOpacity
                key={tab.id}
                style={styles.tabItem}
                onPress={() => handlepages(tab.id)}
              >
                <AppText
                  color={color.darkthemetext}
                  fontSize={12}
                  fontWeight="500"
                  fontFamily={Inter.medium}
                >
                  {tab.title}
                </AppText>
                {selectedTab === tab.id && (
                  <LinearGradient
                    colors={['#FF741D', '#E52B8D', '#9A16F5']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.bottomLine}
                  />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>



        {/* Filter Row */}
        <View style={styles.filterview}>
          {/* All Genres */}
          <View
            style={{
              borderRadius: 25,
              // backgroundColor: color.graycolor,
              borderWidth: 1,
              borderColor: '#292727',
            }}
          >
            <TouchableOpacity
              // onPress={() => {
              //   setPage(1);
              //   songlist(1);
              //   setVisible(true);
              // }}
              onPress={() => handlepages('Songs')}
              style={[styles.filter, { margin: 1 }]}
            >
              {selectedTab === 'Songs' ? (
                <LinearGradient
                  colors={['#FF741D', '#E52B8D', '#9A16F5']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    flex: 1,
                    borderRadius: 25,
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: 28,
                    width: 80,
                  }}
                >
                  <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
                    <AppImage source={Images.music} tintColor="white" height={10} width={10} />
                    <AppText color="white" fontSize={8} fontWeight="500" fontFamily={Inter.medium}>
                      {t('Library.allsongs')}
                    </AppText>
                  </View>
                </LinearGradient>
              ) : (
                <View style={{
                  flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center',

                }}>


                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      gap: 5,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <AppImage
                      source={Images.music}
                      tintColor="white"
                      height={10}
                      width={10}
                    />
                    <AppText
                      color="white"
                      fontSize={8}
                      fontWeight="500"
                      fontFamily={Inter.medium}
                    >
                      {t('Library.allsongs')}
                    </AppText>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Sudanese Arabic */}
          <View
            style={{
              borderRadius: 25,
              backgroundColor: color.graycolor,
              borderWidth: 1,
              borderColor: '#292727',
            }}
          >
            <TouchableOpacity
              onPress={() => handlepages('Favorites')}
              style={[
                styles.filter,
                {
                  backgroundColor: color.darkbackround,
                  margin: 1,
                  overflow: 'hidden',
                },
              ]}
            >
              {selectedTab === 'Favorites' ? (
                <LinearGradient
                  colors={['#FF741D', '#E52B8D', '#9A16F5']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{
                    flex: 1,
                    borderRadius: 25,
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: 28,
                    width: 80,
                  }}
                >
                  <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
                    <AppImage
                      source={Banner.filllike}
                      tintColor="white"
                      height={10}
                      width={10}
                    />
                    <AppText
                      color="white"
                      fontSize={8}
                      fontWeight="500"
                      fontFamily={Inter.medium}
                    >
                      {t('Library.Favorites')}
                    </AppText>
                  </View>
                </LinearGradient>
              ) : (
                <View
                  style={{
                    flex: 1,
                    flexDirection: 'row',
                    gap: 5,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <AppImage
                    source={Banner.filllike}
                    tintColor="white"
                    height={10}
                    width={10}
                  />
                  <AppText
                    color="white"
                    fontSize={8}
                    fontWeight="500"
                    fontFamily={Inter.medium}
                  >
                    {t('Library.Favorites')}
                  </AppText>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Sort */}
          <TouchableOpacity
            onPress={toggleSort}
            style={[
              styles.filter,
              {
                backgroundColor: color.darkbackround,
                margin: 1,
                overflow: 'hidden',
              },
            ]}
          >
            <LinearGradient
              colors={['#FF741D', '#E52B8D', '#9A16F5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                flex: 1,
                borderRadius: 25,
                justifyContent: 'center',
                alignItems: 'center',
                height: 28,
                width: 80,
              }}
            >
              <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
                <AppImage source={Logo.sort} height={10} width={10} tintColor="white" />

                <AppText color="white" fontSize={8} fontFamily={Inter.medium}>
                  {t('Library.Sort')}{' '}
                  {selectedTab === 'Recently Played' && !isRecentlyPlayedSorted
                    ? ''
                    : sortOrder === 'asc'
                      ? '▲'
                      : '▼'}
                </AppText>
              </View>
            </LinearGradient>
          </TouchableOpacity>
          {/* Filter */}
          {/* <LinearGradient
          colors={['#8E6B3E', '#292727']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ borderRadius: 25 }}
        >
          <TouchableOpacity style={[styles.filter, { backgroundColor: color.darkbackround, margin: 1 }]}>
            <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
              <AppImage source={Logo.lfilter} height={10} width={10} />
              <AppText color={color.darkthemetext} fontSize={8} fontWeight="500" fontFamily={Inter.medium}>
                Filter
              </AppText>
            </View>
          </TouchableOpacity>
        </LinearGradient> */}
        </View>
        {/* <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
          {ferture.map((item, index) => (
            <View
              key={index}
              style={{
                borderColor: '#FF741D',
                borderWidth: 1,
                justifyContent: 'center',
                alignItems: 'center',
                width: '30.6%',
                flexDirection: 'row',
                gap: 13,
                paddingHorizontal: 0,
                paddingVertical: 8,
                borderRadius: 8,
              }}
            >
              <View
                style={{
                  borderWidth: 1,
                  borderColor: item.bordercolor,
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: 6,
                  borderRadius: 50,
                }}
              >
                <AppImage source={item.image} height={20} width={20} tintColor={"#FF741D"} />
              </View>

              <View>
                <AppText fontSize={8} fontFamily={Inter.regular} color={color.darkthemetext}>
                  {item.title}
                </AppText>
                <AppText fontSize={16} fontFamily={Inter.regular} color={color.darkthemetext}>
                  {item.number}
                </AppText>
              </View>
            </View>
          ))}
        </View> */}
        <AppText fontSize={14} fontFamily={Inter.bold} color={color.darkthemetext} style={{ marginTop: 10, marginLeft: 10 }}>
          {numberofsong + ' '} {selectedTab === 'My Recordings' ? t('Search.Recordings') : t('Home.Songs')}
        </AppText>
        {/* Main List with Integrated Header and Pagination */}
        <View style={{ flex: 1 }}>
          <Librarylist
            ListHeaderComponent={memoizedHeader}
            key={selectedTab}
            restorePlayerPosition
            musicData={displayedSongs}
            loading={isLoading}
            refreshing={refreshing}
            hasMore={hasMore}
            type={selectedTab === 'My Recordings' ? 'recordings' : undefined}
            onRefresh={handleRefresh}
            onLoadMore={handleLoadMore}
            onLikePress={(item) => {
              setFavoritescount(prev => prev + 1);
              if (item?.id) {
                setSongdata(prev =>
                  prev.map(s => String(s.id) === String(item.id) ? { ...s, is_favorite: true } : s)
                );
              }
            }}
            onDislikePress={(item) => {
              setFavoritescount(prev => Math.max(0, prev - 1));
              if (selectedTab === 'Favorites' && item?.id) {
                setSongdata(prev => prev.filter(s => String(s.id) !== String(item.id)));
                setNumberofsong(prev => Math.max(0, prev - 1));
              } else if (item?.id) {
                setSongdata(prev =>
                  prev.map(s => String(s.id) === String(item.id) ? { ...s, is_favorite: false } : s)
                );
              }
            }}
          />
        </View>
      </View>
    </SafeAreaView >
  );
};

export default Library;

const styles = StyleSheet.create({
  container: {
    backgroundColor: color.darkbackround,
    flex: 1,
    paddingHorizontal: 10,
  },
  toptitle: {
    borderTopWidth: 0,
    borderBottomWidth: 1,
    borderColor: '#31200E',
    width: '100%',
    backgroundColor: '#080808',
    borderRadius: 11,
  },
  toptitleScroll: {
    flexGrow: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 20,
  },
  filterview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 25,
    marginTop: 10,
    //justifyContent: 'space-between',
    marginBottom: 5,
  },
  filter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // paddingHorizontal: 8,
    // 
    height: 28,
    width: 80,
    borderRadius: 24,
    borderWidth: 0,
    gap: 8,
  },
  titles: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pauseContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  pauseLine: {
    width: 3,
    height: 12,
    backgroundColor: '#FFF',
    borderRadius: 10,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomLine: {
    position: 'absolute',
    bottom: -15,
    width: '125%',
    height: 2,
    backgroundColor: '#F66A01',
    borderRadius: 2,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
});