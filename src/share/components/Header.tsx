import React, { useEffect, useState } from 'react'

import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Text,
  Platform,
  I18nManager,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native'

import AppText from '../components/AppText'
import color, { useAppColors } from '../constants/color'
import { Images, Logo } from '../constants/media'
import { Inter } from '../constants/fonts'
import AppImage from './AppImage'
import LinearGradient from 'react-native-linear-gradient'
import { navigate } from '../../navigation/NavigationService'
import { useTranslation } from 'react-i18next'
import { useNotificationCount } from '../../services/NotificationCountContext'
import apiUrls from "../../services/apiUrls";
import ApiService from '../../services/api';

interface HeaderProps {
  headername?: string
  headertitle?: string
  headertitle2?: any
  rightIcon?: any
  onRightPress?: () => void
  rightView?: any
  backpress?: () => void
}

const Header: React.FC<HeaderProps> = ({
  headername = 'Library',
  headertitle = 'Karaoke Sessions',
  headertitle2,
  rightIcon,
  onRightPress,
  rightView,
  backpress,
}) => {
  const color = useAppColors();
  const { t } = useTranslation();
  const { unreadCount } = useNotificationCount();
  const [profiledetailcount, setProfileDetailCount] = useState('')
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const fetchProfileData = async () => {
    try {

      const response = await ApiService.get(apiUrls.profileApi)

      const data = (response as any).data
      console.log(data.DefaultKaraokeSession, "PROFILE API RESPONSE")

      if (data?.success) {
        setProfileDetailCount(data.DefaultKaraokeSession)
      }

    } catch (error) {
      console.log("PROFILE ERROR:", error)
    }
    finally {

    }
  }

  useEffect(() => {
    fetchProfileData()
  }, [])
  const formatCount = (count: number | string) => {
    const num = Number(count) || 0;

    if (num >= 10000000) {
      return `${(num / 10000000).toFixed(1).replace(/\.0$/, '')} Cr`;
    }

    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')} M`;
    }

    return num.toLocaleString('en-IN');
  };

  return (
    <View style={{ paddingHorizontal: 5, paddingBottom: 14, paddingTop: Platform.OS === 'ios' ? 8 : 14 }}>


      {headername == 'Search' || headername == t('BottomTab.Library') || headername == t('BottomTab.Profile') || headername == t('Search.ClassicPlaylists') ?
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
          <AppImage
            source={Logo.mainlogo}
            height={30}
            width={38}
            resizeMode='cover'

          />
          {/* <View>
  <AppText
  fontSize={14}
  color={color.darkthemetext}
  fontFamily={Inter.regular}
  >
    {"كركاب"}
    </AppText>
      <AppText
  fontSize={12}
  color={color.darkthemetext}
  fontFamily={Inter.regular}
  >
    {"KARKAB"}
    </AppText>
  </View> */}

        </View>

        : null}
      <View style={[styles.header]}>
        {/* Left Content */}

        {
          backpress ?
            <TouchableOpacity
              onPress={backpress}
              style={{
                marginRight: I18nManager.isRTL ? 20 : 20,
                marginLeft: I18nManager.isRTL ? 20 : 0,
                //transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }],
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
            </TouchableOpacity> : null
        }



        <View style={styles.leftContainer}>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>

            <AppText
              fontSize={headername == t('BottomTab.Library') ? 22 : headername == t('BottomTab.Profile') ? 22 : 22}
              fontWeight="700"
              color={color.darkthemetext}
              fontFamily={Inter.bold}
            >
              {headername}
            </AppText>
            {
              headername == t('BottomTab.Library') ?
                <AppImage
                  source={Logo.ymusic}
                  height={28}
                  width={28}
                  resizeMode='contain'
                  style={{
                    marginTop: 5,
                  }}
                /> :
                headername == t('BottomTab.Profile') ?
                  <AppImage
                    source={Logo.person}
                    height={19}
                    width={16}
                    resizeMode='contain'
                    style={{
                      marginTop: 3,
                      marginRight: 10
                    }}
                  />


                  : null
            }

          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 5 }}>


            <AppText
              fontSize={16}
              color={headername == t('BottomTab.Library') ? '#FFFF' : '#FC6101'}

              fontFamily={Inter.regular}
              style={{ alignItems: 'flex-start', alignSelf: 'flex-start' }}
            >
              {headertitle}
            </AppText>
            {headername == t('BottomTab.Library') ?
              <View style={{ flexDirection: 'row', gap: 5 }}>

                <AppText
                  fontSize={16}
                  color={'#FC6101'}

                  fontFamily={Inter.bold}
                  style={{ alignItems: 'flex-start', alignSelf: 'flex-start' }}
                >
                  {formatCount(profiledetailcount)}
                </AppText>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setTooltipVisible(true)}
                  style={{ marginTop: 1.5 }}
                >
                  <AppImage
                    source={Logo.infoicon}
                    height={16}
                    width={16}
                    tintColor="#FFF"
                    style={{ transform: [{ rotate: '180deg' }] }}
                  />
                </TouchableOpacity>
              </View>

              : null}
          </View>
        </View>


        {headername == t('BottomTab.Library') ?
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
            {/* <View>
              <AppText
                fontSize={16}
                color={'#FFC526'}
                fontFamily={Inter.regular}
              >
                {"كركاب"}
              </AppText>
              <AppText
                fontSize={8}
                color={color.darkthemetext}
                fontFamily={Inter.regular}
              >
                {"KARKAB"}
              </AppText>
            </View> */}
            {/* <AppImage
              source={Logo.mainlogo}
              height={46}
              width={68}
              resizeMode='contain'

            /> */}


          </View>

          : null}


        {/* Right Icon */}
        <View style={{ gap: 15, flexDirection: 'row', alignItems: 'center' }}>
          {
            headername == 'Search' ?
              <LinearGradient
                colors={['#D15F5F', '#B47031']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: 25,
                  // padding: 1,
                }}
              >
                <TouchableOpacity
                  onPress={onRightPress}
                  activeOpacity={0.8}
                  style={{
                    width: 43,
                    height: 43,
                    borderRadius: 24,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: color.darkbackround,
                    margin: 1
                  }}
                >
                  <Image
                    source={rightIcon}
                    style={{
                      width: 15,
                      height: 26,
                      resizeMode: 'contain',
                    }}
                  />
                </TouchableOpacity>


              </LinearGradient> :
              headername == t('BottomTab.Library') ?
                <View style={{ position: 'relative' }}>
                  <LinearGradient
                    colors={['#FDCD00', '#FF8300']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{
                      borderRadius: 25,
                    }}
                  >
                    <TouchableOpacity
                      onPress={onRightPress}
                      activeOpacity={0.8}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 24,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: color.darkbackround,
                        margin: 1,
                      }}
                    >
                      <Image
                        source={rightIcon}
                        style={styles.actionIcon}
                      />
                    </TouchableOpacity>
                  </LinearGradient>

                  {/* Notification Badge */}
                  <View
                    style={{
                      position: 'absolute',
                      top: -4,
                      right: -4,
                      minWidth: 16,
                      height: 16,
                      borderRadius: 8,
                      backgroundColor: '#FC6101',
                      justifyContent: 'center',
                      alignItems: 'center',
                      paddingHorizontal: 3,
                    }}
                  >
                    <Text
                      style={{
                        color: '#FFF',
                        fontSize: 10,
                        fontWeight: '700',
                      }}
                    >
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Text>
                  </View>
                </View> :

                headername == t('BottomTab.Profile') ?
                  <View>

                    <TouchableOpacity
                      onPress={onRightPress}
                      activeOpacity={0.8}
                      style={{
                        width: 39,
                        height: 39,
                        borderRadius: 24,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: color.darkbackround,
                        //  margin: 1,
                      }}
                    >
                      <Image
                        source={rightIcon}
                        style={{
                          width: 24,
                          height: 24,
                          resizeMode: 'contain',
                        }}
                        tintColor={'#FA6144'}
                      />


                    </TouchableOpacity>

                    {unreadCount > 0 && (
                      <View
                        style={{
                          position: 'absolute',
                          top: -2,
                          right: -2,
                          minWidth: 17,
                          height: 17,
                          borderRadius: 10,
                          backgroundColor: '#FC6101',
                          justifyContent: 'center',
                          alignItems: 'center',
                          paddingHorizontal: 3,
                          borderWidth: 1,
                          borderColor: color.darkbackround,
                        }}
                      >
                        <Text
                          style={{
                            color: '#FFFFFF',
                            fontSize: 9,
                            fontWeight: 'bold',
                          }}
                        >
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </Text>
                      </View>
                    )}
                  </View> :
                  <View>
                    <LinearGradient
                      colors={['#FDCD00', '#FF8300']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        borderRadius: 25,
                      }}
                    >
                      <TouchableOpacity
                        onPress={onRightPress}
                        activeOpacity={0.8}
                        style={{
                          width: 39,
                          height: 39,
                          borderRadius: 24,
                          justifyContent: 'center',
                          alignItems: 'center',
                          backgroundColor: color.darkbackround,
                          margin: 1,
                        }}
                      >
                        <Image
                          source={rightIcon}
                          style={{
                            width: 14,
                            height: 19,
                            resizeMode: 'contain',
                          }}
                        />


                      </TouchableOpacity>
                    </LinearGradient>
                    {unreadCount > 0 && (
                      <View
                        style={{
                          position: 'absolute',
                          top: -5,
                          right: -5,
                          minWidth: 17,
                          height: 17,
                          borderRadius: 10,
                          backgroundColor: '#FC6101',
                          justifyContent: 'center',
                          alignItems: 'center',
                          paddingHorizontal: 3,
                          borderWidth: 1,
                          borderColor: color.darkbackround,
                        }}
                      >
                        <Text
                          style={{
                            color: '#FFFFFF',
                            fontSize: 9,
                            fontWeight: 'bold',
                          }}
                        >
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </Text>
                      </View>
                    )}
                  </View>

          }
          {/* <TouchableOpacity
        onPress={onRightPress}
        style={styles.iconButton}
      >
        <Image
          source={rightIcon}
          style={styles.icon}
        />
      </TouchableOpacity> */}


          <View style={{}}>
            {rightView}
          </View>
        </View>

      </View>
      <Modal
        visible={tooltipVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setTooltipVisible(false)}
      >
        <TouchableWithoutFeedback
          onPress={() => setTooltipVisible(false)}
        >
          <View style={styles.tooltipOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.tooltipBox}>
                <View style={styles.tooltipArrow} />

                <Text style={styles.tooltipTitle}>
                  {t('Library.CommunityKaraokeSessions')}
                </Text>

                <Text style={styles.tooltipMessage}>

                  {t('Library.TotalkaraokestartedbytheKarkabcommunity')}

                </Text>

                <Text style={styles.tooltipCount}>
                  {formatCount(profiledetailcount)}
                </Text>

                <TouchableOpacity
                  onPress={() => setTooltipVisible(false)}
                  style={styles.tooltipButton}
                >
                  <LinearGradient
                    colors={['#FF741D', '#E52B8D', '#9A16F5']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ height: '100%', width: '100%', borderRadius: 8, justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Text style={styles.tooltipButtonText}>
                      {t('Library.Gotit')}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  )
}

export default Header

const styles = StyleSheet.create({
  header: {
    //  backgroundColor: color.darkbackround,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',



  },

  leftContainer: {
    flex: 1,
  },

  iconButton: {
    width: 43,
    height: 43,
    borderRadius: 100,

    justifyContent: 'center',
    alignItems: 'center',

    //  backgroundColor: '#1A1A1A',
    marginLeft: 12,
    borderWidth: 1,
    borderColor: color.brown
  },

  icon: {
    width: 15,
    height: 26,
    resizeMode: 'contain',
    tintColor: color.mgyellow,
  },
  actionIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
  },
  tooltipOverlay: {
    flex: 1,
    // backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
    position: 'absolute',
    top: Platform.OS === 'ios' ? 190 : 160
  },

  tooltipBox: {
    width: '98%',
    backgroundColor: '#252525',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    elevation: 10,
    borderWidth: 1,
    borderColor: '#444',
  },

  tooltipArrow: {
    position: 'absolute',
    top: -8,
    width: 16,
    height: 16,
    backgroundColor: '#252525',
    transform: [{ rotate: '45deg' }],
  },

  tooltipTitle: {
    fontSize: 17,
    fontFamily: Inter.bold,
    color: '#FFFFFF',
    marginBottom: 10,
  },

  tooltipMessage: {
    fontSize: 13,
    fontFamily: Inter.regular,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 20,
  },

  tooltipCount: {
    fontSize: 24,
    fontFamily: Inter.bold,
    color: '#FC6101',
    marginTop: 12,
  },

  tooltipButton: {
    marginTop: 15,
    backgroundColor: '#FF2D55',

    width: 100,
    height: 35,

    borderRadius: 8,
  },

  tooltipButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: Inter.bold,
  },
})