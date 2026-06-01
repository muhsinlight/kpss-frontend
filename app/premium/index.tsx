import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RedesignColors } from '../../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const PLANS = [
  {
    id: 'bronze',
    name: 'Bronz',
    price: '49.99',
    period: 'Aylık',
    color: '#CD7F32',
    gradient: ['#CD7F32', '#A0522D'],
    features: ['Temel Soru Analizi', 'Sınırsız Soru Çözümü', 'Reklamsız Deneyim'],
    isPopular: false,
  },
  {
    id: 'silver',
    name: 'Gümüş',
    price: '99.99',
    period: 'Aylık',
    color: '#C0C0C0',
    gradient: ['#C0C0C0', '#708090'],
    features: ['Gelişmiş AI Analizi', 'Konu Bazlı Raporlama', 'Sesli Not Desteği', 'Öncelikli Destek'],
    isPopular: true,
  },
  {
    id: 'gold',
    name: 'Altın',
    price: '199.99',
    period: 'Aylık',
    color: '#FFD700',
    gradient: ['#FFD700', '#DAA520'],
    features: ['Kişisel AI Koç', 'Tüm Branş Analizleri', 'Sınırsız Ses Motoru', 'Veli Paneli Erişimi', 'Vip Topluluk'],
    isPopular: false,
  },
] as const;

export default function PremiumScreen() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'input' | 'processing' | 'success'>('input');

  const handleSelectPlan = (plan: any) => {
    setSelectedPlan(plan);
    setPaymentModal(true);
    setPaymentStep('input');
  };

  const handlePay = () => {
    setPaymentStep('processing');
    setTimeout(() => {
      setPaymentStep('success');
    }, 2500);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={28} color={RedesignColors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Premium Deneyim</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>Sınav Hazırlığında{"\n"}<Text style={{color: RedesignColors.accent}}>Fark Yaratın</Text></Text>
          <Text style={styles.heroSubtitle}>Yapay zeka destekli özelliklerle hedefinize bir adım daha yaklaşın.</Text>
        </View>

        <View style={styles.plansContainer}>
          {PLANS.map((plan) => (
            <TouchableOpacity 
              key={plan.id} 
              activeOpacity={0.9} 
              onPress={() => handleSelectPlan(plan)}
              style={[styles.planCard, plan.isPopular && styles.popularCard]}
            >
              {plan.isPopular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularBadgeText}>EN POPÜLER</Text>
                </View>
              )}
              
              <LinearGradient
                colors={plan.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.planGradient}
              >
                <View style={styles.planHeader}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.currency}>₺</Text>
                    <Text style={styles.price}>{plan.price}</Text>
                    <Text style={styles.period}>/{plan.period}</Text>
                  </View>
                </View>

                <View style={styles.featuresList}>
                  {plan.features.map((feature, idx) => (
                    <View key={idx} style={styles.featureItem}>
                      <Ionicons name="checkmark-circle" size={18} color="rgba(255,255,255,0.9)" />
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.selectBtn}>
                  <Text style={styles.selectBtnText}>Hemen Başla</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>İstediğiniz zaman iptal edebilirsiniz. Tüm ödemeler 256-bit SSL ile şifrelenmektedir (Simülasyon).</Text>
        </View>
      </ScrollView>

      <Modal
        visible={paymentModal}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {paymentStep === 'input' && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Ödeme Detayları</Text>
                  <TouchableOpacity onPress={() => setPaymentModal(false)}>
                    <Ionicons name="close" size={24} color={RedesignColors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.planSummary}>
                  <Text style={styles.summaryLabel}>Seçilen Paket:</Text>
                  <Text style={[styles.summaryVal, { color: selectedPlan?.color }]}>{selectedPlan?.name}</Text>
                </View>

                <View style={styles.form}>
                  <Text style={styles.inputLabel}>Kart Üzerindeki İsim</Text>
                  <TextInput style={styles.input} placeholder="Ad Soyad" placeholderTextColor="#666" />
                  
                  <Text style={styles.inputLabel}>Kart Numarası</Text>
                  <TextInput style={styles.input} placeholder="**** **** **** ****" placeholderTextColor="#666" keyboardType="numeric" />
                  
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>Son Kul. Tarihi</Text>
                      <TextInput style={styles.input} placeholder="AA/YY" placeholderTextColor="#666" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.inputLabel}>CVV</Text>
                      <TextInput style={styles.input} placeholder="***" placeholderTextColor="#666" secureTextEntry />
                    </View>
                  </View>

                  <TouchableOpacity style={styles.payBtn} onPress={handlePay}>
                    <Text style={styles.payBtnText}>{selectedPlan?.price} ₺ Öde</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {paymentStep === 'processing' && (
              <View style={styles.statusView}>
                <ActivityIndicator size="large" color={RedesignColors.accent} />
                <Text style={styles.statusTitle}>Ödeme İşleniyor...</Text>
                <Text style={styles.statusDesc}>Lütfen sayfayı kapatmayın, güvenli bağlantı kuruluyor.</Text>
              </View>
            )}

            {paymentStep === 'success' && (
              <View style={styles.statusView}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark" size={50} color="#000" />
                </View>
                <Text style={styles.statusTitle}>Tebrikler!</Text>
                <Text style={styles.statusDesc}>{selectedPlan?.name} paketine başarıyla geçtiniz. Tüm premium özellikler aktif edildi.</Text>
                <TouchableOpacity 
                  style={styles.doneBtn} 
                  onPress={() => {
                    setPaymentModal(false);
                    router.back();
                  }}
                >
                  <Text style={styles.doneBtnText}>Harika, Başlayalım!</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: RedesignColors.bgBase },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: RedesignColors.textPrimary },
  scrollContent: { padding: 20 },
  heroSection: { marginBottom: 32, marginTop: 10 },
  heroTitle: { fontSize: 32, fontWeight: '900', color: '#fff', lineHeight: 40, marginBottom: 12 },
  heroSubtitle: { fontSize: 16, color: RedesignColors.textSecondary, lineHeight: 24 },
  plansContainer: { gap: 24 },
  planCard: { 
    borderRadius: 32, 
    overflow: 'hidden', 
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
      web: {
        boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  popularCard: { transform: [{ scale: 1.05 }], borderWidth: 2, borderColor: RedesignColors.accent },
  popularBadge: { position: 'absolute', top: 0, right: 20, backgroundColor: RedesignColors.accent, paddingHorizontal: 12, paddingVertical: 6, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, zIndex: 10 },
  popularBadgeText: { color: '#000', fontSize: 10, fontWeight: '900' },
  planGradient: { padding: 24 },
  planHeader: { marginBottom: 24 },
  planName: { fontSize: 24, fontWeight: '900', color: '#fff', marginBottom: 8 },
  priceRow: { flexDirection: 'row', alignItems: 'flex-end' },
  currency: { fontSize: 20, color: '#fff', fontWeight: '700', marginBottom: 4, marginRight: 2 },
  price: { fontSize: 42, fontWeight: '900', color: '#fff' },
  period: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginBottom: 8, marginLeft: 4 },
  featuresList: { gap: 12, marginBottom: 32 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontSize: 15, color: '#fff', fontWeight: '600' },
  selectBtn: { backgroundColor: '#fff', padding: 18, borderRadius: 20, alignItems: 'center' },
  selectBtnText: { color: '#000', fontWeight: '900', fontSize: 16 },
  footer: { marginTop: 40, marginBottom: 40, alignItems: 'center' },
  footerText: { textAlign: 'center', fontSize: 12, color: RedesignColors.textMuted, lineHeight: 18 },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: RedesignColors.bgSurface, borderRadius: 32, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: '900', color: '#fff' },
  planSummary: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24, backgroundColor: 'rgba(255,255,255,0.05)', padding: 16, borderRadius: 16 },
  summaryLabel: { color: RedesignColors.textSecondary, fontSize: 15 },
  summaryVal: { fontSize: 18, fontWeight: '900' },
  form: { gap: 16 },
  inputLabel: { fontSize: 13, fontWeight: '700', color: RedesignColors.textSecondary, marginBottom: 4 },
  input: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 14, color: '#fff', fontSize: 16, fontWeight: '600' },
  payBtn: { backgroundColor: RedesignColors.accent, padding: 18, borderRadius: 20, alignItems: 'center', marginTop: 10 },
  payBtnText: { color: '#000', fontWeight: '900', fontSize: 16 },
  
  statusView: { alignItems: 'center', paddingVertical: 40 },
  statusTitle: { fontSize: 24, fontWeight: '900', color: '#fff', marginTop: 24, marginBottom: 12 },
  statusDesc: { textAlign: 'center', color: RedesignColors.textSecondary, lineHeight: 22, fontSize: 15 },
  successIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#4ECDC4', alignItems: 'center', justifyContent: 'center' },
  doneBtn: { backgroundColor: '#fff', paddingHorizontal: 32, paddingVertical: 18, borderRadius: 20, marginTop: 32 },
  doneBtnText: { color: '#000', fontWeight: '900', fontSize: 16 },
});
