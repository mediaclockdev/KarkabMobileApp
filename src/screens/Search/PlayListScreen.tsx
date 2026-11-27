import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';

import AppText from '../../share/components/AppText';
import AppImage from '../../share/components/AppImage';
import SearchBar from '../../share/components/SearchBar';
import CategoryChip from '../../share/components/CategoryChip';
import ClassicSongItem from '../../share/components/ClassicSongItem';
import { useTranslation } from 'react-i18next';
import color from '../../share/constants/color';
import { Images, Logo } from '../../share/constants/media';
import { Inter } from '../../share/constants/fonts';

import ApiService from '../../services/api';
import apiUrls from '../../services/apiUrls';
import { useAppDispatch, useAppSelector } from '../../share/hooks/useAppSelector';
import { isPausesd, showToast, refreshRecordings } from '../../auth/redux/authSlice';
import TrackPlayer from '@rntp/player';
import { playSongList, playPlaylistById } from '../../services/player';
import Librarylist from '../../share/components/Librarylist';
import LinearGradient from 'react-native-linear-gradient';
import Header from "../../share/components/Header";
import { PlaylistSkeleton } from '../../share/components/ScreenSkeletons';

interface Playlist {
    id: string;
    name: string;
    songs?: string;
    image?: string;
    description?: string;
}

interface Song {
    id: string;
    title: string;
    artist: string;
    likes?: string;
    duration?: string;
    level?: string;
    image?: string;
}

const defaultPlaylists: Playlist[] = [
    {
        id: '1',
        name: 'Golden Era',
        songs: '86 songs',
        image:
            'https://images.unsplash.com/photo-1511379938547-c1f69419868d',
        description: 'The greatest timeless songs from the golden era.',
    },
    {
        id: '2',
        name: 'Wardi Collection',
        songs: '54 songs',
        image:
            'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f',
        description: 'A collection of classic Mohamed Wardi songs.',
    },
    {
        id: '3',
        name: 'Nubian Melodies',
        songs: '48 songs',
        image:
            'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
        description: 'Beautiful traditional Nubian melodies.',
    },
    {
        id: '4',
        name: 'Traditional Hits',
        songs: '52 songs',
        image:
            'https://images.unsplash.com/photo-1516280440614-37939bbacd81',
        description: 'Traditional Sudanese songs everyone remembers.',
    },
];

export default function PlayListScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const [selected, setSelected] = useState('All');
    const [playlists, setPlaylists] = useState<Playlist[]>(defaultPlaylists);
    const previousScreen = route?.params?.previousScreen;
    const [songs, setSongs] = useState<Song[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [loader, setLoader] = useState(false);
    const [loading, setLoading] = useState(false);
    const [songsLoading, setSongsLoading] = useState(false);
    const dispatch = useAppDispatch();
    const playsong = useAppSelector((state: any) => state.auth.playsong);
    const isPaused = useAppSelector((state: any) => state.auth.isPaused);
    const { t } = useTranslation();
    const recordingRefresh = useAppSelector(
        state => state.auth.recordingRefresh
    );
    const isCurrentPlaylistPlaying =
        songs.length > 0 &&
        playsong?.id &&
        songs.some((s: any) => s.id?.toString() === playsong.id?.toString());

    const handlePlaySelectedPlaylist = async () => {
        if (!songs || songs.length === 0) return;

        if (isCurrentPlaylistPlaying) {
            if (!isPaused) {
                await TrackPlayer.pause();
                dispatch(isPausesd(true));
            } else {
                await TrackPlayer.play();
                dispatch(isPausesd(false));
            }
            return;
        }

        dispatch(isPausesd(false));
        await playSongList(songs, 0, true);
    };

    /**
     * Get playlist categories
     */

    const getPlaylistCategories = async () => {
        try {
            // Replace this API if your backend has a playlist category API
            // const response = await ApiService.get(apiUrls.playlistcategory);

            // if (response?.data?.success) {
            //     setCategories(response.data.categories || []);
            // }
        } catch (error) {
            console.log('Playlist category error:', error);
        }
    };

    /**
     * Get all playlists
     */


    const getPlaylists = async () => {
        try {
            setLoader(true)
            setLoading(true);
            const response = await ApiService.get(apiUrls.getplaylists);

            console.log('Playlist API response:', response);

            const res = (response as any)?.data;

            if (res?.success) {
                const playlistData = res?.playlists || [];

                setPlaylists(playlistData);

                // Select first API playlist
                if (playlistData.length > 0) {
                    const firstPlaylist = playlistData[0];

                    setSelected(firstPlaylist.id);

                    await getPlaylistSongs(firstPlaylist.id);
                }
            } else {
                setPlaylists([]);
            }
        } catch (error) {
            console.log('Playlist API error:', error);
            setPlaylists([]);
        } finally {
            setLoading(false);
            setLoader(false)
        }
    };

    /**
     * Get songs from selected playlist
     */


    const getPlaylistSongs = async (playlistId: string) => {
        try {
            setSongsLoading(true);
            setSongs([]);

            const response = await ApiService.get(
                apiUrls.getplaylistsongs(playlistId),
            );

            console.log('Playlist songs API response:', response);

            const res = (response as any)?.data;

            if (res?.success) {
                const playlistSongs = res?.playlist.songs || [];

                setSongs(playlistSongs);
            } else {
                setSongs([]);
            }
        } catch (error) {
            console.log('Playlist songs error:', error);
            setSongs([]);
        } finally {
            setSongsLoading(false);
        }
    };

    useEffect(() => {
        getPlaylists();
        getPlaylistCategories();
    }, []);

    // ─── Favorite toggle ─────────────────────────────────────────────────────
    const [favoriteLoadingIds, setFavoriteLoadingIds] = useState<string[]>([]);

    const handleAddtofav = async (
        songId: number | string,
        isFavorite: boolean,
    ) => {
        const id = songId?.toString();
        if (!id || favoriteLoadingIds.includes(id)) return;

        // Optimistic UI update
        const nextFavorite = !isFavorite;
        setSongs(prev =>
            prev.map(song =>
                song.id?.toString() === id
                    ? { ...song, is_favorite: nextFavorite }
                    : song,
            ),
        );
        setFavoriteLoadingIds(prev => [...prev, id]);

        try {
            const response = isFavorite
                ? await ApiService.delete(apiUrls.addfavorite(id))
                : await ApiService.post(apiUrls.addfavorite(id));

            const data = (response as any)?.data;

            if (!data?.success) {
                // Rollback on failure
                setSongs(prev =>
                    prev.map(song =>
                        song.id?.toString() === id
                            ? { ...song, is_favorite: isFavorite }
                            : song,
                    ),
                );
                dispatch(
                    showToast({
                        visible: true,
                        message: data?.message || 'Unable to update favorites.',
                        type: 'error',
                    }),
                );
                return;
            }

            // Success — show toast then re-fetch songs for current playlist
            dispatch(
                showToast({
                    visible: true,
                    message:
                        data?.message ||
                        (isFavorite
                            ? 'Song removed from favorites.'
                            : 'Song added to favorites.'),
                    type: 'success',
                }),
            );
            // Re-fetch the current playlist songs to reflect updated favorite state
            if (selected) {
                getPlaylistSongs(selected);
            }
        } catch (error: any) {
            // Rollback on error
            setSongs(prev =>
                prev.map(song =>
                    song.id?.toString() === id
                        ? { ...song, is_favorite: isFavorite }
                        : song,
                ),
            );
            dispatch(
                showToast({
                    visible: true,
                    message:
                        error?.response?.data?.message ||
                        'Unable to update favorites.',
                    type: 'error',
                }),
            );
        } finally {
            setFavoriteLoadingIds(prev => prev.filter(sid => sid !== id));
        }
    };
    // ─────────────────────────────────────────────────────────────────────────

    // Refresh only the current playlist's songs when recordingRefresh changes
    const isMounted = useRef(false);

    useEffect(() => {
        if (!isMounted.current) {
            isMounted.current = true;
            return;
        }
        if (selected) {
            getPlaylistSongs(selected);
        }
    }, [recordingRefresh]);




    const categoryList = [
        {
            id: 'all',
            title: 'All',
        },
        ...categories,
    ];

    const selectedPlaylist =
        playlists.find(
            item =>
                item.name === selected ||
                item.id === selected,
        ) || playlists[0];

    const renderPlaylist = ({ item }: { item: Playlist }) => {
        const isSelected = selectedPlaylist?.id === item.id;

        return (
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                    setSelected(item.id);
                    getPlaylistSongs(item.id);
                }}
                style={[
                    styles.playlistCard,
                    isSelected && styles.selectedPlaylistCard,
                    { position: 'relative' },   // ← key: tick is positioned relative to this
                ]}
            >
                <LinearGradient
                    colors={['#FA6144', '#D83B7E', '#7E3FF2']}
                    start={{ x: 0.2, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                        width: isSelected ? 154 : 150,
                        height: isSelected ? 154 : 150,
                        borderRadius: 12,
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderTopRightRadius: 20
                    }}
                >
                    <View style={[styles.playlistImageWrapper, { margin: isSelected ? 2 : 0 }]}>
                        <AppImage
                            source={{ uri: item?.cover_image_url }}
                            width={150}
                            height={150}
                            resizeMode="cover"
                        />
                        {/* <TouchableOpacity
                            style={styles.playButton}
                            activeOpacity={0.8}
                            onPress={async (e) => {
                                e.stopPropagation();
                                setSelected(item.id);
                                await getPlaylistSongs(item.id);
                                await playPlaylistById(item.id, 0, false);
                            }}
                        >
                            <LinearGradient
                                colors={['#FA6144', '#D83B7E', '#7E3FF2']}
                                start={{ x: 0.2, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={{ height: '100%', width: '100%', borderRadius: 22, justifyContent: 'center', alignItems: 'center' }}
                            >
                                <AppImage
                                    source={Images.bplay}
                                    width={18}
                                    height={18}
                                    resizeMode="contain"
                                    tintColor="#FFFFFF"
                                />
                            </LinearGradient>
                        </TouchableOpacity> */}
                    </View>
                </LinearGradient>

                {/* ✅ Tick badge — now outside the clipping gradient, anchored to TouchableOpacity */}
                {isSelected && (
                    <LinearGradient
                        colors={['#FA6144', '#D83B7E', '#7E3FF2']}
                        start={{ x: 0.2, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{
                            height: 26,
                            width: 26,
                            borderRadius: 13,
                            justifyContent: 'center',
                            alignItems: 'center',
                            position: 'absolute',
                            top: -8,          // ← sits above the card top edge
                            right: -8,        // ← sits outside the card right edge
                            zIndex: 99,
                            elevation: 10,
                        }}
                    >
                        <AppImage
                            source={Images.tick}
                            width={12}
                            height={12}
                            resizeMode="contain"
                            tintColor="#FFFFFF"
                        />
                    </LinearGradient>
                )}

                <AppText style={styles.playlistName} numberOfLines={1}>
                    {item?.name}
                </AppText>
                {/* <AppText style={styles.playlistSongs}>
                    {item?.creator_name}
                </AppText> */}
                <AppText style={styles.playlistSongs}>
                    {item?.song_count + " " + t('SongAction.songs') || '0 songs'}
                </AppText>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* HEADER */}

            {/* <View style={styles.header}>
              
                <View>
                    <AppImage
                        source={Logo.mainlogo}
                        height={30}
                        width={38}
                        resizeMode='cover'

                    />

                    <View style={styles.headerText}>
                        <AppText style={styles.title}>
                            Classic Playlists
                        </AppText>

                        <AppText style={styles.subtitle}>
                            Discover timeless Sudanese collections
                        </AppText>
                    </View>
                </View>


                <TouchableOpacity style={styles.mic}>
                    <AppImage
                        source={Images.mics}
                        width={16}
                        height={18}
                        resizeMode="contain"
                        tintColor="#FA6144"
                    />
                </TouchableOpacity>
            </View> */}
            <Header
                headername={t('Search.ClassicPlaylists')}
                headertitle={t('Search.DiscovertimelessSudanesecollections')}
                rightIcon={Images.bell}
                onRightPress={() => { (navigation as any).navigate('NotificationScreen', { previousScreen: 'PlayListScreen' }) }}
            // rightView={
            //     <TouchableOpacity style={{
            //         width: 40,
            //         height: 40,

            //         flexDirection: 'row',
            //         borderWidth: 1,
            //         borderColor: color.brown,

            //         justifyContent: 'center',
            //         alignItems: 'center',

            //         borderRadius: 97
            //     }}
            //         onPress={() => {
            //             navigation?.navigate(
            //                 'SettingScreen',
            //             );
            //         }}
            //     >
            //         <AppImage
            //             source={Images.setting}
            //             width={18}
            //             height={19}

            //         />

            //     </TouchableOpacity>
            // }
            />
            {/* SEARCH */}

            <SearchBar
                onPress={() => {
                    (navigation as any).navigate(
                        'SearchSongSecreen' as never,
                        {
                            previousScreen:
                                'PlayListScreen',
                        } as never,
                    );
                }}
            />

            {loader ? (
                <View style={{ flex: 1, width: '100%' }}>
                    <PlaylistSkeleton />
                </View>
            ) : (

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingBottom: 130,
                    }}
                >


                    {/* CATEGORIES */}

                    {categories.length > 0 && (
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={categoryList}
                            keyExtractor={item => item.id}
                            contentContainerStyle={{
                                paddingVertical: 16,
                            }}
                            renderItem={({ item }) => (
                                <CategoryChip
                                    title={item.title}
                                    selected={
                                        selected === item.title
                                    }
                                    onPress={() => {
                                        setSelected(item.title);
                                    }}
                                />
                            )}
                        />
                    )}

                    {/* PLAYLIST SECTION */}

                    <View style={styles.section}>
                        <View>
                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                <AppImage
                                    source={Images.playlist}
                                    height={18}
                                    width={18}
                                    resizeMode='contain'
                                    tintColor={'#FC6101'}
                                />
                                <AppText style={styles.sectionTitle}>
                                    {t('Search.ClassicPlaylists')}
                                </AppText>
                            </View>


                            <AppText style={styles.sectionSubtitle}>
                                {t('Search.Explorecuratedcollections')}
                            </AppText>
                        </View>
                    </View>

                    {loading ? (
                        <View style={styles.loaderContainer}>
                            <ActivityIndicator
                                size="small"
                                color="#F4A000"
                            />
                        </View>
                    ) : playlists.length > 0 ? (
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={playlists}
                            keyExtractor={item => item.id}
                            renderItem={renderPlaylist}
                            contentContainerStyle={{
                                paddingBottom: 8,
                                paddingTop: 10,
                                paddingRight: 10,
                                overflow: 'visible',
                            }}
                        />
                    ) : (
                        <View style={styles.emptyContainer}>
                            <AppImage
                                source={Images.music}
                                width={32}
                                height={32}
                                resizeMode="contain"
                            />

                            <AppText style={styles.emptyTitle}>

                                {t('Search.NoPlaylistsFound')}
                            </AppText>

                            <AppText style={styles.emptySubtitle}>

                                {t('Search.Thereplaylistsavailable')}

                            </AppText>
                        </View>
                    )}

                    {/* SELECTED PLAYLIST */}

                    {selectedPlaylist && (
                        <>
                            <View style={styles.selectedHeader}>
                                <AppImage
                                    source={{
                                        uri: selectedPlaylist?.cover_image_url,
                                    }}
                                    width={82}
                                    height={82}
                                    resizeMode="cover"
                                />

                                <View style={styles.selectedInfo}>
                                    {/* <AppText
                                        style={{
                                            color: '#FF741D',
                                            fontSize: 12,
                                            fontFamily: Inter.semibold,
                                        }}
                                        numberOfLines={1}
                                    >
                                        {selectedPlaylist.creator_name}
                                    </AppText> */}
                                    <AppText
                                        style={styles.selectedTitle}
                                        numberOfLines={1}
                                    >
                                        {selectedPlaylist.name}
                                    </AppText>

                                    <AppText
                                        style={styles.selectedDescription}
                                        numberOfLines={2}
                                    >
                                        {selectedPlaylist.description ||
                                            t('Search.AbeautifuollectionoftimelessSudanesemusic')}
                                    </AppText>

                                    <AppText style={styles.selectedCount}>
                                        {selectedPlaylist.song_count + " " + t('SongAction.songs') ||
                                            '0 songs'}
                                    </AppText>
                                </View>

                                <TouchableOpacity
                                    style={styles.mainPlayButton}
                                    activeOpacity={0.8}
                                    onPress={handlePlaySelectedPlaylist}
                                >
                                    <LinearGradient
                                        colors={['#FA6144', '#D83B7E', '#7E3FF2']}
                                        start={{ x: 0.2, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                        style={{ height: '100%', width: '100%', borderRadius: 22, justifyContent: 'center', alignItems: 'center' }}
                                    >
                                        {isCurrentPlaylistPlaying && !isPaused ? (
                                            <View style={{ flexDirection: 'row', gap: 3, justifyContent: 'center', alignItems: 'center' }}>
                                                <View style={{ width: 3, height: 16, backgroundColor: '#FFFFFF', borderRadius: 1 }} />
                                                <View style={{ width: 3, height: 16, backgroundColor: '#FFFFFF', borderRadius: 1 }} />
                                            </View>
                                        ) : (
                                            <AppImage
                                                source={Images.playicon}
                                                width={20}
                                                height={20}
                                                resizeMode="contain"
                                                tintColor="#FFFFFF"
                                            />
                                        )}

                                    </LinearGradient>


                                </TouchableOpacity>
                            </View>

                            {/* SONG HEADER */}

                            <View style={styles.songHeader}>
                                <View style={{ flexDirection: 'row', gap: 8 }}>
                                    <AppImage
                                        source={Images.music}
                                        height={22}
                                        width={22}
                                        resizeMode='contain'
                                        style={{ marginTop: 2 }}
                                        tintColor={'#FA6144'}

                                    />
                                    <AppText style={styles.songTitle}>
                                        {t('Home.Songs')}
                                    </AppText>
                                </View>


                                <TouchableOpacity
                                    onPress={handlePlaySelectedPlaylist}
                                >
                                    <AppText style={styles.view}>
                                        {isCurrentPlaylistPlaying && !isPaused ? t('SongAction.Pause') : t('Profile.PlayAll')}
                                    </AppText>
                                </TouchableOpacity>
                            </View>

                            {/* SONGS */}

                            {songsLoading ? (
                                <View style={styles.loaderContainer}>
                                    <ActivityIndicator
                                        size="small"
                                        color="#F4A000"
                                    />
                                </View>
                            ) : songs.length > 0 ? (
                                // songs.map((item, idx) => (
                                //     <ClassicSongItem
                                //         key={item.id}
                                //         item={item}
                                //         songList={songs}
                                //         index={idx}
                                //         onPress={() => (navigation as any).navigate('.', { id: item.id, previousScreen: 'PlayListScreen' })}
                                //     />
                                // ))
                                <Librarylist
                                    musicData={
                                        songs
                                    }
                                    loading={
                                        songsLoading
                                    }
                                    onLikePress={(item) => {
                                        if (item) handleAddtofav(item.id, false);
                                    }}
                                    onDislikePress={(item) => {
                                        if (item) handleAddtofav(item.id, true);
                                    }}
                                // type={type}
                                />
                            ) : (
                                <View
                                    style={
                                        styles.emptySongsContainer
                                    }
                                >
                                    <AppImage
                                        source={Images.music}
                                        width={28}
                                        height={28}
                                        resizeMode="contain"
                                    />

                                    <AppText
                                        style={styles.emptyTitle}
                                    > {t('Search.NoSongsFound')}


                                    </AppText>

                                    <AppText
                                        style={
                                            styles.emptySubtitle
                                        }
                                    >
                                        {t('Search.Thisplaylisoesnthaveanysongsyet')}


                                    </AppText>
                                </View>
                            )}
                        </>
                    )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: color.darkbackround,
        paddingHorizontal: 16,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 14,
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 14,
        // backgroundColor: 'red',
        justifyContent: 'space-between'

    },

    backButton: {
        width: 30,
        height: 35,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },

    headerText: {
        marginVertical: 10
        // flex: 1,
        //  marginHorizontal: 12,
    },

    title: {
        color: color.darkthemetext,
        fontSize: 22,
        fontFamily: Inter.bold,
    },

    subtitle: {
        color: '#FA6144',
        fontSize: 12,
        marginTop: 2,
        fontFamily: Inter.regular,
    },

    mic: {
        width: 32,
        height: 32,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: '#FA6144',
        justifyContent: 'center',
        alignItems: 'center',
    },

    section: {
        marginTop: 25,
        marginBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    sectionTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontFamily: Inter.semiBold,
    },

    sectionSubtitle: {
        color: '#858585',
        fontSize: 12,
        fontFamily: Inter.regular,
        marginTop: 4,
    },

    playlistCard: {
        width: 150,
        marginRight: 14,
        overflow: 'visible'
    },

    selectedPlaylistCard: {
        opacity: 1,
    },

    playlistImageWrapper: {
        width: 150,
        height: 150,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: '#202020',

    },

    playButton: {
        position: 'absolute',
        right: 9,
        bottom: 9,
        width: 36,
        height: 36,
        borderRadius: 20,
        backgroundColor: '#F4A000',
        justifyContent: 'center',
        alignItems: 'center',
    },

    playlistName: {
        color: '#FFFFFF',
        fontSize: 14,
        fontFamily: Inter.semiBold,
        marginTop: 10,
    },

    playlistSongs: {
        color: '#858585',
        fontSize: 11,
        fontFamily: Inter.regular,
        marginTop: 4,
    },

    selectedHeader: {
        marginTop: 25,
        padding: 14,
        borderRadius: 14,
        backgroundColor: '#171717',
        flexDirection: 'row',
        alignItems: 'center',
    },

    selectedInfo: {
        flex: 1,
        marginLeft: 12,
        marginRight: 8,
    },

    selectedTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: Inter.bold,
        textAlign: 'left'
    },

    selectedDescription: {
        color: '#969696',
        fontSize: 11,
        lineHeight: 16,
        marginTop: 4,
        fontFamily: Inter.regular,
        textAlign: 'left'
    },

    selectedCount: {
        color: '#FF741D',
        fontSize: 11,
        marginTop: 5,
        fontFamily: Inter.medium,
        textAlign: 'left'
    },

    mainPlayButton: {
        width: 42,
        height: 42,
        borderRadius: 22,
        backgroundColor: '#F4A000',
        justifyContent: 'center',
        alignItems: 'center',
    },

    songHeader: {
        marginTop: 25,
        marginBottom: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    songTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontFamily: Inter.semibold,
    },

    view: {
        color: '#FA6144',
        fontSize: 14,
        fontFamily: Inter.medium,
    },

    loaderContainer: {
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
    },

    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 45,
    },

    emptySongsContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },

    emptyTitle: {
        color: '#FFFFFF',
        fontSize: 17,
        fontFamily: Inter.bold,
        marginTop: 12,
    },

    emptySubtitle: {
        color: '#858585',
        fontSize: 12,
        fontFamily: Inter.regular,
        marginTop: 7,
        textAlign: 'center',
    },
});