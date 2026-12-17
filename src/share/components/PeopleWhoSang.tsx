
import React from 'react';
import {
    FlatList,
    StyleSheet,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AppText from '../../share/components/AppText';
import AppImage from './AppImage';
import { Inter } from '../../share/constants/fonts';
import { Images, Logo } from '../constants/media';
import color from '../constants/color';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';
import { I18nManager } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
interface Artist {
    id: string;
    name: string;
    time: string;
    image: string;
    album_picture_url?: string;
    album_name?: string;
    title?: string;
    public_request_status?: string;
    duration?: string;
}

interface PeopleWhoSangProps {
    artists?: Artist[];
    onPlay?: (artist: Artist) => void;
    onSeeAll?: () => void;
    profileimage?: any;
}

const PeopleWhoSang = ({
    artists = [],
    onPlay,
}: PeopleWhoSangProps) => {

    const BRAND_GRADIENT = ['#FF741D', '#C2361B', '#8A1FA8'];
    const { width } = useWindowDimensions();
    const { t } = useTranslation();
    const navigation = useNavigation<any>();
    const renderArtist = ({ item }: { item: Artist }) => {
        const isLive = item?.public_request_status === 'approved';

        return (
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => onPlay?.(item)}
                style={styles.artistCard}
            >
                {/* Album Artwork */}
                <View style={styles.imageContainer}>
                    <AppImage
                        source={item?.album_picture_url || item?.image}
                        style={styles.artistImage}
                        resizeMode="cover"
                    />

                    {/* {isLive && (
                        <View style={styles.liveDot}>
                            <View style={styles.dot} />
                        </View>
                    )} */}
                </View>

                {/* Recording Information */}
                <View style={styles.artistInfo}>
                    <AppText
                        fontSize={13}
                        fontFamily={Inter.semibold}
                        color="#FFFFFF"
                        numberOfLines={1}
                    >
                        {item?.album_name || item?.name || 'Untitled'}
                    </AppText>

                    <AppText
                        marginTop={4}
                        fontSize={10}
                        fontFamily={Inter.regular}
                        color="#A9A9A9"
                        numberOfLines={1}
                    >
                        {item?.title || 'Recording'}
                    </AppText>

                    <View style={styles.bottomInfo}>
                        {isLive ? (
                            // <View style={styles.liveBadge}>
                            //     <AppText
                            //         fontSize={9}
                            //         fontFamily={Inter.semibold}
                            //         color="#F46E00"
                            //     >
                            //         LIVE
                            //     </AppText>
                            // </View>
                            null
                        ) : (
                            <AppText
                                fontSize={9}
                                fontFamily={Inter.medium}
                                color="#999999"
                            >
                                Recording
                            </AppText>
                        )}

                        {!!item?.time && (
                            <AppText
                                fontSize={9}
                                fontFamily={Inter.medium}
                                color="#888888"
                            >
                                {item.time}
                            </AppText>
                        )}
                    </View>
                </View>

                {/* Play Button */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => onPlay?.(item)}
                    style={styles.playButton}
                >
                    <AppText
                        fontSize={13}
                        fontFamily={Inter.semibold}
                        color="#FF5A00"
                        style={{ marginLeft: 2 }}
                    >
                        ▶
                    </AppText>
                </TouchableOpacity>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={artists}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={renderArtist}
                keyExtractor={(item, index) =>
                    String(item?.id || index)
                }
                contentContainerStyle={styles.listContent}

                // ListEmptyComponent={
                //     <View
                //         style={[
                //             styles.emptyContainer,
                //             { width: width - 52 },
                //         ]}
                //     >
                //         <AppImage
                //             source={Logo.ymusic}
                //             width={40}
                //             height={40}
                //         />

                //         <AppText
                //             color={color.darkthemetext}
                //             fontSize={15}
                //             fontFamily={Inter.semibold}
                //             marginTop={12}
                //             style={{ textAlign: 'center' }}
                //         >
                //             {t('Home.PeopleWhoSangempty')}
                //         </AppText>

                //         <AppText
                //             color="#A9A9A9"
                //             fontSize={12}
                //             fontFamily={Inter.regular}
                //             marginTop={8}
                //             style={{ textAlign: 'center' }}
                //         >
                //             {t('Home.PeopleWhoSangEmptyDescription')}
                //         </AppText>

                //         <TouchableOpacity
                //             activeOpacity={0.85}
                //             onPress={() => {
                //                 navigation.navigate('Library');
                //             }}
                //             style={{ marginTop: 16, height: 32, width: 106 }}
                //         >
                //             <LinearGradient
                //                 colors={BRAND_GRADIENT}
                //                 start={{ x: 0, y: 0 }}
                //                 end={{ x: 1, y: 0 }}
                //                 style={styles.singBtn}
                //             >
                //                 <AppText
                //                     color="#FFFFFF"
                //                     fontSize={13}
                //                     fontFamily={Inter.semibold}
                //                 >
                //                     {t('Home.Chooseasong')}
                //                 </AppText>
                //             </LinearGradient>
                //         </TouchableOpacity>
                //     </View>
                // }

                ListEmptyComponent={
                    <View
                        style={[
                            styles.communityEmptyCard,
                            { width: width - 52 },
                        ]}
                    >
                        {/* Microphone and content */}
                        <View style={styles.communityEmptyRow}>
                            <View style={styles.communityMicContainer}>
                                <Svg
                                    width={22}
                                    height={22}
                                    viewBox="0 0 24 24"
                                    fill="none"
                                >
                                    <Rect
                                        x={9}
                                        y={2}
                                        width={6}
                                        height={12}
                                        rx={3}
                                        stroke="#ED8938"
                                        strokeWidth={1.8}
                                    />

                                    <Path
                                        d="M5 10V11C5 14.866 8.134 18 12 18C15.866 18 19 14.866 19 11V10"
                                        stroke="#ED8938"
                                        strokeWidth={1.8}
                                        strokeLinecap="round"
                                    />

                                    <Path
                                        d="M12 18V22M8 22H16"
                                        stroke="#ED8938"
                                        strokeWidth={1.8}
                                        strokeLinecap="round"
                                    />
                                </Svg>
                            </View>

                            <View style={styles.communityTextContainer}>
                                <AppText
                                    color={color.darkthemetext}
                                    fontSize={15}
                                    fontFamily={Inter.semibold}
                                    style={{
                                        // textAlign: isRTL ? 'right' : 'left',
                                        // writingDirection: isRTL ? 'rtl' : 'ltr',
                                        lineHeight: 21,
                                    }}
                                >
                                    {t('Home.PeopleWhoSangempty')}
                                </AppText>

                                <AppText
                                    color="#B9B6BC"
                                    fontSize={13}
                                    fontFamily={Inter.regular}
                                    marginTop={5}
                                    style={{
                                        // textAlign: isRTL ? 'right' : 'left',
                                        // writingDirection: isRTL ? 'rtl' : 'ltr',
                                        lineHeight: 19,
                                    }}
                                >
                                    {t('Home.PeopleWhoSangEmptyDescription')}
                                </AppText>
                            </View>
                        </View>

                        {/* Choose a Song button */}
                        <TouchableOpacity
                            activeOpacity={0.85}
                            accessibilityRole="button"
                            onPress={() => {
                                navigation.navigate('Library');
                            }}
                            style={styles.communityChooseButton}
                        >
                            <AppText
                                color="#FFFFFF"
                                fontSize={14}
                                fontFamily={Inter.semibold}
                                style={{ textAlign: 'center' }}
                            >
                                {t('Home.Chooseasong')}
                            </AppText>
                        </TouchableOpacity>
                    </View>
                }

            />
        </View>
    );
};

export default PeopleWhoSang;

const styles = StyleSheet.create({
    container: {
        width: '100%',
        marginBottom: 15,
    },

    listContent: {
        gap: 12,
        paddingRight: 10,
    },

    artistCard: {
        width: 205,
        height: 78,
        backgroundColor: '#111111',
        borderWidth: 1,
        borderColor: '#292929',
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 9,
        paddingVertical: 8,
    },

    imageContainer: {
        width: 52,
        height: 52,
        borderRadius: 9,
        position: 'relative',
    },

    artistImage: {
        width: 52,
        height: 52,
        borderRadius: 9,
    },

    liveDot: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 13,
        height: 13,
        borderRadius: 10,
        backgroundColor: '#111111',
        alignItems: 'center',
        justifyContent: 'center',
    },

    dot: {
        width: 7,
        height: 7,
        borderRadius: 5,
        backgroundColor: '#F46E00',
    },

    artistInfo: {
        flex: 1,
        marginLeft: 9,
        justifyContent: 'center',
        overflow: 'hidden',
    },

    bottomInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 6,
    },

    liveBadge: {
        backgroundColor: 'rgba(252, 97, 1, 0.18)',
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: 4,
    },

    playButton: {
        width: 28,
        height: 28,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FF5A00',
        backgroundColor: 'rgb(235, 235, 235)',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 5,
    },

    emptyContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
    },
    singBtn: {

        flexDirection: 'row',

        alignItems: 'center',

        justifyContent: 'center',

        gap: 6,

        height: 32,

        width: 126,

        // paddingHorizontal: 14,

        borderRadius: 16,



    },

    communityEmptyCard: {
        backgroundColor: '#252229',
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 14,
        marginTop: 4,
        marginBottom: 4,
    },

    communityEmptyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    communityMicContainer: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: '#402C27',
        justifyContent: 'center',
        alignItems: 'center',
        flexShrink: 0,
    },

    communityTextContainer: {
        flex: 1,
        justifyContent: 'center',
    },

    communityChooseButton: {
        width: '100%',
        minHeight: 40,
        borderRadius: 10,
        backgroundColor: '#FF8300',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 14,
        paddingVertical: 9,
        paddingHorizontal: 12,
    },



});
