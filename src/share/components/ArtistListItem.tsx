import React from 'react';

import {
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

import AppImage from './AppImage';
import AppText from './AppText';

import { Icons, Images } from '../constants/media';
import { Inter } from '../constants/fonts';
import { useTranslation } from 'react-i18next';

interface Artist {

    id: string;
    name: string;
    genre: string;
    followers: string;
    image: string;

}


interface Props {

    item: Artist;
    onPress?: () => void;

}



const ArtistListItem = ({
    item,
    onPress
}: Props) => {
    const { t } = useTranslation();


    return (

        <TouchableOpacity
            activeOpacity={0.85}
            style={styles.container}
            onPress={onPress}
        >


            <View style={styles.left}>

                <AppImage
                    source={item?.artist_image || Images.profile}
                    style={styles.image}
                />


                <View style={styles.info}>

                    <AppText style={styles.name}>
                        {item.name}
                    </AppText>


                    {/* <AppText style={styles.genre}>
                        {item.genre}
                    </AppText> */}


                    <AppText style={styles.followers}>
                        {item?.total_songs} {t('SongAction.songs')}
                        {/* . {item?.listenersCount} {t('Home.listener')} */}
                    </AppText>


                </View>


            </View>



            <TouchableOpacity
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10
                }}
            //  style={styles.followButton}
            >



                <AppImage
                    source={Images.like}
                    height={12}
                    width={13}
                />

                <AppImage
                    source={Images.arrow}
                    height={8}
                    width={5}
                    tintColor={"#F6A202"}
                />


            </TouchableOpacity>


        </TouchableOpacity>

    )

}



export default ArtistListItem;



const styles = StyleSheet.create({

    container: {

        height: 67,
        //  marginHorizontal: 10,
        marginBottom: 14,

        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',

        backgroundColor: '#0E0E10',

        borderRadius: 12,

        paddingHorizontal: 14,

    },


    left: {
        flexDirection: 'row',
        alignItems: 'center',
    },



    image: {

        width: 46,
        height: 46,
        borderRadius: 31,
        borderWidth: 2,
        borderColor: '#6D2C02'

    },



    info: {

        marginLeft: 14,

    },


    name: {

        fontSize: 14,

        color: '#FFFFFF',
        fontFamily: Inter.bold,
        textAlign: 'left'


    },


    genre: {

        marginTop: 4,
        fontSize: 13,
        color: '#777',

    },


    followers: {

        marginTop: 3,
        fontSize: 12,
        fontFamily: Inter.medium,
        color: '#6B7280',
        textAlign: 'left'

    },



    followButton: {

        height: 34,
        paddingHorizontal: 18,

        borderRadius: 18,

        backgroundColor: '#111',

        justifyContent: 'center',
        alignItems: 'center',

    },



    followText: {

        color: '#fff',
        fontSize: 13,
        fontWeight: '600',

    },


});