import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  RefreshControl,
  ActivityIndicator,
  FlatList,
  Dimensions,
  ImageBackground,
  Text,
  Platform,
} from 'react-native';
import color, { useAppColors } from '../share/constants/color';
import AppText from '../share/components/AppText';
import MainHeader from '../share/components/MainHeader';
import HomeBanner from '../share/components/HomeBanner';
import MusicType from '../share/components/MusicType';
import AppImage from '../share/components/AppImage';
import { Images } from '../share/constants/media';
import MusicList from '../share/components/MusicList';
import SearchBar from '../share/components/SearchBar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Inter } from '../share/constants/fonts';
import apiUrls from '../services/apiUrls';
import ApiService from '../services/api';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../share/hooks/useAppSelector';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import SelectedArtistScreen from './Home/SelectedArtistScreen';
import SelectedArtistMix from '../share/components/SelectedArtistMix';
import RecommendedSongs from '../share/components/RecommendedSongs';
import PeopleWhoSang from '../share/components/PeopleWhoSang';
import PopularSongs from '../share/components/PopularSongs';
import ArtistRow from '../share/components/ArtistRow';
import LinearGradient from 'react-native-linear-gradient';
import { addsong, loaderstate, setAuthenticated, setLoginState, setPlaylistQueue, showToast } from '../auth/redux/authSlice';
import { getLastPlayed } from '../services/lastPlayed';
import { GlobalImage } from '../share/utils/GlobalImage';
import { useTranslation } from 'react-i18next';
import HomeSkeleton from '../share/components/HomeSkeleton';
import { SvgUri } from 'react-native-svg';
import { storage } from '../share/storage/mmkv';
import TrackPlayer from '@rntp/player';
import { fontScale, ms } from '../share/constants/scale';
import TagLIst from '../share/components/TagLIst';

const { width } = Dimensions.get('window');
const { t } = useTranslation();

const Home = () => {
  const navigation = useNavigation<any>();
  const color = useAppColors();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  const recordingRefresh = useAppSelector(
    state => state.auth.recordingRefresh
  );
  const [profiledetail, setProfileDetail] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [populardatas, setPopulardatas] = useState<any[]>([]);
  const [artistmixsongdata, setArtistmixsongdata] = useState<any[]>([]);
  const [artistdata, setArtistdata] = useState<any[]>([]);
  const [artistdatad, setArtistdatad] = useState<any[]>([]);
  const [songsartistdata, setSongsartistdata] = useState<any[]>([]);
  const [recommendedsongdata, setRecommendedsongdata] = useState<any[]>([]);
  const [songsArtistLoading, setSongsArtistLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [recdata, setRecdata] = useState(null);
  const [recdatapu, setRecdatapu] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState<'Latest' | 'Popular' | 'A-Z'>(
    'Latest'
  );
  const [loader, setLoader] = useState(false);
  const [newReleasesdata, setNewReleasesdata] = useState<any[]>([]);
  const loginState = useAppSelector((state: any) => state.auth.loginState);
  const [bannerdata, setBannerdata] = useState([]);

  // ─── Track whether the initial load has ever finished ───────────────────────
  const initialLoadDone = useRef(false);

    const insets = useSafeAreaInsets();
  // Detects 3-button nav (~48dp) vs gesture pill (~20dp) vs hardware buttons (0)
  const isThreeButtonNav = Platform.OS === 'android' && insets.bottom >= 40;

  // Give extra breathing room when 3-button bar is enabled, or a clean 16px default
  const bottomPadding = isThreeButtonNav
    ? insets.bottom + 12
    : Math.max(insets.bottom, 16);


console.log("bottomPadding", bottomPadding, "insets.bottom", insets.bottom, "isThreeButtonNav", isThreeButtonNav)


  // ─── Load all home screen data together, show skeleton only on first load ───
  const loadHomeData = async (isRefresh = false) => {
    if (!isRefresh && !initialLoadDone.current) {
      setLoader(true);
    }
    try {
      await Promise.all([
        fetchProfileData(),
        bannerfun(),
        recentlypalyedfun(),
        dashbaordfun(),
        fetchCategories(),
        fetchNewReleases(),
        fetchArtistsByFilter(selectedFilter),
        topmostdata(),
        getpublicRecording(),
      ]);
    } finally {
      setLoader(false);
      initialLoadDone.current = true;
    }
  };

  // ─── Initial load on first focus ────────────────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      loadHomeData();
    }, [])
  );

  // ─── Re-run dashbaordfun when loginState changes ─────────────────────────────
  useFocusEffect(
    useCallback(() => {
      if (initialLoadDone.current) {
        dashbaordfun();
      }
    }, [loginState])
  );

  // ─── Refresh (pull-to-refresh) ────────────────────────────────────────────
  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadHomeData(true);
    } catch (error) {
      console.log('Home refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  }, [selectedFilter]);

  // ─── Re-fetch when recordingRefresh changes ──────────────────────────────────
  useEffect(() => {
    if (initialLoadDone.current) {
      getRecording();
      getpublicRecording();
      fetchArtistsByFilter(selectedFilter);
    }
  }, [recordingRefresh]);

  // ─── Re-fetch artist songs when filter chip changes ──────────────────────────
  useEffect(() => {
    if (initialLoadDone.current) {
      fetchArtistsByFilter(selectedFilter);
    }
  }, [selectedFilter]);


  // ─── Individual API functions (NO setLoader calls here) ─────────────────────

  const dashbaordfun = async () => {
    try {
      const response = await ApiService.get(apiUrls.homeApi);
      const data = (response as any)?.data;
      if (data?.success) {
        if (data.data.user_artists.length === 0) {
          dispatch(setLoginState('first'));
        } else {
          setArtistdatad(data.data.user_artists);
        }
      }
    } catch (error) {
      console.log('dashbaordfun ERROR:', error);
    }
  };

  const bannerfun = async () => {
    try {
      const response = await ApiService.get(apiUrls.homebanner);
      const data = (response as any)?.data;
      if (data?.success) {
        setBannerdata(data.banners);
      }
    } catch (error) {
      console.log('bannerfun ERROR:', error);
    }
  };

  const fetchNewReleases = async () => {
    try {
      const response = await ApiService.get(apiUrls.getnewreleases);
      const data = (response as any)?.data;
      if (data?.success) {
        setNewReleasesdata(data.songs);
      }
    } catch (error) {
      console.log('fetchNewReleases ERROR:', error);
    }
  };

  const fetchProfileData = async () => {
    try {
      const response = await ApiService.get(apiUrls.profileApi);
      const data = (response as any).data;
      if (data?.success) {
        setProfileDetail(data?.user);
      }
    } catch (error) {
      console.log('PROFILE ERROR:', error);
    }
  };

  const getRecording = async () => {
    try {
      const response = await ApiService.get(apiUrls.getrecording);
      const data = (response as any).data;
      if (data?.success) {
        setRecdata(data.recordings);
      }
    } catch (error) {
      console.log('getrecording ERROR:', error);
    }
  };

  const getpublicRecording = async () => {
    try {
      const response = await ApiService.get(apiUrls.getrecordingpublic);
      const data = (response as any).data;
      if (data?.success) {
        setRecdatapu(data.recordings);
      }
    } catch (error) {
      console.log('getrecordingpublic ERROR:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await ApiService.get(apiUrls.categories);
      const data = (response as any).data;
      if (data?.success) {
        setCategories(data.categories);
      }
    } catch (error) {
      console.log('fetchCategories ERROR:', error);
    }
  };

  const topmostdata = async () => {
    try {
      const response = await ApiService.get(apiUrls.getpopularsong);
      const data = (response as any).data;
      if (data?.success) {
        setPopulardatas(data.songs);
      }
    } catch (error) {
      console.log('topmostdata ERROR:', error);
    }
  };

  const fetchArtistsByFilter = async (filter: 'Latest' | 'Popular' | 'A-Z') => {
    try {
      setSongsArtistLoading(true);
      let url = apiUrls.artistsong;
      if (filter === 'Latest') {
        url = `${apiUrls.artistlatestsong}`;
      } else if (filter === 'Popular') {
        url = `${apiUrls.getpopularsong}`;
      }
      const response = await ApiService.get(url);
      const data = (response as any).data;
      if (data?.success) {
        setSongsartistdata(data.songs || []);
      } else {
        setSongsartistdata([]);
      }
    } catch (error) {
      console.log(`${filter} artist songs ERROR:`, error);
      setSongsartistdata([]);
    } finally {
      setSongsArtistLoading(false);
    }
  };

  const recentlypalyedfun = async () => {
    try {
      const response = await ApiService.get(apiUrls.recentlypalyed);
      const data = (response as any).data;
      if (data?.success) {
        setArtistmixsongdata(data.songs);
      }
    } catch (error) {
      console.log('recentlypalyedfun ERROR:', error);
    }
  };

  const logout = async () => {
    storage.set('userToken', '');
    const token = storage.getString('userToken');
    console.log(token, "fkfckfv")
    await TrackPlayer.stop();
    dispatch(
      addsong(''),)
    dispatch(setAuthenticated(false));

  }

  const recommendedsongfun = async () => {
    try {
      setLoader(true);
      const response = await ApiService.get(apiUrls.recommendedsongs);
      const data = (response as any).data;
      if (data?.success) {
        setRecommendedsongdata(data.songs);
      }
    } catch (error) {
      console.log('recommendedsongfun ERROR:', error);
    } finally {
      setLoader(false);
    }
  };

  const getartistfun = async () => {
    try {
      setLoader(true);
      const response = await ApiService.get(apiUrls.selectartists);
      const data = (response as any).data;
      if (data?.success) {
        setArtistdata(data.artists);
      }
    } catch (error) {
      console.log('populardata ERROR:', error);
    } finally {
      setLoader(false);
    }
  };

  const Dashboarddata = async () => {
    try {
      setLoader(true);
      const response = await ApiService.get(apiUrls.dashboard);
    } catch (error) {
      console.log('Dashboard ERROR:', error);
    } finally {
      setLoader(false);
    }
  };



  // Spotify Navigation helper
  const openPlayer = (songId: number) => {

    navigation.navigate('.', { id: songId, previousScreen: 'Home' });
  };

  if (loginState === 'first') {
    return <SelectedArtistScreen />;
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: color.darkbackround }]}
      edges={['top']}
    >
      <MainHeader user={profiledetail} />

      <SearchBar
        value={''}
        onFilterPress={() => console.log('filter')}
        onPress={() => {
          navigation.navigate('SearchSongSecreen', { previousScreen: 'Home' });
        }}
      />

      {loader ? (
        // <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        //   <ActivityIndicator size="large" color="#EFCB61" />
        // </View>
        <HomeSkeleton />
      ) : (
        <ScrollView
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={color.mgred}
              colors={[color.mgred]}
              progressBackgroundColor={color.darkgray}
            />
          }
          contentContainerStyle={{ paddingBottom: 20, paddingTop: 0 }}
          style={styles.innercontainer}
        >
          <HomeBanner data={bannerdata} />

          {/* Selected Artists - Mix Song */}

          {
            artistmixsongdata.length > 0 ? (
              <>
                <View style={[styles.titles, { marginTop: 20, marginBottom: 5 }]}>
                  <AppText
                    color={color.darkthemetext}
                    fontSize={18}

                    fontFamily={Inter.extrabold}
                  >
                    {t('Home.RecentlyPlayed')}

                  </AppText>

                  <TouchableOpacity
                    onPress={() => {
                      navigation.navigate('SongsListScreen', {
                        title: t('Home.RecentlyPlayed'),
                        songs: artistmixsongdata,
                        previousScreen: 'Home',
                        type: 'recentlyPlayed',
                      });
                    }}
                    activeOpacity={0.4}
                    style={{
                      flexDirection: 'row',
                      gap: 5,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    {/* <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >

                {t('Home.Seeall')}

              </AppText> */}
                    <AppImage source={Images.arrow} tintColor={color.graycolor} width={10} height={15} />
                  </TouchableOpacity>
                </View>

                {/* <SelectedArtistMix
                  data={artistmixsongdata}
                  onPress={(artist) => {
                    console.log('Artist selected:', artist);
                  }}
                  onPlay={(artist) => {
                    openPlayer(artist.id);
                  }}
                /> */}
                <TagLIst data={artistmixsongdata} />

              </>)
              : null
          }


          {/* Recommended Songs */}
          {/* <View style={styles.titles}>
            <AppText
              color={color.darkthemetext}
              fontSize={14}
              fontWeight="500"
              fontFamily={Inter.medium}
            >
              {t('Home.recommendedsongs')}

            </AppText>

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('SongsListScreen', {
                  songs: recommendedsongdata,
                  previousScreen: 'Home',
                });
              }}
              activeOpacity={0.4}
              style={{
                flexDirection: 'row',
                gap: 5,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >
                {t('Home.Seeall')}
              </AppText>
              <AppImage source={Images.arrow} width={5} height={8} />
            </TouchableOpacity>
          </View>

          <RecommendedSongs
            songs={recommendedsongdata}
            onSeeAll={() => { }}
            onPlay={(song) => {
              openPlayer((song as any).id);
            }}
            onMore={(song) => {
              console.log('More:', song);
            }}
          /> */}

          <View style={styles.titles}>
            <AppText
              color={color.darkthemetext}
              fontSize={18}

              fontFamily={Inter.extrabold}
            >
              {t('Home.BrowseCollections')}

            </AppText>

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('Browsemood');
              }}
              activeOpacity={0.4}
              style={{
                flexDirection: 'row',
                gap: 5,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {/* <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >

                {t('Home.Seeall')}

              </AppText> */}
              <AppImage source={Images.arrow} tintColor={color.graycolor} width={10} height={15} />
            </TouchableOpacity>
          </View>
          <View style={[styles.moodGrid, {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'flex-start',
            gap: 12,
          }]}>


            {categories.slice(0, 4).map(item => (
              <MoodCard
                key={item.id}
                item={item}
                onpress={() => {


                  (navigation as any).navigate('SongsListScreen', {
                    songs: item,
                    previousScreen: 'Home',
                    filter: true,
                    feature: 'category',
                  })
                }
                }
              />
            ))}
          </View>
          {/* Browse Moods */}
          {/* <View style={styles.titles}>
            <AppText
              color={color.darkthemetext}
              fontSize={14}
              fontWeight="500"
              fontFamily={Inter.medium}
            >
              {t('Home.Browsemoods')}


            </AppText>
            <TouchableOpacity
              activeOpacity={0.4}
              onPress={() => {
                navigation.navigate('Browsemood');
              }}
              style={{
                flexDirection: 'row',
                gap: 5,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >
                {t('Home.Seeall')}
              </AppText>
              <AppImage source={Images.arrow} width={5} height={8} />
            </TouchableOpacity>
          </View>
          <MusicType data={categories} /> */}

          {/* Selected Artists */}
          <View style={[styles.titles, { marginTop: 20 }]}>
            <AppText
              color={color.darkthemetext}
              fontSize={18}

              fontFamily={Inter.extrabold}
            >
              {t('Home.Artists')}


            </AppText>

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('AllArtistScreen', { previousScreen: 'Home', });
              }}
              activeOpacity={0.4}
              style={{
                flexDirection: 'row',
                gap: 5,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {/* <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >
                {t('Home.Seeall')}
              </AppText> */}
              <AppImage source={Images.arrow} tintColor={color.graycolor} width={10} height={15} />
            </TouchableOpacity>
          </View>

          <ArtistRow
            artists={artistdatad?.slice(0, 10)}
            onPress={(artist) => {
              navigation.navigate('SongsListScreen', {
                artist: artist,
                previousScreen: 'Home',
              });
            }}
            onPlay={(song) => {
              navigation.navigate('SongsListScreen', {
                artist: song,
                previousScreen: 'Home',
              });
            }}
          />



          <View style={[styles.titles, { marginBottom: 20 }]}>

            <AppText color={color.darkthemetext}
              fontSize={18}

              fontFamily={Inter.extrabold}>
              {t('Home.newreleases')}


            </AppText>
            <TouchableOpacity
              onPress={() => {
                (navigation as any).navigate('SongsListScreen', {
                  songs: newReleasesdata,
                  previousScreen: 'Home',
                });
              }}
              activeOpacity={0.4} style={{ flexDirection: 'row', gap: 5, justifyContent: 'center', alignItems: 'center' }}>
              {/* <AppText color={'#FFB300'} fontSize={12} fontWeight="500" fontFamily={Inter.medium}>
                {t('Home.Seeall')}
              </AppText> */}
              <AppImage
                source={Images.arrow}
                tintColor={color.graycolor} width={10} height={15}

              />
            </TouchableOpacity>
            {/* <TouchableOpacity>
                        <Text style={styles.viewAll}>
                            View all >
                        </Text>
                    </TouchableOpacity> */}

          </View>

          <View style={styles.grid}>


            <FlatList
              horizontal
              data={newReleasesdata?.slice(0, 10)}
              keyExtractor={item => item.id}
              showsHorizontalScrollIndicator={false}
              ListEmptyComponent={() => (
                <View style={styles.emptyContainer}>
                  <AppImage
                    source={Images.music}
                    width={20}
                    height={20}
                    resizeMode="contain"
                  />

                  <AppText
                    style={styles.emptyTitle}>
                    {t('Home.nonewreleases')}


                  </AppText>

                  <AppText style={styles.emptySubtitle}>

                    {t('Home.newsongswillheresoon')}

                  </AppText>
                </View>
              )}

              contentContainerStyle={{
                paddingHorizontal: 5,
              }}
              renderItem={({ item }) => (
                <SongCard
                  key={item.id}
                  showNewTag={true}
                  item={item}
                  width={(width - 45) / 3}
                  onpress={() => (navigation as any).navigate('.', {
                    id: item.id,
                    previousScreen: 'Home',
                  })}

                />

              )}
            />

            {/* {newReleases.map(item => (
                        <SongCard
                            key={item.id}
                            item={item}
                            width={(width - 45) / 2}
                        />
                    ))} */}

          </View>


          {/* Selected Artist - All Songs */}
          <View style={styles.titles}>
            <AppText
              color={color.darkthemetext}
              fontSize={18}

              fontFamily={Inter.extrabold}
            >
              {t('Home.selectedartistallsongs')}


            </AppText>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('SongsListScreen', {
                  songs: songsartistdata,
                  previousScreen: 'Home',
                });
              }}
              activeOpacity={0.4}
              style={{
                flexDirection: 'row',
                gap: 5,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {/* <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >
                {t('Home.Seeall')}
              </AppText> */}
              <AppImage source={Images.arrow} tintColor={color.graycolor} width={10} height={15} />
            </TouchableOpacity>
          </View>

          {/* Filter Chips */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginVertical: 10,
            }}
          >
            {(['Latest', 'Popular', 'A-Z'] as const).map((item) => {
              const isSelected = selectedFilter === item;
              const label = t(`Home.${item}`);
              return (
                <TouchableOpacity
                  key={item}
                  activeOpacity={0.7}
                  onPress={() => setSelectedFilter(item)}
                  style={{
                    borderWidth: 1,
                    borderColor: isSelected
                      ? color.mgyellow
                      : color.homebordercolor,
                    borderRadius: 29,
                    overflow: 'hidden',
                  }}
                >
                  {isSelected ? (
                    <LinearGradient
                      colors={['#FF9A01', '#CF7D00', '#A96600']}
                      start={{ x: 0.2, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        borderRadius: 29,
                        alignItems: 'center',
                      }}
                    >
                      <View
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <AppText
                          color="#FFF"
                          fontSize={12}
                          fontWeight="500"
                          fontFamily={Inter.medium}
                        >
                          {label}
                        </AppText>
                      </View>
                    </LinearGradient>
                  ) : (
                    <View
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <AppText
                        color={color.darkthemetext}
                        fontSize={12}
                        fontWeight="500"
                        fontFamily={Inter.medium}
                      >
                        {label}
                      </AppText>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <MusicList data={songsartistdata} loading={songsArtistLoading} />

          {/* Recorded Songs */}
          {/* <View style={styles.titles}>
            <AppText
              color={color.darkthemetext}
              fontSize={14}
              fontWeight="500"
              fontFamily={Inter.medium}
            >
              {t('Home.Yourrecordedshowhere')}

            </AppText>

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('RecordingList', {
                  recordings: recdata,
                  isRecordings: true,
                  previousScreen: 'Home',
                });
              }}
              activeOpacity={0.4}
              style={{
                flexDirection: 'row',
                gap: 5,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >
                {t('Home.Seeall')}
              </AppText>
              <AppImage source={Images.arrow} width={5} height={8} />
            </TouchableOpacity>
          </View>

          <PeopleWhoSang
            artists={recdata}
            profileimage={profiledetail}
            onPlay={(artist) => {
              console.log('Playing:', artist.name);
              navigation.navigate('.', { id: artist.id, type: 'recordings', previousScreen: 'Home' });
            }}
            onSeeAll={() => { }}
          /> */}


          {/* Popular Songs */}
          <View style={[styles.titles, { marginBottom: 20 }]}>
            <AppText
              color={color.darkthemetext}
              fontSize={18}

              fontFamily={Inter.extrabold}
            >
              {t('Home.popularsongs')}


            </AppText>

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('SongsListScreen', {
                  songs: populardatas,
                  previousScreen: 'Home',
                });
              }}
              activeOpacity={0.4}
              style={{
                flexDirection: 'row',
                gap: 5,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {/* <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >
                {t('Home.Seeall')}
              </AppText> */}
              <AppImage source={Images.arrow} tintColor={color.graycolor} width={10} height={15} />
            </TouchableOpacity>
          </View>

          <PopularSongs
            songs={populardatas}
            onSeeAll={() => { }}
            onPlay={(song) => {
              openPlayer(song.id); // 👈 Fixed
            }}
          />

          <View style={[styles.titles, { marginBottom: 20 }]}>
            <AppText
              color={color.darkthemetext}
              fontSize={18}

              fontFamily={Inter.extrabold}
            >
              {t('Home.publicommunityfeed')}

            </AppText>

            <TouchableOpacity


              onPress={() => {
                navigation.navigate('SongsListScreen', {
                  songs: recdatapu,
                  previousScreen: 'Home',
                  type: 'recordings',
                });
              }}

              activeOpacity={0.4}
              style={{
                flexDirection: 'row',
                gap: 5,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {/* <AppText
                color={color.mgred}
                fontSize={14}
                fontWeight="500"
                fontFamily={Inter.medium}
              >
                {t('Home.Seeall')}
              </AppText> */}
              <AppImage source={Images.arrow} tintColor={color.graycolor} width={10} height={15} />
            </TouchableOpacity>
          </View>

          <PeopleWhoSang
            artists={recdatapu}
            profileimage={profiledetail}
            onPlay={(artist) => {
              console.log('Playing:', artist.name);
              navigation.navigate('.', { id: artist.id, type: 'recordings', previousScreen: 'Home' });
            }}
            onSeeAll={() => { }}
          />








          <View style={{ height: 100 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const SongCard = ({
  item,
  width = 150,
  onpress,
  showNewTag = false,

}: {
  item: any;
  width?: number;
  onpress?: () => void;
  showNewTag?: boolean;
}) => {


  return (
    <TouchableOpacity

      onPress={
        onpress

      }
      style={[styles.songCard, { width }]}>

      <   ImageBackground
        source={GlobalImage
          (item.cover_image_url)}
        style={styles.songImage}
        resizeMode='cover'
      >

        <LinearGradient
          colors={[
            'rgba(0,0,0,0)',
            'rgba(0,0,0,0.15)',
            'rgba(0,0,0,0.45)',
            'rgba(0,0,0,0.9)',
          ]}
          locations={[0, 0.4, 0.7, 1]}
          style={styles.songOverlay}
        />
        {showNewTag && (
          <View style={styles.newReleaseTag}>


            <LinearGradient
              colors={['#FFB300', '#FF4D67']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                height: '100%', width: '100%', flex: 1, justifyContent
                  : 'center', alignItems: 'center', borderRadius: 8
              }}
            >
              <AppText style={styles.newReleaseText}>{t('Home.NEW')}</AppText>
            </LinearGradient>
          </View>
        )}
        <TouchableOpacity
          onPress={
            onpress

          }
          style={styles.playCircle}>
          <AppImage
            source={Images.playicon}
            height={12}
            width={12}
            tintColor={'#FF741D'}
          />
        </TouchableOpacity>

        <View style={styles.songBottom}>

          <AppText
            numberOfLines={1}
            style={styles.songTitle}>
            {item.title}
          </AppText>

          <AppText
            numberOfLines={1}
            style={styles.songArtist}>
            {item.artist}
          </AppText>

          <AppText style={styles.songLike}>
            ❤️ {item.likes_count}
          </AppText>

        </View>
      </ImageBackground>

    </TouchableOpacity>
  );
};
const MoodCard = ({ item, onpress }: any) => (
  <TouchableOpacity
    onPress={onpress}
    style={styles.moodCard}>


    <View style={{ flexDirection: 'row', alignItems: 'center', }}>

      {/* <Text

                style={[
                    styles.moodTitle,
                    {
                        // letterSpacing: 1,
                        fontSize: 14,

                    },
                ]}
            >
                {item.title.match(/\p{Emoji}/u)?.[0] || '🎵'}
            </Text> */}
      <SvgUri
        uri={item.category_icon}
        width={ms(45)}
        height={ms(45)}
      />
      {/* <AppImage
        source={{
          uri: item.category_icon,
        }}
        style={{
          width: 24,
          height: 24,
          resizeMode: 'contain',
        }} /> */}
      <View style={{ marginLeft: 5, flex: 1 }}>
        <Text
          numberOfLines={2}
          style={[
            styles.moodTitle,
            {
              //  letterSpacing: 1,

            },
          ]}
        >
          {item.title.replace(/\p{Emoji}/gu, '').trim()}
        </Text>

        <Text
          numberOfLines={1}
          style={styles.moodSubtitle}>
          {item.songsCount} {t('Home.Songs')}
        </Text>
      </View>
      <AppImage
        source={Images.arrow}
        style={{
          width: 16,
          height: 16,
          resizeMode: 'contain',
          tintColor: '#888',
        }} />
    </View>
  </TouchableOpacity>
);
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
  },
  innercontainer: {
    gap: 20,
    marginHorizontal: 10,
  },
  titles: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  emptyContainer: {
    width: width - 30,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },

  emptyTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 12,
  },

  emptySubtitle: {
    color: '#888',
    fontSize: 10,
    marginTop: 6,
    textAlign: 'center',
  },
  songCard: {
    backgroundColor: '#151515',
    borderRadius: 14,
    overflow: 'hidden',
    marginRight: 8,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#262626',
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },

  songImage: {
    width: '100%',
    height: 282,
    justifyContent: 'flex-end',
    alignSelf: 'center',
  },

  songOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  songTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  songArtist: {
    color: '#E5E5E5',
    marginTop: 3,
    fontSize: 10,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  songLike: {
    color: '#FFD54F',
    marginTop: 8,
    fontSize: 10,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  newReleaseTag: {
    position: 'absolute',
    top: 70,
    left: 10,
    backgroundColor: '#FF2D55',
    height: 20,
    width: 40,
    borderRadius: 8,
    zIndex: 10,
  },

  newReleaseText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  playCircle: {
    position: 'absolute',
    bottom: 135,
    left: 10,
    //alignSelf: 'center',
    width: 32,
    height: 32,
    borderRadius: 26,
    backgroundColor: 'rgb(235, 235, 235)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F3870C',
  },

  songBottom: {
    position: 'absolute',
    bottom: 65,
    left: 0,
    padding: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    //  paddingHorizontal: 15,
  },
  moodCard: {
    width: '48%',
    backgroundColor: '#141414',
    borderRadius: 14,
    padding: 8,
    marginBottom: 5,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#252525',

    minHeight: ms(75), gap: 5

  },

  moodEmoji: {
    fontSize: 10,
  },

  moodTitle: {
    color: '#fff',
    fontWeight: '700',
    fontSize: fontScale(12),
    marginRight: 5,
    marginLeft: 5,
  },

  moodSubtitle: {
    color: '#FF741D',
    fontSize: 10,
    marginTop: 5,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    // paddingHorizontal: 15,
    marginTop: 5,
  },
});

export default Home;