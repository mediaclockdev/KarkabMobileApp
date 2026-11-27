import React, { useCallback, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    RefreshControl,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Dimensions,
} from 'react-native';

import AppImage from '../../share/components/AppImage';
import { BottomIcons, Images, Logo } from '../../share/constants/media';
import { Inter } from '../../share/constants/fonts';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import apiUrls from '../../services/apiUrls';
import ApiService from '../../services/api';
import AppText from '../../share/components/AppText';
import Librarylist from '../../share/components/Librarylist';
import { useAppSelector } from '../../share/hooks/useAppSelector';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

const COLORS = {
    bg: '#090909',
    card: '#151515',
    border: '#242424',
    primary: '#FF2D55',
    yellow: '#FFB300',
    white: '#fff',
    gray: '#888',
};

export default function RecordingList() {
    const navigation = useNavigation();
    const route = useRoute();
    const { t } = useTranslation();
    const {
        previousScreen,
    } = (route.params ?? {}) as {
        songs?: any;
        previousScreen?: string;
        filter?: boolean;
        artist?: any;
        recordings?: any[];
        isRecordings?: boolean;
    };

    const [songdata, setSongdata] = useState<any[]>([]);
    const [numberofsong, setNumberofsong] = useState(0);
    const [searchText, setSearchText] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const recordingRefresh = useAppSelector(
        state => state.auth.recordingRefresh
    );
    /**
     * -----------------------------------------
     * FETCH RECORDINGS
     * -----------------------------------------
     */
    const fetchRecordings = useCallback(async (isCancelled?: () => boolean, pullToRefresh = false) => {
        if (pullToRefresh) {
            setIsRefreshing(true);
        } else {
            setIsLoading(true);
        }

        try {
            const response = await ApiService.get(
                apiUrls.getrecording
            );

            if (isCancelled?.()) {
                return;
            }

            const data = (response as any)?.data;

            if (data?.success) {
                const list = Array.isArray(data?.recordings)
                    ? data.recordings
                    : [];

                const recordingList = list.map(
                    (item: any) => ({
                        ...item,
                        isRecording: true,
                    })
                );
                setSongdata(recordingList);
                setNumberofsong(recordingList.length);
            } else {
                setSongdata([]);
                setNumberofsong(0);
            }
        } catch (error) {
            console.log(
                'GET RECORDINGS ERROR:',
                error
            );

            if (!isCancelled?.()) {
                setSongdata([]);
                setNumberofsong(0);
            }
        } finally {
            if (!isCancelled?.()) {
                setIsLoading(false);
                setIsRefreshing(false);
            }
        }
    }, []);

    /**
     * -----------------------------------------
     * LOAD DATA WHEN SCREEN FOCUSES
     * -----------------------------------------
     */
    useFocusEffect(
        useCallback(() => {
            let cancelled = false;

            setSearchText('');
            setSortOrder('desc');
            fetchRecordings(() => cancelled);

            return () => {
                cancelled = true;
            };
        }, [fetchRecordings, recordingRefresh])
    );

    const parseTimestamp = (value: any): number => {
        if (!value) {
            return 0;
        }
        if (typeof value === 'number') {
            return Number.isFinite(value) ? value : 0;
        }
        const raw = String(value).trim();
        const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(raw)
            ? raw.replace(' ', 'T')
            : raw;
        const time = new Date(normalized).getTime();
        return Number.isNaN(time) ? 0 : time;
    };

    /**
     * -----------------------------------------
     * SEARCH + SORT
     * -----------------------------------------
     */
    const filteredSongs = (songdata || [])
        .filter((song: any) => {
            const search = searchText.toLowerCase().trim();

            const title = String(
                song?.title ||
                song?.song?.title ||
                song?.name ||
                ''
            );

            const artistName =
                typeof song?.user === 'object'
                    ? String(song?.user?.name || '')
                    : String(
                        song?.user ||
                        song?.song?.user?.name ||
                        ''
                    );

            const category = String(
                song?.categoryName ||
                song?.category?.name ||
                ''
            );

            return (
                title.toLowerCase().includes(search) ||
                artistName.toLowerCase().includes(search) ||
                category.toLowerCase().includes(search)
            );
        })
        .sort((a: any, b: any) => {
            const dateA = parseTimestamp(a?.updated_at || a?.created_at);
            const dateB = parseTimestamp(b?.updated_at || b?.created_at);

            if (dateA === dateB) {
                const idA = Number(a?.id) || 0;
                const idB = Number(b?.id) || 0;
                return sortOrder === 'asc' ? idA - idB : idB - idA;
            }

            return sortOrder === 'asc'
                ? dateA - dateB
                : dateB - dateA;
        });
    useFocusEffect(useCallback(() => {
        fetchRecordings()
    }, []))

    return (
        <SafeAreaView
            style={styles.container}
        >
            <ScrollView
                showsVerticalScrollIndicator={
                    false
                }
                contentContainerStyle={{
                    paddingBottom: 120,
                }}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={() => fetchRecordings(undefined, true)}
                        tintColor={COLORS.primary}
                        colors={[COLORS.primary]}
                    />
                }
            >
                {/* HEADER */}
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => {
                            if (previousScreen) {
                                (
                                    navigation as any
                                ).navigate(
                                    previousScreen
                                );
                            } else {
                                navigation.goBack();
                            }
                        }}
                    >
                        <AppImage
                            source={
                                Logo.arrowline
                            }
                            height={25}
                            width={19}
                            resizeMode="cover"
                            tintColor="#FFFF"
                        />
                    </TouchableOpacity>

                    <View
                        style={{
                            flex: 1,
                            marginLeft: 15,
                        }}
                    >
                        <View
                            style={{
                                flexDirection:
                                    'row',
                                alignItems:
                                    'center',
                            }}
                        >
                            <AppImage
                                source={
                                    Logo.ymusic
                                }
                                height={28}
                                width={28}
                                tintColor="#E52450"
                            />

                            <View>
                                <Text
                                    style={
                                        styles.title
                                    }
                                >
                                    {' '}{t('Search.Recordings')}
                                </Text>

                                <Text
                                    style={
                                        styles.subtitle
                                    }
                                >
                                    {' '}{t('Search.Yourrecorded')}
                                    <Text
                                        style={{
                                            color:
                                                '#FF741D',

                                        }}
                                    >
                                        {' '}{t('Home.Songs')}
                                    </Text>
                                </Text>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={
                            styles.settingBtn
                        }
                    >
                        <AppImage
                            source={
                                Images.playlist
                            }
                            height={16}
                            width={16}
                        />
                    </TouchableOpacity>
                </View>

                {/* CONTENT */}
                <View
                    style={{
                        marginHorizontal: 15,
                    }}
                >
                    {/* SECTION HEADER */}
                    <View
                        style={{
                            flexDirection:
                                'row',
                            alignItems:
                                'center',
                            justifyContent:
                                'space-between',
                            marginBottom: 20,
                            marginTop: 10,
                        }}
                    >
                        <View
                            style={{
                                flexDirection:
                                    'row',
                            }}
                        >
                            <AppText
                                color="#F46E00"
                                fontSize={12}
                                fontFamily={
                                    Inter.regular
                                }
                            >
                                {t('Home.AllRecordings')}
                            </AppText>

                            <AppText
                                color="#CDCECB"
                                fontSize={12}
                                fontFamily={
                                    Inter.regular
                                }
                            >
                                {' (' +
                                    filteredSongs.length +
                                    ')'}
                            </AppText>
                        </View>

                        {/* SEARCH */}
                        <View
                            style={{
                                flexDirection:
                                    'row',
                                alignItems:
                                    'center',
                                gap: 10,
                            }}
                        >
                            <View
                                style={{
                                    flexDirection:
                                        'row',
                                    borderWidth: 1,
                                    borderColor:
                                        '#242424',
                                    alignItems:
                                        'center',
                                    borderRadius: 12,
                                    width: 204,
                                    height: 36,
                                    gap: 5,
                                    paddingHorizontal: 10,
                                }}
                            >
                                <AppImage
                                    source={
                                        BottomIcons.search
                                    }
                                    height={14}
                                    width={14}
                                    tintColor="#CDCECB"
                                />

                                <TextInput
                                    value={
                                        searchText
                                    }
                                    onChangeText={
                                        setSearchText
                                    }
                                    placeholder={t('Home.Searchrecordings')}
                                    placeholderTextColor="#CDCECB"
                                    style={{
                                        fontSize: 10,
                                        color: '#FFFF',
                                        flex: 1,
                                        paddingVertical: 0,
                                    }}
                                />
                            </View>

                            <TouchableOpacity
                                style={{
                                    padding: 10,
                                    borderWidth: 1,
                                    borderColor:
                                        '#303030',
                                    borderRadius: 12,
                                }}
                                onPress={() => {
                                    setSortOrder(
                                        prev =>
                                            prev ===
                                                'asc'
                                                ? 'desc'
                                                : 'asc'
                                    );
                                }}
                            >
                                <AppImage
                                    source={
                                        Logo.gfilter
                                    }
                                    height={12}
                                    width={25}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* RECORDING LIST */}
                    <Librarylist
                        musicData={
                            filteredSongs
                        }
                        loading={
                            isLoading
                        }
                        type={'recordings'}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor:
            COLORS.bg,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingTop: 10,
        marginBottom: 15,
    },

    title: {
        fontSize: 22,
        fontWeight: '700',
        color: '#FFFF',
        fontFamily: Inter.bold,
    },

    subtitle: {
        color: '#FF741D',
        marginTop: 5,
        fontSize: 16,
        fontFamily: Inter.regular,
    },

    settingBtn: {
        height: 32,
        width: 32,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: '#FF2D55',
        justifyContent: 'center',
        alignItems: 'center',
    },
});