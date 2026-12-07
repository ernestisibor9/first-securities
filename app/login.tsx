import { Feather } from '@expo/vector-icons'
import * as SystemUI from 'expo-system-ui'
import { useRouter, useFocusEffect } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
  Platform
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { WebView } from 'react-native-webview'

const LOGIN_URL = 'https://alabiansolutions.com/client-mobile-app1/redirect.php'
const WEB_TIMEOUT = 30000

export default function LoginScreen () {
  const router = useRouter()
  const webviewRef = useRef<WebView | null>(null)
  const [webError, setWebError] = useState(false)
  const [webLoading, setWebLoading] = useState(true)
  const [errorDetail, setErrorDetail] = useState('')
  const [webViewKey, setWebViewKey] = useState(0)

  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle('dark-content')
      StatusBar.setTranslucent(false)
      StatusBar.setBackgroundColor('#fff', false)

      if (Platform.OS === 'android') {
        SystemUI.setBackgroundColorAsync('#fff')
      }

      return () => {
        StatusBar.setBarStyle('default')
        StatusBar.setTranslucent(false)

        if (Platform.OS === 'android') {
          SystemUI.setBackgroundColorAsync(null)
        }
      }
    }, [])
  )

  useEffect(() => {
    if (!webLoading || webError) return

    const timer = setTimeout(() => {
      setErrorDetail('The page took too long to load. Please try again.')
      setWebError(true)
    }, WEB_TIMEOUT)

    return () => clearTimeout(timer)
  }, [webError, webLoading])

  const handleGoBack = () => {
    router.back()
  }

  const retryWeb = () => {
    setErrorDetail('')
    setWebError(false)
    setWebLoading(true)
    setWebViewKey((key) => key + 1)
  }

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: '#f9f9f9' }
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <Feather name='arrow-left' size={22} color='#002B5B' />
          <Text style={styles.backText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => webviewRef.current?.reload()}
          accessibilityRole='button'
          accessibilityLabel='Reload dashboard'
        >
          <Text style={styles.headerTitle}>Dashboard</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.webViewContainer}>
        {webError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>Unable to load page</Text>
            <Text style={styles.errorMessage}>
              {errorDetail || 'Please check your internet connection and try again.'}
            </Text>
            <TouchableOpacity
              onPress={retryWeb}
              style={styles.retryButton}
              accessibilityRole='button'
              accessibilityLabel='Retry loading login'
            >
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <WebView
            key={webViewKey}
            ref={webviewRef}
            style={styles.webView}
            source={{ uri: LOGIN_URL }}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size='large' color='#002B5B' />
                <Text style={styles.loadingText}>Loading...</Text>
              </View>
            )}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            originWhitelist={['https://*']}
            cacheEnabled
            cacheMode='LOAD_DEFAULT'
            incognito={false}
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            mixedContentMode='always'
            setBuiltInZoomControls={Platform.OS === 'android'}
            setDisplayZoomControls={false}
            onError={(event) => {
              const { code, description, domain } = event.nativeEvent
              const detail = description || domain || `WebView error ${code}`
              console.log('[WebView onError]', event.nativeEvent)
              setErrorDetail(detail)
              setWebError(true)
            }}
            onHttpError={(event) => {
              const detail = `HTTP ${event.nativeEvent.statusCode}`
              console.log('[WebView onHttpError]', event.nativeEvent.statusCode)
              setErrorDetail(detail)
              setWebError(true)
            }}
            onLoadEnd={() => setWebLoading(false)}
            onLoadStart={() => setWebLoading(true)}
          />
        )}
      </View>

      <Text style={styles.footerText}>
        First Securities is registered as a broker dealer{'\n'}
        and regulated by the Securities and Exchange{'\n'}
        Commission, Nigeria.
      </Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  webViewContainer: {
    flex: 1,
    backgroundColor: '#f9f9f9'
  },

  webView: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f9f9f9'
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
    elevation: 3,
    zIndex: 10
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6
  },

  backText: {
    marginLeft: 6,
    fontSize: 16,
    fontWeight: '600',
    color: '#002B5B'
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#002B5B'
  },

  loadingText: {
    marginTop: 10,
    color: '#444',
    fontSize: 14
  },

  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9'
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff'
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#c00',
    marginBottom: 12
  },

  errorMessage: {
    fontSize: 14,
    color: '#444',
    textAlign: 'center',
    marginBottom: 24
  },

  retryButton: {
    backgroundColor: '#002B5B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8
  },

  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600'
  },

  footerText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#555',
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: '#f9f9f9'
  }
})
