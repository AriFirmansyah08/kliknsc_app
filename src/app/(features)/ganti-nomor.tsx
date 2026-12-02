import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    BackHandler,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { logout } from "../../services/auth";

const RED = "#E8311A";
const DARK_RED = "#A81A0C";
const OTP_LEN = 6;
const COUNTDOWN = 60;
const AUTO_EXIT_MS = 8000;

type Step = "form" | "otp" | "sukses";

const formatNomor = (n: string) => n.replace(/(\d{4})(?=\d)/g, "$1 ").trim();

export default function GantiNomor() {
  const { nohpLama = "" } = useLocalSearchParams<{ nohpLama?: string }>();

  const [step, setStep] = useState<Step>("form");
  const [nohpBaru, setNohpBaru] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [otp, setOtp] = useState("");
  const [detik, setDetik] = useState(COUNTDOWN);

  const nohpValid = /^08\d{8,11}$/.test(nohpBaru);
  const passwordValid = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password);
  const formValid = nohpValid && passwordValid && nohpBaru !== nohpLama;

  // hitung mundur OTP
  useEffect(() => {
    if (step !== "otp" || detik === 0) return;
    const t = setTimeout(() => setDetik((d) => d - 1), 1000);
    return () => clearTimeout(t);
  }, [step, detik]);

  // OTP lengkap, pindah ke layar sukses (simulasi, belum ada verifikasi)
  useEffect(() => {
    if (step === "otp" && otp.length === OTP_LEN) {
      setStep("sukses");
    }
  }, [otp, step]);

  useEffect(() => {
    if (step !== "sukses") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    const t = setTimeout(async () => {
      await logout();
      router.replace("/login");
    }, AUTO_EXIT_MS);
    return () => {
      clearTimeout(t);
      sub.remove();
    };
  }, [step]);

  const kirimOtp = () => {
    setOtp("");
    setDetik(COUNTDOWN);
    setStep("otp");
  };

  const kirimUlang = () => {
    setOtp("");
    setDetik(COUNTDOWN);
  };

  const kirimSms = () => {
    setOtp("");
    setDetik(COUNTDOWN);
    Alert.alert("Simulasi", "Kode dikirim lewat SMS.");
  };

  const handleBack = () => {
    if (step === "otp") setStep("form");
    else router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {step !== "sukses" && (
        <View style={styles.header}>
          <Pressable onPress={handleBack} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color="#111" />
          </Pressable>
          <Text style={styles.headerTitle}>Ganti nomor HP</Text>
        </View>
      )}

      {step === "form" && (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.banner}>
            <Ionicons name="call-outline" size={20} color="#fff" />
            <Text style={styles.bannerText}>
              <Text style={styles.bannerBold}>
                Kode OTP dikirim ke nomor baru.{" "}
              </Text>
              Nomor lama tidak perlu aktif. Setelah berhasil, kamu keluar
              otomatis.
            </Text>
          </View>

          <Text style={styles.label}>Nomor HP sekarang</Text>
          <View style={[styles.input, styles.inputDisabled]}>
            <Text style={styles.inputDisabledText}>
              {formatNomor(nohpLama) || "-"}
            </Text>
          </View>

          <Text style={styles.label}>Nomor HP baru</Text>
          <TextInput
            style={styles.input}
            placeholder="08xx xxxx xxxx"
            placeholderTextColor="#AAA"
            keyboardType="number-pad"
            maxLength={13}
            value={nohpBaru}
            onChangeText={(t) => setNohpBaru(t.replace(/\D/g, ""))}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputFlex}
              secureTextEntry={!showPw}
              autoCapitalize="none"
              value={password}
              onChangeText={setPassword}
            />
            <Pressable onPress={() => setShowPw((s) => !s)} hitSlop={10}>
              <Ionicons
                name={showPw ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#111"
              />
            </Pressable>
          </View>
          <Text style={styles.helper}>Untuk memastikan ini benar kamu.</Text>

          <View style={styles.stepCard}>
            <StepRow
              no="1"
              judul="Kode OTP ke nomor baru"
              sub="Membuktikan nomor baru aktif dan milikmu."
            />
            <View style={styles.divider} />
            <StepRow
              no="2"
              judul="Keluar otomatis"
              sub="Kamu keluar dari semua perangkat."
            />
          </View>

          <Pressable
            disabled={!formValid}
            onPress={kirimOtp}
            style={({ pressed }) => [
              styles.btnPrimary,
              !formValid && styles.btnDisabled,
              pressed && formValid && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.btnPrimaryText}>Kirim kode OTP</Text>
          </Pressable>
        </ScrollView>
      )}

      {step === "otp" && (
        <OtpView
          nohp={nohpBaru}
          otp={otp}
          setOtp={setOtp}
          detik={detik}
          onKirimUlang={kirimUlang}
          onSms={kirimSms}
          onUbahNomor={() => setStep("form")}
        />
      )}

      {step === "sukses" && (
        <View style={styles.sukses}>
          <View style={styles.checkBox}>
            <Ionicons name="checkmark" size={36} color={DARK_RED} />
          </View>
          <Text style={styles.suksesTitle}>Nomor berhasil diganti</Text>
          <Text style={styles.suksesText}>
            Nomor baru kamu{" "}
            <Text style={styles.bannerBold}>{formatNomor(nohpBaru)}</Text>. Kamu
            sudah keluar otomatis dari semua perangkat.
          </Text>
          <Text style={styles.suksesHint}>
            Kamu akan diarahkan ke halaman login.
          </Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

function StepRow({
  no,
  judul,
  sub,
}: {
  no: string;
  judul: string;
  sub: string;
}) {
  return (
    <View style={styles.stepRow}>
      <View style={styles.stepNo}>
        <Text style={styles.stepNoText}>{no}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.stepTitle}>{judul}</Text>
        <Text style={styles.stepSub}>{sub}</Text>
      </View>
    </View>
  );
}

function OtpView({
  nohp,
  otp,
  setOtp,
  detik,
  onKirimUlang,
  onSms,
  onUbahNomor,
}: {
  nohp: string;
  otp: string;
  setOtp: (v: string) => void;
  detik: number;
  onKirimUlang: () => void;
  onSms: () => void;
  onUbahNomor: () => void;
}) {
  const menit = Math.floor(detik / 60);
  const sisa = String(detik % 60).padStart(2, "0");
  const aktifIndex = otp.length;

  return (
    <View style={styles.otpWrap}>
      <Text style={styles.otpTitle}>Masukkan kode OTP</Text>
      <Text style={styles.otpSub}>
        Kode 6 digit dikirim lewat WhatsApp ke{" "}
        <Text style={styles.bannerBold}>{formatNomor(nohp)}</Text> (nomor baru).
      </Text>

      <Pressable
        style={styles.otpRow}
        onPress={() => {
          // fokus ke input tersembunyi lewat tombol kotak
        }}
      >
        {Array.from({ length: OTP_LEN }).map((_, i) => (
          <View
            key={i}
            style={[styles.otpBox, i === aktifIndex && styles.otpBoxActive]}
          >
            <Text style={styles.otpDigit}>{otp[i] ?? ""}</Text>
          </View>
        ))}
        <TextInput
          value={otp}
          onChangeText={(t) => setOtp(t.replace(/\D/g, "").slice(0, OTP_LEN))}
          keyboardType="number-pad"
          maxLength={OTP_LEN}
          autoFocus
          style={styles.otpHidden}
        />
      </Pressable>

      {detik > 0 ? (
        <Text style={styles.timer}>
          Kirim ulang dalam {menit}:{sisa}
        </Text>
      ) : (
        <Pressable onPress={onKirimUlang}>
          <Text style={styles.resend}>Kirim ulang kode</Text>
        </Pressable>
      )}

      <Pressable onPress={onSms} style={{ marginTop: 16 }}>
        <Text style={styles.smsLink}>
          Tidak dapat WhatsApp? Kirim lewat SMS
        </Text>
      </Pressable>

      <View style={{ flex: 1 }} />

      <Pressable style={styles.btnGhost} onPress={onUbahNomor}>
        <Text style={styles.btnGhostText}>Ubah nomor baru</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F2F2F2" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#111" },
  content: { paddingHorizontal: 20, paddingBottom: 32 },

  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#1F1E1C",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  bannerText: { flex: 1, color: "#fff", fontSize: 13, lineHeight: 19 },
  bannerBold: { fontWeight: "800" },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111",
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DDD",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#111",
    justifyContent: "center",
  },
  inputDisabled: { backgroundColor: "#E6E6E6", borderColor: "#E6E6E6" },
  inputDisabledText: { fontSize: 15, color: "#777" },
  inputRow: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DDD",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  inputFlex: { flex: 1, fontSize: 15, color: "#111" },
  helper: { fontSize: 12, color: "#777", marginTop: 6 },

  stepCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginTop: 24,
    marginBottom: 24,
  },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  stepNo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#FDECEA",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNoText: { color: RED, fontWeight: "800", fontSize: 15 },
  stepTitle: { fontSize: 14, fontWeight: "700", color: "#111" },
  stepSub: { fontSize: 12, color: "#555", marginTop: 2, lineHeight: 17 },
  divider: { height: 1, backgroundColor: "#EEE", marginVertical: 14 },

  btnPrimary: {
    height: 52,
    borderRadius: 26,
    backgroundColor: RED,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPrimaryText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  btnDisabled: { backgroundColor: "#F0A397" },

  otpWrap: { flex: 1, paddingHorizontal: 20, paddingBottom: 32 },
  otpTitle: { fontSize: 28, fontWeight: "800", color: "#111", marginTop: 8 },
  otpSub: { fontSize: 14, color: "#555", marginTop: 8, lineHeight: 20 },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 28,
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DDD",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  otpBoxActive: { borderColor: RED, borderWidth: 2 },
  otpDigit: { fontSize: 22, fontWeight: "700", color: "#111" },
  otpHidden: { position: "absolute", width: 1, height: 1, opacity: 0 },
  timer: { fontSize: 14, color: "#666", marginTop: 24 },
  resend: { fontSize: 14, color: RED, fontWeight: "700", marginTop: 24 },
  smsLink: { fontSize: 14, color: DARK_RED, fontWeight: "700" },
  btnGhost: {
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#DDD",
    backgroundColor: "#F7F7F7",
    alignItems: "center",
    justifyContent: "center",
  },
  btnGhostText: { fontSize: 15, fontWeight: "700", color: "#111" },

  sukses: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  checkBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "#FDECEA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  suksesTitle: { fontSize: 26, fontWeight: "800", color: "#111" },
  suksesText: { fontSize: 14, color: "#555", marginTop: 10, lineHeight: 21 },
  suksesHint: { fontSize: 12, color: "#999", marginTop: 24 },
});
