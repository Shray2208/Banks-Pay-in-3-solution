import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Animated,
  Image,
  Dimensions,
  Platform,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// PayU Theme Colors
const COLORS = {
  primary: '#00C853', // PayU Green
  secondary: '#1B3A6B', // Deep Navy
  accent: '#2563EB', // Electric Blue
  white: '#FFFFFF',
  background: '#F5F5F5',
  lightGreen: '#E8F5E9',
  text: '#333333',
  textSecondary: '#666666',
  border: '#E0E0E0',
  success: '#00C853',
  purple: '#9333EA',
  pink: '#E91E63',
  black: '#000000',
};

// Bank Data with logos and processing fees
const BANKS = {
  hdfc: {
    id: 'hdfc',
    name: 'HDFC Bank',
    limit: 10000,
    eligible: true,
    processingFee: 199,
    logo: 'https://customer-assets.emergentagent.com/job_df5e2229-a715-43a1-b648-e9f15130926f/artifacts/nvuw22pl_image.png',
  },
  icici: {
    id: 'icici',
    name: 'ICICI Bank',
    limit: 8000,
    eligible: true,
    processingFee: 99,
    logo: 'https://customer-assets.emergentagent.com/job_df5e2229-a715-43a1-b648-e9f15130926f/artifacts/338pza9j_image.png',
  },
  idfc: {
    id: 'idfc',
    name: 'IDFC Bank',
    limit: 0,
    eligible: false,
    processingFee: 0,
    logo: '',
  },
};

// P2P Payment Apps
const P2P_APPS = [
  {
    id: 'gpay',
    name: 'Google Pay',
    logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/google-pay-icon.png',
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/phonepe-icon.png',
  },
  {
    id: 'paytm',
    name: 'Paytm',
    logo: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/paytm-icon.png',
  },
];

// Order Details
const ORDER = {
  merchant: 'Testmid1',
  description: 'Electronics Order',
  amount: 6000,
  transactionId: '45e0a1b52a91774d4c16',
};

// Helper function to format currency
const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

// Helper function to get installment dates
const getInstallmentDates = () => {
  const today = new Date();
  const date1 = new Date(today);
  const date2 = new Date(today);
  date2.setMonth(date2.getMonth() + 1);
  const date3 = new Date(today);
  date3.setMonth(date3.getMonth() + 2);

  const formatDate = (d: Date) => {
    const day = d.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[d.getMonth()];
    const year = d.getFullYear().toString().slice(-2);
    return `${day} ${month} '${year}`;
  };

  return [formatDate(date1), formatDate(date2), formatDate(date3)];
};

// Progress Indicator Component
const ProgressIndicator = ({ currentStep }: { currentStep: number }) => (
  <View style={styles.progressContainer}>
    {[1, 2, 3, 4, 5, 6].map((step) => (
      <View
        key={step}
        style={[
          styles.progressDot,
          step <= currentStep && styles.progressDotActive,
        ]}
      />
    ))}
    <Text style={styles.progressText}>Step {currentStep} of 6</Text>
  </View>
);

// Installment Graphic Component (Pie charts)
const InstallmentGraphic = ({ amount }: { amount: number }) => {
  const dates = getInstallmentDates();
  
  return (
    <View style={styles.installmentGraphic}>
      <View style={styles.installmentItem}>
        <View style={[styles.installmentIcon, { backgroundColor: '#E8F5E9' }]}>
          <View style={styles.pieChart1} />
        </View>
        <Text style={styles.installmentAmount}>{formatCurrency(amount)}</Text>
        <Text style={styles.installmentDate}>{dates[0]}</Text>
      </View>
      <View style={styles.installmentItem}>
        <View style={[styles.installmentIcon, { backgroundColor: '#E8F5E9' }]}>
          <View style={styles.pieChart2} />
        </View>
        <Text style={styles.installmentAmount}>{formatCurrency(amount)}</Text>
        <Text style={styles.installmentDate}>{dates[1]}</Text>
      </View>
      <View style={styles.installmentItem}>
        <View style={[styles.installmentIcon, { backgroundColor: '#E8F5E9' }]}>
          <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
        </View>
        <Text style={styles.installmentAmount}>{formatCurrency(amount)}</Text>
        <Text style={styles.installmentDate}>{dates[2]}</Text>
      </View>
    </View>
  );
};

// Screen 1: Checkout Payment Selection
const Screen1 = ({ onSelectPayIn3, onBack }: { onSelectPayIn3: () => void; onBack?: () => void }) => {
  const installmentAmount = Math.ceil(ORDER.amount / 3);

  return (
    <View style={styles.screenContainer}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.merchantIcon}>
            <FontAwesome5 name="store" size={20} color={COLORS.text} />
          </View>
          <Text style={styles.merchantName}>{ORDER.merchant}</Text>
        </View>
        <View style={styles.headerRight}>
          <Ionicons name="person-circle-outline" size={24} color={COLORS.text} />
          <Text style={styles.phoneNumber}>8107203284</Text>
        </View>
      </View>

      {/* Order Amount */}
      <View style={styles.orderAmountCard}>
        <Text style={styles.orderAmountLabel}>Total Payable</Text>
        <View style={styles.amountRow}>
          <Text style={styles.orderAmount}>{formatCurrency(ORDER.amount)}</Text>
          <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
        </View>
      </View>

      <ScrollView style={styles.paymentOptionsContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>PREFERRED PAYMENT OPTIONS</Text>

        {/* Pay in 3 Option - Highlighted */}
        <TouchableOpacity style={styles.payIn3Card} onPress={onSelectPayIn3}>
          <View style={styles.payIn3Content}>
            <View style={styles.payIn3Left}>
              <View style={styles.radioSelected}>
                <View style={styles.radioInner} />
              </View>
              <View style={styles.payIn3TextContainer}>
                <Text style={styles.payIn3Title}>Pay in 3</Text>
                <Text style={styles.payIn3Subtitle}>
                  Pay {formatCurrency(ORDER.amount)} in 3 equal parts. Pay only first installment now.
                </Text>
              </View>
            </View>
            <View style={styles.interestBadge}>
              <Text style={styles.interestBadgeText}>0% INTEREST</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} style={styles.chevron} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>ALL PAYMENT OPTIONS</Text>

        {/* Other Payment Options */}
        {[
          { icon: 'card', name: 'Cards (Credit/Debit)', rightIcon: 'card-outline' },
          { icon: 'qr-code', name: 'UPI', logos: true },
          { icon: 'calculator', name: 'EMI', subtitle: 'No Cost EMI', badge: true },
          { icon: 'business', name: 'Net Banking' },
          { icon: 'gift', name: 'Pay By Rewards' },
          { icon: 'wallet', name: 'Wallet' },
        ].map((option, index) => (
          <TouchableOpacity key={index} style={styles.paymentOption}>
            <View style={styles.paymentOptionLeft}>
              <Ionicons name={option.icon as any} size={24} color={COLORS.textSecondary} />
              <View>
                <Text style={styles.paymentOptionText}>{option.name}</Text>
                {option.subtitle && (
                  <View style={styles.noCostEmiRow}>
                    <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
                    <Text style={styles.noCostEmiText}>{option.subtitle}</Text>
                  </View>
                )}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <Text style={styles.payuLogo}>pay<Text style={styles.payuLogoU}>U</Text></Text>
          <Text style={styles.secureText}>Secure Checkout</Text>
          <Ionicons name="shield-checkmark" size={16} color={COLORS.success} />
        </View>
        <Text style={styles.transactionId}>Transaction Id: {ORDER.transactionId}</Text>
      </View>
    </View>
  );
};

// Screen 2: Mobile Number Entry (Simplified)
const Screen2 = ({
  onBack,
  onCheckEligibility,
  simulateIneligible,
  setSimulateIneligible,
}: {
  onBack: () => void;
  onCheckEligibility: (phone: string) => void;
  simulateIneligible: boolean;
  setSimulateIneligible: (val: boolean) => void;
}) => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const installmentAmount = Math.ceil(ORDER.amount / 3);

  const handleSubmit = () => {
    if (phone.length === 10) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        onCheckEligibility(phone);
      }, 2000);
    }
  };

  return (
    <View style={styles.screenContainer}>
      <View style={styles.sheetHeader}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.sheetTitle}>Pay in 3 Easy Installments</Text>
        <View style={{ width: 24 }} />
      </View>

      <ProgressIndicator currentStep={2} />

      <ScrollView style={styles.sheetContent} showsVerticalScrollIndicator={false}>
        {/* Pay in 3 Info Header */}
        <View style={styles.payIn3InfoCard}>
          <View style={styles.payIn3InfoHeader}>
            <Text style={styles.payIn3InfoTitle}>Pay in 3</Text>
            <View style={styles.interestBadge}>
              <Text style={styles.interestBadgeText}>0% INTEREST</Text>
            </View>
          </View>
          <Text style={styles.payIn3InfoText}>
            Split your payment of {formatCurrency(ORDER.amount)} into 3 easy installments of {formatCurrency(installmentAmount)} each. No credit card required!
          </Text>
        </View>

        {/* Mobile Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Enter Mobile Number</Text>
          <View style={styles.phoneInputRow}>
            <Text style={styles.countryCode}>+91</Text>
            <TextInput
              style={styles.phoneInput}
              placeholder="Enter 10-digit number"
              placeholderTextColor={COLORS.textSecondary}
              value={phone}
              onChangeText={(text) => setPhone(text.replace(/[^0-9]/g, '').slice(0, 10))}
              keyboardType="number-pad"
              maxLength={10}
            />
          </View>
          <Text style={styles.inputHint}>We'll verify your eligibility with partner banks</Text>
        </View>

        {/* Partner Banks Section */}
        <View style={styles.partnerBanksSection}>
          <Text style={styles.partnerBanksTitle}>Available Partner Banks</Text>
          <Text style={styles.partnerBanksSubtitle}>
            Check your eligibility with our trusted banking partners. Instant approval with zero documentation.
          </Text>
          
          <View style={styles.bankLogosContainer}>
            <View style={styles.bankLogoCard}>
              <Image source={{ uri: BANKS.hdfc.logo }} style={styles.partnerBankLogo} />
              <Text style={styles.bankLogoName}>{BANKS.hdfc.name}</Text>
              <Text style={styles.bankLogoLimit}>Limit up to {formatCurrency(BANKS.hdfc.limit)}</Text>
              <Text style={styles.bankLogoFee}>Processing: {formatCurrency(BANKS.hdfc.processingFee)}</Text>
            </View>
            <View style={styles.bankLogoCard}>
              <Image source={{ uri: BANKS.icici.logo }} style={styles.partnerBankLogo} />
              <Text style={styles.bankLogoName}>{BANKS.icici.name}</Text>
              <Text style={styles.bankLogoLimit}>Limit up to {formatCurrency(BANKS.icici.limit)}</Text>
              <Text style={styles.bankLogoFee}>Processing: {formatCurrency(BANKS.icici.processingFee)}</Text>
            </View>
          </View>

          <View style={styles.benefitsContainer}>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              <Text style={styles.benefitText}>No credit card needed</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              <Text style={styles.benefitText}>Instant approval</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
              <Text style={styles.benefitText}>Auto-debit from bank account</Text>
            </View>
          </View>
        </View>

        {/* Ineligible Toggle */}
        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => setSimulateIneligible(!simulateIneligible)}
        >
          <View style={[styles.toggle, simulateIneligible && styles.toggleActive]}>
            {simulateIneligible && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
          </View>
          <Text style={styles.toggleText}>Simulate all banks ineligible</Text>
        </TouchableOpacity>
      </ScrollView>

      <TouchableOpacity
        style={[styles.ctaButton, phone.length !== 10 && styles.ctaButtonDisabled]}
        onPress={handleSubmit}
        disabled={phone.length !== 10 || loading}
      >
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={COLORS.white} />
            <Text style={styles.ctaButtonText}>Checking eligibility with your bank...</Text>
          </View>
        ) : (
          <Text style={styles.ctaButtonText}>Check Eligibility & Get OTP</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

// Screen 3: OTP Verification
const Screen3 = ({
  onBack,
  onVerify,
  phone,
  ineligible,
}: {
  onBack: () => void;
  onVerify: () => void;
  phone: string;
  ineligible: boolean;
}) => {
  const [otp, setOtp] = useState(['', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState('');
  const inputRefs = useRef<TextInput[]>([]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.join('') === '1234') {
      setTimeout(() => onVerify(), 500);
    } else if (newOtp.every((d) => d !== '')) {
      setError('Invalid OTP. Use 1234 for demo.');
    }
  };

  if (ineligible) {
    return (
      <View style={styles.screenContainer}>
        <View style={styles.sheetHeader}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.sheetTitle}>Eligibility Check</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.ineligibleContainer}>
          <Ionicons name="close-circle" size={80} color="#EF4444" />
          <Text style={styles.ineligibleTitle}>Not Eligible</Text>
          <Text style={styles.ineligibleText}>
            Sorry, you are not eligible for Pay in 3 at this time. Please try another payment method.
          </Text>
          <TouchableOpacity style={styles.ctaButton} onPress={onBack}>
            <Text style={styles.ctaButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const maskedPhone = `+91-XXXXXX${phone.slice(-4)}`;

  return (
    <View style={styles.screenContainer}>
      <View style={styles.sheetHeader}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.sheetTitle}>OTP Verification</Text>
        <View style={{ width: 24 }} />
      </View>

      <ProgressIndicator currentStep={3} />

      <View style={styles.otpContainer}>
        <Ionicons name="mail-open-outline" size={60} color={COLORS.primary} />
        <Text style={styles.otpTitle}>Enter OTP</Text>
        <Text style={styles.otpSubtitle}>OTP sent to {maskedPhone}</Text>

        <View style={styles.otpInputRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => (inputRefs.current[index] = ref!)}
              style={[styles.otpInput, error && styles.otpInputError]}
              value={digit}
              onChangeText={(v) => handleOtpChange(v.replace(/[^0-9]/g, ''), index)}
              keyboardType="number-pad"
              maxLength={1}
              selectTextOnFocus
            />
          ))}
        </View>

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <Text style={styles.otpHint}>💡 Use 1234 for demo</Text>
        )}

        <View style={styles.resendRow}>
          {timer > 0 ? (
            <Text style={styles.timerText}>Resend OTP in {timer}s</Text>
          ) : (
            <TouchableOpacity onPress={() => setTimer(30)}>
              <Text style={styles.resendText}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

// Screen 4: Bank Selection with Graphic Tables
const Screen4 = ({
  onBack,
  onConfirm,
  selectedBank,
  setSelectedBank,
}: {
  onBack: () => void;
  onConfirm: () => void;
  selectedBank: string;
  setSelectedBank: (bank: string) => void;
}) => {
  const [expandedBank, setExpandedBank] = useState<string | null>('hdfc');
  const installmentAmount = Math.ceil(ORDER.amount / 3);
  const dates = getInstallmentDates();
  const bank = BANKS[selectedBank as keyof typeof BANKS];

  const toggleBank = (bankId: string) => {
    if (expandedBank === bankId) {
      setExpandedBank(null);
    } else {
      setExpandedBank(bankId);
      setSelectedBank(bankId);
    }
  };

  const renderBankCard = (bankData: typeof BANKS.hdfc, isExpanded: boolean) => (
    <TouchableOpacity
      style={[
        styles.bankCard,
        selectedBank === bankData.id && styles.bankCardSelected,
      ]}
      onPress={() => toggleBank(bankData.id)}
    >
      <View style={styles.bankCardHeader}>
        <View style={styles.bankLogoContainer}>
          <Image source={{ uri: bankData.logo }} style={styles.bankLogo} />
        </View>
        <View style={styles.bankInfo}>
          <Text style={styles.bankName}>{bankData.name}</Text>
          <Text style={styles.bankLimit}>
            Approved limit: {formatCurrency(bankData.limit)}
          </Text>
        </View>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={COLORS.textSecondary}
        />
      </View>

      {isExpanded && (
        <View style={styles.bankExpanded}>
          {/* Graphic Installment Preview */}
          <InstallmentGraphic amount={installmentAmount} />

          {/* Installment Table */}
          <View style={styles.installmentTable}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderText}>Installment</Text>
              <Text style={styles.tableHeaderText}>Date</Text>
              <Text style={styles.tableHeaderText}>Amount</Text>
              <Text style={styles.tableHeaderText}>Status</Text>
            </View>
            <View style={styles.tableRow}>
              <Text style={styles.tableCell}>1st</Text>
              <Text style={styles.tableCell}>{dates[0]}</Text>
              <Text style={styles.tableCellAmount}>{formatCurrency(installmentAmount)}</Text>
              <View style={styles.statusBadgeGreen}>
                <Text style={styles.statusBadgeTextGreen}>Pay Now</Text>
              </View>
            </View>
            <View style={styles.tableRow}>
              <Text style={styles.tableCell}>2nd</Text>
              <Text style={styles.tableCell}>{dates[1]}</Text>
              <Text style={styles.tableCellAmount}>{formatCurrency(installmentAmount)}</Text>
              <View style={styles.statusBadgeGray}>
                <Text style={styles.statusBadgeTextGray}>Auto-debit</Text>
              </View>
            </View>
            <View style={styles.tableRow}>
              <Text style={styles.tableCell}>3rd</Text>
              <Text style={styles.tableCell}>{dates[2]}</Text>
              <Text style={styles.tableCellAmount}>{formatCurrency(installmentAmount)}</Text>
              <View style={styles.statusBadgeGray}>
                <Text style={styles.statusBadgeTextGray}>Auto-debit</Text>
              </View>
            </View>
          </View>

          {/* Processing Fee */}
          <View style={styles.processingFeeBar}>
            <Text style={styles.processingFeeText}>
              {formatCurrency(bankData.processingFee)} processing fee
            </Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <View style={styles.totalRight}>
              <Text style={styles.totalAmount}>{formatCurrency(ORDER.amount)}</Text>
              <View style={styles.interestBadgeSmall}>
                <Text style={styles.interestBadgeTextSmall}>0% interest</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.screenContainer}>
      <View style={styles.sheetHeader}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.sheetTitle}>Choose your Pay in 3 bank</Text>
        <View style={{ width: 24 }} />
      </View>

      <ProgressIndicator currentStep={4} />

      <ScrollView style={styles.bankContainer} showsVerticalScrollIndicator={false}>
        {renderBankCard(BANKS.hdfc, expandedBank === 'hdfc')}
        {renderBankCard(BANKS.icici, expandedBank === 'icici')}
      </ScrollView>

      <TouchableOpacity style={styles.ctaButton} onPress={onConfirm}>
        <Text style={styles.ctaButtonText}>
          Confirm & Pay {formatCurrency(installmentAmount)} Now
        </Text>
      </TouchableOpacity>
    </View>
  );
};

// Screen 5: UPI Payment
const Screen5 = ({
  onBack,
  onPay,
  selectedBank,
}: {
  onBack: () => void;
  onPay: () => void;
  selectedBank: string;
}) => {
  const [upiId, setUpiId] = useState('customer@upi');
  const [loading, setLoading] = useState(false);
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  const installmentAmount = Math.ceil(ORDER.amount / 3);

  const handlePay = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onPay();
    }, 3000);
  };

  if (loading) {
    return (
      <View style={styles.processingContainer}>
        <View style={styles.upiLogoSpinner}>
          <Animated.View style={styles.spinnerContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </Animated.View>
        </View>
        <Text style={styles.processingText}>Processing UPI Payment...</Text>
        <Text style={styles.processingSubtext}>Please wait while we confirm your payment</Text>
      </View>
    );
  }

  return (
    <View style={styles.screenContainer}>
      <View style={styles.sheetHeader}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.sheetTitle}>Pay via UPI</Text>
        <View style={{ width: 24 }} />
      </View>

      <ProgressIndicator currentStep={5} />

      <ScrollView style={styles.upiContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.upiAmountCard}>
          <Text style={styles.upiPayingTo}>Paying to: PayU Payments India</Text>
          <Text style={styles.upiAmount}>{formatCurrency(installmentAmount)}</Text>
          <Text style={styles.upiNote}>1st installment via UPI</Text>
        </View>

        {/* P2P App Selection */}
        <Text style={styles.sectionLabel}>Select UPI App</Text>
        <View style={styles.p2pAppsContainer}>
          {P2P_APPS.map((app) => (
            <TouchableOpacity
              key={app.id}
              style={[
                styles.p2pAppCard,
                selectedApp === app.id && styles.p2pAppCardSelected,
              ]}
              onPress={() => setSelectedApp(app.id)}
            >
              <Image source={{ uri: app.logo }} style={styles.p2pAppLogo} />
              <Text style={styles.p2pAppName}>{app.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.orText}>— OR enter UPI ID —</Text>

        <View style={styles.upiInputContainer}>
          <TextInput
            style={styles.upiInput}
            value={upiId}
            onChangeText={setUpiId}
            placeholder="Enter UPI ID"
            placeholderTextColor={COLORS.textSecondary}
          />
        </View>

        <View style={styles.upiInfo}>
          <Ionicons name="information-circle-outline" size={20} color={COLORS.textSecondary} />
          <Text style={styles.upiInfoText}>
            Remaining {formatCurrency(ORDER.amount - installmentAmount)} will be auto-debited from your {BANKS[selectedBank as keyof typeof BANKS].name} account
          </Text>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.ctaButton} onPress={handlePay}>
        <Text style={styles.ctaButtonText}>Pay {formatCurrency(installmentAmount)}</Text>
      </TouchableOpacity>
    </View>
  );
};

// Screen 6: Order Confirmation
const Screen6 = ({ selectedBank, onBack }: { selectedBank: string; onBack: () => void }) => {
  const [countdown, setCountdown] = useState(30);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const installmentAmount = Math.ceil(ORDER.amount / 3);
  const dates = getInstallmentDates();
  const bank = BANKS[selectedBank as keyof typeof BANKS];

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
      return () => clearInterval(timer);
    } else {
      Linking.openURL('https://payu.in/');
    }
  }, [countdown]);

  return (
    <View style={styles.screenContainer}>
      <View style={styles.sheetHeader}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.sheetTitle}>Order Confirmed</Text>
        <View style={{ width: 24 }} />
      </View>

      <ProgressIndicator currentStep={6} />

      <ScrollView style={styles.successContainer} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={[styles.successIcon, { transform: [{ scale: scaleAnim }] }]}
        >
          <Ionicons name="checkmark-circle" size={100} color={COLORS.success} />
        </Animated.View>

        <Text style={styles.successTitle}>Order Confirmed!</Text>
        <Text style={styles.successSubtitle}>
          {formatCurrency(installmentAmount)} paid today. Your {bank.name} Pay in 3 is active.
        </Text>

        {/* Receipt Card */}
        <View style={styles.receiptCard}>
          <Text style={styles.receiptTitle}>Installment Schedule</Text>

          <View style={styles.receiptRow}>
            <View style={styles.receiptLeft}>
              <Text style={styles.receiptInstallment}>1st Installment</Text>
              <Text style={styles.receiptDate}>{dates[0]}</Text>
            </View>
            <View style={styles.receiptRight}>
              <Text style={styles.receiptAmount}>{formatCurrency(installmentAmount)}</Text>
              <View style={styles.paidBadge}>
                <Text style={styles.paidBadgeText}>Paid</Text>
              </View>
            </View>
          </View>

          <View style={styles.receiptDivider} />

          <View style={styles.receiptRow}>
            <View style={styles.receiptLeft}>
              <Text style={styles.receiptInstallment}>2nd Installment</Text>
              <Text style={styles.receiptDate}>{dates[1]}</Text>
            </View>
            <View style={styles.receiptRight}>
              <Text style={styles.receiptAmount}>{formatCurrency(installmentAmount)}</Text>
              <View style={styles.upcomingBadge}>
                <Text style={styles.upcomingBadgeText}>Upcoming</Text>
              </View>
            </View>
          </View>

          <View style={styles.receiptDivider} />

          <View style={styles.receiptRow}>
            <View style={styles.receiptLeft}>
              <Text style={styles.receiptInstallment}>3rd Installment</Text>
              <Text style={styles.receiptDate}>{dates[2]}</Text>
            </View>
            <View style={styles.receiptRight}>
              <Text style={styles.receiptAmount}>{formatCurrency(installmentAmount)}</Text>
              <View style={styles.upcomingBadge}>
                <Text style={styles.upcomingBadgeText}>Upcoming</Text>
              </View>
            </View>
          </View>

          <View style={styles.receiptTotal}>
            <Text style={styles.receiptTotalLabel}>Total</Text>
            <Text style={styles.receiptTotalAmount}>{formatCurrency(ORDER.amount)}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.downloadButton}>
          <Ionicons name="download-outline" size={20} color={COLORS.primary} />
          <Text style={styles.downloadButtonText}>Download Schedule (PDF)</Text>
        </TouchableOpacity>

        {/* Back to Merchant with Loader */}
        <View style={styles.redirectContainer}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.redirectText}>
            Redirecting to merchant in {countdown}s...
          </Text>
        </View>

        <Text style={styles.disclaimer}>
          Installments 2 & 3 will be auto-debited from your {bank.name} account on the dates shown.
        </Text>
      </ScrollView>
    </View>
  );
};

// Main App Component
export default function PayUPayIn3() {
  const [currentScreen, setCurrentScreen] = useState(1);
  const [phone, setPhone] = useState('');
  const [selectedBank, setSelectedBank] = useState('hdfc');
  const [simulateIneligible, setSimulateIneligible] = useState(false);

  const handleCheckEligibility = (phoneNumber: string) => {
    setPhone(phoneNumber);
    setCurrentScreen(3);
  };

  const handleBack = () => {
    if (currentScreen > 1) {
      setCurrentScreen(currentScreen - 1);
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 1:
        return <Screen1 onSelectPayIn3={() => setCurrentScreen(2)} onBack={handleBack} />;
      case 2:
        return (
          <Screen2
            onBack={() => setCurrentScreen(1)}
            onCheckEligibility={handleCheckEligibility}
            simulateIneligible={simulateIneligible}
            setSimulateIneligible={setSimulateIneligible}
          />
        );
      case 3:
        return (
          <Screen3
            onBack={() => setCurrentScreen(2)}
            onVerify={() => setCurrentScreen(4)}
            phone={phone}
            ineligible={simulateIneligible}
          />
        );
      case 4:
        return (
          <Screen4
            onBack={() => setCurrentScreen(3)}
            onConfirm={() => setCurrentScreen(5)}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
          />
        );
      case 5:
        return (
          <Screen5
            onBack={() => setCurrentScreen(4)}
            onPay={() => setCurrentScreen(6)}
            selectedBank={selectedBank}
          />
        );
      case 6:
        return <Screen6 selectedBank={selectedBank} onBack={() => setCurrentScreen(5)} />;
      default:
        return <Screen1 onSelectPayIn3={() => setCurrentScreen(2)} onBack={handleBack} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.phoneFrame}>{renderScreen()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  phoneFrame: {
    flex: 1,
    backgroundColor: COLORS.white,
    maxWidth: 430,
    alignSelf: 'center',
    width: '100%',
    ...Platform.select({
      web: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      default: {
        elevation: 5,
      },
    }),
  },
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  backButton: {
    padding: 4,
  },

  // Progress Indicator
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: COLORS.lightGreen,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
    marginHorizontal: 4,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
  },
  progressText: {
    marginLeft: 12,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  merchantIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  merchantName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phoneNumber: {
    marginLeft: 6,
    fontSize: 14,
    color: COLORS.text,
  },

  // Order Amount
  orderAmountCard: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  orderAmountLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginRight: 8,
  },

  // Payment Options
  paymentOptionsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 20,
    marginBottom: 12,
    letterSpacing: 0.5,
  },

  // Pay in 3 Card
  payIn3Card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.pink,
    padding: 16,
    marginBottom: 8,
  },
  payIn3Content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  payIn3Left: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  radioSelected: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.pink,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.pink,
  },
  payIn3TextContainer: {
    flex: 1,
  },
  payIn3Title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  payIn3Subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  interestBadge: {
    backgroundColor: COLORS.purple,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  interestBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  chevron: {
    position: 'absolute',
    right: 0,
    top: '50%',
  },

  // Payment Option
  paymentOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  paymentOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  paymentOptionText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  noCostEmiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  noCostEmiText: {
    fontSize: 12,
    color: COLORS.success,
  },

  // Footer
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  payuLogo: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  payuLogoU: {
    color: COLORS.primary,
  },
  secureText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 8,
    marginRight: 4,
  },
  transactionId: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  // Sheet Header
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  sheetContent: {
    flex: 1,
    paddingHorizontal: 16,
  },

  // Pay in 3 Info Card (Screen 2)
  payIn3InfoCard: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  payIn3InfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  payIn3InfoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  payIn3InfoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },

  // Partner Banks Section
  partnerBanksSection: {
    marginTop: 24,
  },
  partnerBanksTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  partnerBanksSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  bankLogosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  bankLogoCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    alignItems: 'center',
  },
  partnerBankLogo: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  bankLogoName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  bankLogoLimit: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  bankLogoFee: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '500',
  },
  benefitsContainer: {
    marginTop: 16,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 13,
    color: COLORS.text,
  },

  // Installment Graphic
  installmentGraphic: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  installmentItem: {
    alignItems: 'center',
    flex: 1,
  },
  installmentIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  pieChart1: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.success,
    borderWidth: 3,
    borderColor: COLORS.white,
    borderTopColor: COLORS.success,
  },
  pieChart2: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.success,
    borderWidth: 6,
    borderColor: COLORS.white,
    borderBottomColor: COLORS.success,
    borderRightColor: COLORS.success,
  },
  installmentAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  installmentDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // Input
  inputContainer: {
    marginTop: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  countryCode: {
    fontSize: 16,
    color: COLORS.text,
    marginRight: 8,
    paddingRight: 8,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 14,
    color: COLORS.text,
  },
  inputHint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
  },

  // Toggle
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
  },
  toggle: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  toggleText: {
    fontSize: 14,
    color: COLORS.text,
  },

  // CTA Button
  ctaButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  ctaButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  ctaButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  // OTP
  otpContainer: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 16,
  },
  otpTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 20,
  },
  otpSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  otpInputRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
    gap: 12,
  },
  otpInput: {
    width: 56,
    height: 56,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
  },
  otpInputError: {
    borderColor: '#EF4444',
  },
  otpHint: {
    marginTop: 16,
    fontSize: 14,
    color: COLORS.primary,
  },
  errorText: {
    marginTop: 16,
    fontSize: 14,
    color: '#EF4444',
  },
  resendRow: {
    marginTop: 24,
  },
  timerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  resendText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },

  // Ineligible
  ineligibleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  ineligibleTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#EF4444',
    marginTop: 20,
  },
  ineligibleText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 32,
    lineHeight: 24,
  },

  // Bank Selection
  bankContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  bankCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: 'hidden',
  },
  bankCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  bankCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  bankLogoContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bankLogo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  bankInfo: {
    flex: 1,
  },
  bankName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  bankLimit: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bankExpanded: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  // Installment Table
  installmentTable: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: 'center',
  },
  tableCell: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    textAlign: 'center',
  },
  tableCellAmount: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  statusBadgeGreen: {
    flex: 1,
    alignItems: 'center',
  },
  statusBadgeTextGreen: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: '600',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusBadgeGray: {
    flex: 1,
    alignItems: 'center',
  },
  statusBadgeTextGray: {
    fontSize: 11,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },

  // Processing Fee
  processingFeeBar: {
    backgroundColor: COLORS.black,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 12,
    borderRadius: 4,
  },
  processingFeeText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
  },

  // Total Row
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  totalRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  interestBadgeSmall: {
    backgroundColor: COLORS.purple,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  interestBadgeTextSmall: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '600',
  },

  // UPI Screen
  upiContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  upiAmountCard: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  upiPayingTo: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  upiAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 8,
  },
  upiNote: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 24,
    marginBottom: 12,
  },
  p2pAppsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  p2pAppCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    alignItems: 'center',
  },
  p2pAppCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: COLORS.lightGreen,
  },
  p2pAppLogo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  p2pAppName: {
    fontSize: 12,
    color: COLORS.text,
    marginTop: 8,
    fontWeight: '500',
  },
  orText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginVertical: 20,
    fontSize: 13,
  },
  upiInputContainer: {
    marginBottom: 16,
  },
  upiInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.text,
  },
  upiInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    backgroundColor: '#FEF9E7',
    borderRadius: 8,
    gap: 8,
  },
  upiInfoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  // Processing
  processingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 32,
  },
  upiLogoSpinner: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spinnerContainer: {
    transform: [{ scale: 2 }],
  },
  processingText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 24,
  },
  processingSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
  },

  // Success Screen
  successContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  successIcon: {
    alignSelf: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },

  // Receipt Card
  receiptCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  receiptTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  receiptLeft: {},
  receiptInstallment: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
  },
  receiptDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  receiptRight: {
    alignItems: 'flex-end',
  },
  receiptAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  paidBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 4,
  },
  paidBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.success,
  },
  upcomingBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 4,
  },
  upcomingBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  receiptDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  receiptTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  receiptTotalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  receiptTotalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },

  // Download Button
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    marginTop: 16,
    gap: 8,
  },
  downloadButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },

  // Redirect
  redirectContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    padding: 16,
    backgroundColor: COLORS.lightGreen,
    borderRadius: 8,
    gap: 12,
  },
  redirectText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },

  // Disclaimer
  disclaimer: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 32,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
});
