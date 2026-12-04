import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../theme/warm-theme';
import {
  HomeAuthConfig,
  HomeAuthSession,
  homeHubClient,
} from './home-auth.client';
import { HomeUser } from '../../modules/metas/domain/shared-goals.service';

interface LoginScreenProps {
  networkMode: 'LAN' | 'Tailscale';
  onToggleNetworkMode: () => void;
  onAuthenticated: (session: HomeAuthSession) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  networkMode,
  onToggleNetworkMode,
  onAuthenticated,
}) => {
  const [config, setConfig] = useState<HomeAuthConfig | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showGoogleSetup, setShowGoogleSetup] = useState(false);
  const [manualToken, setManualToken] = useState('');

  useEffect(() => {
    void homeHubClient.fetchAuthConfig(networkMode).then(setConfig);
  }, [networkMode]);

  const handleQuickLocalLogin = async (user: HomeUser) => {
    setBusy(true);
    setErrorMsg(null);
    const res = await homeHubClient.loginLocalQuick(networkMode, user);
    setBusy(false);
    if (res.success && res.session) {
      onAuthenticated(res.session);
    } else {
      setErrorMsg(res.error || 'No se pudo iniciar sesión.');
    }
  };

  const handleGoogleLogin = async () => {
    if (!config?.googleClientId) {
      setShowGoogleSetup(true);
      setErrorMsg(
        'Falta configurar el Google Client ID y los 2 correos autorizados en NodeR.'
      );
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const WebBrowser = require('expo-web-browser');
      const redirectUri = 'https://auth.expo.io/@baxoms/home-app';
      const authUrl =
        `https://accounts.google.com/o/oauth2/v2/auth` +
        `?client_id=${encodeURIComponent(config.googleClientId)}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&response_type=token` +
        `&scope=${encodeURIComponent('openid email profile')}`;

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
      if (result.type === 'success' && result.url) {
        const hash = result.url.split('#')[1] || '';
        const params = new URLSearchParams(hash);
        const accessToken = params.get('access_token') || '';
        if (!accessToken) {
          setErrorMsg('Google no devolvió un token válido.');
        } else {
          const authRes = await homeHubClient.loginWithGoogle(
            networkMode,
            accessToken
          );
          if (authRes.success && authRes.session) {
            onAuthenticated(authRes.session);
          } else {
            setErrorMsg(authRes.error || 'Cuenta de Google no autorizada.');
          }
        }
      }
    } catch {
      setErrorMsg(
        'No se pudo abrir el navegador OAuth de Google. Verificá tu configuración.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyPastedToken = async () => {
    if (!manualToken.trim()) return;
    setBusy(true);
    setErrorMsg(null);
    const res = await homeHubClient.loginWithGoogle(
      networkMode,
      manualToken.trim()
    );
    setBusy(false);
    if (res.success && res.session) {
      onAuthenticated(res.session);
    } else {
      setErrorMsg(res.error || 'Token rechazado por NodeR.');
    }
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.brandMark}>
            <Ionicons name="home" size={22} color="#FFFFFF" />
          </View>
          <TouchableOpacity onPress={onToggleNetworkMode} style={styles.netBtn}>
            <Text style={styles.netBtnText}>Red: {networkMode}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Nuestro Hogar</Text>
        <Text style={styles.subtitle}>
          Acceso privado exclusivo para Mayetezi y Sebastián. Plantas, acuario,
          metas, recetas, cámaras y domótica se comparten; tus finanzas son solo
          tuyas.
        </Text>

        {errorMsg && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={busy}
          onPress={handleGoogleLogin}
          style={styles.googleBtn}
        >
          <Ionicons name="logo-google" size={18} color="#FFFFFF" />
          <Text style={styles.googleBtnText}>
            {config?.googleConfigured
              ? 'Iniciar sesión con Google'
              : 'Iniciar sesión con Google (pendiente Client ID)'}
          </Text>
        </TouchableOpacity>

        {config?.allowLocalQuickAuth !== false && (
          <View style={styles.localBlock}>
            <Text style={styles.localLabel}>
              Acceso directo en red local (mientras configurás Google OAuth)
            </Text>
            <View style={styles.userRow}>
              <TouchableOpacity
                disabled={busy}
                onPress={() => handleQuickLocalLogin('Mayetezi')}
                style={styles.userBtn}
              >
                <Text style={styles.userBtnName}>Mayetezi</Text>
                <Text style={styles.userBtnSub}>Entrar a mi sesión</Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={busy}
                onPress={() => handleQuickLocalLogin('Sebastián')}
                style={styles.userBtn}
              >
                <Text style={styles.userBtnName}>Sebastián</Text>
                <Text style={styles.userBtnSub}>Entrar a mi sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {busy && (
          <ActivityIndicator
            size="small"
            color={WARM_THEME.colors.primary}
            style={{ marginTop: 12 }}
          />
        )}

        <TouchableOpacity
          onPress={() => setShowGoogleSetup((v) => !v)}
          style={styles.setupToggle}
        >
          <Text style={styles.setupToggleText}>
            {showGoogleSetup
              ? 'Ocultar ayuda de Google OAuth'
              : 'Cómo activar el bloqueo exclusivo con Google'}
          </Text>
        </TouchableOpacity>

        {showGoogleSetup && (
          <View style={styles.setupBox}>
            <Text style={styles.setupText}>
              1. Creá un OAuth Client ID (Web) en Google Cloud Console.{'\n'}
              2. Agregá el archivo auth_config.json en NodeR (o desde la pestaña
              Servidores) con el google_client_id y los 2 correos de Mayetezi y
              Sebastián.{'\n'}
              3. Cualquier otro correo de Google recibirá 403 Acceso Denegado.
            </Text>
            <TextInput
              value={manualToken}
              onChangeText={setManualToken}
              placeholder="Token OAuth de Google (opcional)"
              placeholderTextColor={WARM_THEME.colors.textMuted}
              style={styles.input}
            />
            {manualToken.trim().length > 0 && (
              <TouchableOpacity
                onPress={handleVerifyPastedToken}
                style={styles.verifyBtn}
              >
                <Text style={styles.verifyBtnText}>Verificar token</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.background,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: WARM_THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  netBtn: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  netBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: WARM_THEME.colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: WARM_THEME.colors.textSecondary,
  },
  errorBox: {
    backgroundColor: WARM_THEME.colors.dangerSoft,
    padding: 12,
    borderRadius: 12,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.danger,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#1C1917',
    paddingVertical: 14,
    borderRadius: 14,
  },
  googleBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  localBlock: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: WARM_THEME.colors.border,
    gap: 10,
  },
  localLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: WARM_THEME.colors.textSecondary,
  },
  userRow: {
    flexDirection: 'row',
    gap: 10,
  },
  userBtn: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.background,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  userBtnName: {
    fontSize: 15,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  userBtnSub: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  setupToggle: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  setupToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.primary,
  },
  setupBox: {
    backgroundColor: WARM_THEME.colors.background,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  setupText: {
    fontSize: 11,
    lineHeight: 17,
    color: WARM_THEME.colors.textSecondary,
  },
  input: {
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    color: WARM_THEME.colors.textPrimary,
  },
  verifyBtn: {
    backgroundColor: WARM_THEME.colors.primary,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  verifyBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
