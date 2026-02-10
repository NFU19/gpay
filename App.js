import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView,
  ActivityIndicator,
  Platform,
  Alert,
  Animated 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

// Componente principal de pagos
function PaymentScreen() {
  const [isLoading, setIsLoading] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [googlePayReady, setGooglePayReady] = useState(false);
  const [paymentsClient, setPaymentsClient] = useState(null);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));
  const isWeb = Platform.OS === 'web';

  // Animación de entrada
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // Configuración de Google Pay para Web
  useEffect(() => {
    if (isWeb && typeof window !== 'undefined') {
      // Cargar el script de Google Pay
      const script = document.createElement('script');
      script.src = 'https://pay.google.com/gp/p/js/pay.js';
      script.async = true;
      script.onload = initGooglePay;
      document.body.appendChild(script);
    }
  }, [isWeb]);

  const initGooglePay = () => {
    if (typeof google === 'undefined' || !google.payments) {
      console.error('Google Pay no está disponible');
      return;
    }

    const baseRequest = {
      apiVersion: 2,
      apiVersionMinor: 0
    };

    const tokenizationSpecification = {
      type: 'PAYMENT_GATEWAY',
      parameters: {
        gateway: 'example', // En producción usa 'stripe'
        gatewayMerchantId: 'exampleGatewayMerchantId' // Tu Merchant ID
      }
    };

    const cardPaymentMethod = {
      type: 'CARD',
      parameters: {
        allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
        allowedCardNetworks: ['MASTERCARD', 'VISA']
      },
      tokenizationSpecification: tokenizationSpecification
    };

    const client = new google.payments.api.PaymentsClient({
      environment: 'TEST' // Cambiar a 'PRODUCTION' en producción
    });

    setPaymentsClient(client);

    // Verificar si Google Pay está disponible
    const isReadyToPayRequest = {
      ...baseRequest,
      allowedPaymentMethods: [cardPaymentMethod]
    };

    client.isReadyToPay(isReadyToPayRequest)
      .then((response) => {
        if (response.result) {
          setGooglePayReady(true);
          console.log('Google Pay está listo');
        }
      })
      .catch((err) => {
        console.error('Error al verificar Google Pay:', err);
      });
  };

  // Procesar pago con Google Pay
  const handleGooglePay = () => {
    if (!paymentsClient) {
      Alert.alert('Error', 'Google Pay no está inicializado');
      return;
    }

    setIsLoading(true);

    const paymentDataRequest = {
      apiVersion: 2,
      apiVersionMinor: 0,
      allowedPaymentMethods: [{
        type: 'CARD',
        parameters: {
          allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
          allowedCardNetworks: ['MASTERCARD', 'VISA']
        },
        tokenizationSpecification: {
          type: 'PAYMENT_GATEWAY',
          parameters: {
            gateway: 'example',
            gatewayMerchantId: 'exampleGatewayMerchantId'
          }
        }
      }],
      merchantInfo: {
        merchantId: '12345678901234567890', // ID de prueba
        merchantName: 'Demo Google Pay'
      },
      transactionInfo: {
        totalPriceStatus: 'FINAL',
        totalPriceLabel: 'Total',
        totalPrice: '10.00',
        currencyCode: 'USD',
        countryCode: 'US'
      }
    };

    paymentsClient.loadPaymentData(paymentDataRequest)
      .then((paymentData) => {
        // Pago exitoso
        console.log('Pago procesado:', paymentData);
        
        const newPayment = {
          id: Date.now(),
          amount: '$10.00',
          date: new Date().toLocaleString(),
          status: 'Completado con Google Pay',
          method: 'Google Pay'
        };
        
        setPaymentHistory([newPayment, ...paymentHistory]);
        setIsLoading(false);
        Alert.alert('✓ Pago exitoso', 'El pago con Google Pay se procesó correctamente');
      })
      .catch((err) => {
        setIsLoading(false);
        if (err.statusCode === 'CANCELED') {
          Alert.alert('Cancelado', 'El pago fue cancelado');
        } else {
          console.error('Error en el pago:', err);
          Alert.alert('Error', 'No se pudo procesar el pago con Google Pay');
        }
      });
  };

  // Simulación de pago (demo sin backend)
  const handleSimulatedPayment = () => {
    Alert.alert(
      'Pago Simulado',
      'Monto: $10.00 USD\n\nEsta es una demostración. En producción, aquí se procesaría el pago real con tu backend de Stripe.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Confirmar', 
          onPress: () => {
            setIsLoading(true);
            setTimeout(() => {
              setIsLoading(false);
              const newPayment = {
                id: Date.now(),
                amount: '$10.00',
                date: new Date().toLocaleString(),
                status: 'Completado (Simulado)',
                method: 'Simulación'
              };
              setPaymentHistory([newPayment, ...paymentHistory]);
              Alert.alert('✓ Pago completado', 'El pago se procesó correctamente (simulado)');
            }, 1500);
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header con gradiente */}
      <View style={styles.headerGradient}>
        <Animated.View 
          style={[
            styles.headerContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={styles.headerIcon}>💳</Text>
          <Text style={styles.title}>Google Pay Demo</Text>
          <Text style={styles.subtitle}>Integración moderna con Expo + Stripe</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Modo TEST</Text>
          </View>
        </Animated.View>
      </View>
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        <Animated.View 
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.productHeader}>
            <View style={styles.productIcon}>
              <Text style={styles.productIconText}>🎁</Text>
            </View>
            <View style={styles.productInfo}>
              <Text style={styles.cardTitle}>Producto Premium</Text>
              <Text style={styles.productSubtitle}>Demo de integración</Text>
            </View>
          </View>
          <View style={styles.pricingContainer}>
            <Text style={styles.priceLabel}>TOTAL A PAGAR</Text>
            <Text style={styles.price}>$10.00</Text>
            <Text style={styles.currency}>USD</Text>
          </View>
          <View style={styles.divider} />
          <Text style={styles.description}>
            💡 Este es un producto de demostración para probar la integración completa de Google Pay en modo TEST
          </Text>
        </Animated.View>

        <Animated.View 
          style={[
            styles.statusCard,
            {
              opacity: fadeAnim,
            }
          ]}
        >
          <View style={styles.statusHeader}>
            <Text style={styles.statusTitle}>📊 Estado del Sistema</Text>
          </View>
          <View style={styles.statusGrid}>
            <View style={styles.statusItem}>
              <Text style={styles.statusIcon}>🌐</Text>
              <Text style={styles.statusItemLabel}>Plataforma</Text>
              <Text style={styles.statusItemValue}>
                {isWeb ? 'Web' : Platform.OS === 'android' ? 'Android' : 'iOS'}
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={[styles.statusIcon, googlePayReady && styles.statusIconSuccess]}>
                {googlePayReady ? '✅' : '⏳'}
              </Text>
              <Text style={styles.statusItemLabel}>Google Pay</Text>
              <Text style={[
                styles.statusItemValue,
                googlePayReady ? styles.statusSuccess : styles.statusPending
              ]}>
                {googlePayReady ? 'Listo' : 'Cargando...'}
              </Text>
            </View>
          </View>
          {googlePayReady && isWeb && (
            <View style={styles.successBanner}>
              <Text style={styles.successIcon}>✅</Text>
              <Text style={styles.successText}>
                Google Pay Web API activo y funcionando en modo TEST
              </Text>
            </View>
          )}
        </Animated.View>

        <View style={styles.buttonContainer}>
          {googlePayReady && isWeb ? (
            <>
              <TouchableOpacity 
                style={[
                  styles.googlePayButton,
                  isLoading && styles.buttonDisabled
                ]}
                onPress={handleGooglePay}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <View style={styles.buttonContent}>
                    <ActivityIndicator color="#fff" size="small" />
                    <Text style={styles.buttonTextLoading}>Procesando...</Text>
                  </View>
                ) : (
                  <View style={styles.buttonContent}>
                    <View style={styles.googlePayIconContainer}>
                      <Text style={styles.googlePayIcon}>G</Text>
                    </View>
                    <Text style={styles.buttonText}>Pagar con Google Pay</Text>
                  </View>
                )}
              </TouchableOpacity>
              
              <Text style={styles.noteText}>
                🔒 Entorno de prueba seguro - No se realizarán cargos reales
              </Text>
            </>
          ) : (
            <>
              <TouchableOpacity 
                style={[
                  styles.simulateButton,
                  isLoading && styles.buttonDisabled
                ]}
                onPress={handleSimulatedPayment}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <View style={styles.buttonContent}>
                    <ActivityIndicator color="#fff" size="small" />
                    <Text style={styles.buttonTextLoading}>Procesando...</Text>
                  </View>
                ) : (
                  <View style={styles.buttonContent}>
                    <Text style={styles.buttonIcon}>💳</Text>
                    <Text style={styles.buttonText}>Probar Pago Simulado</Text>
                  </View>
                )}
              </TouchableOpacity>
              
              <Text style={styles.noteText}>
                {googlePayReady ? '🔄 Google Pay disponible arriba' : '⏳ Inicializando Google Pay...'}
              </Text>
            </>
          )}
        </View>

        {paymentHistory.length > 0 && (
          <Animated.View style={[styles.historyCard, { opacity: fadeAnim }]}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyIcon}>📜</Text>
              <Text style={styles.historyTitle}>Historial de Transacciones</Text>
            </View>
            {paymentHistory.map((payment, index) => (
              <View key={payment.id} style={styles.historyItem}>
                <View style={styles.historyLeft}>
                  <View style={styles.historyBadge}>
                    <Text style={styles.historyBadgeText}>{index + 1}</Text>
                  </View>
                  <View>
                    <Text style={styles.historyAmount}>{payment.amount}</Text>
                    <Text style={styles.historyMethod}>💳 {payment.method || 'Método no especificado'}</Text>
                  </View>
                </View>
                <View style={styles.historyRight}>
                  <Text style={styles.historyStatus}>✓ {payment.status}</Text>
                  <Text style={styles.historyDate}>{payment.date}</Text>
                </View>
              </View>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

// Componente principal
export default function App() {
  return <PaymentScreen />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  headerGradient: {
    backgroundColor: '#1A73E8',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  headerContent: {
    alignItems: 'center',
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#E3F2FD',
    textAlign: 'center',
    marginBottom: 15,
  },
  badge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 5,
  },
  badgeText: {
    color: '#E65100',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  productIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  productIconText: {
    fontSize: 32,
  },
  productInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#202124',
    marginBottom: 4,
  },
  productSubtitle: {
    fontSize: 14,
    color: '#5F6368',
  },
  pricingContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 11,
    color: '#5F6368',
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: 1,
  },
  price: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#1A73E8',
  },
  currency: {
    fontSize: 16,
    color: '#5F6368',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#E8EAED',
    marginVertical: 16,
  },
  description: {
    fontSize: 14,
    color: '#5F6368',
    lineHeight: 22,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  statusHeader: {
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#202124',
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statusItem: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statusIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statusIconSuccess: {
    transform: [{ scale: 1.1 }],
  },
  statusItemLabel: {
    fontSize: 12,
    color: '#5F6368',
    marginBottom: 4,
  },
  statusItemValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#202124',
  },
  statusSuccess: {
    color: '#0F9D58',
  },
  statusPending: {
    color: '#F9AB00',
  },
  statusError: {
    color: '#EA4335',
  },
  successBanner: {
    flexDirection: 'row',
    backgroundColor: '#E6F4EA',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  successIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    color: '#137333',
    fontWeight: '500',
  },
  buttonContainer: {
    marginVertical: 24,
  },
  googlePayButton: {
    backgroundColor: '#000000',
    borderRadius: 12,
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
    marginBottom: 12,
  },
  simulateButton: {
    backgroundColor: '#1A73E8',
    borderRadius: 12,
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: '#1A73E8',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googlePayIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  googlePayIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },
  buttonIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonTextLoading: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  noteText: {
    fontSize: 12,
    color: '#5F6368',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#E8EAED',
  },
  historyIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#202124',
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  historyBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8F0FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1A73E8',
  },
  historyAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A73E8',
    marginBottom: 4,
  },
  historyMethod: {
    fontSize: 13,
    color: '#5F6368',
    fontWeight: '500',
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyStatus: {
    fontSize: 13,
    color: '#0F9D58',
    fontWeight: '600',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 11,
    color: '#9AA0A6',
  },
});
